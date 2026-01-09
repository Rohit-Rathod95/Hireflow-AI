import { NextRequest, NextResponse } from "next/server";
import { callBedrock } from "@/lib/bedrock";
import { buildMatchingPrompt } from "@/lib/matching";
import { supabase } from "@/lib/supabaseServer";

export async function POST(req: NextRequest) {
  const { job_id, candidate_id } = await req.json();

  // 1. Get job
  const { data: job } = await supabase
    .from("jobs")
    .select("*")
    .eq("id", job_id)
    .single();

  // 2. Get candidate
  const { data: candidate } = await supabase
    .from("candidates")
    .select("*")
    .eq("id", candidate_id)
    .single();

  if (!job || !candidate) {
    return NextResponse.json({ error: "Job or candidate not found" }, { status: 404 });
  }

  // 3. Build prompt
  const prompt = buildMatchingPrompt(job.description, candidate.parsed_json);

  // 4. Call AI
  const aiResult = await callBedrock(prompt);

  // 5. Save result in applications table
  const { data: app, error } = await supabase.from("applications").insert({
    job_id,
    candidate_id,
    score: aiResult.score,
    ai_explanation: aiResult,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    success: true,
    match: aiResult,
  });
}

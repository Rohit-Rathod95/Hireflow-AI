import { NextRequest, NextResponse } from "next/server";
import { extractText } from "unpdf";
import { uploadToS3 } from "@/lib/s3";
import { callBedrock } from "@/lib/bedrock";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { createServerSupabaseClient } from "@/lib/supabaseServer";

export async function POST(req: NextRequest) {
  try {
    console.log("=== API Route Started ===");
    
    // Verify user is authenticated - CORRECTED
    const supabase = await createServerSupabaseClient();
    
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    
    if (userError || !user) {
      console.error("Auth failed:", userError?.message || "No user");
      return NextResponse.json(
        { error: "You must be logged in to upload resumes" }, 
        { status: 401 }
      );
    }

    console.log("✓ Authenticated user:", user.email);

    const formData = await req.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "No file" }, { status: 400 });
    }

    console.log("File received:", file.name);

    // 1. Upload to S3
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const resumeUrl = await uploadToS3(buffer, file.name, file.type);
    console.log("✓ Uploaded to S3");

    // 2. Extract text using unpdf
    const { text } = await extractText(new Uint8Array(bytes), { 
      mergePages: true 
    });
    const resumeText = text.slice(0, 12000);
    console.log("✓ Extracted text, length:", resumeText.length);

    // 3. Ask AI to structure
    const prompt = `
Extract structured JSON from this resume:

Resume:
"""
${resumeText}
"""

Return ONLY valid JSON:
{
  "name": "",
  "email": "",
  "skills": [],
  "experience_years": 0,
  "education": "",
  "projects": []
}
`;

    const aiResult = await callBedrock(prompt);
    console.log("✓ AI parsed resume");

    // 4. Save candidate using admin client (bypasses RLS)
    const { data, error } = await supabaseAdmin.from("candidates").insert({
      name: aiResult.name,
      email: aiResult.email,
      resume_url: resumeUrl,
      parsed_json: aiResult,
      resume_text: resumeText,
      created_by: user.id, // Track who created it
    }).select().single();

    if (error) {
      console.error("Supabase insert error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    console.log("✓ Candidate saved to database");

    return NextResponse.json({
      success: true,
      candidate: data,
    });

  } catch (err: any) {
    console.error("PROCESS RESUME ERROR:", err);
    return NextResponse.json(
      { error: err.message || "Failed" },
      { status: 500 }
    );
  }
}
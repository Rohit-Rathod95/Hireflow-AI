import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabaseServer";

export async function POST(req: NextRequest) {
  const body = await req.json();

  const { name, email, resume_url, parsed_json, resume_text } = body;

  const { data, error } = await supabase.from("candidates").insert({
    name,
    email,
    resume_url,
    parsed_json,
    resume_text,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true, data });
}

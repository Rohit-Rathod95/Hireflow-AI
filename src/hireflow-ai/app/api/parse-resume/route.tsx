import { NextRequest, NextResponse } from "next/server";
import { callBedrock } from "@/lib/bedrock";
import { extractText } from 'unpdf';

export async function POST(req: NextRequest) {
  const { resumeUrl } = await req.json();

  // Fetch PDF
  const res = await fetch(resumeUrl);
  const arrayBuffer = await res.arrayBuffer();

  // Extract text
  const { text } = await extractText(new Uint8Array(arrayBuffer), { 
    mergePages: true 
  });
  
  const truncatedText = text.slice(0, 12000);

  // Prompt for AI
  const prompt = `
Extract structured JSON from this resume:

Resume:
"""
${truncatedText}
"""

Return ONLY valid JSON in this format:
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

  return NextResponse.json({ parsed: aiResult });
}
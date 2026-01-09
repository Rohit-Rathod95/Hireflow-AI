export function buildMatchingPrompt(jobDescription: string, candidate: any) {
  return `
You are an AI hiring assistant.

Job Description:
"""
${jobDescription}
"""

Candidate Profile (JSON):
${JSON.stringify(candidate, null, 2)}

Your task:
Evaluate how well this candidate fits the job.

Return ONLY valid JSON in this exact format:
{
  "score": number between 0 and 100,
  "strengths": [],
  "missing_skills": [],
  "reasons": []
}

Scoring rules:
- Skills match = high weight
- Project relevance = medium weight
- Experience = medium weight
- Missing core skills = negative weight

Be honest and strict.
`;
}

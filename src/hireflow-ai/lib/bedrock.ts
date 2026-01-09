import { BedrockRuntimeClient, InvokeModelCommand } from "@aws-sdk/client-bedrock-runtime";

const client = new BedrockRuntimeClient({
  region: process.env.AWS_REGION || "us-east-1",
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
});

export async function callBedrock(prompt: string) {
  try {
    // Claude 3 Sonnet model ID
    const modelId = "anthropic.claude-3-sonnet-20240229-v1:0";
    
    const payload = {
      anthropic_version: "bedrock-2023-05-31",
      max_tokens: 4096,
      temperature: 0.1,
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
    };

    const command = new InvokeModelCommand({
      modelId,
      contentType: "application/json",
      accept: "application/json",
      body: JSON.stringify(payload),
    });

    console.log("Calling Bedrock with payload:", JSON.stringify(payload, null, 2));

    const response = await client.send(command);
    
    if (!response.body) {
      throw new Error("Empty response from Bedrock");
    }
    
    const responseBody = JSON.parse(new TextDecoder().decode(response.body));
    
    console.log("Bedrock response:", JSON.stringify(responseBody, null, 2));
    
    // Claude 3 response format
    const text = responseBody.content[0].text;
    
    // Clean up markdown code blocks if present
    const cleanedText = text
      .replace(/```json\s*/g, '')
      .replace(/```\s*/g, '')
      .trim();
    
    // Parse and return JSON
    return JSON.parse(cleanedText);
    
  } catch (error: any) {
    console.error("Bedrock error details:", {
      message: error.message,
      name: error.name,
      code: error.$metadata?.httpStatusCode,
      requestId: error.$metadata?.requestId,
    });
    
    // Provide helpful error messages
    if (error.name === "ValidationException") {
      throw new Error("Invalid request to Bedrock. Check your model ID and payload format.");
    }
    if (error.name === "AccessDeniedException") {
      throw new Error("Access denied to Bedrock. Check your AWS credentials and model access.");
    }
    if (error.name === "ThrottlingException") {
      throw new Error("Bedrock request throttled. Too many requests.");
    }
    
    throw new Error(`Bedrock API error: ${error.message}`);
  }
}
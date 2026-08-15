import { google } from "@ai-sdk/google";
import { generateText } from "ai";
import "dotenv/config";

async function testWorkingGeminiModel() {
  console.log("--------------------------------------------------");
  console.log("🤖 Calling Google Gemini API with valid model name...");
  console.log("--------------------------------------------------");

  try {
    const response = await generateText({
      model: google("gemini-1.5-flash-latest"),
      prompt: "Say hello and confirm you are real Gemini AI answering live for Axiora Business OS!",
    });

    console.log("🎉 SUCCESS! Real Gemini 1.5 Flash Response:");
    console.log("--------------------------------------------------");
    console.log(response.text);
    console.log("--------------------------------------------------");
  } catch (err: any) {
    console.error("❌ Error:", err?.message || err);
  }
}

testWorkingGeminiModel();

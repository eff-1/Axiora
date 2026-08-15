import { google } from "@ai-sdk/google";
import { generateText } from "ai";
import "dotenv/config";

async function testSdkModels() {
  const models = ["gemini-1.5-flash", "gemini-2.5-flash-lite", "gemini-flash-latest", "gemma-4-26b-a4b-it"];

  for (const m of models) {
    console.log(`Testing @ai-sdk/google with model: ${m}`);
    try {
      const res = await generateText({
        model: google(m),
        prompt: "Say hello from live Gemini!",
      });
      console.log(`🎉 SUCCESS with ${m}:`, res.text);
      return m;
    } catch (err: any) {
      console.error(`❌ Failed ${m}:`, err?.message?.slice(0, 150));
    }
  }
}

testSdkModels();

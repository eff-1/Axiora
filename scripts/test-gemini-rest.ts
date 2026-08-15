import "dotenv/config";

async function findGenerateContentModels() {
  const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
  const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;

  try {
    const res = await fetch(url);
    const data = await res.json();
    const generateModels = data.models
      .filter((m: any) => m.supportedGenerationMethods?.includes("generateContent"))
      .map((m: any) => m.name.replace("models/", ""));

    console.log("Models supporting generateContent:", generateModels);

    for (const modelName of generateModels) {
      console.log(`\nTesting REST generateContent on: ${modelName}...`);
      const genUrl = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`;
      const genRes = await fetch(genUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: "Hello! Confirm you are Gemini!" }] }],
        }),
      });

      if (genRes.status === 200) {
        const genData = await genRes.json();
        console.log(`🎉 WORKING MODEL FOUND: ${modelName}`);
        console.log("Response text:", genData.candidates?.[0]?.content?.parts?.[0]?.text);
        break;
      } else {
        const errData = await genRes.json();
        console.log(`❌ ${modelName} failed (${genRes.status}):`, errData.error?.message?.slice(0, 100));
      }
    }
  } catch (err: any) {
    console.error("Error:", err);
  }
}

findGenerateContentModels();

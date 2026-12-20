import { config } from "dotenv";
import { createGeminiClient, getGeminiModelId } from "../src/lib/ai/gemini";
import { AiProcessingError, processNoteText } from "../src/lib/ai/service";

config({ path: [".env.local", ".env"], quiet: true });

const defaultNote =
  "Project Bluebird meeting: Sam will send the launch checklist by next Friday. The team will review the budget tomorrow.";
const note = process.argv.slice(2).join(" ").trim() || defaultNote;

async function main() {
  const client = createGeminiClient();
  console.log(`Model: ${getGeminiModelId()}`);

  const draft = await processNoteText(note, { client });
  console.log(JSON.stringify(draft, null, 2));
}

main().catch((error: unknown) => {
  if (error instanceof AiProcessingError) {
    console.error(`AI processing failed (${error.code}): ${error.message}`);
  } else {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`Gemini smoke check failed: ${message}`);
  }

  process.exitCode = 1;
});

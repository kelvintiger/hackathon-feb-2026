import Anthropic from "@anthropic-ai/sdk";

const CANNED_RESPONSES: Record<string, string> = {
  critique:
    "Your thesis statement needs to be more specific and debatable. Instead of a general claim, take a position that someone could reasonably disagree with. Also, your second paragraph lacks supporting evidence — consider adding a specific study or statistic to back up your main claim.",
  find_gaps:
    "I notice your essay is missing a counterargument section. Addressing opposing views actually strengthens your position. Also, your conclusion merely restates the introduction — try adding a forward-looking statement about implications or stakes.",
  improve_structure:
    "Consider reorganizing: lead with your strongest evidence right after the thesis, then present the counterargument, then your rebuttal. This creates a stronger argumentative flow. Your current structure buries the best evidence in the middle.",
  explain:
    "Let me break this down step by step. The core concept here involves understanding how the pieces relate to each other. Start by identifying the inputs and expected outputs, then think about what transformation needs to happen in between.",
  suggest_tests:
    "Good starting point! Consider adding tests for: (1) empty input, (2) a single element, (3) the maximum expected size, (4) invalid input types. Each edge case you test shows you've thought about how the code might fail in real usage.",
  debug:
    "Look carefully at the error message — it's telling you exactly where the issue is. Check: (1) are all variables defined before use? (2) does your loop boundary condition handle the last element? (3) are you mutating the input when you shouldn't be?",
  custom:
    "That's a good question. Looking at your current draft, I'd suggest focusing on making your argument more specific with concrete evidence. What specific examples or data could you add to support your main claim? Think about what a skeptical reader would need to be convinced.",
};

export async function sendCoachMessage({
  systemPrompt,
  userMessage,
}: {
  systemPrompt: string;
  userMessage: string;
}): Promise<string> {
  const apiKey = process.env.ANTHROPIC_API_KEY;

  if (!apiKey) {
    // Canned fallback — detect which type from the message
    const lower = userMessage.toLowerCase();
    if (lower.includes("critique") || lower.includes("feedback")) return CANNED_RESPONSES.critique;
    if (lower.includes("gap") || lower.includes("missing")) return CANNED_RESPONSES.find_gaps;
    if (lower.includes("structure") || lower.includes("organiz")) return CANNED_RESPONSES.improve_structure;
    if (lower.includes("explain") || lower.includes("what is")) return CANNED_RESPONSES.explain;
    if (lower.includes("test")) return CANNED_RESPONSES.suggest_tests;
    if (lower.includes("debug") || lower.includes("error")) return CANNED_RESPONSES.debug;
    return CANNED_RESPONSES.custom;
  }

  const client = new Anthropic({ apiKey });
  const message = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 512,
    system: systemPrompt,
    messages: [{ role: "user", content: userMessage }],
  });

  const block = message.content[0];
  if (block.type !== "text") return "I couldn't generate a response. Please try again.";
  return block.text;
}

export function getCannedResponse(promptType: string): string {
  return CANNED_RESPONSES[promptType] ?? CANNED_RESPONSES.custom;
}

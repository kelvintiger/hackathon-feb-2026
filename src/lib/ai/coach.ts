import { getProvider, hasAiProvider } from "./index";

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
}): Promise<{ text: string; model: string }> {
  if (!hasAiProvider()) {
    const lower = userMessage.toLowerCase();
    let text: string;
    if (lower.includes("critique") || lower.includes("feedback")) text = CANNED_RESPONSES.critique;
    else if (lower.includes("gap") || lower.includes("missing")) text = CANNED_RESPONSES.find_gaps;
    else if (lower.includes("structure") || lower.includes("organiz")) text = CANNED_RESPONSES.improve_structure;
    else if (lower.includes("explain") || lower.includes("what is")) text = CANNED_RESPONSES.explain;
    else if (lower.includes("test")) text = CANNED_RESPONSES.suggest_tests;
    else if (lower.includes("debug") || lower.includes("error")) text = CANNED_RESPONSES.debug;
    else text = CANNED_RESPONSES.custom;
    return { text, model: "canned" };
  }

  const provider = getProvider();
  const response = await provider.complete({
    systemPrompt,
    maxTokens: 1024,
    messages: [{ role: "user", content: userMessage }],
  });

  if (!response.text) return { text: "I couldn't generate a response. Please try again.", model: response.model };
  return { text: response.text, model: response.model };
}

export function getCannedResponse(promptType: string): string {
  return CANNED_RESPONSES[promptType] ?? CANNED_RESPONSES.custom;
}

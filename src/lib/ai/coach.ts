import { getProvider, hasAiProvider } from "./index";
import type { AiEditProposal } from "@/types";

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
  let response;
  try {
    response = await provider.complete({
      systemPrompt,
      maxTokens: 1024,
      messages: [{ role: "user", content: userMessage }],
    });
  } catch (e) {
    console.error("sendCoachMessage: provider.complete() threw:", e);
    return { text: "I couldn't generate a response. Please try again.", model: "error" };
  }

  if (!response.text) return { text: "I couldn't generate a response. Please try again.", model: response.model };
  return { text: response.text, model: response.model };
}

function buildFallbackProposal(
  currentContent: string,
  selection: string | undefined,
  target: "selection" | "draft",
  assignmentType: string
): Omit<AiEditProposal, "proposalId"> {
  const selected = selection?.trim() ?? "";
  const rewrittenSelection = selected.length > 0
    ? `${selected}\n\n[Improved: make this clearer, more specific, and aligned to the rubric.]`
    : "[Improve this section for clarity and rubric alignment.]";
  const writingNote = assignmentType === "CODING"
    ? "[Revision note: tighten naming, add edge-case handling, and simplify structure.]"
    : "[Revision note: strengthen clarity, tone, and flow while aligning to the rubric.]";
  const emptyDraftHint = assignmentType === "CODING"
    ? "[Start by drafting one clear solution, then add one supporting test.]"
    : "[Start with one clear main line, then add one supporting line.]";
  const rewrittenDraft = currentContent.length > 0
    ? `${currentContent}\n\n${writingNote}`
    : emptyDraftHint;

  return {
    target,
    originalSelection: target === "selection" ? selected : undefined,
    summary: "Drafted a small improvement to clarity and specificity.",
    proposedContent: target === "selection" ? rewrittenSelection : rewrittenDraft,
    learningNudge: "Why is this version stronger than your original wording?",
  };
}

export async function sendCoachEditProposal({
  systemPrompt,
  userMessage,
  currentContent,
  selection,
  language,
  target,
  assignmentType,
}: {
  systemPrompt: string;
  userMessage: string;
  currentContent: string;
  selection?: string;
  language?: string;
  target: "selection" | "draft";
  assignmentType: string;
}): Promise<{ assistantMessage: string; proposal: Omit<AiEditProposal, "proposalId">; model: string }> {
  if (!hasAiProvider()) {
    return {
      assistantMessage: "I drafted an edit proposal for you.",
      proposal: buildFallbackProposal(currentContent, selection, target, assignmentType),
      model: "canned",
    };
  }

  const outputInstruction = target === "selection"
    ? `proposedContent must be ONLY replacement text for the selected snippet (not the whole document).`
    : `proposedContent must be the full revised document/code.`;

  const provider = getProvider();
  let response;
  try {
    response = await provider.complete({
      systemPrompt: `${systemPrompt}
Return only valid JSON:
{
  "assistantMessage": "<short message>",
  "summary": "<one-line edit summary>",
  "proposedContent": "<the full proposed replacement content>",
  "learningNudge": "<short learning question>"
}
${outputInstruction}`,
      maxTokens: 2048,
      messages: [{
        role: "user",
        content: `Task: ${userMessage}
Language: ${language ?? "plain"}
Selected text:
---
${(selection ?? "").substring(0, 1200)}
---
Current full content:
---
${currentContent.substring(0, 8000)}
---`,
      }],
    });
  } catch (e) {
    console.error("sendCoachEditProposal: provider.complete() threw:", e);
    return {
      assistantMessage: "I drafted an edit proposal for you.",
      proposal: buildFallbackProposal(currentContent, selection, target, assignmentType),
      model: "error",
    };
  }

  try {
    const jsonMatch = response.text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("No JSON payload");
    const parsed = JSON.parse(jsonMatch[0]);

    if (!parsed?.proposedContent || typeof parsed.proposedContent !== "string") {
      throw new Error("Missing proposedContent");
    }

    return {
      assistantMessage: parsed.assistantMessage ?? "I drafted an edit proposal for you.",
      proposal: {
        target,
        originalSelection: target === "selection" ? (selection ?? "") : undefined,
        summary: parsed.summary ?? "Proposed edit",
        proposedContent: parsed.proposedContent,
        learningNudge: parsed.learningNudge ?? "What changed and why?",
      },
      model: response.model,
    };
  } catch {
    return {
      assistantMessage: "I drafted an edit proposal for you.",
      proposal: buildFallbackProposal(currentContent, selection, target, assignmentType),
      model: response.model,
    };
  }
}

export function getCannedResponse(promptType: string): string {
  return CANNED_RESPONSES[promptType] ?? CANNED_RESPONSES.custom;
}

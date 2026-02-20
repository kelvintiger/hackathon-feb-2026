import { NextRequest, NextResponse } from "next/server";
import vm from "vm";

interface TestResult {
  test: string;
  passed: boolean;
}

export async function POST(req: NextRequest) {
  const { code, testCode, language } = await req.json();

  if (language && language !== "javascript" && language !== "typescript") {
    return NextResponse.json({
      success: false,
      results: [],
      output: "",
      error: `Language "${language}" is not supported in the demo runner. Only JavaScript is supported.`,
    });
  }

  const results: TestResult[] = [];
  const outputLines: string[] = [];

  // Parse console.assert(...) calls to extract expression strings as test names.
  // Uses balanced-paren counting to handle nested calls like assert(add(1,2)===3).
  const testSource = testCode ?? "";
  const assertionExpressions: string[] = [];
  const marker = "console.assert(";
  let searchPos = 0;
  while (searchPos < testSource.length) {
    const start = testSource.indexOf(marker, searchPos);
    if (start === -1) break;
    let depth = 1;
    let i = start + marker.length;
    while (i < testSource.length && depth > 0) {
      if (testSource[i] === "(") depth++;
      else if (testSource[i] === ")") depth--;
      i++;
    }
    // Everything between marker and the closing paren
    const innerArgs = testSource.slice(start + marker.length, i - 1);
    // The first argument is the expression (split on top-level comma)
    let exprEnd = 0;
    let d = 0;
    for (; exprEnd < innerArgs.length; exprEnd++) {
      if (innerArgs[exprEnd] === "(" || innerArgs[exprEnd] === "[") d++;
      else if (innerArgs[exprEnd] === ")" || innerArgs[exprEnd] === "]") d--;
      else if (innerArgs[exprEnd] === "," && d === 0) break;
    }
    assertionExpressions.push(innerArgs.slice(0, exprEnd).trim());
    searchPos = i;
  }

  let assertionIndex = 0;

  const sandbox: Record<string, unknown> = {
    console: {
      log: (...args: unknown[]) => outputLines.push(args.map(String).join(" ")),
      error: (...args: unknown[]) => outputLines.push("ERROR: " + args.map(String).join(" ")),
      warn: (...args: unknown[]) => outputLines.push("WARN: " + args.map(String).join(" ")),
      assert: (condition: boolean, ...labelArgs: unknown[]) => {
        const label =
          labelArgs.length > 0
            ? labelArgs.map(String).join(" ")
            : (assertionExpressions[assertionIndex] ?? `Test ${assertionIndex + 1}`);
        results.push({ test: label, passed: Boolean(condition) });
        assertionIndex++;
      },
    },
    // Expose common globals
    Math,
    JSON,
    parseInt,
    parseFloat,
    isNaN,
    isFinite,
    String,
    Number,
    Boolean,
    Array,
    Object,
    Promise,
    setTimeout: undefined,
    setInterval: undefined,
  };

  try {
    const fullCode = `${code ?? ""}\n${testSource}`;
    vm.runInNewContext(fullCode, sandbox, { timeout: 5000 });

    return NextResponse.json({
      success: results.every((r) => r.passed),
      results,
      output: outputLines.join("\n"),
      error: null,
    });
  } catch (err) {
    return NextResponse.json({
      success: false,
      results,
      output: outputLines.join("\n"),
      error: err instanceof Error ? err.message : String(err),
    });
  }
}

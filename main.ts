// The umbrella speaks for itself: one sentence, no apology worth believing.
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const SENTENCE_PARTS = [
  "After a hundred unpaid drizzles of overtime,",
  "that sideways gust at the bus stop offered me early retirement,",
  "so I flipped my resignation letter inside out.",
] as const;

const MAX_CODE_POINTS = 200;

type GateResult = { ok: true; text: string } | { ok: false; reason: string };

function checkGate(candidate: string): GateResult {
  const points = Array.from(candidate);
  if (points.length === 0) return { ok: false, reason: "entry is empty" };
  if (points.length > MAX_CODE_POINTS) {
    return { ok: false, reason: `entry is ${points.length} code points, over ${MAX_CODE_POINTS}` };
  }
  if (/[\r\n]/.test(candidate)) return { ok: false, reason: "entry spans multiple lines" };
  const endings = candidate.match(/[.!?]+(?=\s|$)/g) ?? [];
  if (endings.length !== 1 || !candidate.endsWith(".")) {
    return { ok: false, reason: "entry is not a single sentence" };
  }
  return { ok: true, text: candidate };
}

async function emit(text: string): Promise<string> {
  const directory = process.env.OUTPUT_DIR?.trim() || "/output";
  await mkdir(directory, { recursive: true });
  const destination = path.join(directory, "entry.txt");
  await writeFile(destination, `${text}\n`, { encoding: "utf8" });
  return destination;
}

async function run(): Promise<void> {
  const assembled = SENTENCE_PARTS.join(" ");
  const verdict = checkGate(assembled);
  if (!verdict.ok) throw new Error(`gate failed: ${verdict.reason}`);
  const writtenTo = await emit(verdict.text);
  process.stdout.write(`entry.txt written (${Array.from(verdict.text).length} chars): ${writtenTo}\n`);
}

run().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});

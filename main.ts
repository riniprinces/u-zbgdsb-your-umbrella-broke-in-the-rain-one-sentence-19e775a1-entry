// The excuse, staged in three beats: overtime, the gust's offer, the flipped letter.
import * as fs from "node:fs/promises";
import * as path from "node:path";

type Beat = readonly [label: string, words: string];

const BEATS: Beat[] = [
  ["setup", "After a hundred unpaid drizzles of overtime,"],
  ["turn", "that sideways gust at the bus stop offered me early retirement,"],
  ["payoff", "so I flipped my resignation letter inside out."],
];

const CAP = 200;

function compose(beats: Beat[]): string {
  return beats.reduce<string>(
    (line, [, words], index) => (index === 0 ? words : `${line} ${words}`),
    "",
  );
}

function guard(line: string): number {
  const length = [...line].length;
  if (length < 1) throw new Error("entry must not be empty");
  if (length > CAP) throw new Error(`entry is ${length} code points; cap is ${CAP}`);
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("entry must stay on one line");
  }
  const stops = line.match(/[.!?]+(?=\s|$)/g) ?? [];
  if (stops.length !== 1) throw new Error(`expected one sentence, found ${stops.length}`);
  if (!line.endsWith(".")) throw new Error("entry must end with a full stop");
  return length;
}

async function deliver(line: string): Promise<string> {
  const dir = (process.env.OUTPUT_DIR ?? "").trim() || "/output";
  await fs.mkdir(dir, { recursive: true });
  const file = path.resolve(dir, "entry.txt");
  await fs.writeFile(file, `${line}\n`, { encoding: "utf8" });
  return file;
}

(async () => {
  const line = compose(BEATS);
  const length = guard(line);
  const file = await deliver(line);
  process.stdout.write(`entry.txt (${length} chars) -> ${file}\n`);
})().catch((error: unknown) => {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
});

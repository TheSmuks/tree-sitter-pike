// Fails when the parser's work grows faster than the text.
//
// The work is the number of lines in tree-sitter's own log: one for each
// character that the lexer reads and one for each step of the parser. It does
// not depend on the machine. A text twice as long may cost a little more than
// twice as much; a quadratic one costs four times as much.
//
// A second reading that the parser keeps costs time that is no step: it is
// compared with the first at each point where both can go on. The log says how
// many readings there are, and code without errors must not have more of them
// for each part that is added.
const WITH_ERRORS: Record<string, (count: number) => string> = {
  "comments without an end": (count) => "int a;\n" + "/* a ".repeat(count),
  "strings that open a comment": (count) => '"/*'.repeat(count),
  "include lines without an end": (count) => "#include <\n".repeat(count),
};
const WITHOUT_ERRORS: typeof WITH_ERRORS = {
  "calls in a chain": (count) => `void f() { x${'->g(m, "i")'.repeat(count)}; }`,
  "elements of an array": (count) => `array a = ({ ${"1, ".repeat(count)} });`,
};
const COUNT = 100;
const GROWTH_MAX = 2.5;
const FORKS_MAX = 10;

interface Work { steps: number; forks: number }

async function work(text: string): Promise<Work> {
  const file = `${import.meta.dir}/../build-cost-${process.pid}.pike`;
  await Bun.write(file, text);
  try {
    const run = Bun.spawnSync(["bunx", "tree-sitter", "parse", "-d", "normal", "--quiet", file]);
    // The log goes to stderr. Exit code 1 only says that the text has errors.
    const lines = run.stderr.toString().split("\n");
    if (lines.length < text.length) throw new Error(`No log from tree-sitter: ${run.stderr.toString().slice(0, 500)}`);
    return { steps: lines.length, forks: lines.filter((line) => /version_count:([2-9]|\d\d)/.test(line)).length };
  } finally {
    await Bun.file(file).delete();
  }
}

let failed = false;
for (const [name, text] of Object.entries({ ...WITH_ERRORS, ...WITHOUT_ERRORS })) {
  const once = await work(text(COUNT));
  const twice = await work(text(2 * COUNT));
  const growth = twice.steps / once.steps;
  const forks = name in WITH_ERRORS ? 0 : twice.forks - once.forks;
  const isTooMuch = growth > GROWTH_MAX || forks > FORKS_MAX;
  if (isTooMuch) failed = true;
  console.log(`${isTooMuch ? "FAIL" : "ok  "} ${name}: ${once.steps} -> ${twice.steps} steps (x${growth.toFixed(2)}, limit ${GROWTH_MAX}), ${forks} more second readings (limit ${FORKS_MAX})`);
}
if (failed) process.exit(1);

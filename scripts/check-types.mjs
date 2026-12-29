// Type-checks the site, .astro files included, with tsrs.
// tsrs also checks .astro files inside installed packages (astro-seo, astro's Font.astro),
// and skipLibCheck does not cover them. Their errors are not ours to fix, so this fails
// only on diagnostics outside node_modules.
import { spawnSync } from "node:child_process";

const run = spawnSync("tsrs -p tsconfig.astro.json --noEmit --runExternalCode", {
  encoding: "utf8",
  shell: true,
});
const output = `${run.stdout}${run.stderr}`;
const errors = output.split("\n").filter((line) => /error TS\d+/.test(line));
const ours = errors.filter((line) => !line.replaceAll("\\", "/").startsWith("node_modules/"));

if (run.status === 0) process.exit(0);
if (ours.length > 0) {
  console.error(
    `${ours.join("\n")}\n\ncheck:types: ${ours.length} type error(s). Fix the files named above.`,
  );
  process.exit(1);
}
if (errors.length === 0) {
  // A failed run with no diagnostics means tsrs itself broke.
  console.error(`${output}\ncheck:types: tsrs failed without type errors; read its output above.`);
  process.exit(1);
}
console.log(`check:types: ok (${errors.length} error(s) inside node_modules ignored)`);

import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
function walk(dir) {
  return readdirSync(new URL(`../${dir}`, import.meta.url)).flatMap((name) => {
    const path = `${dir}/${name}`;
    return statSync(new URL(`../${path}`, import.meta.url)).isDirectory() ? walk(path) : [path];
  });
}
const tsx = walk("src").filter((p) => p.endsWith(".tsx"));
const nativeSelects = tsx.filter((p) => /<select[\s>]/.test(read(p)));
const component = read("src/components/ui/custom-select.tsx");
const sites = tsx.filter((p) => p !== "src/components/ui/custom-select.tsx" && read(p).includes("<CustomSelect"));
const checks = [
  ["zero native <select> in src", nativeSelects.length === 0],
  ["custom dropdown used at 8+ files", sites.length >= 8],
  ["listbox pattern", component.includes('role="listbox"') && component.includes('role="option"') && component.includes("aria-haspopup") && component.includes("aria-expanded")],
  ["keyboard support", ["ArrowDown", "ArrowUp", "Home", "End", "Escape", "Enter"].every((k) => component.includes(k))],
  ["44px targets + check mark", component.includes("min-h-11") && component.includes("<Check")],
  ["outside click closes", component.includes("pointerdown")],
];
let failed = 0;
for (const [name, ok] of checks) { console.log(`${ok ? "PASS" : "FAIL"} ${name}`); if (!ok) failed += 1; }
if (failed) process.exit(1);
console.log(`custom-dropdowns: ${checks.length}/${checks.length} checks passed, sites: ${sites.join(", ")}`);

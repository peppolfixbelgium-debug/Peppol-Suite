import { existsSync, readFileSync } from "node:fs";

const shell = readFileSync("src/components/shell.tsx", "utf8");
const readiness = readFileSync("src/routes/readiness.tsx", "utf8");
const copy = readFileSync("src/lib/peppol/page-copy.ts", "utf8");
if (!shell.includes('{ to: "/readiness", key: "nav_validate" }')) {
  throw new Error("Readiness route is not present in the global navigation.");
}
if (!shell.includes('to === "/readiness"') || !shell.includes('"Readiness"') || !shell.includes('"Préparation"') || !shell.includes('"Gereedheid"')) {
  throw new Error("Readiness navigation label is not rendered explicitly for supported languages.");
}
if (!existsSync("src/routes/readiness.tsx")) {
  throw new Error("Readiness Center route file is missing.");
}
if (!readiness.includes('aria-label={tx("readiness_help_title")}') || !readiness.includes('readiness_help_upload') || !readiness.includes('readiness_help_review') || !readiness.includes('readiness_help_fix')) {
  throw new Error("Readiness contextual help contract is missing.");
}
for (const key of ["readiness_help_title", "readiness_help_sub", "readiness_help_upload", "readiness_help_review", "readiness_help_fix"]) {
  if (!copy.includes(`${key}:`)) throw new Error(`Localized readiness help key is missing: ${key}`);
}

console.log("Readiness navigation/help regression: PASS");

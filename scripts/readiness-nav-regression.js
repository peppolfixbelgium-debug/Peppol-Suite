import { existsSync, readFileSync } from "node:fs";

const shell = readFileSync("src/components/shell.tsx", "utf8");
const readiness = readFileSync("src/routes/readiness.tsx", "utf8");
const help = readFileSync("src/components/readiness-context-help.tsx", "utf8");
if (!shell.includes('{ to: "/readiness", key: "nav_validate" }')) {
  throw new Error("Readiness route is not present in the global navigation.");
}
if (!shell.includes('to === "/readiness"') || !shell.includes('"Readiness"') || !shell.includes('"Préparation"') || !shell.includes('"Gereedheid"')) {
  throw new Error("Readiness navigation label is not rendered explicitly for supported languages.");
}
if (!existsSync("src/routes/readiness.tsx")) {
  throw new Error("Readiness Center route file is missing.");
}
for (const required of ["ReadinessContextHelp", "How this check works", "Comment fonctionne ce contrôle", "Zo werkt deze controle"]) {
  if (!help.includes(required)) throw new Error(`Localized contextual help contract is missing: ${required}`);
}
if (!readiness.includes('import { ReadinessContextHelp } from "@/components/readiness-context-help";') || !readiness.includes("<ReadinessContextHelp lang={lang} />")) {
  throw new Error("Readiness route is not connected to contextual help.");
}

console.log("Readiness navigation/help regression: PASS");

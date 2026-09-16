import fs from "node:fs";

const readiness = fs.readFileSync("src/routes/readiness.tsx", "utf8");
const converter = fs.readFileSync("src/routes/converter.tsx", "utf8");
const guided = fs.readFileSync("src/components/guided-fix.tsx", "utf8");

for (const required of [
  "peppol-readiness-handoff",
  "sessionStorage.setItem",
  "href={`/converter#${target}`}",
]) {
  if (!readiness.includes(required) && !guided.includes(required) && !converter.includes(required)) {
    throw new Error(`Missing readiness handoff requirement: ${required}`);
  }
}

for (const required of [
  "sessionStorage.getItem(READINESS_HANDOFF_KEY)",
  "setData(extractInvoice(handoffText))",
  "window.location.hash",
  "scrollIntoView",
]) {
  if (!converter.includes(required)) throw new Error(`Converter does not restore/focus readiness handoff: ${required}`);
}

console.log("READINESS HANDOFF REGRESSION PASS");

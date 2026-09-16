import fs from "node:fs";

const component = fs.readFileSync("src/components/guided-fix.tsx", "utf8");
const readiness = fs.readFileSync("src/routes/readiness.tsx", "utf8");

for (const required of ["Guided fixes", "Corrections guidées", "Begeleide correcties", "BR-02", "BR-07", "BR-16", "Open converter & fix"]) {
  if (!component.includes(required)) throw new Error(`Missing guided-fix requirement: ${required}`);
}
if (!readiness.includes("<GuidedFix result={validation} lang={lang} />")) throw new Error("Readiness page is not connected to GuidedFix.");

console.log("GUIDED FIX REGRESSION PASS");

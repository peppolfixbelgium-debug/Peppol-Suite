import fs from "node:fs";

const component = fs.readFileSync("src/components/readiness-video-guide.tsx", "utf8");
const readiness = fs.readFileSync("src/routes/readiness.tsx", "utf8");

for (const required of ["Watch how it works", "From PDF invoice to Peppol-ready", "Upload your invoice", "Review what was found", "Fix the gaps", "Validate and get ready", "Generate and download XML", "Open converter"]) {
  if (!component.includes(required)) throw new Error(`Missing video guide requirement: ${required}`);
}
for (const required of ["ReadinessVideoGuide", "<ReadinessVideoGuide lang={lang} />"]) {
  if (!readiness.includes(required)) throw new Error(`Readiness page is missing video guide integration: ${required}`);
}
for (const required of ["fr:", "nl:", "Voir comment ça marche", "Bekijk hoe het werkt"]) {
  if (!component.includes(required)) throw new Error(`Missing localized guide copy: ${required}`);
}
console.log("READINESS VIDEO GUIDE REGRESSION PASS");

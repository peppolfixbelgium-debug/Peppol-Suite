import { readFileSync } from "node:fs";

const copy = readFileSync("src/lib/peppol/privacy-copy.ts", "utf8");

for (const locale of ["en", "fr", "nl"]) {
  if (!copy.includes(`${locale}: {`)) {
    throw new Error(`Privacy copy is missing locale: ${locale}`);
  }
}

const requiredSignals = [
  "PDF",
  "localStorage",
  "Vercel",
  "Neon PostgreSQL",
  "Live payment processing is currently disabled",
  "professional",
];

for (const signal of requiredSignals) {
  if (!copy.includes(signal)) {
    throw new Error(`Privacy copy is missing required technical/legal-review signal: ${signal}`);
  }
}

const page = readFileSync("src/routes/privacy.tsx", "utf8");
for (const signal of ["privacyText", "usePrefs", "copy.cards.map"]) {
  if (!page.includes(signal)) {
    throw new Error(`Privacy route is missing expected implementation signal: ${signal}`);
  }
}

console.log("Privacy regression passed: EN/FR/NL copy, technical disclosures, and localized route wiring are present.");

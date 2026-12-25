import fs from "node:fs";

const shell = fs.readFileSync("src/components/shell.tsx", "utf8");
const styles = fs.readFileSync("src/styles.css", "utf8");
const lightLogo = fs.readFileSync("public/logo.svg", "utf8");
const darkLogo = fs.readFileSync("public/logo-dark.svg", "utf8");

for (const required of [
  'src="/logo.svg?v=3"',
  'src="/logo-dark.svg?v=3"',
  "brand-logo-light",
  "brand-logo-dark",
]) {
  if (!shell.includes(required)) throw new Error(`Header logo theme wiring missing: ${required}`);
}

for (const required of [
  ".brand-logo-dark { display:none; }",
  ".dark .brand-logo-light { display:none; }",
  ".dark .brand-logo-dark { display:block; }",
]) {
  if (!styles.includes(required)) throw new Error(`Dark-mode logo CSS missing: ${required}`);
}

if (!lightLogo.includes('fill="#0B2545">Peppol</tspan>')) throw new Error("Light logo wordmark contract changed unexpectedly.");
if (!darkLogo.includes('fill="#F4F1EB">Peppol</tspan>')) throw new Error("Dark logo must use a high-contrast Peppol wordmark.");
if (!darkLogo.includes('fill="#60A5FA">Suite</tspan>')) throw new Error("Dark logo must use the accessible blue Suite wordmark.");

console.log("LOGO THEME REGRESSION PASS");

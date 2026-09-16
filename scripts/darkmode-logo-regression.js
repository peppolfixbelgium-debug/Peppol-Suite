import fs from "node:fs";

const shell = fs.readFileSync("src/components/shell.tsx", "utf8");
const styles = fs.readFileSync("src/styles.css", "utf8");
const logo = fs.readFileSync("public/logo-dark.svg", "utf8");

for (const required of [
  'src="/logo.svg"',
  'src="/logo-dark.svg"',
  'className="brand-logo brand-logo-light"',
  'className="brand-logo brand-logo-dark"',
]) {
  if (!shell.includes(required)) throw new Error(`Missing dark-mode logo contract: ${required}`);
}
for (const required of [
  ".brand-logo-dark { display:none; }",
  ".dark .brand-logo-light { display:none; }",
  ".dark .brand-logo-dark { display:block; }",
]) {
  if (!styles.includes(required)) throw new Error(`Missing theme logo CSS contract: ${required}`);
}
if (!logo.includes('fill="#F4F1EB"')) throw new Error("Dark logo must use a light Peppol wordmark.");
if (!logo.includes('fill="#60A5FA"')) throw new Error("Dark logo must use a high-contrast Suite wordmark.");

console.log("DARKMODE LOGO REGRESSION PASS");

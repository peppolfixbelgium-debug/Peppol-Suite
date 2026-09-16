import fs from "node:fs";

const button = fs.readFileSync("src/components/ui/button.tsx", "utf8");
const converter = fs.readFileSync("src/routes/converter.tsx", "utf8");

if (!button.includes("inline-flex shrink-0 items-center")) {
  throw new Error("Button base class must prevent flex shrinking so compact/mobile action buttons remain visible.");
}
for (const required of [
  "copy_xml",
  "download_xml",
  "conversionReady",
  "onCopy",
  "onDownload",
  "disabled={!conversionReady}",
  "<Copy className=\"size-4\" />",
  "<Download className=\"size-4\" />",
]) {
  if (!converter.includes(required)) throw new Error(`Converter is missing XML action requirement: ${required}`);
}

console.log("MOBILE XML ACTIONS REGRESSION PASS");

import { existsSync, readFileSync } from "node:fs";

const shell = readFileSync("src/components/shell.tsx", "utf8");
if (!shell.includes('{ to: "/readiness", key: "nav_validate" }')) {
  throw new Error("Readiness route is not present in the global navigation.");
}
if (!shell.includes('item.to === "/readiness" ? "Readiness"')) {
  throw new Error("Readiness navigation label is not rendered explicitly.");
}
if (!existsSync("src/routes/readiness.tsx")) {
  throw new Error("Readiness Center route file is missing.");
}

console.log("Readiness navigation regression: PASS");

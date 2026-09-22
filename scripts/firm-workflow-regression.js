import fs from "node:fs";

const route = fs.readFileSync("src/routes/firm-workflow.tsx", "utf8");
const shell = fs.readFileSync("src/components/shell.tsx", "utf8");

const required = [
  ["firm workflow route", route.includes('createFileRoute("/firm-workflow")')],
  ["client switcher", route.includes('id="firm-client"') && route.includes("setSelected(event.target.value)")],
  ["client-scoped queue", route.includes("selected === \"all\" ? rows") && route.includes("row.customer === selectedClient?.name") && route.includes("row.supplier === selectedClient?.name")],
  ["review queue", route.includes("reviewRows") && route.includes("tx.queue")],
  ["usage visibility", route.includes("quota.bulkUsed") && route.includes("quota.bulkLimit")],
  ["account scoped data", route.includes("listConversions()") && route.includes("fetchQuota()")],
  ["shared account client metadata", route.includes("const storageKey = user ? `peppol-phase2-workspace:${user.id}` : null") && route.includes("JSON.parse(saved)") && route.includes("typeof item === \"string\"") && route.includes("setClients(next)")],
  ["mobile navigation", shell.includes('to: "/firm-workflow"') && shell.includes("navLabel")],
];

const failed = required.filter(([, ok]) => !ok);
if (failed.length) {
  throw new Error(`FIRM WORKFLOW REGRESSION FAILED: ${failed.map(([name]) => name).join(", ")}`);
}

console.log(`FIRM WORKFLOW REGRESSION PASS: ${required.length} workflow safeguards`);

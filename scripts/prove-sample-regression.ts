import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { extractInvoice } from "@/lib/peppol/extract";
import { SAMPLE_INVOICE_TEXT } from "@/lib/peppol/sample";
import { validateInvoice, validateUblXml } from "@/lib/peppol/validate";
import { buildUblXml } from "@/lib/peppol/xml";

// The hero "Prove" button must run this exact pipeline on the sample and
// only stamp PROVEN when it passes — so the sample must pass cleanly.
const data = extractInvoice(SAMPLE_INVOICE_TEXT);
const issues = [...validateInvoice(data).issues, ...validateUblXml(buildUblXml(data)).issues];
assert.deepEqual(issues.filter((i) => i.severity === "error"), [], "sample must have 0 blocking errors");

// Source invariants for the ChatGPT audit findings (2026-12-21).
const hero = readFileSync("src/components/invoice-fingerprint.tsx", "utf8");
assert.ok(hero.includes('import("@/lib/peppol/validate")'), "Prove lazy-loads the real validator");
assert.ok(hero.includes("validateUblXml(buildUblXml(data))"), "Prove validates the built UBL");
assert.ok(hero.includes('setPhase("flagged")'), "flagged sample gets no stamp");
assert.ok(hero.includes("Prove the sample invoice"), "button honestly names the sample");
assert.ok(!hero.includes("Prove this invoice"), "no claim to prove the demo card");
assert.ok(hero.includes("aria-valuemin={8}") && hero.includes("aria-valuemax={92}"), "slider ARIA matches clamp 8-92");
assert.ok(!hero.includes("splitRef.current = split"), "no ref write during render");
assert.ok(!/const \[split, setSplit\]/.test(hero), "seam position is not React state (no 60fps re-render)");
assert.ok(hero.includes('el.style.setProperty("--qf-split"'), "seam updates via CSS variable");
assert.ok(hero.includes("const onVis = () => syncRunning()"), "canvas restarts when tab becomes visible");
assert.ok(hero.includes("if (interacted.current) return;"), "intro sweep cancels on user interaction");
assert.ok(hero.includes("intersecting && !document.hidden"), "canvas runs only onscreen + visible");

const form = readFileSync("src/components/invoice-form.tsx", "utf8");
assert.ok(!form.includes("useEffect"), "invoice-form has no setState-in-effect");
const shell = readFileSync("src/components/shell.tsx", "utf8");
assert.ok(!shell.includes("setOpen(false); }, [pathname]"), "shell menus close by derivation, not effect");

console.log("PROVE SAMPLE PASS");

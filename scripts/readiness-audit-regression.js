import { readFileSync } from "node:fs";
const read=(p)=>readFileSync(new URL(`../${p}`,import.meta.url),"utf8");
const page=read("src/routes/readiness.tsx"), copy=read("src/lib/peppol/page-copy.ts"), center=read("src/components/readiness-center.tsx"), er=read("src/components/ereporting-readiness.tsx");
const checks=[
 ["early hero CTA to checker", page.includes('href="#readiness-check"') && page.indexOf('href="#readiness-check"') < page.indexOf('id="readiness-check"')],
 ["hero demo CTA + hint", page.includes("readiness_demo_hint") && copy.includes("no upload, no account")],
 ["checker before e-reporting", page.indexOf('id="readiness-check"') < page.indexOf("<EreportingReadiness")],
 ["e-reporting split heading EN/FR/NL", er.includes("Two sides, two reports") && er.includes("Deux parties") && er.includes("Twee partijen")],
 ["score meaning EN/FR/NL", center.includes("not a Peppol compliance guarantee") && center.includes("pas une garantie") && center.includes("geen garantie")],
 ["demo loaded banner", page.includes("readiness_demo_loaded") && copy.includes("sample data only")],
 ["demo free wording", copy.includes("Try the free demo invoice")],
];
let f=0; for(const [n,ok] of checks){console.log(`${ok?"PASS":"FAIL"} ${n}`); if(!ok)f++;}
if(f)process.exit(1); console.log(`readiness-audit: ${checks.length}/${checks.length} checks passed`);

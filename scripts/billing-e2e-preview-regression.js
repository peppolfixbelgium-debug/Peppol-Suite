import assert from "node:assert/strict";
import fs from "node:fs";

const read=(p)=>fs.readFileSync(new URL("../"+p, import.meta.url),"utf8");
const page=read("src/routes/billing-preview.tsx");

assert.match(page,/billing/i);
assert.match(page,/Stripe|stripe/i);
assert.match(page,/disabled|preview|sandbox/i);
assert.match(page,/annual|monthly/i);

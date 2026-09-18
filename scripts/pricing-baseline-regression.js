import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync("src/lib/peppol/pricing.ts", "utf8");

assert.ok(source.includes('currency: "EUR"'), "pricing must be denominated in EUR");

for (const [id, monthly, annual] of [
  ["pro", 14.9, 149],
  ["business", 44.9, 449],
]) {
  const tierStart = source.indexOf(`id: "${id}"`);
  assert.notEqual(tierStart, -1, `${id} tier must exist`);
  const nextTier = source.indexOf('id: "', tierStart + 1);
  const tierSource = source.slice(tierStart, nextTier === -1 ? undefined : nextTier);
  assert.ok(tierSource.includes(`price: ${monthly}`), `${id} monthly pricing must remain Founder-approved`);
  assert.ok(tierSource.includes(`annualPrice: ${annual}`), `${id} annual pricing must remain Founder-approved`);
}

assert.match(source, /annualDiscountPercent:\s*16\.7/, "paid annual discount must remain 16.7%");
assert.match(source, /id:\s*"free"[\s\S]*?price:\s*0[\s\S]*?annualPrice:\s*0[\s\S]*?invoices:\s*5/, "Free plan must remain 5 document units/month");
assert.match(source, /id:\s*"pro"[\s\S]*?invoices:\s*100[\s\S]*?bulk:\s*500/, "Pro entitlements must remain 100 standard and 500 bulk units/month");
assert.match(source, /id:\s*"business"[\s\S]*?invoices:\s*1000[\s\S]*?bulk:\s*10000/, "Business entitlements must remain 1,000 standard and 10,000 bulk units/month");

console.log("Pricing baseline regression suite: PASS");

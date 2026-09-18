import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const readme = readFileSync("README.md", "utf8");
const terms = readFileSync("src/routes/terms.tsx", "utf8");
const i18n = readFileSync("src/lib/peppol/i18n.ts", "utf8");

for (const [name, source] of [["README", readme], ["Terms", terms]]) {
  assert.match(
    source,
    /(?:not (?:a )?Peppol Access Point|does \*{0,2}not\*{0,2} operate (?:a )?(?:certified )?Peppol Access Point)/i,
    `${name} must disclaim Access Point operation`,
  );
  assert.match(
    source,
    /does(?: \*{0,2}not\*{0,2})? transmit|does \*{0,2}not\*{0,2} send|do \*{0,2}not\*{0,2} transmit/i,
    `${name} must state that Peppol Suite does not transmit invoices`,
  );
}

assert.match(i18n, /Peppol Access Point/, "English locale must name the Access Point boundary");
assert.match(i18n, /point d[’']accès Peppol|point d’accès Peppol/i, "French locale must name the Access Point boundary");
assert.match(i18n, /Peppol-toegangspunt/i, "Dutch locale must name the Access Point boundary");
assert.match(
  i18n,
  /nous n’envoyons pas|nous n'envoyons pas|versturen geen facturen|geen facturen over het Peppol-netwerk/i,
  "Localized copy must state that Peppol Suite does not transmit invoices",
);

const forbiddenClaims = [
  /certified\s+(?:Peppol\s+)?access\s+point/i,
  /we\s+(?:send|transmit)\s+invoices\s+(?:on|over)\s+the\s+Peppol\s+network/i,
  /guarantee(?:d)?\s+(?:legal|tax|accounting|acceptance|compliance)/i,
];

for (const pattern of forbiddenClaims) {
  assert.doesNotMatch(readme, pattern, "README contains an unsupported Peppol/legal claim");
  assert.doesNotMatch(terms, pattern, "Terms draft contains an unsupported Peppol/legal claim");
}

console.log("Peppol claim-boundary regression PASS");

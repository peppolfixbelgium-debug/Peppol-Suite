import assert from "node:assert/strict";
import fs from "node:fs";
const read = (p) => fs.readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const converter = read("src/routes/converter.tsx");
const form = read("src/components/invoice-form.tsx");
const styles = read("src/styles.css");
// Sample renders as structured paper, honestly labelled Source (not PDF/.txt).
assert.match(converter, /SampleInvoicePaper/);
assert.match(converter, /data-sample-paper/);
assert.match(converter, /Built-in sample invoice/);
assert.match(converter, /Facture d’exemple intégrée/);
assert.match(converter, /tabSource/);
assert.doesNotMatch(converter, /facture-exemple\.txt/);
// Medium/low fields are jump targets.
assert.match(form, /data-review-jump/);
assert.match(form, /jumpToField/);
assert.match(form, /review-jump-flash/);
assert.match(form, /Touchez un champ/);
// BIS badge after preparation, warning-aware, localized.
assert.match(converter, /data-bis-badge/);
assert.match(converter, /Peppol BIS Billing 3\.0 · checks passed/);
assert.match(converter, /contrôles réussis/);
assert.match(converter, /bisBadgeWarnings/);
assert.match(styles, /\.sample-paper \{/);
console.log("target10-sample regression ok");

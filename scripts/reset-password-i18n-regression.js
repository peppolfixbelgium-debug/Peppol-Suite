import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync("src/routes/reset-password.tsx", "utf8");

for (const phrase of [
  "Set a new password",
  "Définir un nouveau mot de passe",
  "Nieuw wachtwoord instellen",
  "Reset your password",
  "Réinitialiser votre mot de passe",
  "Wachtwoord opnieuw instellen",
  "Your password was reset. You can now sign in.",
  "Votre mot de passe a été réinitialisé. Vous pouvez maintenant vous connecter.",
  "Uw wachtwoord is opnieuw ingesteld. U kunt zich nu aanmelden.",
  "Send reset link",
  "Envoyer le lien de réinitialisation",
  "Resetlink versturen",
]) {
  assert.ok(source.includes(phrase), `Missing localized reset-password copy: ${phrase}`);
}

assert.match(source, /const text = copy\[lang\]/);
assert.match(source, /text\.newTitle/);
assert.match(source, /text\.resetTitle/);
assert.match(source, /text\.newSub/);
assert.match(source, /text\.resetSub/);
assert.match(source, /text\.resetDone/);
assert.match(source, /text\.linkSent/);
assert.doesNotMatch(source, />Set a new password<\/h1>/);
assert.doesNotMatch(source, />Reset your password<\/h1>/);
assert.doesNotMatch(source, />Send reset link<\/button>/);

console.log("RESET PASSWORD I18N PASS");

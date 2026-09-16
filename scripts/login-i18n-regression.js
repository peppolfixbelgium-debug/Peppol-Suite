import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync("src/routes/login.tsx", "utf8");

for (const phrase of [
  "Continue with Google",
  "Continuer avec Google",
  "Doorgaan met Google",
  "Continue with Microsoft",
  "Continuer avec Microsoft",
  "Doorgaan met Microsoft",
  "Forgot password?",
  "Mot de passe oublié ?",
  "Wachtwoord vergeten?",
  "Account created. Check your email to verify your address, then sign in.",
  "Compte créé. Vérifiez votre e-mail pour confirmer votre adresse, puis connectez-vous.",
  "Account aangemaakt. Controleer je e-mail om je adres te verifiëren en meld je daarna aan.",
]) {
  assert.match(source, new RegExp(phrase.replace(/[.*+?^${}()|[\\]\\]/g, "\\$&")));
}

assert.match(source, /authCopy\[lang\]\.google/);
assert.match(source, /authCopy\[lang\]\.microsoft/);
assert.match(source, /authCopy\[lang\]\.forgot/);
assert.match(source, /authCopy\[lang\]\.serverSide/);
assert.doesNotMatch(source, />Continue with Google</);
assert.doesNotMatch(source, />Continue with Microsoft</);
assert.doesNotMatch(source, />Forgot password\?</);
assert.doesNotMatch(source, />Authentication is handled server-side\./);

console.log("LOGIN I18N PASS");

// Reversible feature flags.
//
// SHOW_COMMAND_CENTER: when false, the admin-only Command Center is
// hidden everywhere — no nav links in the shell (desktop "More" menu
// and mobile menu) and the /command-center route renders a generic
// "not available" page instead of the board. No Command Center code
// is deleted. To re-enable it, flip this one value to true (and update
// scripts/command-center-hidden-regression.js, which guards the
// hidden state).
//
// Typed as boolean (not the literal false) so TypeScript and the
// bundler do not narrow/dead-code-eliminate the gated code paths.
export const SHOW_COMMAND_CENTER: boolean = false;

# Peppol Suite — Internal CRM MVP

Status: implementation brief for Issue #123. Internal admin tool only; not a customer-facing CRM offering.

## Product placement
Add a CRM section to the existing admin-only CEO Command Center. Keep the current command-center team/CI board intact. CRM should support Founder-led customer discovery and acquisition without introducing a paid third-party CRM.

## MVP screens
1. **Pipeline:** board and table views with Research, Qualified, Contact approved, Contacted, Discovery, Trial, Paid, and Lost stages.
2. **Lead record:** company, contact name, business email/phone (optional), website, segment, source URL/source note, stage, owner, notes, last activity, next follow-up date, created/updated timestamps.
3. **Activity timeline:** dated note, call, email, meeting, reply, trial started, or stage change.
4. **Follow-up queue:** overdue, due today, upcoming; sort by next action date.
5. **CEO metrics:** leads by stage, overdue follow-ups, discovery conversations, active trials, paying accounts. MRR must only be shown if backed by verified subscription data; do not infer it from a CRM stage.

## Suggested workflow
Research → Qualified → Contact approved → Contacted → Discovery → Trial → Paid. Lost can be selected from any stage. Require a reason when moving to Lost. A stage of Contact approved records internal approval only; it must not trigger an email or outreach automatically.

## Persistence and security requirements
- Use the existing Neon/Postgres database and established API/session patterns rather than browser localStorage for durable business contact data.
- Admin-only authorization must be checked in every server endpoint using the current session user role. Hiding a link is not authorization.
- Mutations must use the existing same-origin check, validate lengths/types/enums, and emit security/audit events.
- Use parameterized SQL. Escape/render notes as text; never inject user content as HTML.
- Add a migration for CRM leads and activities with foreign keys, indexes, timestamps and deletion behavior explicitly defined. Do not reuse customer conversion tables for CRM.
- Keep contact data limited to professional/business information. Store source and purpose; no sensitive personal data. Support deleting leads and their activity history.
- No automatic outbound, scraping, enrichment subscriptions, paid CRM, paid prospecting credits, or live payment changes.

## Regression and release gates
- Non-admin receives 403 from all CRM APIs, even if calling endpoints directly.
- Unauthenticated access receives 401.
- Same-origin mutation enforcement, input validation, stage validation and deletion behavior are tested.
- Verify no cross-account access and no contact data in public routes/logs.
- Add mandatory CI regression coverage; run typecheck, lint, build and the full CI suite.
- Keep changes in an isolated PR. Do not merge/deploy without exact-head CI and deployment evidence.

## Out of scope
Customer-facing CRM, email sending/sequences, automatic scraping, lead scoring based on sensitive data, third-party paid services, Stripe/live billing modifications, and automatic outbound.

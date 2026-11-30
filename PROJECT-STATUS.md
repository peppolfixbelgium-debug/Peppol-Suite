# Project Status — 30 November 2026

This file is the project delivery scorecard. It separates implementation from evidence of testing, deployment, acceptance and commercial readiness. A green deployment is not, by itself, a launch approval.

## Five delivery indicators

| Indicator | Status | Current evidence and gap |
|---|---|---|
| Development | GREEN | Production baseline includes PDF-to-UBL/Peppol-ready conversion, XML validation, bulk processing, authenticated history, quotas, EN/FR/NL and readiness guidance. Phase 2 accountant workflows remain isolated; CRM PR #124 is a specification, not implementation. |
| Testing | AMBER | Historical authenticated browser QA and regression work are recorded in `PROJECT-STATE.md`. The latest main commit `4cf817e` has a successful Vercel check, but a fresh complete acceptance pass against that exact commit is not recorded here. PR #138 remains draft and still needs visual QA. |
| Deployment | GREEN / VERIFY | Latest main commit has a successful Vercel deployment check. Verify the public production URL and exact deployed SHA during the next release review. |
| Acceptance | AMBER | Core invoice and conversion workflows have prior founder QA evidence. Accountant/firm workflows and real customer acceptance are not yet demonstrated. |
| Business readiness | HOLD — FOUNDER DECISION | **Do not register a company or make irreversible setup commitments yet.** Founder is not confident about registration and is considering a possible sale of the product/assets. No buyer outreach or sale representation is authorized. Preserve clean IP ownership, repo history, deployment documentation, customer/prospect evidence and a truthful product/architecture pack for either route. |

## Next actions

1. Keep company registration and paid commitments on hold.
2. Prepare a factual product and technical due-diligence pack, including dependencies, ownership, deployment, security, legal limitations and known gaps.
3. Separately assess whether a sale, licensing arrangement or continued ownership is preferable; do not contact buyers without explicit approval.
4. Keep product changes focused on stability and buyer/customer-relevant evidence rather than adding speculative features.
5. Refresh exact-SHA production smoke-test evidence before describing the product as launch-ready.

## Locked product boundary

Peppol Suite prepares Peppol-ready UBL output for use through the customer's own Access Point. It is not a certified Peppol Access Point and does not transmit invoices over the Peppol network.
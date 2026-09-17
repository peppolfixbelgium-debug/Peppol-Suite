# Peppol Suite — Launch Legal/GDPR Review Checklist

> Internal preparation artifact. This checklist is not legal advice and does not constitute legal/compliance approval.

## 1. Product/data facts to confirm
- [ ] Identify categories of personal/business data processed by the product.
- [ ] Confirm authentication/account data fields and operational logging fields.
- [ ] Confirm uploaded invoice/XML/document data flows, storage locations, access controls, and deletion behavior.
- [ ] Confirm subprocessors and infrastructure providers actually used in production.
- [ ] Confirm whether any data is transferred outside the EEA and document the mechanism, if applicable.
- [ ] Confirm retention periods from implemented behavior/configuration; do not rely on marketing copy.
- [ ] Confirm customer export/delete/access workflows and whether any manual support path exists.

## 2. Public legal documents
- [ ] Privacy notice reviewed against actual product behavior and current provider list.
- [ ] Terms of Service reviewed for product scope, account responsibilities, acceptable use, limitations, and termination.
- [ ] Cookie/tracking notice reviewed against actual cookies, analytics, and consent behavior.
- [ ] DPA/data-processing terms reviewed for controller/processor roles and required contractual terms.
- [ ] Contact/legal-entity details verified against the final operating entity before publication.

## 3. Peppol/e-invoicing claims
- [ ] Verify all public wording distinguishes UI validation/conversion assistance from regulated/legal certification.
- [ ] Verify no unsupported claim of Access Point delivery, network participation, accreditation, or guaranteed compliance.
- [ ] Verify product descriptions do not imply that generated output is automatically legally sufficient for every jurisdiction/customer use case.

## 4. Security/privacy controls to evidence
- [ ] Authentication and authorization behavior reviewed.
- [ ] Admin/Founder test access is isolated from ordinary customer entitlements.
- [ ] Production secrets are not committed to the repository.
- [ ] Error/logging behavior reviewed for accidental sensitive-data disclosure.
- [ ] File/document access boundaries reviewed.
- [ ] Backup/recovery and deletion implications reviewed where applicable.

## 5. Professional review sign-off
- [ ] Belgian/EU privacy counsel or qualified professional reviewed the Privacy Notice.
- [ ] Qualified professional reviewed Terms of Service.
- [ ] Qualified professional reviewed DPA/controller-processor position.
- [ ] Qualified professional reviewed cookie/consent position where applicable.
- [ ] Qualified professional confirmed any required records, notices, or contractual clauses before commercial launch.

## 6. Evidence package
Record links/commit SHAs, dates, and reviewer identity for each completed review item. Do not mark professional-review items complete based solely on engineering implementation.

**Launch rule:** engineering may prepare evidence and factual mappings; legal/compliance approval remains a professional-review gate.
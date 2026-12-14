# Regulatory Requirements Matrix (UPFSDA & DPCO 2013)

> **Important Notice:** Before production deployment, obtain and review the original UPFSDA circular and subsequent amendments. This platform does not claim guaranteed regulatory compliance or government certification.

| Feature / Disclosure | Classification | Implementation Status | Notes |
| --- | --- | --- | --- |
| Public website without login | Reported Requirement | Implemented | `/`, `/drug-license`, `/pharmacists`, `/medicine-stock`, `/mandatory-disclosures`, `/contact` |
| Registered firm name, holder, Form 20/21 licences | Reported Requirement | Implemented | Multiple licences supported; unredacted PDFs hidden by default |
| Appointed pharmacist name, photo, UPPC reg. no. | Reported Requirement | Implemented | Consent recorded; no Aadhaar/PAN/residential address stored |
| Licensed premises address (UP, 6-digit PIN) | Reported Requirement | Implemented | Structured fields + Google Maps directions |
| Weekly medicine stock disclosure & IST timestamps | Reported Requirement | Implemented | Draft vs. published snapshots; real-time disclaimer shown |
| Hospital PTR, PTC, MRP price transparency (INR) | Verified / DPCO 2013 Ref | Implemented | Enabled for Hospital pharmacies; configurable for Retail |
| Bilingual Hindi & English interface | Product / Accessibility | Implemented | Cookie-persisted `EN / हिन्दी` switcher |
| Scannable QR code & A4/A5 counter poster | Reported Requirement | Implemented | PNG/SVG downloads + bilingual print poster |
| Configurable disclosure readiness checklist | Optional Product Feature | Implemented | Marked as self-assessment only, not government certification |
| Online ordering / carts / prescriptions / payments | Explicitly Excluded | Excluded | Not implemented per Section 22 & user instructions |

# Build a Production-Ready UPFSDA Pharmacy Website & Management Platform

Act as a senior full-stack developer, software architect, UI/UX designer and security engineer.

Build a production-ready, multi-tenant pharmacy website platform for **Kodees Labs**, designed to support the public disclosure requirements reported under the Uttar Pradesh Food Safety and Drug Administration (UPFSDA) directions issued in October 2026, referencing the Drugs (Prices Control) Order, 2013.

The platform must support both standalone retail medical stores and hospital-based pharmacies.

## 1. Technology Stack

- **Frontend:** Next.js, TypeScript, Tailwind CSS, Shadcn UI
- **Backend:** NestJS, REST APIs
- **Database:** PostgreSQL
- **ORM:** Prisma
- **Authentication:** JWT, refresh tokens, role-based access control
- **Background jobs:** Redis and BullMQ
- **File storage:** Cloudflare R2 or S3-compatible storage
- **Form validation:** React Hook Form and Zod
- **Data fetching:** TanStack Query
- **Internationalization:** next-intl
- **Excel/CSV processing:** ExcelJS and PapaParse
- **QR code generation:** qrcode
- **PDF generation:** Puppeteer
- **Deployment:** Docker, Nginx, Cloudflare and GitHub Actions

Use stable, compatible versions of all dependencies.

## 2. Application Architecture

Build three interconnected applications:

### A. Public Pharmacy Website

Every pharmacy receives an independent, publicly accessible website with its own branding and information.

Support:

- Custom domains
- Dedicated subdomains
- Pharmacy-specific branding
- Independent SEO metadata
- Hindi and English languages
- Mobile, tablet and desktop responsiveness
- Public access without registration or authentication

Example URLs:

- sharmamedical.example.com
- guptapharmacy.example.com
- sharmamedicalstore.in

### B. Pharmacy Admin Dashboard

Allow pharmacy owners and authorised staff to manage their website, licence details, pharmacist information and medicine inventory without technical knowledge.

### C. Kodees Labs Super Admin Dashboard

Allow the platform administrator to manage all registered pharmacies, domains, subscriptions, configurations, support requests and operational status.

Implement strict tenant-level data isolation.

## 3. Public Website Design

Create a modern, professional, trustworthy healthcare website.

Use:

- White backgrounds
- Medical green and blue accents
- Clean typography
- Accessible contrast
- Minimal animations
- Responsive layouts
- Clear information hierarchy
- Lightweight components
- Professional pharmacy-related icons

Avoid unnecessary gradients, oversized hero sections, excessive animations and distracting marketing elements.

The primary objective is public information accessibility.

### Navigation

- Home
- Drug Licence
- Pharmacist Details
- Medicine Stock
- Medicine Price List — where applicable
- Mandatory Disclosures
- Contact

## 4. Homepage

Display the following information prominently:

- Pharmacy logo
- Registered pharmacy name
- Pharmacy type
- Licensed premises address
- Contact number
- Opening hours
- Drug licence numbers
- Registered pharmacist information
- Latest stock publication date
- Quick access to medicine inventory
- Google Maps directions
- Language switcher

Include a prominent button:

**View Medicine Stock / दवाओं का स्टॉक देखें**

Create a dedicated mandatory disclosure section that is easily accessible from the homepage.

Do not require visitors to log in to view statutory information.

## 5. Drug Licence Disclosure

Create a dedicated page displaying:

- Registered firm name
- Drug licence holder's full name
- Drug licence number
- Licence form/type
- Licensed premises address

Support multiple drug licences for a single pharmacy.

Additional configurable fields:

- Form 20 licence
- Form 21 licence
- Other applicable licence forms
- Issuing authority
- Issue date
- Validity or retention-fee details, as applicable
- Licence document
- Licence status

Allow administrators to upload licence documents, but do not publish complete documents by default if they contain unnecessary personal information.

All information must be editable through the admin dashboard.

## 6. Registered Pharmacist Disclosure

Create professional pharmacist profile cards containing:

- Full name
- Recent photograph
- Pharmacy council registration number

Additional optional fields:

- Registration authority
- Professional qualification
- Designation
- Registration validity, where applicable
- Working hours
- Appointment status

Support multiple appointed pharmacists.

Record authorization for publishing pharmacist information and photographs.

Do not expose Aadhaar numbers, PAN numbers, residential addresses or other unnecessary personal information.

## 7. Licensed Premises Information

Display:

- Registered pharmacy name
- Shop or building number
- Street
- Locality
- City
- District
- State
- PIN code
- Complete licensed premises address

Additional features:

- Google Maps location
- Business phone number
- Business email
- Opening hours
- Directions button
- Store photographs

The licensed premises address must match the pharmacy's official licence records.

## 8. Medicine Stock Management

Create a publicly accessible medicine inventory page supporting weekly stock disclosure.

### Medicine data fields

Support the following fields:

- Medicine name
- Brand name
- Generic name
- Salt or composition
- Manufacturer
- Strength
- Dosage form
- Pack size
- Medicine category
- Available stock quantity
- Stock availability
- MRP
- Selling price
- Last updated date

Keep additional fields configurable according to pharmacy type and verified regulatory requirements.

### Public inventory functionality

- Search by medicine name
- Search by generic name or salt
- Search by manufacturer
- Category filters
- Availability filters
- Pagination
- Sorting
- Last stock update timestamp
- Downloadable published stock list
- Printable stock list
- Hindi and English interface

Support stock statuses:

- In Stock
- Low Stock
- Out of Stock
- Not Confirmed

Clearly indicate that published stock information may not reflect real-time availability.

Never generate fake inventory data or automatically change stock quantities without a valid data source.

## 9. Hospital Pharmacy Price Transparency

Introduce two pharmacy types:

1. Standalone Retail Pharmacy
2. Hospital-Based Pharmacy

For hospital-based pharmacies, enable an additional public price transparency module.

Support the following fields:

- Medicine brand name
- Generic medicine name
- Manufacturer or marketer
- Strength
- Pack size
- Price to Retailer (PTR)
- Price to Consumer (PTC)
- Maximum Retail Price (MRP)
- Last updated date

Example public table:

| Medicine      | Generic Name   | Manufacturer | PTR | PTC | MRP |
| ------------- | -------------- | ------------ | --: | --: | --: |
| Sample Tablet | Sample Generic | Demo Pharma  | ₹40 | ₹65 | ₹80 |

Clearly label demo data as illustrative and never publish it as actual pharmacy information.

All prices must use INR and clearly specify whether the price applies per unit, strip, bottle or pack.

Support:

- Searchable medicine price lists
- Excel and CSV uploads
- PDF downloads
- Printable price lists
- Price change history
- Public disclosure timestamps

Make PTR and PTC publication configurable for standalone retail pharmacies according to verified applicable requirements.

## 10. Weekly Inventory Update System

Build a reliable weekly stock publishing workflow.

The pharmacy owner must be able to:

- Add individual medicines
- Edit medicine details
- Update stock quantities
- Bulk upload inventory
- Import Excel and CSV files
- Download inventory templates
- Preview imported data
- Review validation errors
- Publish a weekly stock snapshot
- Confirm an unchanged inventory after reviewing it
- Access previous inventory snapshots

Implement draft and published inventory versions.

The public website must display only the latest successfully published inventory.

Display:

- Last stock publication date
- Last inventory review date
- Next recommended update date
- Stock freshness status

Use Asia/Kolkata timezone.

Create configurable reminders before the weekly update deadline.

Support email, dashboard and optional WhatsApp notifications.

Never automatically update the publication timestamp merely to make an outdated inventory appear current.

## 11. Bulk Inventory Import

Make inventory import extremely simple for non-technical pharmacy owners.

Support:

- CSV
- XLSX
- Common pharmacy billing software exports

Features:

- Downloadable sample templates
- Automatic column mapping
- Manual column mapping
- Duplicate medicine detection
- Invalid price detection
- Negative quantity validation
- Import preview
- Row-level validation errors
- Partial or complete import modes
- Inventory replacement and merge modes
- Import history
- Transactional publishing
- Rollback capability

Handle at least 50,000 medicine records per pharmacy using background processing, batching and appropriate database indexes.

Do not claim compatibility with specific billing software unless the integration has been tested.

## 12. QR Code and Counter Display

Generate a unique, scannable QR code for each pharmacy that redirects to its public website.

The pharmacy administrator must be able to download:

- High-resolution PNG QR code
- SVG QR code
- A4 printable counter poster
- A5 printable counter poster

The counter poster must include:

- Pharmacy name
- Pharmacy logo
- Public website URL in readable text
- QR code
- Instructions in Hindi and English

Example heading:

**दवाओं का स्टॉक एवं फार्मेसी की जानकारी देखने के लिए QR Code स्कैन करें।**

**Scan the QR code to view pharmacy details and medicine stock.**

Ensure QR codes remain functional when pharmacy website configurations change, using stable URLs and appropriate redirects.

## 13. Mandatory Disclosure Page

Create a dedicated public page titled:

**Mandatory Disclosures — अनिवार्य सार्वजनिक जानकारी**

Include:

- Registered pharmacy details
- Drug licence details
- Licence holder's name
- Licensed premises address
- Appointed pharmacist details and photographs
- Pharmacist registration numbers
- Latest published stock information
- Hospital medicine procurement and consumer prices, where applicable
- Last updated timestamps

Provide links to the relevant verified government instructions when available.

Include a clear declaration that the information is maintained by the pharmacy.

Do not display government logos, official approval badges or claims of government certification.

## 14. Pharmacy Admin Dashboard

Create a simple, mobile-friendly dashboard suitable for pharmacy owners with limited technical experience.

### Dashboard overview

- Total medicines
- Available medicines
- Out-of-stock medicines
- Last stock publication
- Next recommended stock update
- Registered pharmacists
- Licence information status
- Website status
- Disclosure completeness

### Sidebar navigation

- Overview
- Pharmacy Profile
- Drug Licences
- Pharmacists
- Medicine Inventory
- Price Management
- Bulk Import
- Weekly Updates
- QR Code
- Website Settings
- Disclosure Checklist
- Subscription
- Support

Support English and Hindi throughout the dashboard.

## 15. Disclosure Readiness Checklist

Build a configurable rules engine that checks whether the pharmacy has supplied the information required by the platform's current regulatory configuration.

Check:

- Pharmacy name provided
- Licence holder identified
- Drug licence details provided
- Licensed premises address provided
- Pharmacist name provided
- Pharmacist photograph uploaded
- Pharmacist registration number provided
- Stock inventory published
- Weekly stock update current
- Public website accessible
- QR code generated
- Counter display confirmed by owner
- PTR and PTC published for applicable hospital pharmacies

Use statuses:

- Complete
- Missing Information
- Update Required
- Not Applicable
- Verification Required

Generate a downloadable disclosure readiness report.

Do not describe this automated report as government certification or a legally binding compliance certificate.

Allow regulatory requirements to be updated without modifying the application code.

## 16. Kodees Labs Super Admin

Create a centralized administration dashboard.

Features:

- Create and onboard pharmacies
- Manage retail and hospital pharmacy types
- Manage tenant accounts
- Manage pharmacy administrators
- Configure subdomains and custom domains
- Activate or suspend accounts
- Monitor public website availability
- Monitor weekly stock publication status
- Manage subscription plans
- Track setup payments
- Manage renewals
- Manage support requests
- Send announcements
- View audit logs
- Configure disclosure requirements
- Manage website templates
- Export pharmacy reports

Support manual payment recording initially, with optional Razorpay integration for platform subscription payments.

## 17. Database Models

Design normalized Prisma models for:

- User
- Tenant
- Pharmacy
- PharmacyBranch
- DrugLicence
- Pharmacist
- PharmacistPublicationConsent
- Medicine
- Inventory
- InventorySnapshot
- InventorySnapshotItem
- MedicinePrice
- PriceHistory
- ImportJob
- Domain
- WebsiteSettings
- QRCode
- Subscription
- Payment
- RegulatoryRule
- DisclosureChecklist
- Notification
- AuditLog
- SupportTicket

Each pharmacy-specific entity must be associated with the correct tenant and licensed premises.

Use appropriate foreign keys, unique constraints, indexes and transactional operations.

Use decimal database types for financial values.

## 18. Security and Privacy

Implement:

- Secure authentication
- Role-based access control
- Tenant-level authorization
- Secure password hashing
- Refresh token rotation
- API rate limiting
- CSRF protection where applicable
- XSS prevention
- Input validation
- Secure file upload validation
- Signed URLs for private documents
- HTTPS
- Database backups
- Audit logging
- Secure environment variables
- Protection against cross-tenant data access

Roles:

- Super Admin
- Pharmacy Owner
- Pharmacy Manager
- Inventory Operator

Record all sensitive changes, including licence modifications, pharmacist changes, inventory publications and price updates.

Do not collect patient records, prescriptions or unnecessary personal data.

## 19. SEO and Performance

Implement:

- Server-side rendering
- Pharmacy-specific metadata
- Local business SEO
- Schema.org Pharmacy structured data
- Open Graph metadata
- Canonical URLs
- XML sitemap
- Robots.txt
- Optimized images
- Accessible navigation
- Lazy loading where appropriate
- Efficient database queries
- Public page caching with invalidation after publication

Target fast loading on low-end mobile devices and slow internet connections.

Ensure statutory information remains accessible without unnecessary JavaScript dependencies.

## 20. Subscription and Branding

Platform provider:

- Company: Kodees Labs
- Website: [https://kodeeslabs.com](https://kodeeslabs.com)
- Phone: +91 7390831340
- Email: [hello@kodeeslabs.com](mailto\:hello@kodeeslabs.com)
- Website setup starting from ₹3,499

Make setup fees, hosting fees, renewal fees and subscription plans configurable.

Display subtle footer branding:

**Developed and maintained by Kodees Labs**

Use the supplied official Kodees Labs logo without redesigning its appearance.

## 21. Testing and Acceptance Criteria

Implement unit, integration and end-to-end tests.

Verify that:

- Each pharmacy has an independently accessible public website.
- Public disclosure information requires no login.
- Multiple drug licences and pharmacists can be displayed.
- Stock inventory can be uploaded through Excel and CSV.
- Weekly publication timestamps are accurate.
- Hospital pharmacy price disclosures are publicly accessible.
- QR codes redirect to the correct website.
- Published inventory changes appear correctly.
- Failed imports do not corrupt existing published inventory.
- Unauthorized users cannot modify pharmacy data.
- One tenant cannot access another tenant's private data.
- Public websites work correctly on mobile devices.
- Hindi and English interfaces work correctly.
- Missing and outdated information is accurately flagged.

## 22. Implementation Instructions

- Build a fully functional application, not merely a UI prototype.
- Implement real backend APIs and database persistence.
- Do not create non-functional buttons or placeholder workflows.
- Use reusable, maintainable components.
- Follow clean architecture and SOLID principles.
- Implement proper loading, error and empty states.
- Include database migrations and clearly labelled development seed data.
- Include Docker-based deployment configuration.
- Include API documentation and setup instructions.
- Include pharmacy onboarding and administrator documentation.
- Create a regulatory requirements matrix distinguishing reported requirements, verified requirements and optional product features.

Do not implement online medicine ordering, prescription uploads, shopping carts, medicine delivery or patient payments in the initial version.

Before production deployment, obtain and review the original UPFSDA circular and subsequent amendments. Do not invent legal requirements or claim guaranteed regulatory compliance.

Deliver a secure, scalable and production-ready pharmacy information disclosure platform that Kodees Labs can commercially offer to retail and hospital pharmacies across Uttar Pradesh.

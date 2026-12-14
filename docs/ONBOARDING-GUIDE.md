# Pharmacy Onboarding & Administrator Guide

## 1. Onboarding a New Pharmacy (Super Admin)
1. Sign in at `/super-admin` (`superadmin@kodeeslabs.com`).
2. Fill the **Onboard New Pharmacy Tenant** form with:
   - Registered firm name, subdomain slug (e.g., `sharmamedical`), and type (`RETAIL` or `HOSPITAL`).
   - Licence holder name, UP address with 6-digit PIN code, and owner login credentials.
3. The platform automatically provisions the tenant, `WebsiteSettings`, primary subdomain (`<slug>.kodeeslabs.com`), and stable QR code.

## 2. Pharmacy Owner / Staff Weekly Workflow (`/admin`)
1. Sign in at `/admin`.
2. Verify **Pharmacy Profile**, **Drug Licences** (Form 20 / Form 21), and **Pharmacists** (with recorded publication consent; never enter Aadhaar/PAN/residential address).
3. Update stock via **Medicine Inventory** or **Bulk Import** (download the CSV/XLSX template, upload, preview validation errors, and commit to draft).
4. Open **Weekly Updates** (or click **Publish Weekly Snapshot** on Overview) to publish the draft inventory to the public website.
5. Print the **A4/A5 QR Counter Poster** from the **QR Code & Poster** tab and confirm physical placement under **Website Settings**.
6. Review **Disclosure Checklist** for self-assessment readiness.

## 3. Demo Credentials (Development Only)
- **Retail Owner (Lucknow):** `rajesh@sharmamedical.in` / `Sharma@2026`
- **Hospital Owner (Varanasi):** `admin@arogyahospital.in` / `Arogya@2026`
- **Super Admin (Kodees Labs):** `superadmin@kodeeslabs.com` / `Kodees@2026`

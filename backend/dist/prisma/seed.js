"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.seedDatabase = seedDatabase;
const client_1 = require("@prisma/client");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const prisma = new client_1.PrismaClient();
async function seedDatabase(client = prisma) {
    const existingTenants = await client.tenant.count();
    if (existingTenants > 0) {
        return;
    }
    const now = new Date();
    const twoDaysAgo = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000);
    const fiveDaysFromNow = new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000);
    const superAdminHash = bcryptjs_1.default.hashSync("Kodees@2026", 10);
    const retailOwnerHash = bcryptjs_1.default.hashSync("Sharma@2026", 10);
    const hospitalOwnerHash = bcryptjs_1.default.hashSync("Arogya@2026", 10);
    const rules = [
        {
            code: "PHARMACY_NAME",
            title: "Registered pharmacy name provided",
            titleHi: "पंजीकृत फार्मेसी का नाम दर्ज है",
            description: "Official firm name matching Drug Licence records.",
            appliesTo: "ALL",
            sortOrder: 1,
        },
        {
            code: "LICENCE_HOLDER",
            title: "Drug licence holder identified",
            titleHi: "ड्रग लाइसेंस धारक का नाम दर्ज है",
            description: "Full name of the authorised licence holder.",
            appliesTo: "ALL",
            sortOrder: 2,
        },
        {
            code: "DRUG_LICENCE_DETAILS",
            title: "Drug licence details provided (Form 20/21)",
            titleHi: "ड्रग लाइसेंस विवरण (फॉर्म 20/21) उपलब्ध है",
            description: "Valid Form 20, Form 21, or applicable retail/hospital licence numbers.",
            appliesTo: "ALL",
            sortOrder: 3,
        },
        {
            code: "PREMISES_ADDRESS",
            title: "Licensed premises address provided",
            titleHi: "लाइसेंस प्राप्त परिसर का पूरा पता दर्ज है",
            description: "Complete shop/building address in Uttar Pradesh with PIN code.",
            appliesTo: "ALL",
            sortOrder: 4,
        },
        {
            code: "PHARMACIST_NAME",
            title: "Registered pharmacist name provided",
            titleHi: "पंजीकृत फार्मासिस्ट का नाम दर्ज है",
            description: "At least one appointed registered pharmacist.",
            appliesTo: "ALL",
            sortOrder: 5,
        },
        {
            code: "PHARMACIST_PHOTO",
            title: "Pharmacist photograph uploaded with consent",
            titleHi: "फार्मासिस्ट की फोटो सहमति सहित अपलोड है",
            description: "Recent photograph with recorded publication consent.",
            appliesTo: "ALL",
            sortOrder: 6,
        },
        {
            code: "PHARMACIST_REG_NO",
            title: "Pharmacist council registration number provided",
            titleHi: "फार्मेसी काउंसिल पंजीकरण संख्या दर्ज है",
            description: "Uttar Pradesh Pharmacy Council registration number.",
            appliesTo: "ALL",
            sortOrder: 7,
        },
        {
            code: "STOCK_PUBLISHED",
            title: "Medicine stock inventory published",
            titleHi: "दवाओं का स्टॉक सार्वजनिक रूप से प्रकाशित है",
            description: "At least one published weekly inventory snapshot.",
            appliesTo: "ALL",
            sortOrder: 8,
        },
        {
            code: "WEEKLY_STOCK_CURRENT",
            title: "Weekly stock update current (within 7 days)",
            titleHi: "साप्ताहिक स्टॉक अपडेट अद्यतन है (7 दिनों के भीतर)",
            description: "Stock snapshot published or reviewed within the last 7 days (IST).",
            appliesTo: "ALL",
            sortOrder: 9,
        },
        {
            code: "PUBLIC_WEBSITE_ACTIVE",
            title: "Public website accessible without login",
            titleHi: "सार्वजनिक वेबसाइट बिना लॉगिन के उपलब्ध है",
            description: "Website is published and active for public visitors.",
            appliesTo: "ALL",
            sortOrder: 10,
        },
        {
            code: "QR_GENERATED",
            title: "Counter QR code generated",
            titleHi: "काउंटर QR कोड जनरेट किया गया है",
            description: "Unique scannable QR code linked to the public pharmacy website.",
            appliesTo: "ALL",
            sortOrder: 11,
        },
        {
            code: "COUNTER_DISPLAY_CONFIRMED",
            title: "Counter QR poster display confirmed by owner",
            titleHi: "काउंटर पर QR पोस्टर प्रदर्शन की पुष्टि की गई",
            description: "Owner has confirmed physical display of A4/A5 QR poster at pharmacy counter.",
            appliesTo: "ALL",
            sortOrder: 12,
        },
        {
            code: "HOSPITAL_PTR_PTC_PUBLISHED",
            title: "PTR and PTC published for hospital pharmacy",
            titleHi: "अस्पताल फार्मेसी के लिए PTR और PTC प्रकाशित है",
            description: "Price to Retailer (PTR), Price to Consumer (PTC), and MRP published in INR.",
            appliesTo: "HOSPITAL",
            sortOrder: 13,
        },
    ];
    for (const r of rules) {
        await client.regulatoryRule.create({ data: r });
    }
    await client.user.create({
        data: {
            id: "user_super_admin",
            email: "superadmin@kodeeslabs.com",
            name: "Kodees Labs Administrator",
            phone: "+91 7390831340",
            passwordHash: superAdminHash,
            role: "SUPER_ADMIN",
        },
    });
    const t1 = await client.tenant.create({
        data: {
            id: "tenant_sharma",
            name: "Sharma Medical & General Store",
            slug: "sharmamedical",
            status: "ACTIVE",
        },
    });
    await client.user.create({
        data: {
            id: "user_sharma_owner",
            tenantId: t1.id,
            email: "rajesh@sharmamedical.in",
            name: "Rajesh Kumar Sharma",
            phone: "+91 9839011223",
            passwordHash: retailOwnerHash,
            role: "PHARMACY_OWNER",
        },
    });
    const p1 = await client.pharmacy.create({
        data: {
            id: "pharm_sharma",
            tenantId: t1.id,
            slug: "sharmamedical",
            name: "Sharma Medical & General Store",
            nameHi: "शर्मा मेडिकल एवं जनरल स्टोर",
            pharmacyType: "RETAIL",
            licenceHolderName: "Rajesh Kumar Sharma",
            phone: "+91 9839011223",
            email: "contact@sharmamedical.in",
            openingHours: "Mon–Sun: 8:00 AM – 10:30 PM",
            openingHoursHi: "सोम–रवि: सुबह 8:00 – रात 10:30 बजे",
            shopBuildingNo: "Shop No. 14, Ground Floor",
            street: "Vidhan Sabha Marg",
            locality: "Hazratganj",
            city: "Lucknow",
            district: "Lucknow",
            state: "Uttar Pradesh",
            pinCode: "226001",
            fullAddress: "Shop No. 14, Ground Floor, Vidhan Sabha Marg, Hazratganj, Lucknow, Uttar Pradesh - 226001",
            fullAddressHi: "दुकान संख्या 14, भूतल, विधानसभा मार्ग, हज़रतगंज, लखनऊ, उत्तर प्रदेश - 226001",
            googleMapsUrl: "https://maps.google.com/?q=Hazratganj+Lucknow+Uttar+Pradesh+226001",
            latitude: 26.8467,
            longitude: 80.9462,
            storePhotoUrl: "/images/pharmacy-aisle.jpg",
            counterDisplayConfirmed: true,
            lastStockPublishedAt: twoDaysAgo,
            lastInventoryReviewedAt: twoDaysAgo,
            nextRecommendedUpdateAt: fiveDaysFromNow,
        },
    });
    await client.drugLicence.createMany({
        data: [
            {
                pharmacyId: p1.id,
                firmName: "Sharma Medical & General Store",
                holderName: "Rajesh Kumar Sharma",
                licenceNumber: "UP-LKO-20-2024-004182",
                formType: "Form 20 (Retail Sale - Schedule C/C1 Excluded)",
                issuingAuthority: "Assistant Commissioner (Drugs), Lucknow Division, UPFSDA",
                issueDate: "2022-04-15",
                validUntil: "2027-04-14",
                retentionFeeNote: "Retention fee paid up to April 2027 (e-Challan verified)",
                premisesAddress: "Shop No. 14, Ground Floor, Vidhan Sabha Marg, Hazratganj, Lucknow, UP - 226001",
                status: "ACTIVE",
                documentFileName: "form20-sharma-redacted.pdf",
                publishDocumentPublicly: false,
            },
            {
                pharmacyId: p1.id,
                firmName: "Sharma Medical & General Store",
                holderName: "Rajesh Kumar Sharma",
                licenceNumber: "UP-LKO-21-2024-004183",
                formType: "Form 21 (Retail Sale - Schedule C & C1 Biologicals)",
                issuingAuthority: "Assistant Commissioner (Drugs), Lucknow Division, UPFSDA",
                issueDate: "2022-04-15",
                validUntil: "2027-04-14",
                retentionFeeNote: "Retention fee paid up to April 2027",
                premisesAddress: "Shop No. 14, Ground Floor, Vidhan Sabha Marg, Hazratganj, Lucknow, UP - 226001",
                status: "ACTIVE",
                documentFileName: "form21-sharma-redacted.pdf",
                publishDocumentPublicly: false,
            },
        ],
    });
    const ph1 = await client.pharmacist.create({
        data: {
            pharmacyId: p1.id,
            fullName: "Anil Kumar Verma",
            fullNameHi: "अनिल कुमार वर्मा",
            photoUrl: "/images/pharmacist-consult.jpg",
            registrationNumber: "UPPC-48291",
            registrationAuthority: "Uttar Pradesh Pharmacy Council (UPPC)",
            qualification: "B.Pharm (AKTU Lucknow)",
            designation: "Chief Registered Pharmacist",
            registrationValidUntil: "2028-12-31",
            workingHours: "8:00 AM – 4:00 PM (Mon–Sat)",
            appointmentStatus: "ACTIVE",
            consent: {
                create: {
                    consentGranted: true,
                    consentPhotoGranted: true,
                    recordedBy: "Rajesh Kumar Sharma",
                },
            },
        },
    });
    await client.pharmacist.create({
        data: {
            pharmacyId: p1.id,
            fullName: "Priya Mishra",
            fullNameHi: "प्रिया मिश्रा",
            photoUrl: "/images/pharmacist-consult.jpg",
            registrationNumber: "UPPC-53914",
            registrationAuthority: "Uttar Pradesh Pharmacy Council (UPPC)",
            qualification: "D.Pharm (BTEUP)",
            designation: "Registered Pharmacist",
            registrationValidUntil: "2029-06-30",
            workingHours: "2:30 PM – 10:30 PM (Daily)",
            appointmentStatus: "ACTIVE",
            consent: {
                create: {
                    consentGranted: true,
                    consentPhotoGranted: true,
                    recordedBy: "Rajesh Kumar Sharma",
                },
            },
        },
    });
    const retailMeds = [
        ["Dolo 650 Tablet", "Dolo", "Paracetamol", "Paracetamol IP 650 mg", "Micro Labs Ltd", "650 mg", "Tablet", "15 Tablets / Strip", "Analgesic & Antipyretic", 140, "IN_STOCK", 33.76, 32.0],
        ["Augmentin 625 Duo Tablet", "Augmentin", "Amoxicillin + Clavulanic Acid", "Amoxicillin 500 mg + Clavulanic Acid 125 mg", "GlaxoSmithKline Pharmaceuticals", "625 mg", "Tablet", "10 Tablets / Strip", "Antibiotic", 42, "IN_STOCK", 223.15, 210.0],
        ["Pan-D Capsule PR", "Pan-D", "Pantoprazole + Domperidone", "Pantoprazole 40 mg + Domperidone 30 mg SR", "Alkem Laboratories Ltd", "40 mg / 30 mg", "Capsule", "15 Capsules / Strip", "Gastrointestinal", 85, "IN_STOCK", 210.0, 198.0],
        ["Telma 40 Tablet", "Telma", "Telmisartan", "Telmisartan IP 40 mg", "Glenmark Pharmaceuticals", "40 mg", "Tablet", "15 Tablets / Strip", "Cardiovascular", 64, "IN_STOCK", 198.0, 185.0],
        ["Glycomet-GP 1 Tablet", "Glycomet-GP", "Glimepiride + Metformin", "Glimepiride 1 mg + Metformin 500 mg SR", "USV Private Limited", "1 mg / 500 mg", "Tablet", "15 Tablets / Strip", "Diabetes Care", 12, "LOW_STOCK", 145.5, 138.0],
        ["Azithral 500 Tablet", "Azithral", "Azithromycin", "Azithromycin IP 500 mg", "Alembic Pharmaceuticals", "500 mg", "Tablet", "5 Tablets / Strip", "Antibiotic", 55, "IN_STOCK", 119.5, 114.0],
        ["Shelcal 500 Tablet", "Shelcal", "Calcium + Vitamin D3", "Elemental Calcium 500 mg + Vitamin D3 250 IU", "Torrent Pharmaceuticals", "500 mg", "Tablet", "15 Tablets / Strip", "Vitamins & Minerals", 90, "IN_STOCK", 144.3, 136.0],
        ["Montair LC Tablet", "Montair LC", "Montelukast + Levocetirizine", "Montelukast 10 mg + Levocetirizine 5 mg", "Cipla Ltd", "10 mg / 5 mg", "Tablet", "15 Tablets / Strip", "Respiratory", 0, "OUT_OF_STOCK", 242.0, 230.0],
        ["Mixtard 30/70 Penfill", "Mixtard", "Human Insulin", "Biphasic Isophane Insulin 100 IU/ml", "Novo Nordisk India", "100 IU/ml", "Injection Cartridge", "3 ml Cartridge", "Cold Chain / Insulin", 18, "IN_STOCK", 398.0, 385.0],
        ["Ascoril LS Syrup", "Ascoril LS", "Levosalbutamol + Ambroxol + Guaiphenesin", "Levosalbutamol 1 mg + Ambroxol 30 mg + Guaiphenesin 50 mg", "Glenmark Pharmaceuticals", "100 ml", "Syrup", "100 ml Bottle", "Respiratory", 28, "IN_STOCK", 126.0, 120.0],
        ["Allegra 120 Tablet", "Allegra", "Fexofenadine", "Fexofenadine Hydrochloride 120 mg", "Sanofi India Ltd", "120 mg", "Tablet", "10 Tablets / Strip", "Anti-Allergic", 9, "LOW_STOCK", 215.4, 205.0],
        ["ORS Electral Powder", "Electral", "Oral Rehydration Salts", "WHO Formula ORS 21.8 g", "FDC Limited", "21.8 g", "Sachet", "1 Sachet", "Hydration", 210, "IN_STOCK", 22.0, 22.0],
    ];
    const snap1 = await client.inventorySnapshot.create({
        data: {
            pharmacyId: p1.id,
            versionNumber: 1,
            status: "PUBLISHED",
            totalItems: retailMeds.length,
            inStockItems: retailMeds.filter((m) => m[10] !== "OUT_OF_STOCK").length,
            outOfStockItems: retailMeds.filter((m) => m[10] === "OUT_OF_STOCK").length,
            publishedBy: "Rajesh Kumar Sharma",
            notes: "Initial weekly UPFSDA disclosure snapshot (Demo Data)",
            publishedAt: twoDaysAgo,
        },
    });
    for (const m of retailMeds) {
        const med = await client.medicine.create({
            data: {
                pharmacyId: p1.id,
                medicineName: m[0],
                brandName: m[1],
                genericName: m[2],
                saltComposition: m[3],
                manufacturer: m[4],
                strength: m[5],
                dosageForm: m[6],
                packSize: m[7],
                category: m[8],
                isDemoData: true,
                inventory: {
                    create: {
                        pharmacyId: p1.id,
                        quantity: m[9],
                        availabilityStatus: m[10],
                        mrp: m[11],
                        sellingPrice: m[12],
                        isDraft: false,
                        lastUpdatedAt: twoDaysAgo,
                    },
                },
            },
        });
        await client.inventorySnapshotItem.create({
            data: {
                snapshotId: snap1.id,
                medicineId: med.id,
                medicineName: m[0],
                brandName: m[1],
                genericName: m[2],
                saltComposition: m[3],
                manufacturer: m[4],
                strength: m[5],
                dosageForm: m[6],
                packSize: m[7],
                category: m[8],
                quantity: m[9],
                availabilityStatus: m[10],
                mrp: m[11],
                sellingPrice: m[12],
            },
        });
    }
    await client.websiteSettings.create({
        data: {
            pharmacyId: p1.id,
            defaultLanguage: "en",
            showPtrPtcPublicly: false,
            seoTitle: "Sharma Medical & General Store — Lucknow | UPFSDA Public Disclosure",
            seoDescription: "Official UPFSDA medicine stock, drug licence, and registered pharmacist disclosure for Sharma Medical & General Store, Hazratganj, Lucknow.",
            isPublished: true,
        },
    });
    await client.domain.create({
        data: {
            pharmacyId: p1.id,
            domainName: "sharmamedical.kodeeslabs.com",
            domainType: "SUBDOMAIN",
            isPrimary: true,
        },
    });
    await client.qRCode.create({
        data: {
            pharmacyId: p1.id,
            targetUrl: "/?pharmacy=sharmamedical",
            stableCode: "sharmamedical",
        },
    });
    const t2 = await client.tenant.create({
        data: {
            id: "tenant_arogya",
            name: "Arogya Multispeciality Hospital Pharmacy",
            slug: "arogyahospital",
            status: "ACTIVE",
        },
    });
    await client.user.create({
        data: {
            id: "user_arogya_owner",
            tenantId: t2.id,
            email: "admin@arogyahospital.in",
            name: "Dr. Vivek Tripathi",
            phone: "+91 9415223344",
            passwordHash: hospitalOwnerHash,
            role: "PHARMACY_OWNER",
        },
    });
    const p2 = await client.pharmacy.create({
        data: {
            id: "pharm_arogya",
            tenantId: t2.id,
            slug: "arogyahospital",
            name: "Arogya Multispeciality Hospital Pharmacy",
            nameHi: "आरोग्य मल्टीस्पेशलिटी हॉस्पिटल फार्मेसी",
            pharmacyType: "HOSPITAL",
            licenceHolderName: "Arogya Healthcare Trust (Rep: Dr. Vivek Tripathi)",
            phone: "+91 9415223344",
            email: "pharmacy@arogyahospital.in",
            openingHours: "Open 24 Hours (Emergency & IPD/OPD)",
            openingHoursHi: "24 घंटे खुला (आपातकालीन एवं ओपीडी/आईपीडी)",
            shopBuildingNo: "Block A, Ground Floor, Hospital Campus",
            street: "Lanka–BHU Road",
            locality: "Lanka",
            city: "Varanasi",
            district: "Varanasi",
            state: "Uttar Pradesh",
            pinCode: "221005",
            fullAddress: "Block A, Ground Floor, Hospital Campus, Lanka–BHU Road, Varanasi, Uttar Pradesh - 221005",
            fullAddressHi: "ब्लॉक ए, भूतल, हॉस्पिटल परिसर, लंका-बीएचयू रोड, वाराणसी, उत्तर प्रदेश - 221005",
            googleMapsUrl: "https://maps.google.com/?q=Lanka+Varanasi+Uttar+Pradesh+221005",
            latitude: 25.2769,
            longitude: 82.9989,
            storePhotoUrl: "/images/cold-chain.jpg",
            counterDisplayConfirmed: true,
            lastStockPublishedAt: twoDaysAgo,
            lastInventoryReviewedAt: twoDaysAgo,
            nextRecommendedUpdateAt: fiveDaysFromNow,
        },
    });
    await client.drugLicence.createMany({
        data: [
            {
                pharmacyId: p2.id,
                firmName: "Arogya Multispeciality Hospital Pharmacy",
                holderName: "Arogya Healthcare Trust (Rep: Dr. Vivek Tripathi)",
                licenceNumber: "UP-VNS-20-2023-001920",
                formType: "Form 20 (Hospital Dispensing Pharmacy)",
                issuingAuthority: "Assistant Commissioner (Drugs), Varanasi Division, UPFSDA",
                issueDate: "2023-01-10",
                validUntil: "2028-01-09",
                retentionFeeNote: "Retention fee current",
                premisesAddress: "Block A, Ground Floor, Hospital Campus, Lanka–BHU Road, Varanasi, UP - 221005",
                status: "ACTIVE",
                documentFileName: "form20-arogya-redacted.pdf",
                publishDocumentPublicly: false,
            },
            {
                pharmacyId: p2.id,
                firmName: "Arogya Multispeciality Hospital Pharmacy",
                holderName: "Arogya Healthcare Trust (Rep: Dr. Vivek Tripathi)",
                licenceNumber: "UP-VNS-21-2023-001921",
                formType: "Form 21 (Schedule C & C1 Biologicals / Injectables)",
                issuingAuthority: "Assistant Commissioner (Drugs), Varanasi Division, UPFSDA",
                issueDate: "2023-01-10",
                validUntil: "2028-01-09",
                retentionFeeNote: "Cold-chain storage verified",
                premisesAddress: "Block A, Ground Floor, Hospital Campus, Lanka–BHU Road, Varanasi, UP - 221005",
                status: "ACTIVE",
                documentFileName: "form21-arogya-redacted.pdf",
                publishDocumentPublicly: false,
            },
        ],
    });
    await client.pharmacist.create({
        data: {
            pharmacyId: p2.id,
            fullName: "Suresh Chandra Pandey",
            fullNameHi: "सुरेश चंद्र पांडेय",
            photoUrl: "/images/pharmacist-consult.jpg",
            registrationNumber: "UPPC-39104",
            registrationAuthority: "Uttar Pradesh Pharmacy Council (UPPC)",
            qualification: "M.Pharm (BHU Varanasi)",
            designation: "Chief Hospital Pharmacist",
            registrationValidUntil: "2028-09-30",
            workingHours: "8:00 AM – 6:00 PM (Mon–Sat)",
            appointmentStatus: "ACTIVE",
            consent: {
                create: {
                    consentGranted: true,
                    consentPhotoGranted: true,
                    recordedBy: "Dr. Vivek Tripathi",
                },
            },
        },
    });
    const hospitalMeds = [
        ["Sample Tablet (Demo)", "Sample Brand", "Sample Generic", "Illustrative Composition 500 mg", "Demo Pharma Ltd", "500 mg", "Tablet", "10 Tablets / Strip", "Illustrative Demo", 100, "IN_STOCK", 40.0, 65.0, 80.0, "Strip"],
        ["Ceftriaxone 1g Injection", "Monocef 1g", "Ceftriaxone", "Ceftriaxone Sodium IP 1000 mg", "Aristo Pharmaceuticals", "1 g", "Injection Vial", "1 Vial + WFI", "Critical Care / Antibiotic", 240, "IN_STOCK", 34.5, 52.0, 68.4, "Vial"],
        ["Meropenem 1g Injection", "Meronem 1g", "Meropenem", "Meropenem Trihydrate IP 1000 mg", "AstraZeneca Pharma", "1 g", "Injection Vial", "1 Vial", "ICU / Antibiotic", 48, "IN_STOCK", 480.0, 720.0, 1085.0, "Vial"],
        ["Pantoprazole IV 40mg", "Pantocid IV", "Pantoprazole", "Pantoprazole Sodium 40 mg", "Sun Pharma", "40 mg", "Injection Vial", "1 Vial", "Gastrointestinal", 180, "IN_STOCK", 19.2, 32.0, 52.5, "Vial"],
        ["Enoxaparin 40mg Syringe", "Clexane 40", "Enoxaparin Sodium", "Enoxaparin Sodium IP 40 mg/0.4 ml", "Sanofi India", "40 mg/0.4 ml", "Prefilled Syringe", "1 Syringe", "Cardiology / Anticoagulant", 36, "IN_STOCK", 295.0, 390.0, 488.0, "Syringe"],
        ["Paracetamol 1000mg IV", "Kabimol IV", "Paracetamol", "Paracetamol Infusion 1000 mg/100 ml", "Fresenius Kabi", "1000 mg/100 ml", "IV Bottle", "100 ml Bottle", "Analgesic", 95, "IN_STOCK", 68.0, 110.0, 295.0, "Bottle"],
        ["Piperacillin Tazobactam 4.5g", "Piptaz 4.5g", "Piperacillin + Tazobactam", "Piperacillin 4 g + Tazobactam 0.5 g", "Cipla Ltd", "4.5 g", "Injection Vial", "1 Vial", "ICU / Antibiotic", 14, "LOW_STOCK", 185.0, 290.0, 490.0, "Vial"],
        ["Human Albumin 20%", "Alburel 20%", "Human Albumin", "Human Albumin Solution 20% 100 ml", "Reliance Life Sciences", "20% / 100 ml", "IV Bottle", "100 ml Bottle", "Cold Chain / Plasma", 8, "LOW_STOCK", 3450.0, 4200.0, 5150.0, "Bottle"],
        ["Ondansetron 4mg Injection", "Emeset 4mg", "Ondansetron", "Ondansetron Hydrochloride 2 mg/ml", "Cipla Ltd", "2 ml Ampoule", "Injection", "1 Ampoule", "Antiemetic", 310, "IN_STOCK", 6.5, 10.5, 14.2, "Ampoule"],
        ["Atorvastatin 20mg Tablet", "Atorva 20", "Atorvastatin", "Atorvastatin Calcium 20 mg", "Zydus Lifesciences", "20 mg", "Tablet", "15 Tablets / Strip", "Cardiovascular", 0, "OUT_OF_STOCK", 112.0, 148.0, 196.0, "Strip"],
    ];
    const snap2 = await client.inventorySnapshot.create({
        data: {
            pharmacyId: p2.id,
            versionNumber: 1,
            status: "PUBLISHED",
            totalItems: hospitalMeds.length,
            inStockItems: hospitalMeds.filter((m) => m[10] !== "OUT_OF_STOCK").length,
            outOfStockItems: hospitalMeds.filter((m) => m[10] === "OUT_OF_STOCK").length,
            publishedBy: "Dr. Vivek Tripathi",
            notes: "Initial hospital pharmacy stock & PTR/PTC disclosure (Illustrative Demo Data)",
            publishedAt: twoDaysAgo,
        },
    });
    for (const m of hospitalMeds) {
        const med = await client.medicine.create({
            data: {
                pharmacyId: p2.id,
                medicineName: m[0],
                brandName: m[1],
                genericName: m[2],
                saltComposition: m[3],
                manufacturer: m[4],
                strength: m[5],
                dosageForm: m[6],
                packSize: m[7],
                category: m[8],
                isDemoData: true,
                inventory: {
                    create: {
                        pharmacyId: p2.id,
                        quantity: m[9],
                        availabilityStatus: m[10],
                        mrp: m[13],
                        sellingPrice: m[12],
                        isDraft: false,
                        lastUpdatedAt: twoDaysAgo,
                    },
                },
                price: {
                    create: {
                        pharmacyId: p2.id,
                        unitType: m[14],
                        ptr: m[11],
                        ptc: m[12],
                        mrp: m[13],
                        isIllustrativeDemo: true,
                        lastUpdatedAt: twoDaysAgo,
                    },
                },
                priceHistory: {
                    create: {
                        pharmacyId: p2.id,
                        oldPtr: null,
                        newPtr: m[11],
                        oldPtc: null,
                        newPtc: m[12],
                        oldMrp: null,
                        newMrp: m[13],
                        changedBy: "Dr. Vivek Tripathi",
                        changedAt: twoDaysAgo,
                    },
                },
            },
        });
        await client.inventorySnapshotItem.create({
            data: {
                snapshotId: snap2.id,
                medicineId: med.id,
                medicineName: m[0],
                brandName: m[1],
                genericName: m[2],
                saltComposition: m[3],
                manufacturer: m[4],
                strength: m[5],
                dosageForm: m[6],
                packSize: m[7],
                category: m[8],
                quantity: m[9],
                availabilityStatus: m[10],
                mrp: m[13],
                sellingPrice: m[12],
            },
        });
    }
    await client.websiteSettings.create({
        data: {
            pharmacyId: p2.id,
            defaultLanguage: "en",
            showPtrPtcPublicly: true,
            seoTitle: "Arogya Hospital Pharmacy — Varanasi | UPFSDA Price & Stock Disclosure",
            seoDescription: "Hospital pharmacy PTR, PTC, MRP price transparency and weekly medicine stock disclosure for Arogya Multispeciality Hospital, Varanasi.",
            templateName: "hospital-transparency",
            isPublished: true,
        },
    });
    await client.domain.create({
        data: {
            pharmacyId: p2.id,
            domainName: "arogyahospital.kodeeslabs.com",
            domainType: "SUBDOMAIN",
            isPrimary: true,
        },
    });
    await client.qRCode.create({
        data: {
            pharmacyId: p2.id,
            targetUrl: "/?pharmacy=arogyahospital",
            stableCode: "arogyahospital",
        },
    });
    await client.notification.create({
        data: {
            pharmacyId: null,
            channel: "ANNOUNCEMENT",
            title: "UPFSDA Weekly Stock Reminder",
            message: "Please review and publish your weekly medicine stock snapshot before Sunday 8:00 PM IST.",
        },
    });
    await client.supportTicket.create({
        data: {
            tenantId: t1.id,
            subject: "Need custom domain SSL verification",
            message: "We pointed sharmamedicalstore.in A record to the platform IP. Please verify SSL.",
            priority: "NORMAL",
            status: "OPEN",
            createdBy: "rajesh@sharmamedical.in",
        },
    });
    await client.auditLog.create({
        data: {
            tenantId: t1.id,
            userId: "user_super_admin",
            userEmail: "superadmin@kodeeslabs.com",
            action: "SYSTEM_SEED",
            entityType: "Tenant",
            entityId: t1.id,
            detailsJson: JSON.stringify({ note: "Initial demo pharmacies seeded", pharmacistId: ph1.id }),
        },
    });
}
if (require.main === module) {
    seedDatabase()
        .then(() => {
        console.log("Seeded UPFSDA Pharmacy Platform database.");
    })
        .finally(async () => {
        await prisma.$disconnect();
    });
}
//# sourceMappingURL=seed.js.map
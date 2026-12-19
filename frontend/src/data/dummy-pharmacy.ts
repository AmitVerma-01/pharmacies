export interface DummyMedicine {
  id: string;
  medicineName: string;
  brandName: string;
  genericName: string;
  saltComposition: string;
  manufacturer: string;
  strength: string;
  dosageForm: string;
  packSize: string;
  category: string;
  quantity: number;
  availabilityStatus: "IN_STOCK" | "LOW_STOCK" | "OUT_OF_STOCK" | "NOT_CONFIRMED";
  mrp: number;
  sellingPrice: number;
}

const TWO_DAYS_AGO = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString();
const FIVE_DAYS_FROM_NOW = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString();

export const DUMMY_PHARMACY_CONTEXT = {
  pharmacy: {
    id: "pharm_sharma_dummy",
    slug: "sharmamedical",
    name: "Sharma Medical & General Store",
    nameHi: "शर्मा मेडिकल एवं जनरल स्टोर",
    pharmacyType: "RETAIL" as "RETAIL" | "HOSPITAL",
    licenceHolderName: "Rajesh Kumar Sharma",
    logoUrl: null,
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
    fullAddress:
      "Shop No. 14, Ground Floor, Vidhan Sabha Marg, Hazratganj, Lucknow, Uttar Pradesh - 226001",
    fullAddressHi:
      "दुकान संख्या 14, भूतल, विधानसभा मार्ग, हज़रतगंज, लखनऊ, उत्तर प्रदेश - 226001",
    googleMapsUrl: "https://maps.google.com/?q=Hazratganj+Lucknow+Uttar+Pradesh+226001",
    storePhotoUrl: "/images/pharmacy-aisle.jpg",
    counterDisplayConfirmed: true,
    lastStockPublishedAt: TWO_DAYS_AGO,
    lastInventoryReviewedAt: TWO_DAYS_AGO,
    nextRecommendedUpdateAt: FIVE_DAYS_FROM_NOW,
    freshness: {
      status: "CURRENT" as const,
      daysSinceUpdate: 2,
    },
  },
  settings: {
    defaultLanguage: "en" as "en" | "hi",
    primaryColor: "#0b1f3f",
    secondaryColor: "#e4682c",
    showPtrPtcPublicly: false,
    seoTitle: "Sharma Medical & General Store — Lucknow | UPFSDA Public Disclosure",
    seoDescription:
      "Official UPFSDA medicine stock, drug licence, and registered pharmacist disclosure for Sharma Medical & General Store, Hazratganj, Lucknow.",
    isPublished: true,
  },
  licences: [
    {
      id: "lic_20",
      firmName: "Sharma Medical & General Store",
      holderName: "Rajesh Kumar Sharma",
      licenceNumber: "UP-LKO-20-2024-004182",
      formType: "Form 20 (Retail Sale - Schedule C/C1 Excluded)",
      issuingAuthority: "Assistant Commissioner (Drugs), Lucknow Division, UPFSDA",
      issueDate: "2022-04-15",
      validUntil: "2027-04-14",
      retentionFeeNote: "Retention fee paid up to April 2027 (Demo Data)",
      premisesAddress:
        "Shop No. 14, Ground Floor, Vidhan Sabha Marg, Hazratganj, Lucknow, UP - 226001",
      status: "ACTIVE",
      documentFileName: null,
    },
    {
      id: "lic_21",
      firmName: "Sharma Medical & General Store",
      holderName: "Rajesh Kumar Sharma",
      licenceNumber: "UP-LKO-21-2024-004183",
      formType: "Form 21 (Retail Sale - Schedule C & C1 Biologicals)",
      issuingAuthority: "Assistant Commissioner (Drugs), Lucknow Division, UPFSDA",
      issueDate: "2022-04-15",
      validUntil: "2027-04-14",
      retentionFeeNote: "Retention fee paid up to April 2027",
      premisesAddress:
        "Shop No. 14, Ground Floor, Vidhan Sabha Marg, Hazratganj, Lucknow, UP - 226001",
      status: "ACTIVE",
      documentFileName: null,
    },
  ],
  pharmacists: [
    {
      id: "ph_1",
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
      consentGranted: true,
    },
    {
      id: "ph_2",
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
      consentGranted: true,
    },
  ],
  qrCode: {
    targetUrl: "/",
    stableCode: "sharmamedical",
  },
  allPharmacies: [
    {
      id: "pharm_sharma_dummy",
      slug: "sharmamedical",
      name: "Sharma Medical & General Store",
      nameHi: "शर्मा मेडिकल एवं जनरल स्टोर",
      pharmacyType: "RETAIL" as "RETAIL" | "HOSPITAL",
      city: "Lucknow",
    },
  ],
};

export const DUMMY_MEDICINES: DummyMedicine[] = [
  { id: "m1", medicineName: "Dolo 650 Tablet", brandName: "Dolo", genericName: "Paracetamol", saltComposition: "Paracetamol IP 650 mg", manufacturer: "Micro Labs Ltd", strength: "650 mg", dosageForm: "Tablet", packSize: "15 Tablets / Strip", category: "Analgesic & Antipyretic", quantity: 140, availabilityStatus: "IN_STOCK", mrp: 33.76, sellingPrice: 32.0 },
  { id: "m2", medicineName: "Augmentin 625 Duo Tablet", brandName: "Augmentin", genericName: "Amoxicillin + Clavulanic Acid", saltComposition: "Amoxicillin 500 mg + Clavulanic Acid 125 mg", manufacturer: "GlaxoSmithKline Pharmaceuticals", strength: "625 mg", dosageForm: "Tablet", packSize: "10 Tablets / Strip", category: "Antibiotic", quantity: 42, availabilityStatus: "IN_STOCK", mrp: 223.15, sellingPrice: 210.0 },
  { id: "m3", medicineName: "Pan-D Capsule PR", brandName: "Pan-D", genericName: "Pantoprazole + Domperidone", saltComposition: "Pantoprazole 40 mg + Domperidone 30 mg SR", manufacturer: "Alkem Laboratories Ltd", strength: "40 mg / 30 mg", dosageForm: "Capsule", packSize: "15 Capsules / Strip", category: "Gastrointestinal", quantity: 85, availabilityStatus: "IN_STOCK", mrp: 210.0, sellingPrice: 198.0 },
  { id: "m4", medicineName: "Telma 40 Tablet", brandName: "Telma", genericName: "Telmisartan", saltComposition: "Telmisartan IP 40 mg", manufacturer: "Glenmark Pharmaceuticals", strength: "40 mg", dosageForm: "Tablet", packSize: "15 Tablets / Strip", category: "Cardiovascular", quantity: 64, availabilityStatus: "IN_STOCK", mrp: 198.0, sellingPrice: 185.0 },
  { id: "m5", medicineName: "Glycomet-GP 1 Tablet", brandName: "Glycomet-GP", genericName: "Glimepiride + Metformin", saltComposition: "Glimepiride 1 mg + Metformin 500 mg SR", manufacturer: "USV Private Limited", strength: "1 mg / 500 mg", dosageForm: "Tablet", packSize: "15 Tablets / Strip", category: "Diabetes Care", quantity: 12, availabilityStatus: "LOW_STOCK", mrp: 145.5, sellingPrice: 138.0 },
  { id: "m6", medicineName: "Azithral 500 Tablet", brandName: "Azithral", genericName: "Azithromycin", saltComposition: "Azithromycin IP 500 mg", manufacturer: "Alembic Pharmaceuticals", strength: "500 mg", dosageForm: "Tablet", packSize: "5 Tablets / Strip", category: "Antibiotic", quantity: 55, availabilityStatus: "IN_STOCK", mrp: 119.5, sellingPrice: 114.0 },
  { id: "m7", medicineName: "Shelcal 500 Tablet", brandName: "Shelcal", genericName: "Calcium + Vitamin D3", saltComposition: "Elemental Calcium 500 mg + Vitamin D3 250 IU", manufacturer: "Torrent Pharmaceuticals", strength: "500 mg", dosageForm: "Tablet", packSize: "15 Tablets / Strip", category: "Vitamins & Minerals", quantity: 90, availabilityStatus: "IN_STOCK", mrp: 144.3, sellingPrice: 136.0 },
  { id: "m8", medicineName: "Montair LC Tablet", brandName: "Montair LC", genericName: "Montelukast + Levocetirizine", saltComposition: "Montelukast 10 mg + Levocetirizine 5 mg", manufacturer: "Cipla Ltd", strength: "10 mg / 5 mg", dosageForm: "Tablet", packSize: "15 Tablets / Strip", category: "Respiratory", quantity: 0, availabilityStatus: "OUT_OF_STOCK", mrp: 242.0, sellingPrice: 230.0 },
  { id: "m9", medicineName: "Mixtard 30/70 Penfill", brandName: "Mixtard", genericName: "Human Insulin", saltComposition: "Biphasic Isophane Insulin 100 IU/ml", manufacturer: "Novo Nordisk India", strength: "100 IU/ml", dosageForm: "Injection Cartridge", packSize: "3 ml Cartridge", category: "Cold Chain / Insulin", quantity: 18, availabilityStatus: "IN_STOCK", mrp: 398.0, sellingPrice: 385.0 },
  { id: "m10", medicineName: "Ascoril LS Syrup", brandName: "Ascoril LS", genericName: "Levosalbutamol + Ambroxol + Guaiphenesin", saltComposition: "Levosalbutamol 1 mg + Ambroxol 30 mg + Guaiphenesin 50 mg", manufacturer: "Glenmark Pharmaceuticals", strength: "100 ml", dosageForm: "Syrup", packSize: "100 ml Bottle", category: "Respiratory", quantity: 28, availabilityStatus: "IN_STOCK", mrp: 126.0, sellingPrice: 120.0 },
  { id: "m11", medicineName: "Allegra 120 Tablet", brandName: "Allegra", genericName: "Fexofenadine", saltComposition: "Fexofenadine Hydrochloride 120 mg", manufacturer: "Sanofi India Ltd", strength: "120 mg", dosageForm: "Tablet", packSize: "10 Tablets / Strip", category: "Anti-Allergic", quantity: 9, availabilityStatus: "LOW_STOCK", mrp: 215.4, sellingPrice: 205.0 },
  { id: "m12", medicineName: "ORS Electral Powder", brandName: "Electral", genericName: "Oral Rehydration Salts", saltComposition: "WHO Formula ORS 21.8 g", manufacturer: "FDC Limited", strength: "21.8 g", dosageForm: "Sachet", packSize: "1 Sachet", category: "Hydration", quantity: 210, availabilityStatus: "IN_STOCK", mrp: 22.0, sellingPrice: 22.0 },
  { id: "m13", medicineName: "Calpol 500 Tablet", brandName: "Calpol", genericName: "Paracetamol", saltComposition: "Paracetamol IP 500 mg", manufacturer: "GlaxoSmithKline", strength: "500 mg", dosageForm: "Tablet", packSize: "15 Tablets / Strip", category: "Analgesic & Antipyretic", quantity: 110, availabilityStatus: "IN_STOCK", mrp: 16.5, sellingPrice: 15.5 },
  { id: "m14", medicineName: "Ecosprin 75 Tablet", brandName: "Ecosprin", genericName: "Aspirin", saltComposition: "Aspirin IP 75 mg", manufacturer: "USV Private Limited", strength: "75 mg", dosageForm: "Tablet", packSize: "14 Tablets / Strip", category: "Cardiovascular", quantity: 95, availabilityStatus: "IN_STOCK", mrp: 5.4, sellingPrice: 5.0 },
  { id: "m15", medicineName: "Thyronorm 50mcg Tablet", brandName: "Thyronorm", genericName: "Levothyroxine", saltComposition: "Levothyroxine Sodium 50 mcg", manufacturer: "Abbott India", strength: "50 mcg", dosageForm: "Tablet", packSize: "120 Tablets / Bottle", category: "Endocrine", quantity: 34, availabilityStatus: "IN_STOCK", mrp: 189.0, sellingPrice: 180.0 },
];

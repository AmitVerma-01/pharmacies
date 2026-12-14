export interface CategoryItem {
  slug: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  bgColor: string;
  image: string;
  items: string[];
  note?: string;
}

export interface StoreLocation {
  id: string;
  city: string;
  state: string;
  eyebrow: string;
  address: string;
  hours: string;
  phone: string;
  image: string;
  mapUrl: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Categories", href: "/categories" },
  { label: "Locations", href: "/locations" },
  { label: "Prescriptions", href: "/prescriptions" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export const HERO_MARQUEE_CARDS = [
  {
    title: "Four neighbourhood stores",
    image: "/images/pharmacy-aisle.jpg",
    tilt: "-rotate-2",
  },
  {
    title: "Licensed pharmacists on hand",
    image: "/images/pharmacist-consult.jpg",
    tilt: "rotate-2",
  },
  {
    title: "Daily wellness essentials",
    image: "/images/daily-wellness.jpg",
    tilt: "-rotate-1",
  },
  {
    title: "Careful cold-chain handling",
    image: "/images/cold-chain.jpg",
    tilt: "rotate-2",
  },
  {
    title: "Family care, every stage",
    image: "/images/baby-mother.jpg",
    tilt: "-rotate-2",
  },
  {
    title: "Diabetes care tools",
    image: "/images/diabetes-care.jpg",
    tilt: "rotate-1",
  },
];

export const STATS = [
  {
    value: "15,000+",
    label: "Medicines and daily care essentials",
    boxed: false,
    muted: false,
  },
  {
    value: "4 Stores",
    label: "One consistent standard of care",
    boxed: true,
    muted: false,
  },
  {
    value: "98%*",
    label: "Prescription fulfilment rate",
    boxed: false,
    muted: true,
  },
];

export const CATEGORIES: CategoryItem[] = [
  {
    slug: "daily-wellness",
    title: "Daily Wellness",
    shortDescription:
      "Multivitamins & minerals, omega and fish oil, protein and nutrition, immunity essentials.",
    fullDescription:
      "Support everyday routines with vetted vitamins, minerals, omega fatty acids, and balanced nutritional supplements selected for daily clarity and consistency.",
    bgColor: "#e2f0fb",
    image: "/images/daily-wellness.jpg",
    items: [
      "Multivitamins & minerals",
      "Omega and fish oil",
      "Protein and nutrition",
      "Immunity essentials",
    ],
  },
  {
    slug: "prescription-drugs",
    title: "Prescription Drugs",
    shortDescription:
      "Prescription medicines, subject to valid prescription and applicable laws.",
    fullDescription:
      "Dispensed carefully by licensed pharmacists with clear dosing guidance, refill coordination, and strict verification against a valid prescription.",
    bgColor: "#fce7eb",
    image: "/images/prescription-drugs.jpg",
    items: [
      "Chronic care medications",
      "Acute & short-course prescriptions",
      "Temperature-sensitive biologics",
      "Pharmacist counselling & checks",
    ],
    note: "Dispensed strictly upon presentation and verification of a valid prescription in accordance with applicable regulations.",
  },
  {
    slug: "diabetes-care",
    title: "Diabetes Care",
    shortDescription:
      "Glucose meters, test strips, lancets, insulin storage accessories.",
    fullDescription:
      "Practical monitoring tools and daily diabetes management supplies, paired with pharmacist guidance on safe insulin storage and routine checks.",
    bgColor: "#e1f4eb",
    image: "/images/diabetes-care.jpg",
    items: [
      "Blood glucose meters",
      "Compatible test strips",
      "Sterile lancets & lancing devices",
      "Insulin cooling & storage accessories",
    ],
  },
  {
    slug: "surgical-and-equipment",
    title: "Surgical & Equipment",
    shortDescription:
      "Blood pressure monitors, braces, wraps, nebulizers, oximeters.",
    fullDescription:
      "Home diagnostic devices, orthopaedic supports, and respiratory equipment chosen for straightforward everyday use and dependable readings.",
    bgColor: "#ece7fa",
    image: "/images/surgical-equipment.jpg",
    items: [
      "Digital blood pressure monitors",
      "Orthopaedic braces & support wraps",
      "Nebulizers & respiratory masks",
      "Fingertip pulse oximeters",
    ],
  },
  {
    slug: "baby-and-mother-care",
    title: "Baby & Mother Care",
    shortDescription:
      "Infant feeding, prenatal vitamins, diapers, wipes.",
    fullDescription:
      "Gentle essentials for expectant mothers, newborns, and growing families, curated with mild formulations and trusted everyday staples.",
    bgColor: "#fce7eb",
    image: "/images/baby-mother.jpg",
    items: [
      "Infant feeding & formula essentials",
      "Prenatal & postnatal vitamins",
      "Gentle diapers & sensitive wipes",
      "Baby skin & bath care",
    ],
  },
  {
    slug: "natural-therapies",
    title: "Natural Therapies",
    shortDescription:
      "Herbal wellness and other permitted natural-care products.",
    fullDescription:
      "Thoughtfully sourced botanical extracts, herbal teas, and permitted natural-care remedies—with pharmacist guidance on potential interactions.",
    bgColor: "#e1f4eb",
    image: "/images/natural-therapies.jpg",
    items: [
      "Standardised herbal supplements",
      "Botanical wellness teas & tonics",
      "Essential oils & topical balms",
      "Permitted natural-care remedies",
    ],
  },
  {
    slug: "skin-and-personal-care",
    title: "Skin & Personal Care",
    shortDescription:
      "Face and body care, oral hygiene, bath, hair care.",
    fullDescription:
      "Dermatologist-trusted cleansers, barrier moisturisers, sun protection, and daily hygiene essentials suited to sensitive and everyday skin.",
    bgColor: "#e2f0fb",
    image: "/images/skin-personal-care.jpg",
    items: [
      "Gentle face & body cleansers",
      "Barrier moisturisers & SPF",
      "Oral hygiene & dental care",
      "Bath & scalp care essentials",
    ],
  },
  {
    slug: "elder-care-and-mobility",
    title: "Elder Care & Mobility",
    shortDescription:
      "Walkers, canes, pill organisers, compression wear.",
    fullDescription:
      "Supportive mobility aids, daily medication organisers, and comfort essentials designed to help older adults stay independent and safe at home.",
    bgColor: "#ece7fa",
    image: "/images/elder-care.jpg",
    items: [
      "Adjustable walkers & canes",
      "Weekly & daily pill organisers",
      "Graduated compression wear",
      "Home safety & comfort aids",
    ],
  },
];

export const WHY_CHOOSE_US = [
  {
    title: "Genuine products",
    description:
      "We aim to source products through appropriate authorised supply channels.",
  },
  {
    title: "Careful handling",
    description:
      "Products are stored and handled according to their requirements.",
  },
  {
    title: "Helpful advice",
    description:
      "Our pharmacy team can explain general medication information and direct clinical questions to a qualified professional.",
  },
  {
    title: "People-first service",
    description:
      "We listen, communicate clearly, and help you understand the next step.",
  },
];

export const LOCATIONS: StoreLocation[] = [
  {
    id: "austin",
    city: "Austin",
    state: "TX",
    eyebrow: "MEDIVANTA — Austin, TX",
    address: "2100 Guadalupe St, Austin, TX 78705, USA",
    hours: "8:00 AM–11:00 PM, Daily",
    phone: "+1 (512) 555-0147",
    image: "/images/austin.jpg",
    mapUrl: "https://maps.google.com/?q=2100+Guadalupe+St+Austin+TX+78705",
  },
  {
    id: "denver",
    city: "Denver",
    state: "CO",
    eyebrow: "MEDIVANTA — Denver, CO",
    address: "1450 Larimer St, Denver, CO 80202, USA",
    hours: "8:00 AM–11:00 PM, Daily",
    phone: "+1 (303) 555-0182",
    image: "/images/denver.jpg",
    mapUrl: "https://maps.google.com/?q=1450+Larimer+St+Denver+CO+80202",
  },
  {
    id: "portland",
    city: "Portland",
    state: "OR",
    eyebrow: "MEDIVANTA — Portland, OR",
    address: "915 SE Hawthorne Blvd, Portland, OR 97214, USA",
    hours: "9:00 AM–10:00 PM, Daily",
    phone: "+1 (503) 555-0164",
    image: "/images/portland.jpg",
    mapUrl: "https://maps.google.com/?q=915+SE+Hawthorne+Blvd+Portland+OR+97214",
  },
  {
    id: "nashville",
    city: "Nashville",
    state: "TN",
    eyebrow: "MEDIVANTA — Nashville, TN",
    address: "620 12th Ave S, Nashville, TN 37203, USA",
    hours: "9:00 AM–10:00 PM, Daily",
    phone: "+1 (615) 555-0193",
    image: "/images/nashville.jpg",
    mapUrl: "https://maps.google.com/?q=620+12th+Ave+S+Nashville+TN+37203",
  },
];

export const PRESCRIPTION_STEPS = [
  {
    step: "01",
    title: "Snap and send",
    description:
      "Share your prescription through our verified, secure submission channel or contact your nearest store.",
  },
  {
    step: "02",
    title: "We confirm stock",
    description:
      "Our pharmacy team reviews the request and confirms availability, price, and any next steps.",
  },
  {
    step: "03",
    title: "We prepare your order",
    description:
      "If approved and available, your order is prepared for collection.",
  },
  {
    step: "04",
    title: "Pick up with confidence",
    description: "Visit the store and follow the collection instructions.",
  },
];

export const TESTIMONIALS = [
  {
    quote: "“Friendly service and clear answers whenever I have a question.”",
    author: "Alex Morgan",
    role: "Demo Customer",
  },
  {
    quote: "“They explained the refill process and kept me informed.”",
    author: "Jamie Taylor",
    role: "Demo Customer",
  },
  {
    quote: "“Helpful team and a welcoming store.”",
    author: "Casey Reed",
    role: "Demo Customer",
  },
];

export const HOME_FAQS: FaqItem[] = [
  {
    id: "faq-availability",
    question: "Can I check product availability?",
    answer:
      "Yes. Contact your nearest store with the product name and strength where applicable.",
  },
  {
    id: "faq-refill",
    question: "Can I request a prescription refill?",
    answer:
      "You can contact the pharmacy or use its verified secure request channel. All requests are subject to review and applicable requirements.",
  },
  {
    id: "faq-pharmacist",
    question: "Can I speak with a pharmacist?",
    answer:
      "Contact your local store to ask about pharmacist availability.",
  },
  {
    id: "faq-delivery",
    question: "Do you offer delivery?",
    answer:
      "Delivery availability depends on location and product eligibility. Contact the store for details.",
  },
];

export const PRESCRIPTION_FAQS: FaqItem[] = [
  {
    id: "rx-time",
    question: "How long does it take?",
    answer:
      "Timing depends on prescription verification, stock, and any prescriber authorisation. The store will provide an estimate.",
  },
  {
    id: "rx-refill",
    question: "Can I request a refill?",
    answer:
      "Refill requests are subject to prescription validity, remaining refills, and applicable rules.",
  },
  {
    id: "rx-collect",
    question: "Can someone else collect it?",
    answer:
      "Collection requirements vary by jurisdiction and medicine. Ask the pharmacy in advance.",
  },
  {
    id: "rx-form",
    question: "Can I send a prescription through this general contact form?",
    answer:
      "No. Use only the verified secure channel provided by the pharmacy.",
  },
];

export const ABOUT_VALUES = [
  {
    title: "People first",
    description:
      "Every visit starts with listening carefully and taking the time to explain clearly.",
  },
  {
    title: "Clarity always",
    description:
      "Straightforward answers about dosages, storage, refills, and what to expect next.",
  },
  {
    title: "Responsible care",
    description:
      "Sourcing from authorised channels and maintaining strict temperature and handling standards.",
  },
  {
    title: "Dependable service",
    description:
      "Four neighbourhood stores sharing one consistent standard of care, seven days a week.",
  },
];

export const DRUG_LICENSE_DETAILS = [
  { label: "Legal Entity Name", value: "Medivanta Pharmacy Group LLC (Demo)" },
  { label: "Licence / Permit Number", value: "TX-PHM-048291 (Demo Placeholder)" },
  { label: "Licensing Regulator", value: "State Board of Pharmacy" },
  { label: "Registered Premises", value: "2100 Guadalupe St, Austin, TX 78705, USA" },
  { label: "Pharmacist-in-Charge", value: "Dr. Elena Vance, PharmD (Demo)" },
  { label: "Issue & Renewal Dates", value: "Issued Jan 2026 — Valid through Dec 2027" },
];

export const DRUG_LICENSE_STANDARDS = [
  "Authorised wholesale and manufacturer supply chain sourcing.",
  "Continuous cold-chain temperature monitoring (2–8°C) for refrigerated medicines.",
  "Licensed pharmacist review and counselling on prescription dispensing.",
  "Clear batch, expiry, and storage verification prior to customer handover.",
  "Strict compliance with state and federal dispensing regulations.",
];

export const PRIVACY_SECTIONS = [
  {
    num: "01",
    title: "Information we collect",
    body: "We may collect contact details you voluntarily provide—such as your name, email address, phone number, and inquiry subject—when you reach out to a Medivanta store or submit a general question.",
  },
  {
    num: "02",
    title: "How we use your information",
    body: "Your contact details are used solely to respond to your inquiry, confirm product availability, or direct you to the appropriate pharmacy team member.",
  },
  {
    num: "03",
    title: "Prescription & health information",
    body: "Do not submit sensitive prescription or clinical health records through general website contact forms. Prescription requests are handled exclusively through verified, secure pharmacy channels.",
  },
  {
    num: "04",
    title: "Data sharing & disclosure",
    body: "We do not sell personal information. Information is shared only as required to fulfil your request, coordinate with authorised healthcare providers when requested, or comply with applicable law.",
  },
  {
    num: "05",
    title: "Security & storage",
    body: "We maintain administrative, technical, and physical safeguards designed to protect information against unauthorised access, loss, or misuse.",
  },
  {
    num: "06",
    title: "Cookies & analytics",
    body: "Essential technical cookies may be used to ensure reliable site navigation and performance. We avoid intrusive cross-site tracking.",
  },
  {
    num: "07",
    title: "Your choices & rights",
    body: "You may request access to, correction of, or deletion of general contact information held by us, subject to statutory pharmacy recordkeeping requirements.",
  },
  {
    num: "08",
    title: "Updates to this policy",
    body: "We may update this Privacy Policy periodically to reflect operational or regulatory changes. The effective date at the top indicates the latest revision.",
  },
  {
    num: "09",
    title: "Contact for privacy questions",
    body: "If you have questions about this policy or how your information is handled, please email privacy@medivanta.example or contact your nearest Medivanta store.",
  },
];

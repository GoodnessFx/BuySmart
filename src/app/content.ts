export const SITE_URL = "https://www.buysmartprocurement.com";
export const BUSINESS_NAME = "BuySmart Procurement Limited";
export const WA_PHONE = "2348100130714";
export const PHONE_DISPLAY = "0810 013 0714";
export const EMAIL = "buysmartprocurementlimited@gmail.com";
export const ADDRESS_LINE_1 = "6 Bassey Street, Egbeda";
export const ADDRESS_LINE_2 = "Lagos 100276, Nigeria";
export const GOOGLE_MAPS_URL =
  "https://www.google.com/maps/search/?api=1&query=6+Bassey+Street+Egbeda+Lagos";
export const GOOGLE_PLACE_ID = "ChIJIby-K82ROxARJ3D_c-tPwNg";
export const GOOGLE_REVIEW_URL = "https://search.google.com/local/writereview?placeid=ChIJIby-K82ROxARJ3D_c-tPwNg";
export const WA_GREETING =
  "Hello BuySmart, I would like to request a quote for sourcing and shipping.";

export type RequestCentreItem = {
  title: string;
  description: string;
  href: string;
};

/** Public Google Form Share links. Private Edit links must never be added here. */
export const requestCentreItems: RequestCentreItem[] = [
  {
    title: "AC and Electronics",
    description: "Air conditioners, appliances, electronics, and accessories.",
    href: "https://docs.google.com/forms/d/e/1FAIpQLSfakRkuv_hLWve3EGT88oUrfZ6YlpOlkeogdKbsrTHr1frzLA/viewform",
  },
  {
    title: "Vehicles",
    description: "Cars, motorcycles, parts, and vehicle-related sourcing.",
    href: "https://docs.google.com/forms/d/e/1FAIpQLScZhSbUD3VSKhZ8Jk8imlpKVMC-8JV-wC_nOTtZoKi7gN1V2Q/viewform",
  },
  {
    title: "Hair and Beauty",
    description: "Hair, wigs, bundles, beauty products, and salon equipment.",
    href: "https://docs.google.com/forms/d/e/1FAIpQLSe-jjntSHKJP-tsMH3EfBW6yzoigALc5bxA17tkgdIfMTYXzw/viewform",
  },
  {
    title: "Engineering Equipment",
    description: "Industrial, workshop, construction, and technical equipment.",
    href: "https://docs.google.com/forms/d/e/1FAIpQLSciWwWhS9QtIVRlXDklkYI8HAG5hrZBl1n9eMw8IWVqeF69hw/viewform",
  },
  {
    title: "Gym Equipment",
    description: "Commercial and home fitness equipment sourcing requests.",
    href: "https://docs.google.com/forms/d/e/1FAIpQLSf1Th-KTATHXbOO7dOCfChT4TaM0pg1E7GpeydUsKi1cxaitg/viewform",
  },
  {
    title: "Corporate, Bulk and Other",
    description: "Business procurement, bulk orders, and anything not listed above.",
    href: "https://docs.google.com/forms/d/e/1FAIpQLSe3Lqd4hwQqDNYxq5jzM85G6_PlMxAKGSb0H9z_ExomHho-ww/viewform",
  },
  {
    title: "Complaint and Feedback",
    description: "Share feedback or register a complaint with the BuySmart team.",
    href: "https://docs.google.com/forms/d/e/1FAIpQLSdsYp_jkbQAZZ8z2zUv8CFo_LYuxTnVmFAyjisia0b4yZ_EYg/viewform",
  },
];

export type ServiceItem = {
  icon: string;
  title: string;
  description: string;
  note?: string;
};

export type FAQItem = {
  question: string;
  answer: string;
  category: "general" | "installment";
};

export type GalleryItem = {
  category: "Vehicles & Autos" | "Electronics & Appliances" | "Beauty & Hair" | "General Goods & Fashion";
  title: string;
  media: string;
  mediaType: "image" | "video";
  shippedFrom: string;
  timeline: string;
  caption: string;
  alt: string;
  preview?: boolean;
};

export type SocialLink = {
  name: string;
  url: string;
  enabled: boolean;
};

export const socialLinks: SocialLink[] = [
  { name: "LinkedIn", url: "https://linkedin.com/company/buysmartprocurementlimited", enabled: true },
  { name: "Facebook", url: "https://facebook.com/buysmartprocurementlimited", enabled: true },
  { name: "Instagram", url: "https://instagram.com/buysmartprocurementltd", enabled: true },
  { name: "WhatsApp", url: `https://wa.me/${WA_PHONE}`, enabled: true },
];

export const analyticsConfig = {
  ga4Id: "",
  metaPixelId: "",
  tikTokPixelId: "",
  searchConsoleVerification: "",
  newsletterProvider: "Brevo",
  newsletterAction: "",
};

export const services: ServiceItem[] = [
  {
    icon: "search",
    title: "Strategic Sourcing",
    description:
      "We find the right suppliers and products to match your specifications, budget, and delivery goals — locally and internationally.",
  },
  {
    icon: "shield",
    title: "Supplier Verification and Audits",
    description:
      "We vet suppliers for legitimacy, track record, and quality standards before you commit funds or place large orders.",
  },
  {
    icon: "inspection",
    title: "Quality Inspection",
    description:
      "We check goods before shipment to confirm quantity, specs, packaging, and overall quality match what was agreed.",
  },
  {
    icon: "briefcase",
    title: "Procurement for Businesses, Hotels, and Companies",
    description:
      "Ongoing sourcing and supply support for organizations with recurring procurement needs — inventory, equipment, and operational supplies.",
  },
  {
    icon: "truck",
    title: "Logistics Coordination",
    description:
      "We coordinate shipping, customs, and delivery from supplier to destination — including handoff updates and documentation support.",
  },
  {
    icon: "calendar",
    title: "Procurement Consulting",
    description:
      "We advise businesses on how to build or improve their sourcing and supply process — pricing, supplier strategy, and risk control.",
  },
  {
    icon: "file",
    title: "Import and Export Support",
    description:
      "We handle documentation and compliance requirements for cross-border movement so shipments clear properly and predictably.",
  },
  {
    icon: "factory",
    title: "China and Vietnam Sourcing",
    description:
      "Our strongest and most established sourcing region — ideal for clients specifically buying from China or Vietnam with on-ground coordination.",
  },
  {
    icon: "package",
    title: "Complete Procurement Solutions",
    description:
      "End-to-end sourcing, verification, inspection, and delivery handled for you — from first request to final handoff.",
  },
];

export const whyChoose = [
  "Verified Suppliers",
  "Transparent Pricing",
  "Product Inspection",
  "Reliable Shipping",
  "Professional Procurement",
  "Factory Prices",
  "Customer Support",
  "Door to Door Delivery",
];

export const audiences = [
  "Small Business Owners",
  "Bulk Buyers",
  "Personal Shoppers",
  "Personal Use",
  "Companies, Schools & Offices",
];

export const homeStats = [
  { label: "Source markets", value: "Worldwide (China & Vietnam strongest)" },
  { label: "Shipping modes", value: "Air and Sea" },
  { label: "Google rating", value: "5.0 stars" },
];

export const ratingHighlights = [
  "Over 15 years in procurement",
  "Verified suppliers before payment",
  "Air and sea freight options",
  "Door-to-door delivery across Nigeria",
  "Clear quotations and shipment updates",
];

export const orderSteps = [
  {
    title: "Step 1",
    heading: "Send us your product link or description.",
  },
  {
    title: "Step 2",
    heading: "We verify the supplier and send you a quotation.",
  },
  {
    title: "Step 3",
    heading: "Make payment for procurement and shipping.",
  },
  {
    title: "Step 4",
    heading: "We inspect and ship your goods.",
  },
  {
    title: "Step 5",
    heading: "Receive your order anywhere in Nigeria.",
  },
];

export const serviceFaqs = [
  {
    question: "How long does shipping take?",
    answer:
      "Air: approximately 10 to 15 working days. Sea: approximately 8 to 12 weeks.",
  },
  {
    question: "Can I buy one item?",
    answer: "Yes. Personal shopping is available.",
  },
  {
    question: "Do you inspect goods?",
    answer: "Yes. Inspection is available before shipment.",
  },
  {
    question: "Can I buy in bulk?",
    answer: "Yes. We specialize in wholesale procurement.",
  },
  {
    question: "Do you offer refunds?",
    answer:
      "Refunds are available where BuySmart fails to deliver the agreed specification due to our error.",
  },
  {
    question: "How are shipping fees calculated?",
    answer:
      "Shipping depends on weight, volume, product category, and destination.",
  },
  {
    question: "Can I pay in installments?",
    answer: "Yes. Selected products qualify for installment payments.",
  },
  {
    question: "Can every product be shipped?",
    answer:
      "Some restricted or prohibited items cannot be shipped. Contact us before ordering.",
  },
];

export const faqItems: FAQItem[] = [
  ...serviceFaqs.map((item) => ({ ...item, category: "general" as const })),
  {
    question: "What payment methods do you accept?",
    answer:
      "Payment options are confirmed at quotation stage and may include bank transfer and other agreed channels depending on the order.",
    category: "general",
  },
  {
    question: "Do you ship to states outside Lagos?",
    answer:
      "Yes. We can arrange delivery outside Lagos after arrival, depending on your final location and delivery plan.",
    category: "general",
  },
  {
    question: "What happens if my item arrives damaged?",
    answer:
      "Tell us immediately with clear photos and delivery details. If the damage is due to our error, we handle the resolution directly with you.",
    category: "general",
  },
  {
    question: "Is there a minimum order quantity?",
    answer:
      "No. Personal shopping allows single item orders, while business procurement supports larger wholesale quantities.",
    category: "general",
  },
  {
    question: "How do I track my order once it's shipped?",
    answer:
      "We share shipment updates through the agreed communication channel once your goods have been dispatched.",
    category: "general",
  },
  {
    question: "What currencies can I pay in?",
    answer:
      "Most customer payments are arranged in Naira. Supplier settlement can be handled in RMB where required.",
    category: "general",
  },
  {
    question: "What is the minimum deposit requirement?",
    answer:
      "Installment plans start from a minimum deposit of 50 percent. Some products may require a higher deposit before procurement begins.",
    category: "installment",
  },
  {
    question: "What is the late or missed payment policy?",
    answer:
      "Late or missed payments can pause procurement, release, or shipment until the outstanding balance is cleared. Repeated default may lead to cancellation and deduction of non recoverable costs.",
    category: "installment",
  },
  {
    question: "Are all products eligible for installment payments?",
    answer:
      "No. Eligibility depends on product type, supplier terms, order value, lead time, and risk level.",
    category: "installment",
  },
  {
    question: "Can I change the product after starting an installment plan?",
    answer:
      "Product changes are only possible before procurement begins and may affect price, deposit, and delivery timing.",
    category: "installment",
  },
  {
    question: "When is the final balance due?",
    answer:
      "The final balance must be paid before dispatch, release, or delivery unless BuySmart approves a written exception.",
    category: "installment",
  },
];

export const installmentPlans = [
  {
    title: "Hair installment plan",
    description:
      "Structured for wigs, bundles, frontals, and other approved hair products sourced through verified suppliers.",
    bullets: [
      "Suitable for personal buyers, salon owners, and resellers",
      "Minimum deposit starts from 50 percent",
      "Balance follows an agreed schedule before dispatch",
    ],
  },
  {
    title: "General goods installment plan",
    description:
      "Available for selected gadgets, beauty tools, fashion items, appliances, and other approved goods.",
    bullets: [
      "Every request is reviewed before approval",
      "Minimum deposit starts from 50 percent and may be higher for higher risk goods",
      "Final payment must be completed before shipment release",
    ],
  },
];

export const installmentEligibility = [
  "Your contact details and order details can be verified",
  "The product can be sourced from an approved supplier",
  "The minimum deposit requirement is met",
  "The payment schedule matches supplier lead time and shipping plan",
  "The item is not restricted, prohibited, perishable, or unusually high risk",
];

export const installmentSchedule = [
  {
    title: "Deposit",
    description:
      "Pay the agreed starting deposit so procurement or reservation can begin.",
  },
  {
    title: "Midway payment",
    description:
      "Pay the next agreed installment while the order is being processed, packed, or prepared for shipment.",
  },
  {
    title: "Final balance",
    description:
      "Clear the remaining balance before dispatch, warehouse release, or final delivery.",
  },
];

export const installmentPolicies = [
  {
    title: "Minimum deposit requirement",
    description:
      "The minimum deposit starts from 50 percent. Higher risk products may require a higher deposit before sourcing begins.",
  },
  {
    title: "Late or missed payment policy",
    description:
      "Late or missed payments can pause procurement, release, and shipping. Repeated default may lead to cancellation and deduction of non recoverable costs.",
  },
  {
    title: "Terms and conditions",
    description:
      "Every installment arrangement is confirmed before payment. Once procurement starts, approved specifications, supplier rules, and shipping timelines apply.",
  },
  {
    title: "Refund policy",
    description:
      "Refunds are reviewed after deducting supplier fees, exchange impact, logistics costs, and any other non recoverable commitments already made on the order.",
  },
];

export const shippingModes = [
  {
    title: "Air shipping",
    description:
      "Fast shipping for urgent, valuable, or lightweight items. Air works best when speed matters more than the lowest possible landed cost.",
    timeline: "Approximately 10 to 15 working days after shipment",
    bestFor: [
      "Hair products",
      "Phones and accessories",
      "Smaller electronics",
      "Urgent restock orders",
    ],
  },
  {
    title: "Sea shipping",
    description:
      "Ideal for bulky and heavy goods when lower shipping cost matters more than speed.",
    timeline: "Approximately 8 to 12 weeks depending on the shipping schedule",
    bestFor: [
      "Bulky appliances",
      "Heavy inventory",
      "Mixed wholesale cargo",
      "Lower-margin bulky stock",
    ],
  },
];

export const volumetricFormula =
  "Length × Width × Height in cm ÷ 5000 = Volumetric Weight in kg";

export const volumetricExample = {
  dimensions: "50cm × 40cm × 30cm",
  calculation: "50 × 40 × 30 ÷ 5000 = 12kg",
};

export const shippingNotes = [
  "Air and sea timelines begin after shipment, not after payment.",
  "Actual weight and volumetric weight are compared, and whichever is higher is billed.",
  "Customs duties may apply depending on product type, declared value, and regulatory requirements.",
  "Final shipping charges are confirmed after export packing, warehouse weighing, and product review.",
];

export const shippingPreparation = [
  "Confirm the exact product specification before payment",
  "Ask whether the item is more suitable for air or sea shipping",
  "Request inspection for custom, fragile, or high value items",
  "Understand that exchange rates and supplier pricing can change daily",
  "Share your preferred delivery location early so your quote is more accurate",
];

export const prohibitedItems = [
  "Lithium batteries and battery-powered devices without prior approval",
  "Flammable liquids, hazardous chemicals, and pressurized containers",
  "Counterfeit goods and trademark violating products",
  "Weapons, ammunition, and controlled security items",
  "Perishable goods without an approved handling plan",
  "Illegal drugs or any item restricted by origin-country or Nigerian law",
];

export const customsGuide = [
  "Customs duties are not the same for every item. They depend on product category, value, documentation, and current import rules.",
  "When duties apply, the customer is responsible for the government charges unless a written quote states otherwise.",
  "Products with higher declared values, regulated categories, or incomplete documentation are more likely to attract customs attention.",
];

export const galleryCategories: GalleryItem["category"][] = [
  "Vehicles & Autos",
  "Electronics & Appliances",
  "Beauty & Hair",
  "General Goods & Fashion",
];

export const galleryItems: GalleryItem[] = [
  {
    category: "Vehicles & Autos",
    title: "2024 Toyota Highlander procurement",
    media: "/media/projects/car-2024-toyota-highlander-project.jpeg",
    mediaType: "image",
    shippedFrom: "Global vehicle network",
    timeline: "Sea freight or express air options",
    caption:
      "Direct vehicle sourcing: 2024 Toyota Highlander verified, documented, and prepped for shipping to Nigeria.",
    alt: "2024 Toyota Highlander auto procurement project by BuySmart",
  },
  {
    category: "Vehicles & Autos",
    title: "Motorcycle & bike shipment inspection",
    media: "/media/projects/bike-autos-project-1.mp4",
    mediaType: "video",
    shippedFrom: "China manufacturing hub",
    timeline: "Sea freight consolidation",
    caption:
      "Factory dispatch and warehouse quality check for client commercial motorcycle batch.",
    alt: "Motorcycle auto procurement video proof",
  },
  {
    category: "Vehicles & Autos",
    title: "Motorcycle fleet verification clip",
    media: "/media/projects/bike-autos-project-2.mp4",
    mediaType: "video",
    shippedFrom: "China manufacturing hub",
    timeline: "Sea freight consolidation",
    caption:
      "Additional warehouse footage inspecting crated motorbikes before container stuffing.",
    alt: "Motorcycle procurement video proof clip 2",
  },
  {
    category: "Electronics & Appliances",
    title: "Air conditioner procurement & factory test",
    media: "/media/projects/electronic-ac-project.mp4",
    mediaType: "video",
    shippedFrom: "China verified supplier",
    timeline: "Air & sea freight options",
    caption:
      "Factory floor operational inspection of commercial air conditioning units before export.",
    alt: "Air conditioner electronic procurement video proof",
  },
  {
    category: "Electronics & Appliances",
    title: "65-inch smart TV order",
    media: "/media/Electronic 1.jpeg",
    mediaType: "image",
    shippedFrom: "China",
    timeline: "10 to 15 working days by air",
    caption:
      "TCL 65-inch television carton checked and labelled before dispatch from China.",
    alt: "BuySmart electronics shipment sourced from China",
  },
  {
    category: "Electronics & Appliances",
    title: "Bulk television shipment",
    media: "/media/Electronic 2.jpeg",
    mediaType: "image",
    shippedFrom: "China",
    timeline: "10 to 15 working days by air",
    caption:
      "Another electronics order shipped from China on an air-freight timeline for urgent delivery.",
    alt: "Consumer electronics import handled by BuySmart",
  },
  {
    category: "Electronics & Appliances",
    title: "Electronics cargo consolidation",
    media: "/media/Electronic 3.jpeg",
    mediaType: "image",
    shippedFrom: "China",
    timeline: "10 to 15 working days by air",
    caption:
      "Bulk electronics sourced through verified suppliers and moved on a fast delivery schedule.",
    alt: "Bulk electronics order imported by BuySmart",
  },
  {
    category: "Electronics & Appliances",
    title: "Television delivery proof",
    media: "/media/Electronic 4.mp4",
    mediaType: "video",
    shippedFrom: "China",
    timeline: "10 to 15 working days by air",
    caption:
      "Delivery proof clip showing completed electronics procurement and shipment handling.",
    alt: "Video proof of electronics delivery",
  },
  {
    category: "Electronics & Appliances",
    title: "TV warehouse inspection",
    media: "/media/Electronic Video 1.mp4",
    mediaType: "video",
    shippedFrom: "China",
    timeline: "10 to 15 working days by air",
    caption:
      "Real delivery media used as proof of completed electronics procurement and forwarding.",
    alt: "Electronics order proof video",
  },
  {
    category: "Electronics & Appliances",
    title: "Television cargo arrival",
    media: "/media/Electronic Video 2.mp4",
    mediaType: "video",
    shippedFrom: "China",
    timeline: "10 to 15 working days by air",
    caption:
      "Arrival and handoff proof from a real electronics shipment handled through BuySmart.",
    alt: "Electronics shipment arrival update video",
  },
  {
    category: "Electronics & Appliances",
    title: "Electronics handoff update",
    media: "/media/Electronic Video 3.mp4",
    mediaType: "video",
    shippedFrom: "China",
    timeline: "10 to 15 working days by air",
    caption:
      "Additional proof from a completed electronics order with delivery confirmation media.",
    alt: "Electronics cargo handoff video",
  },
  {
    category: "Beauty & Hair",
    title: "Hair extension quality & texture inspection",
    media: "/media/projects/hair-extension-beauty-project.mp4",
    mediaType: "video",
    shippedFrom: "China factory partner",
    timeline: "10 to 15 working days by air",
    caption:
      "Detailed hair extension inspection showing natural texture, thickness, and donor quality.",
    alt: "Hair extension beauty procurement video proof",
  },
  {
    category: "Beauty & Hair",
    title: "Premium human hair bundles package",
    media: "/media/projects/hair-beauty-project.jpeg",
    mediaType: "image",
    shippedFrom: "China factory partner",
    timeline: "Air freight express",
    caption:
      "Packaged bundles of virgin human hair sealed, labelled, and ready for dispatch.",
    alt: "Beauty and hair products procurement project by BuySmart",
  },
  {
    category: "General Goods & Fashion",
    title: "Fashion accessories & apparel batch 1",
    media: "/media/projects/fashion-items-project-1.jpeg",
    mediaType: "image",
    shippedFrom: "China wholesale market",
    timeline: "Air & sea freight",
    caption:
      "Curated fashion apparel and accessories verified for bulk reseller clients in Nigeria.",
    alt: "Fashion items procurement project by BuySmart",
  },
  {
    category: "General Goods & Fashion",
    title: "Fashion items order package 2",
    media: "/media/projects/fashion-items-project-2.jpeg",
    mediaType: "image",
    shippedFrom: "China wholesale market",
    timeline: "Air & sea freight",
    caption:
      "Additional apparel shipment batch inspected and packaged for international cargo.",
    alt: "Fashion accessories procurement batch 2",
  },
  {
    category: "General Goods & Fashion",
    title: "Wholesale customer goods shipment",
    media: "/media/projects/customer-goods-project.jpeg",
    mediaType: "image",
    shippedFrom: "Guangzhou warehouse",
    timeline: "Sea freight cargo consolidation",
    caption:
      "Consolidated cartons of general merchandise verified and tagged before container loading.",
    alt: "Customer goods procurement project",
  },
];

export const writtenTestimonials = [
  {
    name: "Verified customer",
    title: "Kitchen appliance order",
    quote:
      "Smooth communication, clear updates, and the item arrived exactly as discussed. The process felt professional from quote to delivery, and I always knew what stage the order was in.",
  },
  {
    name: "Wholesale buyer",
    title: "Repeat procurement",
    quote:
      "Supplier checks and inspection updates made a big difference. I could see what I was paying for before shipment moved, which made repeat ordering much easier.",
  },
  {
    name: "Personal shopping customer",
    title: "Single-item purchase",
    quote:
      "Even for one item, the support was direct and reliable. The delivery timeline was explained properly from the start, and the follow-up after delivery was solid.",
  },
];

export const successStories = [
  {
    title: "Electronics restock with faster turnaround",
    story:
      "A reseller needed electronics restocked quickly. BuySmart verified the supplier, confirmed product details, and moved the order by air so stock could turn faster.",
  },
  {
    title: "General goods shipment consolidated to reduce cost",
    story:
      "Multiple purchases from different suppliers were combined into one shipment. Consolidation helped reduce shipping cost while keeping the cargo organized and traceable.",
  },
  {
    title: "Single-item customer supported like a bulk buyer",
    story:
      "A personal shopping request still received supplier verification, quotation clarity, and delivery follow-through. The smaller order was handled with the same care as a wholesale shipment.",
  },
];

export const testimonialMedia: TestimonialMedia[] = [
  {
    title: "Customer review & baby products unboxing",
    image: "/media/projects/customer-reviews-baby-products-project.mp4",
    mediaType: "video",
    alt: "Customer review video and baby products order inspection",
  },
  {
    title: "WhatsApp review screenshot",
    image: "/media/Review 1.jpeg",
    mediaType: "image",
    alt: "Blurred WhatsApp review screenshot for BuySmart",
  },
  {
    title: "Customer delivery photo",
    image: "/media/Goods picture 11.jpeg",
    mediaType: "image",
    alt: "Customer delivery photo for a BuySmart shipment",
  },
  {
    title: "CAC registration certificate",
    image: "/media/BUYSMART CERTIFICATE OF REGISTRATION.jpeg",
    mediaType: "image",
    alt: "BuySmart CAC certificate of incorporation",
  },
];

export const nigerianStates = [
  "FCT Abuja",
  "Abia",
  "Adamawa",
  "Akwa Ibom",
  "Anambra",
  "Bauchi",
  "Bayelsa",
  "Benue",
  "Borno",
  "Cross River",
  "Delta",
  "Ebonyi",
  "Edo",
  "Ekiti",
  "Enugu",
  "Gombe",
  "Imo",
  "Jigawa",
  "Kaduna",
  "Kano",
  "Katsina",
  "Kebbi",
  "Kogi",
  "Kwara",
  "Lagos",
  "Nasarawa",
  "Niger",
  "Ogun",
  "Ondo",
  "Osun",
  "Oyo",
  "Plateau",
  "Rivers",
  "Sokoto",
  "Taraba",
  "Yobe",
  "Zamfara",
];

export function isLagos(state: string) {
  return state.toLowerCase() === "lagos";
}

export const estimatorConfig = {
  divisor: 5000,
  minimumChargeableWeight: 1,
  destinations: ["Lagos", "Outside Lagos"],
  rates: {
    air: {
      Lagos: { low: 9500, high: 12500 },
      "Outside Lagos": { low: 10500, high: 13800 },
    },
    sea: {
      Lagos: { low: 3500, high: 5200 },
      "Outside Lagos": { low: 4200, high: 6200 },
    },
  },
};

export const assistantFallback =
  "I can help with sourcing, shipping, inspections, installment plans, and order process questions. For specific quotes, account issues, complaints, or anything outside the published information, please continue on WhatsApp.";

export const footerConsent =
  "By subscribing, you agree to receive updates from BuySmart. You can unsubscribe anytime.";

export type AudienceProfile = {
  id: string;
  title: string;
  image: string;
  alt: string;
  tagline: string;
  summary: string;
  whatYouGet: string[];
  typicalOrder: string;
  bestMode: string;
};

/**
 * The buyer types BuySmart serves. Each one lives on its own page so the home
 * page stays short, and every card opens a full explanation with a clean photo.
 */
export const audienceProfiles: AudienceProfile[] = [
  {
    id: "small-business",
    title: "Small Business Owners",
    image: "/images/who-its-for/small-business-owner.webp",
    alt: "Small local shop with products on display, representing small business owners",
    tagline: "Restock your shop without travelling or guessing.",
    summary:
      "You run a shop, a stall, or an online store and you need stock that arrives on time and matches what you paid for. We find the supplier, confirm the exact product, and move it to Nigeria so you can keep selling instead of chasing orders.",
    whatYouGet: [
      "Supplier verification before any money leaves your account",
      "Factory-level pricing on repeat restocks",
      "Photo and video proof of your goods before they ship",
      "One consolidated shipment instead of many small costly ones",
    ],
    typicalOrder: "Cartons of fast-moving goods, accessories, and shop inventory",
    bestMode: "Air for urgent restocks, sea for planned bulk stock",
  },
  {
    id: "bulk-buyers",
    title: "Bulk Buyers",
    image: "/images/who-its-for/bulk-buyers.webp",
    alt: "Warehouse with stacked pallets and bulk goods for wholesale buyers",
    tagline: "Container-level buying with the paperwork handled.",
    summary:
      "You buy in volume and your margin depends on landed cost, not just unit price. We negotiate with factories, consolidate purchases, and plan freight so your total cost per unit stays predictable.",
    whatYouGet: [
      "Direct factory negotiation and sample confirmation",
      "Consolidation across suppliers to cut freight cost",
      "Export packing, documentation, and customs coordination",
      "Milestone updates from warehouse to Lagos handoff",
    ],
    typicalOrder: "Pallets, cartons, and container loads of general goods",
    bestMode: "Sea freight for the lowest landed cost per unit",
  },
  {
    id: "personal-shoppers",
    title: "Personal Shoppers",
    image: "/images/who-its-for/personal-shoppers.webp",
    alt: "Person browsing products on a smartphone while shopping",
    tagline: "Buy for other people with proof at every step.",
    summary:
      "You shop on behalf of friends, family, or customers who send you links and expect exactly what they saw online. We confirm the product, share inspection media, and keep every order traceable so you can answer your customers confidently.",
    whatYouGet: [
      "Link-by-link verification of what the supplier actually sells",
      "Clear per-item quotations you can forward to your customer",
      "Inspection photos before the goods leave the supplier",
      "Delivery updates you can share without chasing anyone",
    ],
    typicalOrder: "Mixed personal items, gadgets, fashion, and beauty products",
    bestMode: "Air freight for quick turnaround on individual orders",
  },
  {
    id: "personal-use",
    title: "Personal Use",
    image: "/images/who-its-for/personal-use.webp",
    alt: "Person shopping online from home in a comfortable living room setting",
    tagline: "One item is still a real order.",
    summary:
      "You want one thing for yourself — a phone, an appliance, a piece of furniture — and you do not want to lose money to a fake seller. A single-item request gets the same verification, quotation clarity, and delivery follow-through as a wholesale shipment.",
    whatYouGet: [
      "Honest advice on whether the item is worth importing",
      "A written quote covering product, freight, and clearing",
      "Guidance on air versus sea for your budget and timeline",
      "Door-to-door delivery anywhere in Nigeria",
    ],
    typicalOrder: "Single electronics, appliances, and household items",
    bestMode: "Air freight — most personal orders arrive in 10 to 15 working days",
  },
  {
    id: "companies-offices",
    title: "Companies, Schools & Offices",
    image: "/images/who-its-for/companies-offices.webp",
    alt: "Professionals in a conference room meeting, representing companies and offices",
    tagline: "Procurement your finance team can audit.",
    summary:
      "Your organisation buys equipment, furniture, and supplies on a schedule and needs documents that stand up to internal review. We supply official invoices, receipts, and a procurement trail for every order.",
    whatYouGet: [
      "Official invoices and receipts for every payment",
      "Recurring supply support for operational needs",
      "Specification matching before purchase orders are approved",
      "A single point of contact for the whole procurement cycle",
    ],
    typicalOrder: "Office equipment, electronics, furniture, and facility supplies",
    bestMode: "Sea for bulk fit-outs, air for urgent operational equipment",
  },
];

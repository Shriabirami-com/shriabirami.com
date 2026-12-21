/**
 * Shri Abirami Enterprises — Complete Product Catalog & Brand Metadata
 * Covers all 51 WooCommerce catalog items organized cleanly into 17 product families
 * plus expandable variant records for full-catalog browsing.
 */

window.ABIRAMI_SITE = {
  brandName: "Shri Abirami",
  legalName: "Shri Abirami Enterprises",
  establishedYear: 1996,
  gstin: "33ADJPR8628M1ZV",
  iso: {
    standard: "ISO 9001:2015",
    scope: "Manufacturing of Water Heater and Trading of Home Appliances",
    certNo: "QMS/25C4/1024",
    issueDate: "25-October-2024",
    expiryDate: "24-October-2027",
    body: "Quality Control Certification (UASL)"
  },
  contact: {
    phones: ["+91 99944 50500", "+91 98431 50500"],
    whatsappNumber: "919994450500",
    email: "support@shriabirami.com",
    factoryAddress: "Shri Abirami Enterprises, 5/2, 4th Cross, K.G. Layout, K.K. Pudur, Coimbatore - 641038, Tamil Nadu, India",
    returnAddress: "Shri Abirami Water Heaters, #20, Kubera Vinayagar Complex, N.R.G St, K.K. Pudur, Coimbatore - 641038, Tamil Nadu, India",
    facebook: "https://www.facebook.com/shriabiramiwaterheaters",
    instagram: "https://www.instagram.com/shriabiramiwaterheaters/"
  },
  assets: {
    logoHeader: "https://shriabirami.com/wp-content/uploads/2023/10/cropped-abi-logo-with-reee-PhotoRoom.png-PhotoRoom-300x116.png",
    logoHero: "https://shriabirami.com/wp-content/uploads/2023/09/cropped-abirami-logo.png",
    favicon: "https://shriabirami.com/wp-content/uploads/2023/09/cropped-cropped-abirami-logo-32x32.png",
    heroBanner1: "https://shriabirami.com/wp-content/uploads/2023/09/12.jpg",
    heroBanner2: "https://shriabirami.com/wp-content/uploads/2023/09/abi123-scaled.jpg",
    hotStar3LBanner: "https://shriabirami.com/wp-content/uploads/2023/09/619ZhkNq3kL.jpg",
    hotStar1LBanner: "https://shriabirami.com/wp-content/uploads/2021/04/amazon-1-scaled.jpg",
    carWasherBanner: "https://shriabirami.com/wp-content/uploads/2023/09/abi124-scaled.jpg"
  },
  shippingRates: {
    tn: { label: "Tamil Nadu", days: "2–3 working days", baseRate: 1000, carrier: "India Post / DTDC", note: "Direct dispatch from Coimbatore factory" },
    kerala: { label: "Kerala", days: "2–3 working days", baseRate: 1500, carrier: "India Post / DTDC", note: "Express regional courier" },
    other: { label: "Rest of India (Northern & Other States)", days: "5–6 working days", baseRate: 2000, carrier: "India Post / DTDC", note: "Pan-India insured dispatch" },
    bulk: { label: "B2B / Wholesale / Export", days: "Custom dispatch schedule", baseRate: 0, carrier: "Transport / Freight", note: "Custom wholesale freight & GST billing" }
  }
};

window.ABIRAMI_CATEGORIES = [
  { id: "all", label: "All Products", count: 51, description: "Complete appliance lineup across water heaters and pressure washers" },
  { id: "instant-water-heater", label: "Hot Star & SUN Storage/Instant", count: 4, description: "Premium 1L & 3L ABS shockproof geysers with 304 SS tanks" },
  { id: "reset-model", label: "Reset Model (1L / 3kW)", count: 8, description: "Instant running water heaters with manual reset thermostat" },
  { id: "switch-model", label: "Switch Model (1L / 3kW)", count: 8, description: "Instant running geysers with built-in ON/OFF control switch" },
  { id: "mcb-model", label: "MCB Model (1L / 3kW)", count: 8, description: "Equipped with integrated Miniature Circuit Breaker protection" },
  { id: "switch-mcb-model", label: "Switch & MCB Model (1L / 3kW)", count: 8, description: "Dual protection with ON/OFF switch + built-in MCB safety" },
  { id: "floating-water-heater-big", label: "Floating Heater – Big Size", count: 4, description: "2000W floating immersion heaters for large buckets & drums" },
  { id: "floating-water-heater-medium", label: "Floating Heater – Medium Size", count: 4, description: "2000W compact floating heaters with auto thermal cut-off" },
  { id: "bucket-water-heater", label: "Bucket Water Heater (20L)", count: 5, description: "20-litre portable heated bucket with 5A plug & auto thermostat" },
  { id: "car-washer", label: "Car Washer (WN-5000)", count: 1, description: "2000W 160-Bar high-pressure washer for vehicles & patios" },
  { id: "water-heater", label: "Configurable Water Heater", count: 1, description: "Mix and match any body color with Reset, Switch, MCB, or Dual safety" }
];

window.ABIRAMI_COLOR_HEX = {
  Blue: "#1E66D0",
  Green: "#168F6E",
  Red: "#D4322A",
  Yellow: "#E5A514",
  Metallic: "#7A828E",
  Grey: "#7A828E",
  White: "#F3F4F6",
  Mustard: "#D08D1E",
  Maroon: "#7A1F2B",
  "White & Grey": "#CBD5E1"
};

window.ABIRAMI_PRODUCTS = [
  {
    id: "hot-star-3l",
    sku: "ABH004",
    name: "Abirami Hot Star Electric Instant Water Heater – 3L",
    shortName: "Hot Star 3L Geyser",
    series: "Hot Star",
    category: "instant-water-heater",
    categoryLabel: "Hot Star & SUN Storage/Instant",
    subCategory: "3L Storage Instant",
    safetyLevel: "4-Level Safety",
    power: "3000W / 4500W",
    capacity: "3 Litres",
    voltage: "220–240V AC",
    pressure: "6.5 Bar",
    plugType: "16A Power Point",
    price: 3950,
    featured: true,
    badge: "Flagship 3L",
    tagline: "High-capacity 3L instant geyser with 4-level thermal & pressure safety.",
    description: "Engineered for Indian bathrooms and kitchens requiring fast, dependable hot water under high-rise pressure. Features a weldless inner tank, ISI nickel-coated copper heating element, capillary thermostat, and 4-layer safety protection housed in a rust and shock-proof ABS Italian-style body.",
    specs: {
      "Capacity": "3 Litres",
      "Heating Power": "3000W / 4500W",
      "Rated Pressure": "6.5 Bar (High-Rise Compatible)",
      "Inner Tank": "Weldless Heavy-Duty Tank",
      "Heating Element": "ISI Nickel-Coated Copper",
      "Outer Body": "Rust & Shock-Proof ABS",
      "Safety Systems": "Capillary Thermostat, Thermal Cut-Out, Pressure Release Valve, Fusible Plug",
      "Warranty": "2 Years Tank, 1 Year Element, 2 Years Comprehensive"
    },
    boxContents: [
      "1 × Abirami Hot Star 3L Instant Water Heater",
      "Wall mounting fasteners & bracket",
      "User manual & domestic warranty card"
    ],
    variants: [
      {
        id: "hot-star-3l-white-grey",
        color: "White & Grey",
        model: "Hot Star 3L",
        price: 3950,
        sku: "ABH004",
        image: "https://shriabirami.com/wp-content/uploads/2023/09/6.jpg",
        originalUrl: "https://shriabirami.com/product/abirami-hot-star-electric-instant-water-heater-3l/"
      }
    ],
    gallery: [
      "https://shriabirami.com/wp-content/uploads/2023/09/6.jpg",
      "https://shriabirami.com/wp-content/uploads/2023/09/619ZhkNq3kL.jpg"
    ]
  },
  {
    id: "hot-star-1l-premium",
    sku: "ABH003",
    name: "Abirami Hot Star Electric Instant Water Heater – 1L (5 Colors)",
    shortName: "Hot Star 1L Premium",
    series: "Hot Star",
    category: "instant-water-heater",
    categoryLabel: "Hot Star & SUN Storage/Instant",
    subCategory: "1L Storage Instant",
    safetyLevel: "4-Level Safety",
    power: "3000W",
    capacity: "1 Litre",
    voltage: "220–240V AC",
    pressure: "6.5 Bar",
    plugType: "16A Power Point",
    price: 3200,
    featured: true,
    badge: "5 Colors",
    tagline: "304-grade stainless steel inner tank with color-changing temperature-sensing LED.",
    description: "Compact 1L instant geyser tailored for kitchens, basins, and quick bathroom needs. Built with a corrosion-resistant 304-grade stainless steel inner tank, high-efficiency copper heating element, smart color-changing LED indicator, and 4-level thermal/pressure safety.",
    specs: {
      "Capacity": "1 Litre",
      "Heating Power": "3000W",
      "Rated Pressure": "6.5 Bar",
      "Inner Tank": "304-Grade Stainless Steel (5-Yr Warranty)",
      "Heating Element": "High-Grade Copper Element",
      "Outer Body": "ABS Rust & Shock-Proof Housing",
      "Indicator": "Color-Changing Temperature-Sensing LED",
      "Warranty": "5 Years Inner Container, 1 Year Element, 1 Year Comprehensive"
    },
    boxContents: [
      "1 × Abirami Hot Star 1L Instant Water Heater",
      "Mounting accessories",
      "Instruction manual & warranty card"
    ],
    variants: [
      { id: "hs1l-white", color: "White", model: "Hot Star 1L", price: 3200, sku: "ABH003-WHT", image: "https://shriabirami.com/wp-content/uploads/2021/04/1.jpg", originalUrl: "https://shriabirami.com/product/abirami-hot-star-electric-instant-water-heater-1l/" },
      { id: "hs1l-green", color: "Green", model: "Hot Star 1L", price: 3200, sku: "ABH003-GRN", image: "https://shriabirami.com/wp-content/uploads/2021/04/2.jpg", originalUrl: "https://shriabirami.com/product/abirami-hot-star-electric-instant-water-heater-1l/" },
      { id: "hs1l-mustard", color: "Mustard", model: "Hot Star 1L", price: 3200, sku: "ABH003-MST", image: "https://shriabirami.com/wp-content/uploads/2021/04/3.jpg", originalUrl: "https://shriabirami.com/product/abirami-hot-star-electric-instant-water-heater-1l/" },
      { id: "hs1l-maroon", color: "Maroon", model: "Hot Star 1L", price: 3200, sku: "ABH003-MRN", image: "https://shriabirami.com/wp-content/uploads/2021/04/4.jpg", originalUrl: "https://shriabirami.com/product/abirami-hot-star-electric-instant-water-heater-1l/" },
      { id: "hs1l-blue", color: "Blue", model: "Hot Star 1L", price: 3200, sku: "ABH003-BLU", image: "https://shriabirami.com/wp-content/uploads/2021/04/5.jpg", originalUrl: "https://shriabirami.com/product/abirami-hot-star-electric-instant-water-heater-1l/" }
    ],
    gallery: [
      "https://shriabirami.com/wp-content/uploads/2021/04/1.jpg",
      "https://shriabirami.com/wp-content/uploads/2021/04/2.jpg",
      "https://shriabirami.com/wp-content/uploads/2021/04/3.jpg",
      "https://shriabirami.com/wp-content/uploads/2021/04/4.jpg",
      "https://shriabirami.com/wp-content/uploads/2021/04/5.jpg",
      "https://shriabirami.com/wp-content/uploads/2021/04/amazon-1-scaled.jpg"
    ]
  },
  {
    id: "car-washer-wn5000",
    sku: "ABH008",
    name: "Abirami High Pressure Car Washer Machine (WN-5000)",
    shortName: "WN-5000 Car Washer",
    series: "WN-5000",
    category: "car-washer",
    categoryLabel: "Car Washer (WN-5000)",
    subCategory: "High Pressure Cleaner",
    safetyLevel: "Auto-Stop System",
    power: "2000W (2.0 kW)",
    capacity: "6 L/min Flow",
    voltage: "220V ~ 50Hz",
    pressure: "160 Bar",
    plugType: "Standard Heavy Plug (2.0m Cord)",
    price: 7500,
    featured: true,
    badge: "160 Bar",
    tagline: "Heavy-duty 160-Bar self-intake car & exterior washer with Auto-Stop and Venturi detergent system.",
    description: "Built for deep cleaning of cars, two-wheelers, driveways, garden furniture, and exterior walls. Delivers up to 160 Bar pressure at 6 litres/minute with self-priming bucket intake, built-in pressure gauge, variable fan spray lance, and automatic motor cut-off when the trigger is released.",
    specs: {
      "Model": "WN-5000",
      "Motor Power": "2.0 kW (2000W)",
      "Max Pressure": "160 Bar",
      "Flow Rate": "6 Litres / Minute",
      "Supply Voltage": "220V ~ 50Hz",
      "Special Features": "Auto-Stop Trigger, Self-Intake, Venturi System, Built-in Pressure Gauge",
      "Hose & Cord": "6m High-Pressure Hose + 2.0m Power Cable",
      "Warranty": "Manufacturer Warranty Included"
    },
    boxContents: [
      "1 × Abirami WN-5000 Pressure Washer Unit",
      "6m High-Pressure Outlet Hose Pipe",
      "Variable Fan Spray Lance & Gun",
      "Inlet Water Filter & Connectors"
    ],
    variants: [
      { id: "wn5000-red", color: "Red", model: "WN-5000", price: 7500, sku: "ABH008", image: "https://shriabirami.com/wp-content/uploads/2023/09/PHOTO-2023-08-07-15-17-18-2.jpg", originalUrl: "https://shriabirami.com/product/abirami-high-pressure-car-washer-machine/" }
    ],
    gallery: [
      "https://shriabirami.com/wp-content/uploads/2023/09/PHOTO-2023-08-07-15-17-18-2.jpg",
      "https://shriabirami.com/wp-content/uploads/2023/09/PHOTO-2023-08-07-15-17-18-1.jpg",
      "https://shriabirami.com/wp-content/uploads/2023/09/abi124-scaled.jpg"
    ]
  },
  {
    id: "switch-mcb-model",
    sku: "ABH-SMCB",
    name: "Abirami Switch & MCB Model 1L Instant Water Heater",
    shortName: "Switch & MCB 1L",
    series: "Abirami Pro",
    category: "switch-mcb-model",
    categoryLabel: "Switch & MCB Model (1L / 3kW)",
    subCategory: "1L Instant Running",
    safetyLevel: "Switch + MCB + Reset",
    power: "3000W (3kW)",
    capacity: "1 Litre",
    voltage: "220–240V AC",
    pressure: "Running Tap Pressure",
    plugType: "16A Plug (1.15m 2.5 sq mm 3-Core)",
    price: 2350,
    featured: true,
    badge: "Dual Safety",
    tagline: "Top-tier 1L instant running geyser combining an ON/OFF switch, integrated MCB, and manual reset.",
    description: "Our highest-protection 1L instant running water heater. Delivers hot water in under 10 seconds using a 3kW ISI tubular copper heating element, unbreakable shockproof ABS cylinder, built-in Miniature Circuit Breaker (MCB) against electrical surges, dedicated ON/OFF switch, and automatic cut-off at 65°C.",
    specs: {
      "Capacity": "1 Litre (Running Water)",
      "Heating Power": "3000W (3kW) ISI Tubular Copper",
      "Heat-Up Time": "10 Seconds (30–55°C)",
      "Auto Cut-Off": "65°C + Manual Reset Thermostat",
      "Safety Controls": "Integrated MCB + ON/OFF Switch + Neon Indicators",
      "Cable & Plug": "1.15m 2.5 sq mm 3-Core Cable with 16A Plug",
      "Body": "Unbreakable Heat-Resistant ABS",
      "Dimensions / Port": "9H × 5W × 9D in | 1/2\" Inlet/Outlet"
    },
    boxContents: [
      "1 × Abirami Switch & MCB 1L Instant Water Heater",
      "1.5m PVC Inlet Hose Pipe & Royal Union",
      "Connecting Nipples & Wall Mounting Screws"
    ],
    variants: [
      { id: "smcb-blue", color: "Blue", model: "Switch & MCB", price: 2350, sku: "ABH-SMCB-BLU", image: "https://shriabirami.com/wp-content/uploads/2024/11/5-3.png", originalUrl: "https://shriabirami.com/product/abirami-switch-and-mcb-model-1-liter-instant-water-heater-blue/" },
      { id: "smcb-green", color: "Green", model: "Switch & MCB", price: 2350, sku: "ABH-SMCB-GRN", image: "https://shriabirami.com/wp-content/uploads/2024/11/7-2.png", originalUrl: "https://shriabirami.com/product/abirami-switch-and-mcb-model-1-liter-instant-water-heater-green/" },
      { id: "smcb-metallic", color: "Metallic", model: "Switch & MCB", price: 2350, sku: "ABH-SMCB-MET", image: "https://shriabirami.com/wp-content/uploads/2024/11/6-2.png", originalUrl: "https://shriabirami.com/product/abirami-switch-and-mcb-model-1-liter-instant-water-heater-metalic/" },
      { id: "smcb-red", color: "Red", model: "Switch & MCB", price: 2350, sku: "ABH-SMCB-RED", image: "https://shriabirami.com/wp-content/uploads/2024/11/4-3.png", originalUrl: "https://shriabirami.com/product/abirami-switch-and-mcb-model-1-liter-instant-water-heater-red/" }
    ],
    gallery: [
      "https://shriabirami.com/wp-content/uploads/2024/11/5-3.png",
      "https://shriabirami.com/wp-content/uploads/2024/11/7-2.png",
      "https://shriabirami.com/wp-content/uploads/2024/11/6-2.png",
      "https://shriabirami.com/wp-content/uploads/2024/11/4-3.png"
    ]
  },
  {
    id: "sun-switch-mcb-model",
    sku: "ABH-SUN-SMCB",
    name: "Abirami SUN Switch & MCB Model 1L Instant Water Heater",
    shortName: "SUN Switch & MCB 1L",
    series: "SUN Series",
    category: "switch-mcb-model",
    categoryLabel: "Switch & MCB Model (1L / 3kW)",
    subCategory: "1L Instant Running",
    safetyLevel: "Switch + MCB + Reset",
    power: "3000W (3kW)",
    capacity: "1 Litre",
    voltage: "220–240V AC",
    pressure: "Running Tap Pressure",
    plugType: "16A Plug (1.15m 2.5 sq mm 3-Core)",
    price: 2299,
    featured: false,
    badge: "SUN Dual Safety",
    tagline: "SUN-edition instant geyser equipped with integrated MCB overload guard & power switch.",
    description: "Combines the rugged SUN chassis with dual Switch + MCB electrical protection, 3kW ISI copper heating element, manual reset thermostat, and full plumbing installation kit.",
    specs: {
      "Capacity": "1 Litre",
      "Heating Power": "3000W ISI Copper Element",
      "Safety Controls": "MCB + ON/OFF Switch + Manual Reset",
      "Outer Body": "Unbreakable Shock-Proof ABS",
      "Cable & Plug": "1.15m 2.5 sq mm 3-Core Cable, 16A Plug",
      "Efficiency": "1 Unit Power per 64L Hot Water",
      "Warranty": "1 Year Manufacturer Warranty"
    },
    boxContents: [
      "1 × Abirami SUN Switch & MCB 1L Geyser",
      "1.5m PVC Hose, Nipples, Royal Union & Screws"
    ],
    variants: [
      { id: "sun-smcb-blue", color: "Blue", model: "SUN Switch & MCB", price: 2299, sku: "ABH-SUN-SMCB-BLU", image: "https://shriabirami.com/wp-content/uploads/2024/11/bucket-3.png", originalUrl: "https://shriabirami.com/product/abirami-sun-switch-and-mcb-model-1-liter-instant-water-heater-blue/" },
      { id: "sun-smcb-green", color: "Green", model: "SUN Switch & MCB", price: 2299, sku: "ABH-SUN-SMCB-GRN", image: "https://shriabirami.com/wp-content/uploads/2024/11/1-7.png", originalUrl: "https://shriabirami.com/product/abirami-sun-switch-and-mcb-model-1-liter-instant-water-heater-green/" },
      { id: "sun-smcb-metallic", color: "Metallic", model: "SUN Switch & MCB", price: 2299, sku: "ABH-SUN-SMCB-MET", image: "https://shriabirami.com/wp-content/uploads/2024/11/3-6.png", originalUrl: "https://shriabirami.com/product/abirami-sun-switch-and-mcb-model-1-liter-instant-water-heater-metalic/" },
      { id: "sun-smcb-red", color: "Red", model: "SUN Switch & MCB", price: 2299, sku: "ABH-SUN-SMCB-RED", image: "https://shriabirami.com/wp-content/uploads/2024/11/2-5.png", originalUrl: "https://shriabirami.com/product/abirami-sun-switch-and-mcb-model-1-liter-instant-water-heater-red/" }
    ],
    gallery: [
      "https://shriabirami.com/wp-content/uploads/2024/11/bucket-3.png",
      "https://shriabirami.com/wp-content/uploads/2024/11/1-7.png",
      "https://shriabirami.com/wp-content/uploads/2024/11/3-6.png",
      "https://shriabirami.com/wp-content/uploads/2024/11/2-5.png"
    ]
  },
  {
    id: "mcb-hot-star",
    sku: "ABH-MCB",
    name: "Abirami MCB Model Hot Star Electric Instant Water Heater – 1L",
    shortName: "MCB Model 1L",
    series: "Hot Star",
    category: "mcb-model",
    categoryLabel: "MCB Model (1L / 3kW)",
    subCategory: "1L Instant Running",
    safetyLevel: "MCB + Auto Cut-Off",
    power: "3000W (3kW)",
    capacity: "1 Litre",
    voltage: "220–240V AC",
    pressure: "Running Tap Pressure",
    plugType: "Requires 16A Breaker & 2.5 sq mm Wire",
    price: 2250,
    featured: true,
    badge: "Built-in MCB",
    tagline: "10-second rapid heat-up with built-in MCB surge protection and 65°C auto thermal cut-off.",
    description: "Delivers continuous hot water at 30–55°C in 10 seconds while consuming just 1 unit of electricity for 64 litres of hot water. Includes built-in MCB tripping protection, ISI thermostat, copper element, and rust-proof ABS body.",
    specs: {
      "Capacity": "1 Litre",
      "Heating Power": "3000W (3kW)",
      "Heat-Up Speed": "10 Seconds (30–55°C)",
      "Energy Efficiency": "1 Unit / 64 Litres Hot Water",
      "Auto Cut-Off": "65°C Automatic Thermal Cut-Off",
      "Protection": "Built-in MCB + ISI Thermostat",
      "Dimensions": "9H × 5W × 9D in (1/2\" Inlet/Outlet)",
      "Requirement": "16A Socket & 2.5 sq mm Wiring"
    },
    boxContents: [
      "1 × Abirami MCB Model 1L Water Heater",
      "Installation fittings & manual"
    ],
    variants: [
      { id: "mcb-blue", color: "Blue", model: "MCB Model", price: 2250, sku: "ABH-MCB-BLU", image: "https://shriabirami.com/wp-content/uploads/2024/11/5-2.png", originalUrl: "https://shriabirami.com/product/abirami-mcb-model-hot-star-electric-instant-water-heater-geyser-blue/" },
      { id: "mcb-green", color: "Green", model: "MCB Model", price: 2250, sku: "ABH-MCB-GRN", image: "https://shriabirami.com/wp-content/uploads/2024/11/6-1.png", originalUrl: "https://shriabirami.com/product/abirami-mcb-model-hot-star-electric-instant-water-heater-geyser-green/" },
      { id: "mcb-metallic", color: "Metallic", model: "MCB Model", price: 2250, sku: "ABH-MCB-MET", image: "https://shriabirami.com/wp-content/uploads/2024/11/7-1.png", originalUrl: "https://shriabirami.com/product/abirami-mcb-model-hot-star-electric-instant-water-heater-geyser-metalic/" },
      { id: "mcb-red", color: "Red", model: "MCB Model", price: 2250, sku: "ABH-MCB-RED", image: "https://shriabirami.com/wp-content/uploads/2024/11/bucket-1.png", originalUrl: "https://shriabirami.com/product/abirami-mcb-model-hot-star-electric-instant-water-heater-geyser-red/" }
    ],
    gallery: [
      "https://shriabirami.com/wp-content/uploads/2024/11/5-2.png",
      "https://shriabirami.com/wp-content/uploads/2024/11/6-1.png",
      "https://shriabirami.com/wp-content/uploads/2024/11/7-1.png",
      "https://shriabirami.com/wp-content/uploads/2024/11/bucket-1.png"
    ]
  },
  {
    id: "sun-mcb-hot-star",
    sku: "ABH-SUN-MCB",
    name: "Abirami SUN MCB Model Hot Star Electric Instant Water Heater – 1L",
    shortName: "SUN MCB Model 1L",
    series: "SUN Series",
    category: "mcb-model",
    categoryLabel: "MCB Model (1L / 3kW)",
    subCategory: "1L Instant Running",
    safetyLevel: "MCB + Auto Cut-Off",
    power: "3000W (3kW)",
    capacity: "1 Litre",
    voltage: "220–240V AC",
    pressure: "Running Tap Pressure",
    plugType: "Requires 16A Breaker & 2.5 sq mm Wire",
    price: 2198,
    featured: false,
    badge: "Value MCB",
    tagline: "SUN series instant geyser with built-in MCB tripping safeguard and rapid 3kW copper element.",
    description: "Reliable 1L running water heater with integrated MCB circuit breaker, 65°C thermal cut-off, ISI copper heating element, and shockproof ABS plastic body.",
    specs: {
      "Capacity": "1 Litre",
      "Heating Power": "3000W (3kW)",
      "Safety": "Built-in MCB + 65°C Auto Cut-Off",
      "Element": "ISI Copper Heating Element",
      "Outer Body": "ABS Shockproof Plastic",
      "Dimensions": "9H × 5W × 9D in | 1/2\" Ports"
    },
    boxContents: [
      "1 × Abirami SUN MCB Model 1L Water Heater",
      "Mounting hardware & warranty card"
    ],
    variants: [
      { id: "sun-mcb-blue", color: "Blue", model: "SUN MCB", price: 2198, sku: "ABH-SUN-MCB-BLU", image: "https://shriabirami.com/wp-content/uploads/2024/11/2-3.png", originalUrl: "https://shriabirami.com/product/abirami-sun-mcb-model-hot-star-electric-instant-water-heater-geyser-blue-2/" },
      { id: "sun-mcb-green", color: "Green", model: "SUN MCB", price: 2198, sku: "ABH-SUN-MCB-GRN", image: "https://shriabirami.com/wp-content/uploads/2024/11/4-2.png", originalUrl: "https://shriabirami.com/product/abirami-sun-mcb-model-hot-star-electric-instant-water-heater-geyser-green/" },
      { id: "sun-mcb-metallic", color: "Metallic", model: "SUN MCB", price: 2198, sku: "ABH-SUN-MCB-MET", image: "https://shriabirami.com/wp-content/uploads/2024/11/1-5.png", originalUrl: "https://shriabirami.com/product/abirami-sun-mcb-model-hot-star-electric-instant-water-heater-geyser-metalic/" },
      { id: "sun-mcb-red", color: "Red", model: "SUN MCB", price: 2198, sku: "ABH-SUN-MCB-RED", image: "https://shriabirami.com/wp-content/uploads/2024/11/3-5.png", originalUrl: "https://shriabirami.com/product/abirami-sun-mcb-model-hot-star-electric-instant-water-heater-geyser-red/" }
    ],
    gallery: [
      "https://shriabirami.com/wp-content/uploads/2024/11/2-3.png",
      "https://shriabirami.com/wp-content/uploads/2024/11/4-2.png",
      "https://shriabirami.com/wp-content/uploads/2024/11/1-5.png",
      "https://shriabirami.com/wp-content/uploads/2024/11/3-5.png"
    ]
  },
  {
    id: "switch-model",
    sku: "ABH-SW",
    name: "Abirami Switch Model Instant Running Water Heater Geyser – 1L",
    shortName: "Switch Model 1L",
    series: "Abirami Pro",
    category: "switch-model",
    categoryLabel: "Switch Model (1L / 3kW)",
    subCategory: "1L Instant Running",
    safetyLevel: "Switch + Manual Reset",
    power: "3000W (3kW)",
    capacity: "1 Litre",
    voltage: "220–240V AC",
    pressure: "Running Tap Pressure",
    plugType: "16A Plug (1.15m 2.5 sq mm 3-Core)",
    price: 2150,
    featured: false,
    badge: "On-Body Switch",
    tagline: "Convenient integrated ON/OFF rocker switch with neon green & red status indicators.",
    description: "Designed for everyday ease when wall sockets sit out of reach. Features an onboard ON/OFF power switch, 3kW ISI tubular copper heating element, manual reset thermostat, dual neon indicators, and complete 1.5m PVC hose installation kit.",
    specs: {
      "Capacity": "1 Litre",
      "Heating Power": "3000W (3kW) ISI Tubular Copper",
      "Control": "Built-in ON/OFF Switch + Manual Reset Thermostat",
      "Indicators": "Neon Green (Power) & Red (Heating)",
      "Cable & Plug": "1.15m 2.5 sq mm 3-Core Cable, 16A Plug",
      "Accessories": "1.5m PVC Hose & Full Installation Kit"
    },
    boxContents: [
      "1 × Abirami Switch Model 1L Water Heater",
      "1.5m PVC Hose, Connecting Nipples, Royal Union & Wall Screws"
    ],
    variants: [
      { id: "sw-blue", color: "Blue", model: "Switch Model", price: 2150, sku: "ABH-SW-BLU", image: "https://shriabirami.com/wp-content/uploads/2024/11/4-1.png", originalUrl: "https://shriabirami.com/product/abirami-switch-model-instant-running-water-heater-geyser-blue/" },
      { id: "sw-green", color: "Green", model: "Switch Model", price: 2150, sku: "ABH-SW-GRN", image: "https://shriabirami.com/wp-content/uploads/2024/11/3-4.png", originalUrl: "https://shriabirami.com/product/abirami-switch-model-instant-running-water-heater-geyser-green/" },
      { id: "sw-metallic", color: "Metallic", model: "Switch Model", price: 2150, sku: "ABH-SW-MET", image: "https://shriabirami.com/wp-content/uploads/2024/11/1-4.png", originalUrl: "https://shriabirami.com/product/abirami-switch-model-instant-running-water-heater-geyser-metalic/" },
      { id: "sw-red", color: "Red", model: "Switch Model", price: 2150, sku: "ABH-SW-RED", image: "https://shriabirami.com/wp-content/uploads/2024/11/2-2.png", originalUrl: "https://shriabirami.com/product/abirami-switch-model-instant-running-water-heater-geyser-red/" }
    ],
    gallery: [
      "https://shriabirami.com/wp-content/uploads/2024/11/4-1.png",
      "https://shriabirami.com/wp-content/uploads/2024/11/3-4.png",
      "https://shriabirami.com/wp-content/uploads/2024/11/1-4.png",
      "https://shriabirami.com/wp-content/uploads/2024/11/2-2.png"
    ]
  },
  {
    id: "sun-switch-model",
    sku: "ABH-SUN-SW",
    name: "Abirami SUN Switch Model Instant Running Water Heater Geyser – 1L",
    shortName: "SUN Switch Model 1L",
    series: "SUN Series",
    category: "switch-model",
    categoryLabel: "Switch Model (1L / 3kW)",
    subCategory: "1L Instant Running",
    safetyLevel: "Switch + Manual Reset",
    power: "3000W (3kW)",
    capacity: "1 Litre",
    voltage: "220–240V AC",
    pressure: "Running Tap Pressure",
    plugType: "16A Plug (1.15m 2.5 sq mm 3-Core)",
    price: 2250,
    featured: false,
    badge: "SUN Switch",
    tagline: "SUN-edition instant running geyser with onboard ON/OFF switch and full PVC kit.",
    description: "Built around a 3kW ISI tubular copper heating element with a built-in ON/OFF control switch, manual reset thermostat, dual neon indicators, and complete plumbing hardware.",
    specs: {
      "Capacity": "1 Litre",
      "Heating Power": "3000W ISI Tubular Copper",
      "Control": "Built-in ON/OFF Switch + Manual Reset",
      "Indicators": "Dual Neon Green & Red Indicators",
      "Cable & Plug": "1.15m 2.5 sq mm 3-Core Cable, 16A Plug"
    },
    boxContents: [
      "1 × Abirami SUN Switch Model 1L Geyser",
      "1.5m PVC Hose & Full Installation Kit"
    ],
    variants: [
      { id: "sun-sw-blue", color: "Blue", model: "SUN Switch", price: 2250, sku: "ABH-SUN-SW-BLU", image: "https://shriabirami.com/wp-content/uploads/2024/11/8.png", originalUrl: "https://shriabirami.com/product/abirami-sun-switch-model-instant-running-water-heater-geyser-blue/" },
      { id: "sun-sw-green", color: "Green", model: "SUN Switch", price: 2250, sku: "ABH-SUN-SW-GRN", image: "https://shriabirami.com/wp-content/uploads/2024/11/5-1.png", originalUrl: "https://shriabirami.com/product/abirami-sun-switch-model-instant-running-water-heater-geyser-green/" },
      { id: "sun-sw-metallic", color: "Metallic", model: "SUN Switch", price: 2250, sku: "ABH-SUN-SW-MET", image: "https://shriabirami.com/wp-content/uploads/2024/11/7.png", originalUrl: "https://shriabirami.com/product/abirami-sun-switch-model-instant-running-water-heater-geyser-metalic/" },
      { id: "sun-sw-red", color: "Red", model: "SUN Switch", price: 2250, sku: "ABH-SUN-SW-RED", image: "https://shriabirami.com/wp-content/uploads/2024/11/6.png", originalUrl: "https://shriabirami.com/product/abirami-sun-switch-model-instant-running-water-heater-geyser-green-red/" }
    ],
    gallery: [
      "https://shriabirami.com/wp-content/uploads/2024/11/8.png",
      "https://shriabirami.com/wp-content/uploads/2024/11/5-1.png",
      "https://shriabirami.com/wp-content/uploads/2024/11/7.png",
      "https://shriabirami.com/wp-content/uploads/2024/11/6.png"
    ]
  },
  {
    id: "reset-model",
    sku: "ABH-RST",
    name: "Abirami Reset Model Instant Running Water Heater/Geyser – 1L",
    shortName: "Reset Model 1L",
    series: "Abirami Pro",
    category: "reset-model",
    categoryLabel: "Reset Model (1L / 3kW)",
    subCategory: "1L Instant Running",
    safetyLevel: "Auto Cut-Off + Manual Reset",
    power: "3000W (3kW)",
    capacity: "1 Litre",
    voltage: "220–240V AC",
    pressure: "Running Tap Pressure",
    plugType: "16A Plug (1.15m Cable)",
    price: 1799,
    featured: true,
    badge: "Best Value 1L",
    tagline: "Reliable everyday 1L instant running geyser with auto cut-off and manual reset.",
    description: "Practical, budget-friendly instant running water heater crafted with a first-class threaded plastic shockproof body, 3kW ISI copper heating element, manual reset thermostat with automatic cut-off, and full mounting/hose kit.",
    specs: {
      "Capacity": "1 Litre",
      "Heating Power": "3000W ISI Copper Element",
      "Thermostat": "Manual Reset + Auto Cut-Off",
      "Body": "First-Class Threaded Plastic (Shockproof)",
      "Cable & Plug": "1.15m Heavy Cable with 16A Plug",
      "Accessories": "Connecting Nipples, Royal Union, PVC Hose, Wall Screws"
    },
    boxContents: [
      "1 × Abirami Reset Model 1L Instant Geyser",
      "Connecting Nipples, Royal Union, PVC Hose & Wall Sleeve Screws"
    ],
    variants: [
      { id: "rst-blue", color: "Blue", model: "Reset Model", price: 1799, sku: "ABH-RST-BLU", image: "https://shriabirami.com/wp-content/uploads/2024/11/3-1.png", originalUrl: "https://shriabirami.com/product/abirami-reset-model-instant-running-water-heater-geyser-blue/" },
      { id: "rst-green", color: "Green", model: "Reset Model", price: 1799, sku: "ABH-RST-GRN", image: "https://shriabirami.com/wp-content/uploads/2024/11/bucket-2.png", originalUrl: "https://shriabirami.com/product/abirami-reset-model-instant-running-water-heater-geyser-green/" },
      { id: "rst-metallic", color: "Metallic", model: "Reset Model", price: 1799, sku: "ABH-RST-MET", image: "https://shriabirami.com/wp-content/uploads/2024/11/2.png", originalUrl: "https://shriabirami.com/product/abirami-reset-model-instant-running-water-heater-geyser-metalic/" },
      { id: "rst-red", color: "Red", model: "Reset Model", price: 1799, sku: "ABH-RST-RED", image: "https://shriabirami.com/wp-content/uploads/2024/11/1-2.png", originalUrl: "https://shriabirami.com/product/abirami-reset-model-instant-running-water-heater-geyser-red/" }
    ],
    gallery: [
      "https://shriabirami.com/wp-content/uploads/2024/11/3-1.png",
      "https://shriabirami.com/wp-content/uploads/2024/11/bucket-2.png",
      "https://shriabirami.com/wp-content/uploads/2024/11/2.png",
      "https://shriabirami.com/wp-content/uploads/2024/11/1-2.png"
    ]
  },
  {
    id: "sun-reset-model",
    sku: "ABH-SUN-RST",
    name: "Abirami SUN Reset Model Instant Running Water Heater/Geyser – 1L",
    shortName: "SUN Reset Model 1L",
    series: "SUN Series",
    category: "reset-model",
    categoryLabel: "Reset Model (1L / 3kW)",
    subCategory: "1L Instant Running",
    safetyLevel: "Auto Cut-Off + Manual Reset",
    power: "3000W (3kW)",
    capacity: "1 Litre",
    voltage: "220–240V AC",
    pressure: "Running Tap Pressure",
    plugType: "16A Plug (1.15m Cable)",
    price: 1799,
    featured: false,
    badge: "SUN Reset",
    tagline: "SUN-series 3kW instant running water heater with dual thermostat reset safety.",
    description: "Combines the 3kW ISI copper heating element with auto & manual reset thermostat protection, threaded shockproof body, and complete installation plumbing kit.",
    specs: {
      "Capacity": "1 Litre",
      "Heating Power": "3000W ISI Copper Element",
      "Thermostat": "Auto Cut-Off + Manual Reset",
      "Cable & Plug": "1.15m Cable with 16A Plug",
      "Kit": "Nipples, Royal Union, PVC Hose & Wall Screws"
    },
    boxContents: [
      "1 × Abirami SUN Reset Model 1L Geyser",
      "Complete Installation Kit"
    ],
    variants: [
      { id: "sun-rst-blue", color: "Blue", model: "SUN Reset", price: 1799, sku: "ABH-SUN-RST-BLU", image: "https://shriabirami.com/wp-content/uploads/2024/11/2-1.png", originalUrl: "https://shriabirami.com/product/abirami-sun-reset-model-instant-running-water-heater-geyser-blue/" },
      { id: "sun-rst-green", color: "Green", model: "SUN Reset", price: 1799, sku: "ABH-SUN-RST-GRN", image: "https://shriabirami.com/wp-content/uploads/2024/11/4.png", originalUrl: "https://shriabirami.com/product/abirami-sun-reset-model-instant-running-water-heater-geyser-green/" },
      { id: "sun-rst-metallic", color: "Metallic", model: "SUN Reset", price: 1799, sku: "ABH-SUN-RST-MET", image: "https://shriabirami.com/wp-content/uploads/2024/11/3-3.png", originalUrl: "https://shriabirami.com/product/abirami-sun-reset-model-instant-running-water-heater-geyser-metalic/" },
      { id: "sun-rst-red", color: "Red", model: "SUN Reset", price: 1799, sku: "ABH-SUN-RST-RED", image: "https://shriabirami.com/wp-content/uploads/2024/11/1-3.png", originalUrl: "https://shriabirami.com/product/abirami-sun-reset-model-instant-running-water-heater-geyser-red/" }
    ],
    gallery: [
      "https://shriabirami.com/wp-content/uploads/2024/11/2-1.png",
      "https://shriabirami.com/wp-content/uploads/2024/11/4.png",
      "https://shriabirami.com/wp-content/uploads/2024/11/3-3.png",
      "https://shriabirami.com/wp-content/uploads/2024/11/1-3.png"
    ]
  },
  {
    id: "hot-star-1l-red-reset",
    sku: "ABH001",
    name: "Abirami Hot Star Electric Instant Water Heater/Geyser – 1L (Red)",
    shortName: "Hot Star 1L Red",
    series: "Hot Star",
    category: "instant-water-heater",
    categoryLabel: "Hot Star & SUN Storage/Instant",
    subCategory: "1L Instant Running",
    safetyLevel: "Auto Thermal Cut-Off",
    power: "3000W (3kW)",
    capacity: "1 Litre",
    voltage: "220–240V AC",
    pressure: "Running Tap Pressure",
    plugType: "16A Power Point",
    price: 1799,
    featured: false,
    badge: "Classic Red",
    tagline: "Classic Hot Star 1L instant geyser in high-visibility crimson finish with LED indicator.",
    description: "Built with ISI thermostat and copper heating element, automatic thermal cut-off, ABS shockproof casing, and LED heating status indicator. Includes 1-year warranty.",
    specs: {
      "SKU": "ABH001",
      "Capacity": "1 Litre",
      "Supply": "220–240V AC",
      "Element & Thermostat": "ISI Certified Copper Element & Thermostat",
      "Body": "Shockproof ABS Housing",
      "Warranty": "1 Year Warranty"
    },
    boxContents: [
      "1 × Abirami Hot Star 1L Red Geyser",
      "Warranty card & fittings"
    ],
    variants: [
      { id: "abh001-red", color: "Red", model: "Hot Star 1L Classic", price: 1799, sku: "ABH001", image: "https://shriabirami.com/wp-content/uploads/2024/10/red-reset.png", originalUrl: "https://shriabirami.com/product/abirami-hot-star-electric-instant-water-heater-geyser-1l/" }
    ],
    gallery: [
      "https://shriabirami.com/wp-content/uploads/2024/10/red-reset.png"
    ]
  },
  {
    id: "sun-instant-1l",
    sku: "ABH002",
    name: "Abirami SUN Instant Water Heater/Geyser – 1L (Red)",
    shortName: "SUN Instant 1L",
    series: "SUN Series",
    category: "instant-water-heater",
    categoryLabel: "Hot Star & SUN Storage/Instant",
    subCategory: "1L Instant Running",
    safetyLevel: "Auto & Manual Reset",
    power: "3000W (3kW)",
    capacity: "1 Litre",
    voltage: "220–240V AC",
    pressure: "Running Tap Pressure",
    plugType: "16A Power Point",
    price: 1699,
    featured: false,
    badge: "Entry 1L",
    tagline: "Compact 3kW SUN instant geyser with auto & manual reset and dual neon indicator lights.",
    description: "Entry-level 1L instant running geyser featuring a 3kW tubular ISI copper element, auto and manual reset thermostat, neon green and red indicators, and durable ABS casing.",
    specs: {
      "SKU": "ABH002",
      "Capacity": "1 Litre",
      "Power": "3kW Tubular ISI Copper Element",
      "Thermostat": "Auto & Manual Reset",
      "Indicators": "Neon Green & Red Lights",
      "Warranty": "1 Year Warranty"
    },
    boxContents: [
      "1 × Abirami SUN Instant 1L Geyser",
      "Warranty card & fittings"
    ],
    variants: [
      { id: "abh002-red", color: "Red", model: "SUN Classic", price: 1699, sku: "ABH002", image: "https://shriabirami.com/wp-content/uploads/2023/09/61HcifUXU6L._SL1500_.jpg", originalUrl: "https://shriabirami.com/product/abirami-sun-instant-water-heater-geyser-1l/" }
    ],
    gallery: [
      "https://shriabirami.com/wp-content/uploads/2023/09/61HcifUXU6L._SL1500_.jpg"
    ]
  },
  {
    id: "bucket-20l",
    sku: "ABH007",
    name: "Abirami Instant Bucket Water Heater – 20 Litres",
    shortName: "20L Bucket Heater",
    series: "Bucket Heater",
    category: "bucket-water-heater",
    categoryLabel: "Bucket Water Heater (20L)",
    subCategory: "Portable Heated Bucket",
    safetyLevel: "Auto Thermostat + Shockproof",
    power: "2000W (2kW)",
    capacity: "20 Litres",
    voltage: "230V AC",
    pressure: "Open Bucket",
    plugType: "Standard 5A Domestic Socket",
    price: 2499,
    featured: true,
    badge: "20L • 5A",
    tagline: "Portable 20L heated bucket with built-in ISI copper element—plugs directly into a 5A socket.",
    description: "No plumbing or bathroom wall drilling required. Our 20-litre portable bucket water heater features a built-in 2000W ISI copper heating element with fully automatic thermostat control and shockproof construction—compatible with standard 5A domestic sockets.",
    specs: {
      "SKU": "ABH007",
      "Bucket Capacity": "20 Litres",
      "Heating Power": "2000W (230V)",
      "Socket Compatibility": "Standard 5A Plug / Socket",
      "Element": "ISI Copper Heating Element",
      "Control": "Fully Automatic Thermostat Control",
      "Safety": "Shockproof Portable Design"
    },
    boxContents: [
      "1 × Abirami 20L Portable Heated Bucket (with integrated heating unit)",
      "Instruction manual & warranty card"
    ],
    variants: [
      { id: "bkt-blue", color: "Blue", model: "20L Bucket", price: 2499, sku: "ABH007-BLU", image: "https://shriabirami.com/wp-content/uploads/2023/09/adfdf.jpg", originalUrl: "https://shriabirami.com/product/abirami-instant-bucket-water-heater-blue/" },
      { id: "bkt-green", color: "Green", model: "20L Bucket", price: 2499, sku: "ABH007-GRN", image: "https://shriabirami.com/wp-content/uploads/2024/11/2-4.png", originalUrl: "https://shriabirami.com/product/abirami-instant-bucket-water-heater-green/" },
      { id: "bkt-mustard", color: "Mustard", model: "20L Bucket", price: 2499, sku: "ABH007-MST", image: "https://shriabirami.com/wp-content/uploads/2024/11/1-6.png", originalUrl: "https://shriabirami.com/product/abirami-instant-bucket-water-heater-mustred/" },
      { id: "bkt-red", color: "Red", model: "20L Bucket", price: 2499, sku: "ABH007-RED", image: "https://shriabirami.com/wp-content/uploads/2024/11/bucket.png", originalUrl: "https://shriabirami.com/product/abirami-instant-bucket-water-heater-red-2/" },
      { id: "bkt-yellow", color: "Yellow", model: "20L Bucket", price: 2499, sku: "ABH007-YLW", image: "https://shriabirami.com/wp-content/uploads/2024/11/3-7.png", originalUrl: "https://shriabirami.com/product/abirami-instant-bucket-water-heater-yellow-2/" }
    ],
    gallery: [
      "https://shriabirami.com/wp-content/uploads/2023/09/adfdf.jpg",
      "https://shriabirami.com/wp-content/uploads/2024/11/2-4.png",
      "https://shriabirami.com/wp-content/uploads/2024/11/1-6.png",
      "https://shriabirami.com/wp-content/uploads/2024/11/bucket.png",
      "https://shriabirami.com/wp-content/uploads/2024/11/3-7.png"
    ]
  },
  {
    id: "floating-big",
    sku: "ABH005",
    name: "Abirami Floating Water Heater – Big Size (2000W)",
    shortName: "Floating Heater Big",
    series: "Floating Heater",
    category: "floating-water-heater-big",
    categoryLabel: "Floating Heater – Big Size",
    subCategory: "Floating Immersion",
    safetyLevel: "Auto Cut-Off + Shockproof",
    power: "2000W",
    capacity: "Multi-Container",
    voltage: "230V AC",
    pressure: "Open Container",
    plugType: "Thickened 2 sq mm Copper Cord",
    price: 1699,
    featured: true,
    badge: "Auto Cut-Off",
    tagline: "Self-floating 2000W 100% copper immersion coil with automatic temperature cut-off.",
    description: "Unlike risky conventional immersion rods, the Abirami Floating Water Heater floats safely upright on the water surface in buckets, tubs, and drums. Powered by a 2000W 100% pure copper spiral tube, thickened 2 sq mm copper wiring, automatic cut-off thermostat, and anti-rust shockproof head.",
    specs: {
      "SKU": "ABH005",
      "Size": "Big Size Floating Unit",
      "Heating Power": "2000W / 230V",
      "Heating Tube": "100% Pure Copper Spiral Coil",
      "Power Cord": "2 sq mm Thickened Copper Wire",
      "Safety": "Automatic Cut-Off, Shockproof, Anti-Rust & Anti-Corrosion"
    },
    boxContents: [
      "1 × Abirami Floating Water Heater (Big Size)",
      "User safety instructions & warranty card"
    ],
    variants: [
      { id: "flt-big-blue", color: "Blue", model: "Big Size", price: 1699, sku: "ABH005-BLU", image: "https://shriabirami.com/wp-content/uploads/2023/09/Water-Heater-BIG-BLUE-1.jpg", originalUrl: "https://shriabirami.com/product/abirami-floating-water-heater-big-size-blue/" },
      { id: "flt-big-green", color: "Green", model: "Big Size", price: 1699, sku: "ABH005-GRN", image: "https://shriabirami.com/wp-content/uploads/2023/09/GREEN-BIG-1.jpg", originalUrl: "https://shriabirami.com/product/abirami-floating-water-heater-big-size-green/" },
      { id: "flt-big-red", color: "Red", model: "Big Size", price: 1699, sku: "ABH005-RED", image: "https://shriabirami.com/wp-content/uploads/2023/09/RED-1.jpg", originalUrl: "https://shriabirami.com/product/abirami-floating-water-heater-big-size-red/" },
      { id: "flt-big-yellow", color: "Yellow", model: "Big Size", price: 1699, sku: "ABH005-YLW", image: "https://shriabirami.com/wp-content/uploads/2023/09/YELLOW-BIG-1.jpg", originalUrl: "https://shriabirami.com/product/abirami-floating-water-heater-big-size-yellow/" }
    ],
    gallery: [
      "https://shriabirami.com/wp-content/uploads/2023/09/Water-Heater-BIG-BLUE-1.jpg",
      "https://shriabirami.com/wp-content/uploads/2023/09/GREEN-BIG-1.jpg",
      "https://shriabirami.com/wp-content/uploads/2023/09/RED-1.jpg",
      "https://shriabirami.com/wp-content/uploads/2023/09/YELLOW-BIG-1.jpg",
      "https://shriabirami.com/wp-content/uploads/2023/09/YELLOW-BIG-2.jpg"
    ]
  },
  {
    id: "floating-medium",
    sku: "ABH006",
    name: "Abirami Floating Water Heater – Medium Size (2000W)",
    shortName: "Floating Heater Medium",
    series: "Floating Heater",
    category: "floating-water-heater-medium",
    categoryLabel: "Floating Heater – Medium Size",
    subCategory: "Floating Immersion",
    safetyLevel: "Auto Cut-Off + Shockproof",
    power: "2000W",
    capacity: "Multi-Container",
    voltage: "230V AC",
    pressure: "Open Container",
    plugType: "Thickened 2 sq mm Copper Cord",
    price: 1599,
    featured: false,
    badge: "Compact Floating",
    tagline: "Compact medium-body 2000W floating copper heater with automatic thermal cut-off.",
    description: "Same 2000W pure copper heating performance and automatic cut-off safety as our Big model, packaged in a compact medium float housing ideal for standard buckets and travel use.",
    specs: {
      "SKU": "ABH006",
      "Size": "Medium Size Floating Unit",
      "Heating Power": "2000W / 230V",
      "Heating Tube": "100% Pure Copper Coil",
      "Power Cord": "2 sq mm Thickened Copper Wire",
      "Safety": "Automatic Cut-Off, Shockproof, Anti-Corrosion"
    },
    boxContents: [
      "1 × Abirami Floating Water Heater (Medium Size)",
      "User safety guide & warranty card"
    ],
    variants: [
      { id: "flt-med-blue", color: "Blue", model: "Medium Size", price: 1599, sku: "ABH006-BLU", image: "https://shriabirami.com/wp-content/uploads/2023/09/Blue-Medium-Size-1.jpg", originalUrl: "https://shriabirami.com/product/abirami-floating-water-heater-medium-size-blue/" },
      { id: "flt-med-green", color: "Green", model: "Medium Size", price: 1599, sku: "ABH006-GRN", image: "https://shriabirami.com/wp-content/uploads/2023/09/GREEN-Medium-1.jpg", originalUrl: "https://shriabirami.com/product/abirami-floating-water-heater-medium-size-green/" },
      { id: "flt-med-red", color: "Red", model: "Medium Size", price: 1599, sku: "ABH006-RED", image: "https://shriabirami.com/wp-content/uploads/2023/09/9e9d294a-6f23-4300-87ef-85135812ba95.jpg", originalUrl: "https://shriabirami.com/product/abirami-floating-water-heater-medium-size-red/" },
      { id: "flt-med-yellow", color: "Yellow", model: "Medium Size", price: 1599, sku: "ABH006-YLW", image: "https://shriabirami.com/wp-content/uploads/2023/09/YELLOW-Medium-1.jpg", originalUrl: "https://shriabirami.com/product/abirami-floating-water-heater-medium-size-yellow/" }
    ],
    gallery: [
      "https://shriabirami.com/wp-content/uploads/2023/09/Blue-Medium-Size-1.jpg",
      "https://shriabirami.com/wp-content/uploads/2023/09/GREEN-Medium-1.jpg",
      "https://shriabirami.com/wp-content/uploads/2023/09/9e9d294a-6f23-4300-87ef-85135812ba95.jpg",
      "https://shriabirami.com/wp-content/uploads/2023/09/YELLOW-Medium-1.jpg"
    ]
  },
  {
    id: "unified-water-heater",
    sku: "ABH-CUSTOM",
    name: "Abirami Instant Water Heater / Geyser (Custom Color × Safety Model)",
    shortName: "Configurable 1L Geyser",
    series: "Configurable",
    category: "water-heater",
    categoryLabel: "Configurable Water Heater",
    subCategory: "16 Custom Configurations",
    safetyLevel: "Reset / Switch / MCB / Dual",
    power: "3000W (3kW)",
    capacity: "1 Litre",
    voltage: "220–240V AC",
    pressure: "Running Tap Pressure",
    plugType: "16A Power Point",
    price: 1799,
    maxPrice: 2350,
    featured: true,
    badge: "16 Combinations",
    tagline: "Pick your preferred color (Red, Grey, Blue, Green) paired with Reset, Switch, MCB, or Switch & MCB protection.",
    description: "Custom-configure your Abirami 1L Instant Water Heater across 16 verified factory combinations. Choose between 4 body finishes and 4 safety tiers—from standard Auto/Manual Reset to Switch + Built-in MCB dual circuit protection.",
    specs: {
      "Capacity": "1 Litre",
      "Heating Power": "3000W (3kW) ISI Copper Element",
      "Available Colors": "Red, Grey, Blue, Green",
      "Available Models": "Reset, Switch, MCB, Switch & MCB",
      "Price Range": "₹1,799 – ₹2,350",
      "Body": "Shockproof Heavy-Grade ABS"
    },
    boxContents: [
      "1 × Abirami Configured 1L Instant Water Heater",
      "Installation fittings & domestic warranty card"
    ],
    variants: [
      // Red
      { id: "cfg-red-reset", color: "Red", model: "Reset", price: 1799, sku: "ABH-CFG-R-RST", image: "https://shriabirami.com/wp-content/uploads/2024/10/red-reset.png", originalUrl: "https://shriabirami.com/product/abirami-water-heater-geyser/" },
      { id: "cfg-red-switch", color: "Red", model: "Switch", price: 1999, sku: "ABH-CFG-R-SW", image: "https://shriabirami.com/wp-content/uploads/2024/10/red-switch.png", originalUrl: "https://shriabirami.com/product/abirami-water-heater-geyser/" },
      { id: "cfg-red-mcb", color: "Red", model: "MCB", price: 2199, sku: "ABH-CFG-R-MCB", image: "https://shriabirami.com/wp-content/uploads/2024/10/red-MCB.png", originalUrl: "https://shriabirami.com/product/abirami-water-heater-geyser/" },
      { id: "cfg-red-smcb", color: "Red", model: "Switch & MCB", price: 2299, sku: "ABH-CFG-R-SMCB", image: "https://shriabirami.com/wp-content/uploads/2024/10/red-Switch-MCB.png", originalUrl: "https://shriabirami.com/product/abirami-water-heater-geyser/" },
      // Grey
      { id: "cfg-grey-reset", color: "Grey", model: "Reset", price: 1849, sku: "ABH-CFG-G-RST", image: "https://shriabirami.com/wp-content/uploads/2024/10/Gray-reset.png", originalUrl: "https://shriabirami.com/product/abirami-water-heater-geyser/" },
      { id: "cfg-grey-switch", color: "Grey", model: "Switch", price: 2199, sku: "ABH-CFG-G-SW", image: "https://shriabirami.com/wp-content/uploads/2024/10/Gray-switch.png", originalUrl: "https://shriabirami.com/product/abirami-water-heater-geyser/" },
      { id: "cfg-grey-mcb", color: "Grey", model: "MCB", price: 2250, sku: "ABH-CFG-G-MCB", image: "https://shriabirami.com/wp-content/uploads/2024/10/Gray-MCB.png", originalUrl: "https://shriabirami.com/product/abirami-water-heater-geyser/" },
      { id: "cfg-grey-smcb", color: "Grey", model: "Switch & MCB", price: 2350, sku: "ABH-CFG-G-SMCB", image: "https://shriabirami.com/wp-content/uploads/2024/10/Gray-Switch-MCB.png", originalUrl: "https://shriabirami.com/product/abirami-water-heater-geyser/" },
      // Blue
      { id: "cfg-blue-reset", color: "Blue", model: "Reset", price: 1849, sku: "ABH-CFG-B-RST", image: "https://shriabirami.com/wp-content/uploads/2024/10/BLUE-reset.png", originalUrl: "https://shriabirami.com/product/abirami-water-heater-geyser/" },
      { id: "cfg-blue-switch", color: "Blue", model: "Switch", price: 2199, sku: "ABH-CFG-B-SW", image: "https://shriabirami.com/wp-content/uploads/2024/10/BLUE-switch.png", originalUrl: "https://shriabirami.com/product/abirami-water-heater-geyser/" },
      { id: "cfg-blue-mcb", color: "Blue", model: "MCB", price: 2250, sku: "ABH-CFG-B-MCB", image: "https://shriabirami.com/wp-content/uploads/2024/10/BLUE-MCB.png", originalUrl: "https://shriabirami.com/product/abirami-water-heater-geyser/" },
      { id: "cfg-blue-smcb", color: "Blue", model: "Switch & MCB", price: 2350, sku: "ABH-CFG-B-SMCB", image: "https://shriabirami.com/wp-content/uploads/2024/10/BLUE-Switch-MCB.png", originalUrl: "https://shriabirami.com/product/abirami-water-heater-geyser/" },
      // Green
      { id: "cfg-green-reset", color: "Green", model: "Reset", price: 1849, sku: "ABH-CFG-GR-RST", image: "https://shriabirami.com/wp-content/uploads/2024/10/Sky_Blue-reset.png", originalUrl: "https://shriabirami.com/product/abirami-water-heater-geyser/" },
      { id: "cfg-green-switch", color: "Green", model: "Switch", price: 2199, sku: "ABH-CFG-GR-SW", image: "https://shriabirami.com/wp-content/uploads/2024/10/Sky_Blue-Switch.png", originalUrl: "https://shriabirami.com/product/abirami-water-heater-geyser/" },
      { id: "cfg-green-mcb", color: "Green", model: "MCB", price: 2250, sku: "ABH-CFG-GR-MCB", image: "https://shriabirami.com/wp-content/uploads/2024/10/Sky_Blue-MCB.png", originalUrl: "https://shriabirami.com/product/abirami-water-heater-geyser/" },
      { id: "cfg-green-smcb", color: "Green", model: "Switch & MCB", price: 2350, sku: "ABH-CFG-GR-SMCB", image: "https://shriabirami.com/wp-content/uploads/2024/10/Switch-Sky_Blue-MCB-1.png", originalUrl: "https://shriabirami.com/product/abirami-water-heater-geyser/" }
    ],
    gallery: [
      "https://shriabirami.com/wp-content/uploads/2024/10/red-Switch-MCB.png",
      "https://shriabirami.com/wp-content/uploads/2024/10/Gray-Switch-MCB.png",
      "https://shriabirami.com/wp-content/uploads/2024/10/BLUE-Switch-MCB.png",
      "https://shriabirami.com/wp-content/uploads/2024/10/Switch-Sky_Blue-MCB-1.png"
    ]
  }
];

/**
 * Expands the grouped product families into all 51 individual catalog records
 * matching the original WooCommerce shop inventory while preserving clean specs.
 */
window.getExpandedCatalogItems = function () {
  const expanded = [];
  window.ABIRAMI_PRODUCTS.forEach((product) => {
    // Variable products in original WooCommerce (Hot Star 1L 5-color & Configurable Water Heater) stay 1 catalog listing with variants;
    // All individually listed color products expand into individual cards (totaling 51).
    if (product.id === "hot-star-1l-premium" || product.id === "unified-water-heater") {
      expanded.push({
        ...product,
        isExpandedVariant: false,
        displayVariant: product.variants[0]
      });
    } else {
      product.variants.forEach((variant) => {
        const variantTitle = product.variants.length > 1
          ? `${product.name.replace(/\s*\(.*?\)/g, "")} – ${variant.color}`
          : product.name;
        expanded.push({
          ...product,
          id: `${product.id}__${variant.id}`,
          parentId: product.id,
          name: variantTitle,
          price: variant.price,
          sku: variant.sku,
          isExpandedVariant: true,
          displayVariant: variant,
          variants: [variant]
        });
      });
    }
  });
  return expanded;
};

/**
 * Snapshot base catalog & site data so cloud sync can re-apply overrides cleanly.
 */
const __ABIRAMI_BASE_SITE = JSON.parse(JSON.stringify(window.ABIRAMI_SITE));
const __ABIRAMI_BASE_CATEGORIES = JSON.parse(JSON.stringify(window.ABIRAMI_CATEGORIES));
const __ABIRAMI_BASE_PRODUCTS = JSON.parse(JSON.stringify(window.ABIRAMI_PRODUCTS));

/**
 * Apply Admin Panel overrides (prices, stock, badges, custom products, custom categories, store settings)
 * from localStorage onto window.ABIRAMI_*. Idempotent.
 */
window.applyAbiramiCatalogOverrides = function applyAbiramiCatalogOverrides() {
  try {
    // Reset to base snapshot before re-applying overrides
    window.ABIRAMI_SITE = JSON.parse(JSON.stringify(__ABIRAMI_BASE_SITE));
    window.ABIRAMI_CATEGORIES = JSON.parse(JSON.stringify(__ABIRAMI_BASE_CATEGORIES));
    window.ABIRAMI_PRODUCTS = JSON.parse(JSON.stringify(__ABIRAMI_BASE_PRODUCTS));

    const rawSettings = localStorage.getItem("abirami_admin_settings_v1");
    if (rawSettings) {
      const s = JSON.parse(rawSettings);
      if (s.gstin) window.ABIRAMI_SITE.gstin = s.gstin;
      if (s.contact) {
        if (s.contact.email) window.ABIRAMI_SITE.contact.email = s.contact.email;
        if (s.contact.whatsappNumber) window.ABIRAMI_SITE.contact.whatsappNumber = s.contact.whatsappNumber;
        if (Array.isArray(s.contact.phones) && s.contact.phones.length) {
          window.ABIRAMI_SITE.contact.phones = s.contact.phones;
        }
        if (s.contact.factoryAddress) window.ABIRAMI_SITE.contact.factoryAddress = s.contact.factoryAddress;
      }
      if (s.shippingRates) {
        Object.keys(s.shippingRates).forEach((k) => {
          if (window.ABIRAMI_SITE.shippingRates[k]) {
            Object.assign(window.ABIRAMI_SITE.shippingRates[k], s.shippingRates[k]);
          }
        });
      }
    }

    const rawCatalog = localStorage.getItem("abirami_admin_catalog_v1");
    if (rawCatalog) {
      const ov = JSON.parse(rawCatalog);
      const hidden = new Set(Array.isArray(ov.hiddenIds) ? ov.hiddenIds : []);
      const edits = ov.edits && typeof ov.edits === "object" ? ov.edits : {};
      const customProducts = Array.isArray(ov.customProducts) ? ov.customProducts : [];
      const customCategories = Array.isArray(ov.customCategories) ? ov.customCategories : [];

      customCategories.forEach((cc) => {
        if (cc && cc.id && cc.label && !window.ABIRAMI_CATEGORIES.some((c) => c.id === cc.id)) {
          window.ABIRAMI_CATEGORIES.push({
            id: cc.id,
            label: cc.label,
            count: 0,
            description: cc.description || "Custom product category",
            isCustom: true
          });
        }
      });

      for (let i = window.ABIRAMI_PRODUCTS.length - 1; i >= 0; i--) {
        const p = window.ABIRAMI_PRODUCTS[i];
        if (hidden.has(p.id)) {
          window.ABIRAMI_PRODUCTS.splice(i, 1);
          continue;
        }
        const patch = edits[p.id];
        if (patch) {
          if (typeof patch.price === "number" && patch.price > 0) {
            p.price = patch.price;
            if (Array.isArray(p.variants)) {
              p.variants.forEach((v) => { v.price = patch.price; });
            }
          }
          if (patch.name) p.name = patch.name;
          if (patch.badge !== undefined) p.badge = patch.badge;
          if (patch.stockStatus) p.stockStatus = patch.stockStatus;
          if (typeof patch.stockQty === "number") p.stockQty = patch.stockQty;
          if (typeof patch.featured === "boolean") p.featured = patch.featured;
          if (patch.image && Array.isArray(p.variants) && p.variants[0]) {
            p.variants[0].image = patch.image;
          }
        }
      }

      customProducts.forEach((cp) => {
        if (cp && cp.id && !hidden.has(cp.id) && !window.ABIRAMI_PRODUCTS.some((p) => p.id === cp.id)) {
          window.ABIRAMI_PRODUCTS.push(cp);
        }
      });
    }
  } catch {
    // Ignore malformed localStorage overrides
  }
};

window.syncAbiramiCloudCatalog = async function syncAbiramiCloudCatalog() {
  try {
    if (typeof fetch !== "function" || window.location.protocol === "file:") return;
    const res = await fetch(`/api/store/state?t=${Date.now()}`, { cache: "no-store" });
    if (!res.ok) return;
    const data = await res.json();
    if (!data || !data.ok || data.configured === false) return;

    let changed = false;
    if (data.catalog && typeof data.catalog === "object") {
      const next = JSON.stringify(data.catalog);
      if (localStorage.getItem("abirami_admin_catalog_v1") !== next) {
        localStorage.setItem("abirami_admin_catalog_v1", next);
        changed = true;
      }
    }
    if (data.settings && typeof data.settings === "object") {
      const nextS = JSON.stringify(data.settings);
      if (localStorage.getItem("abirami_admin_settings_v1") !== nextS) {
        localStorage.setItem("abirami_admin_settings_v1", nextS);
        changed = true;
      }
    }
    if (changed) {
      window.applyAbiramiCatalogOverrides();
      window.dispatchEvent(new CustomEvent("abirami:catalog-synced", { detail: data }));
    }
  } catch {
    // Offline or local static server without /api
  }
};

window.applyAbiramiCatalogOverrides();
window.syncAbiramiCloudCatalog();

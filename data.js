/**
 * NOCTURNE BAR & RESTAURANT — Central Content & Menu Data Store
 * Exposes `window.DATA` and global `const DATA` for all static sections.
 */
(function (root) {
  "use strict";

  const asset = (slug) => ({
    thumb: `assets/thumb/${slug}.webp`,
    image: `assets/full/${slug}.webp`
  });

  // 14-item loose garnish sprite catalog (4x4 sheet indices 0..13)
  const GARNISH_SPRITES = [
    { index: 0, id: "black-truffle", label: "Shaved Black Truffle", color: "#2A2421", emoji: "🍄", svgType: "truffle" },
    { index: 1, id: "gold-leaf", label: "Gold Leaf Flakes", color: "#D4AF37", emoji: "✨", svgType: "gold-leaf" },
    { index: 2, id: "microgreens", label: "Microgreens", color: "#4A7C59", emoji: "🌿", svgType: "herb" },
    { index: 3, id: "saffron-threads", label: "Saffron Threads", color: "#C84B31", emoji: "🌺", svgType: "thread" },
    { index: 4, id: "crispy-shallots", label: "Crispy Shallots", color: "#B87333", emoji: "🧅", svgType: "ring" },
    { index: 5, id: "charred-lime", label: "Charred Lime", color: "#6B8E23", emoji: "🍋", svgType: "citrus" },
    { index: 6, id: "heirloom-basil", label: "Heirloom Basil Leaves", color: "#3B6E4C", emoji: "🌱", svgType: "leaf" },
    { index: 7, id: "luxardo-cherry", label: "Luxardo Cherries", color: "#7B112C", emoji: "🍒", svgType: "berry" },
    { index: 8, id: "sea-salt-flakes", label: "Sea Salt Flakes", color: "#F5F2EB", emoji: "🧂", svgType: "crystal" },
    { index: 9, id: "edible-gold-dust", label: "Edible Gold Dust", color: "#E6C665", emoji: "✴️", svgType: "dust" },
    { index: 10, id: "star-anise", label: "Star Anise", color: "#5C3A21", emoji: "✳️", svgType: "star" },
    { index: 11, id: "crushed-hazelnut", label: "Crushed Hazelnut", color: "#A47551", emoji: "🌰", svgType: "crumb" },
    { index: 12, id: "yuzu-zest", label: "Yuzu Zest", color: "#E2C044", emoji: "🍊", svgType: "zest" },
    { index: 13, id: "micro-flowers", label: "Edible Micro-Flowers", color: "#C85A82", emoji: "🌸", svgType: "blossom" }
  ];

  const pickGarnishes = (...indices) =>
    indices.map((idx) => ({ ...GARNISH_SPRITES[idx] }));

  const MENU_ITEMS = [
    // Appetizers
    {
      id: "seared-scallops",
      name: "Seared Scallops",
      category: "appetizers",
      categoryLabel: "Appetizers",
      veg: false,
      price: 2250,
      description: "Pan-seared scallops with truffle beurre blanc, microgreens.",
      ...asset("seared-scallops")
    },
    {
      id: "wagyu-tartare",
      name: "Wagyu Tartare",
      category: "appetizers",
      categoryLabel: "Appetizers",
      veg: false,
      price: 2650,
      description: "Hand-cut wagyu, quail egg, crispy shallots, black garlic aioli.",
      ...asset("wagyu-tartare")
    },
    {
      id: "burrata-tomato",
      name: "Burrata & Heirloom Tomato",
      category: "appetizers",
      categoryLabel: "Appetizers",
      veg: true,
      price: 1850,
      description: "Creamy burrata, heirloom tomatoes, aged balsamic, basil oil.",
      ...asset("burrata-tomato")
    },

    // Mains & Grill
    {
      id: "ribeye-14oz",
      name: "Ribeye 14oz",
      category: "mains",
      categoryLabel: "Mains & Grill",
      veg: false,
      price: 4950,
      description: "Dry-aged ribeye, roasted bone marrow, charred broccolini.",
      ...asset("ribeye-14oz")
    },
    {
      id: "chilean-sea-bass",
      name: "Chilean Sea Bass",
      category: "mains",
      categoryLabel: "Mains & Grill",
      veg: false,
      price: 4250,
      description: "Miso-glazed sea bass, forbidden rice, yuzu beurre blanc.",
      ...asset("chilean-sea-bass")
    },
    {
      id: "duck-confit",
      name: "Duck Confit",
      category: "mains",
      categoryLabel: "Mains & Grill",
      veg: false,
      price: 3650,
      description: "Slow-cooked duck leg, cherry reduction, creamy polenta.",
      ...asset("duck-confit")
    },
    {
      id: "executive-grand-feast",
      name: "Executive Grand Feast",
      category: "mains",
      categoryLabel: "Mains & Grill",
      veg: false,
      price: 6800,
      description: "Multi-course curated tasting menu with sommelier wine pairings.",
      ...asset("grand-feast")
    },

    // Artisanal Cocktails
    {
      id: "midnight-manhattan",
      name: "Midnight Manhattan",
      category: "cocktails",
      categoryLabel: "Artisanal Cocktails",
      veg: true,
      price: 1450,
      description: "Rye whiskey, sweet vermouth, black walnut bitters, luxardo cherry.",
      ...asset("midnight-manhattan")
    },
    {
      id: "golden-hour",
      name: "Golden Hour",
      category: "cocktails",
      categoryLabel: "Artisanal Cocktails",
      veg: true,
      price: 1650,
      description: "Aged rum, saffron syrup, fresh citrus, gold leaf.",
      ...asset("golden-hour")
    },
    {
      id: "crimson-smoke",
      name: "Crimson Smoke",
      category: "cocktails",
      categoryLabel: "Artisanal Cocktails",
      veg: true,
      price: 1550,
      description: "Mezcal, hibiscus, lime, smoked salt rim.",
      ...asset("crimson-smoke")
    },
    {
      id: "royal-botanical-elixir",
      name: "Royal Botanical Elixir",
      category: "cocktails",
      categoryLabel: "Artisanal Cocktails",
      veg: true,
      price: 1750,
      description: "Artisanal gin, elderflower, gold leaf flakes, botanical foam.",
      ...asset("royal-botanical")
    },

    // Sommelier & Tasting
    {
      id: "nocturne-old-fashioned",
      name: "Nocturne Old Fashioned",
      category: "sommelier",
      categoryLabel: "Sommelier & Tasting",
      veg: true,
      price: 1600,
      description: "Small-batch bourbon, smoked demerara, orange oils, charred cedar.",
      ...asset("nocturne-haven")
    },
    {
      id: "saffron-negroni",
      name: "Saffron Negroni",
      category: "sommelier",
      categoryLabel: "Sommelier & Tasting",
      veg: true,
      price: 1650,
      description: "Botanical gin, bitter aperitivo, saffron-infused sweet vermouth, flamed peel.",
      ...asset("golden-hour")
    },
    {
      id: "velvet-espresso-martini",
      name: "Velvet Espresso Martini",
      category: "sommelier",
      categoryLabel: "Sommelier & Tasting",
      veg: true,
      price: 1500,
      description: "Cold-brew concentrate, dark cacao liqueur, vanilla vodka, micro-foam.",
      ...asset("crimson-smoke")
    },
    {
      id: "sommelier-reserve-flight",
      name: "Sommelier Reserve Flight",
      category: "sommelier",
      categoryLabel: "Sommelier & Tasting",
      veg: true,
      price: 2950,
      description: "Three curated 75ml cellar pours from Grand Cru and reserve vintages.",
      ...asset("sommelier-cellar")
    },

    // Patisserie & Desserts
    {
      id: "chocolate-decadence",
      name: "Chocolate Decadence",
      category: "desserts",
      categoryLabel: "Patisserie & Desserts",
      veg: true,
      price: 1650,
      description: "70% dark chocolate torte, raspberry coulis, vanilla gelato.",
      ...asset("chocolate-decadence")
    },
    {
      id: "creme-brulee",
      name: "Crème Brûlée",
      category: "desserts",
      categoryLabel: "Patisserie & Desserts",
      veg: true,
      price: 1650,
      description: "Classic vanilla bean custard, caramelized sugar, fresh berries.",
      ...asset("creme-brulee")
    },
    {
      id: "artisanal-dessert-symphony",
      name: "Artisanal Dessert Symphony",
      category: "desserts",
      categoryLabel: "Patisserie & Desserts",
      veg: true,
      price: 1950,
      description: "Handcrafted patisserie selection with wild berry reduction.",
      ...asset("dessert-symphony")
    }
  ];

  const WEEKDAY_SLOTS = [
    "5:00 PM", "5:30 PM", "6:00 PM", "6:30 PM", "7:00 PM",
    "7:30 PM", "8:00 PM", "8:30 PM", "9:00 PM", "9:30 PM"
  ];

  const WEEKEND_SLOTS = [
    ...WEEKDAY_SLOTS,
    "10:00 PM", "10:30 PM"
  ];

  const DATA = {
    brand: {
      name: "NOCTURNE",
      subtitle: "BAR & RESTAURANT",
      tagline: "Taste the Motion. Feel the Night.",
      subTagline: "An immersive dining experience where culinary artistry meets atmospheric elegance",
      footerTagline: "Where culinary excellence meets atmospheric elegance. Experience luxury dining in the heart of the city.",
      currency: "₹",
      domain: "https://restaurant-r26t.vercel.app/",
      address: "123 Nightfall Avenue, Downtown District, Metropolis, ST 12345",
      phone: "+1 (555) 123-4567",
      whatsappNumber: "15551234567",
      email: "reservations@nocturne.com",
      dressCode: "Smart Elegant",
      copyright: "© 2026 Nocturne Bar & Restaurant. All rights reserved.",
      socialLinks: {
        instagram: "#",
        facebook: "#",
        twitter: "#"
      }
    },

    openingHours: {
      schedule: {
        0: { day: "Sunday", short: "Sun", closed: true, open: null, close: null, overnight: false, label: "Closed" },
        1: { day: "Monday", short: "Mon", closed: true, open: null, close: null, overnight: false, label: "Closed" },
        2: { day: "Tuesday", short: "Tue", closed: false, open: "17:00", close: "23:00", overnight: false, label: "5:00 PM – 11:00 PM" },
        3: { day: "Wednesday", short: "Wed", closed: false, open: "17:00", close: "23:00", overnight: false, label: "5:00 PM – 11:00 PM" },
        4: { day: "Thursday", short: "Thu", closed: false, open: "17:00", close: "23:00", overnight: false, label: "5:00 PM – 11:00 PM" },
        5: { day: "Friday", short: "Fri", closed: false, open: "17:00", close: "01:00", overnight: true, label: "5:00 PM – 1:00 AM" },
        6: { day: "Saturday", short: "Sat", closed: false, open: "17:00", close: "01:00", overnight: true, label: "5:00 PM – 1:00 AM" }
      },
      summary: [
        { days: "Tue – Thu", hours: "5:00 PM – 11:00 PM", open: true },
        { days: "Fri – Sat", hours: "5:00 PM – 1:00 AM", open: true },
        { days: "Sun – Mon", hours: "Closed", open: false }
      ],
      timeSlots: {
        weekday: WEEKDAY_SLOTS,
        weekend: WEEKEND_SLOTS,
        all: WEEKEND_SLOTS
      },
      guestRange: { min: 1, max: 8 }
    },

    garnishSprites: GARNISH_SPRITES,

    signatureDishes: [
      {
        id: "seared-scallops",
        name: "Seared Scallops",
        course: "Appetizer",
        veg: false,
        price: 2250,
        description: "Pan-seared scallops with truffle beurre blanc, microgreens.",
        ...asset("seared-scallops"),
        garnishes: pickGarnishes(0, 2, 8, 12, 9, 13)
      },
      {
        id: "wagyu-tartare",
        name: "Wagyu Tartare",
        course: "Appetizer",
        veg: false,
        price: 2650,
        description: "Hand-cut wagyu, quail egg, crispy shallots, black garlic aioli.",
        ...asset("wagyu-tartare"),
        garnishes: pickGarnishes(0, 4, 8, 2, 1, 13)
      },
      {
        id: "burrata-tomato",
        name: "Burrata & Heirloom Tomato",
        course: "Appetizer",
        veg: true,
        price: 1850,
        description: "Creamy burrata, heirloom tomatoes, aged balsamic, basil oil.",
        ...asset("burrata-tomato"),
        garnishes: pickGarnishes(6, 8, 2, 13, 12)
      },
      {
        id: "ribeye-14oz",
        name: "Ribeye 14oz",
        course: "Mains & Grill",
        veg: false,
        price: 4950,
        description: "Dry-aged ribeye, roasted bone marrow, charred broccolini.",
        ...asset("ribeye-14oz"),
        garnishes: pickGarnishes(0, 8, 4, 2, 10)
      },
      {
        id: "chilean-sea-bass",
        name: "Chilean Sea Bass",
        course: "Mains & Grill",
        veg: false,
        price: 4250,
        description: "Miso-glazed sea bass, forbidden rice, yuzu beurre blanc.",
        ...asset("chilean-sea-bass"),
        garnishes: pickGarnishes(12, 5, 2, 8, 3, 9)
      },
      {
        id: "duck-confit",
        name: "Duck Confit",
        course: "Mains & Grill",
        veg: false,
        price: 3650,
        description: "Slow-cooked duck leg, cherry reduction, creamy polenta.",
        ...asset("duck-confit"),
        garnishes: pickGarnishes(7, 10, 4, 2, 8)
      },
      {
        id: "chocolate-decadence",
        name: "Chocolate Decadence",
        course: "Patisserie",
        veg: true,
        price: 1650,
        description: "70% dark chocolate torte, raspberry coulis, vanilla gelato.",
        ...asset("chocolate-decadence"),
        garnishes: pickGarnishes(1, 9, 11, 7, 13)
      },
      {
        id: "creme-brulee",
        name: "Crème Brûlée",
        course: "Patisserie",
        veg: true,
        price: 1650,
        description: "Classic vanilla bean custard, caramelized sugar, fresh berries.",
        ...asset("creme-brulee"),
        garnishes: pickGarnishes(1, 9, 3, 7, 13)
      }
    ],

    menuCategories: [
      { id: "appetizers", label: "Appetizers", subtitle: "First Impressions" },
      { id: "mains", label: "Mains & Grill", subtitle: "Open Hearth & Sea" },
      { id: "cocktails", label: "Artisanal Cocktails", subtitle: "Nocturne Mixology" },
      { id: "sommelier", label: "Sommelier & Tasting", subtitle: "Cellar & Reserve Spirits" },
      { id: "desserts", label: "Patisserie & Desserts", subtitle: "Final Act" }
    ],

    menuItems: MENU_ITEMS,

    kitchenShowcase: {
      headline: "Crafted with Precision",
      subheadline: "Inside the Nocturne Pass — open-flame searing, botanical infusions, and plated elegance until 1 AM on weekends.",
      poster: "assets/full/crafted-kitchen.webp",
      posterThumb: "assets/thumb/crafted-kitchen.webp",
      // Optional video paths intentionally null so static deployments avoid 404 console errors until local clips are added
      mobileVideo: null,
      desktopVideo: null,
      combos: [
        {
          id: "combo-chefs-pick",
          tag: "Chef's pick",
          title: "Nocturne Signature Tasting",
          description: "Seared Scallops, Chilean Sea Bass, Golden Hour cocktail, and Crème Brûlée.",
          rating: "4.9",
          originalPrice: 9800,
          price: 8200,
          savings: 1600,
          ...asset("haute-cuisine"),
          items: ["Seared Scallops", "Chilean Sea Bass", "Golden Hour", "Crème Brûlée"]
        },
        {
          id: "combo-signature",
          tag: "Signature",
          title: "Midnight Steakhouse Pairing",
          description: "Wagyu Tartare, dry-aged Ribeye 14oz with bone marrow, and a Midnight Manhattan.",
          rating: "4.9",
          originalPrice: 9050,
          price: 7600,
          savings: 1450,
          ...asset("ribeye-14oz"),
          items: ["Wagyu Tartare", "Ribeye 14oz", "Midnight Manhattan"]
        },
        {
          id: "combo-date-night",
          tag: "Date night",
          title: "Candlelight for Two",
          description: "Burrata & Heirloom Tomato, Seared Scallops, Duck Confit, two signature cocktails, and Chocolate Decadence.",
          rating: "5.0",
          originalPrice: 12600,
          price: 10500,
          savings: 2100,
          ...asset("intimate-lounge"),
          items: ["Burrata & Heirloom Tomato", "Seared Scallops", "Duck Confit", "2× Cocktails", "Chocolate Decadence"]
        },
        {
          id: "combo-group",
          tag: "Group",
          title: "Executive Grand Feast Table",
          description: "Curated four-course spread for four guests with Sommelier Reserve Flight and Artisanal Dessert Symphony.",
          rating: "4.8",
          originalPrice: 27200,
          price: 22800,
          savings: 4400,
          ...asset("grand-feast"),
          items: ["Executive Grand Feast", "Sommelier Reserve Flight", "Artisanal Dessert Symphony"]
        }
      ]
    },

    diningStrips: [
      {
        id: "grand-dining-hall",
        title: "Grand Dining Hall",
        subtitle: "Candlelit Opulence",
        capacity: "2–8 Guests",
        description: "Architectural bronze accents, dramatic shadow-play lighting, and plush banquettes anchoring the main room.",
        ...asset("grand-dining-hall")
      },
      {
        id: "intimate-lounges",
        title: "Intimate Lounges",
        subtitle: "Velvet Corners",
        capacity: "2–6 Guests",
        description: "Secluded deep-tufted booths curated for unhurried conversation, late-night pours, and quiet luxury.",
        ...asset("intimate-lounge")
      },
      {
        id: "mixology-bar-counter",
        title: "Mixology Bar Counter",
        subtitle: "Front-Row Alchemy",
        capacity: "1–4 Guests",
        description: "Illuminated onyx bar top with direct views of smoked infusions, hand-carved crystal ice, and botanical craft.",
        ...asset("nocturne-haven")
      },
      {
        id: "sommelier-cellar",
        title: "Sommelier Cellar",
        subtitle: "Private Reserve Room",
        capacity: "6–12 Guests",
        description: "Glass-enclosed wine sanctuary housing rare Old World vintages and bespoke multi-course pairings.",
        ...asset("sommelier-cellar")
      },
      {
        id: "chefs-pass",
        title: "Chef's Pass",
        subtitle: "Culinary Theater",
        capacity: "2–4 Guests",
        description: "Counter seating beside the open hearth where dry-aged cuts and delicate seafood receive their final finish.",
        ...asset("crafted-kitchen")
      }
    ],

    drinksReel: {
      adjectives: ["Atmospheric", "Artisanal", "Unforgettable"],
      finalStatement: "Crafted for the Night.",
      ribbonText: "NOCTURNE MIXOLOGY · MIDNIGHT MANHATTAN · GOLDEN HOUR · CRIMSON SMOKE · ROYAL BOTANICAL ELIXIR · ",
      drinks: [
        {
          num: "01",
          id: "midnight-manhattan",
          name: "Midnight Manhattan",
          notes: "Rye whiskey, sweet vermouth, black walnut bitters, luxardo cherry",
          price: 1450,
          ...asset("midnight-manhattan")
        },
        {
          num: "02",
          id: "golden-hour",
          name: "Golden Hour",
          notes: "Aged rum, saffron syrup, fresh citrus, 24k gold leaf",
          price: 1650,
          ...asset("golden-hour")
        },
        {
          num: "03",
          id: "crimson-smoke",
          name: "Crimson Smoke",
          notes: "Mezcal, hibiscus, fresh lime, smoked sea salt rim",
          price: 1550,
          ...asset("crimson-smoke")
        },
        {
          num: "04",
          id: "royal-botanical-elixir",
          name: "Royal Botanical Elixir",
          notes: "Artisanal gin, elderflower, gold leaf flakes, botanical foam",
          price: 1750,
          ...asset("royal-botanical")
        },
        {
          num: "05",
          id: "nocturne-old-fashioned",
          name: "Nocturne Old Fashioned",
          notes: "Small-batch bourbon, smoked demerara, orange oils, charred cedar",
          price: 1600,
          ...asset("nocturne-haven")
        },
        {
          num: "06",
          id: "saffron-negroni",
          name: "Saffron Negroni",
          notes: "Botanical gin, bitter aperitivo, saffron vermouth, flamed peel",
          price: 1650,
          ...asset("golden-hour")
        },
        {
          num: "07",
          id: "velvet-espresso-martini",
          name: "Velvet Espresso Martini",
          notes: "Cold-brew concentrate, dark cacao liqueur, vanilla vodka, micro-foam",
          price: 1500,
          ...asset("crimson-smoke")
        },
        {
          num: "08",
          id: "sommelier-reserve-flight",
          name: "Sommelier Reserve Flight",
          notes: "Three curated 75ml pours from Grand Cru and reserve vintages",
          price: 2950,
          ...asset("sommelier-cellar")
        }
      ]
    },

    offers: [
      {
        id: "weekend-tasting-table",
        badge: "Fri – Sat · Till 1 AM",
        title: "Weekend Tasting Table",
        subtitle: "Five-course chef's progression with midnight dessert finale",
        description: "Reserve our late-evening tasting menu crafted around dry-aged cuts, line-caught sea bass, and patisserie.",
        code: "NOCTURNE5",
        validDays: "Friday & Saturday, 5:00 PM – 1:00 AM",
        ctaText: "Reserve Tasting Table",
        ...asset("haute-cuisine")
      },
      {
        id: "golden-hour-mixology",
        badge: "Tue – Thu · 5–7 PM",
        title: "Golden Hour Mixology",
        subtitle: "Complimentary artisanal amuse-bouche with two signature cocktails",
        description: "Open the evening at the onyx bar with Midnight Manhattans, Golden Hour pours, and chef's bite pairings.",
        code: "GOLDENHR",
        validDays: "Tuesday – Thursday, 5:00 PM – 7:00 PM",
        ctaText: "Book Bar Counter",
        ...asset("golden-hour")
      },
      {
        id: "executive-group-feast",
        badge: "4–8 Guests · Private",
        title: "Executive Group Feast",
        subtitle: "Curated multi-course spread & savings on sommelier bottles",
        description: "Designed for celebratory dinners in our Grand Dining Hall or Private Dining Suite with dedicated service.",
        code: "GRANDFEAST",
        validDays: "Tuesday – Saturday",
        ctaText: "Plan Group Table",
        ...asset("grand-feast")
      },
      {
        id: "sommelier-cellar-pairing",
        badge: "Reserve Cellar",
        title: "Sommelier Cellar Pairing",
        subtitle: "Bespoke 3-pour vintage flight paired to your mains",
        description: "Let our head sommelier match Old World Grand Cru selections to your Ribeye 14oz or Duck Confit.",
        code: "CELLAR3",
        validDays: "Tuesday – Saturday",
        ctaText: "Add Cellar Pairing",
        ...asset("sommelier-cellar")
      }
    ],

    stations: [
      {
        id: "open-hearth",
        side: "left",
        title: "The Open Hearth",
        subtitle: "Culinary Precision & Flame",
        marqueeText: "DRY-AGED RIBEYE · CHILEAN SEA BASS · SEARED SCALLOPS · DUCK CONFIT · WAGYU TARTARE · ",
        description: "Where cast-iron searing, marrow glazes, and delicate beurre blanc meet late-night fine dining.",
        ...asset("haute-cuisine"),
        seatingCard: {
          title: "Grand Dining Hall",
          seats: "2–8 Guests",
          note: "Smart Elegant · Candlelit Tables",
          ...asset("grand-dining-hall")
        }
      },
      {
        id: "mixology-bar",
        side: "right",
        title: "The Mixology Bar",
        subtitle: "Smoked Botanicals & Rare Spirits",
        marqueeText: "MIDNIGHT MANHATTAN · GOLDEN HOUR · CRIMSON SMOKE · ROYAL BOTANICAL · SAFFRON NEGRONI · ",
        description: "Hand-carved crystal ice, saffron syrups, gold leaf garnishes, and cellar pours until 1 AM.",
        ...asset("golden-hour"),
        seatingCard: {
          title: "Mixology Bar Counter",
          seats: "1–4 Guests",
          note: "Open till 1:00 AM Fri–Sat",
          ...asset("nocturne-haven")
        }
      }
    ],

    nights: [
      {
        id: "tue-aperitivo",
        day: "Tuesday",
        title: "Twilight Aperitivo",
        category: "Mixology",
        hours: "5:00 PM – 11:00 PM",
        description: "Saffron Negronis, botanical infusions, and crisp burrata plates to ease into the week.",
        ...asset("golden-hour")
      },
      {
        id: "wed-sommelier",
        day: "Wednesday",
        title: "Sommelier Uncorked",
        category: "Cellar Tasting",
        hours: "5:00 PM – 11:00 PM",
        description: "Guided reserve vintage flights paired alongside seared scallops and duck confit.",
        ...asset("sommelier-cellar")
      },
      {
        id: "thu-chefs-table",
        day: "Thursday",
        title: "Chef's Tasting Table",
        category: "Culinary",
        hours: "5:00 PM – 11:00 PM",
        description: "Multi-course seasonal progression served directly from the Chef's Pass.",
        ...asset("haute-cuisine")
      },
      {
        id: "fri-sat-midnight",
        day: "Fri – Sat",
        title: "Midnight at Nocturne",
        category: "Late Night",
        hours: "5:00 PM – 1:00 AM",
        description: "Extended kitchen & cocktail service under amber candlelight until 1:00 AM.",
        ...asset("grand-dining-hall")
      },
      {
        id: "mood-velvet-lounge",
        day: "Mood · Lounge",
        title: "Velvet Lounge Sessions",
        category: "Atmosphere",
        hours: "Evening Service",
        description: "Intimate booth seating, smoked mezcal pours, and unhurried after-dinner ambiance.",
        ...asset("intimate-lounge")
      },
      {
        id: "mood-patisserie",
        day: "Mood · Sweet",
        title: "After-Hours Patisserie",
        category: "Dessert Bar",
        hours: "Late Service",
        description: "70% dark chocolate torte, caramelized crème brûlée, and velvet espresso martinis.",
        ...asset("chocolate-decadence")
      }
    ],

    seatingZones: [
      {
        id: "bar-counter",
        name: "Bar Counter",
        capacity: "1–4 Guests",
        description: "Onyx cocktail bar seating with front-row mixology.",
        ...asset("nocturne-haven")
      },
      {
        id: "grand-dining-hall",
        name: "Grand Dining Hall",
        capacity: "2–8 Guests",
        description: "Candlelit main floor beneath warm bronze lighting.",
        ...asset("grand-dining-hall")
      },
      {
        id: "intimate-lounge",
        name: "Intimate Lounge",
        capacity: "2–6 Guests",
        description: "Plush velvet booths ideal for date nights and late pours.",
        ...asset("intimate-lounge")
      },
      {
        id: "private-dining-suite",
        name: "Private Dining Suite",
        capacity: "6–12 Guests",
        description: "Secluded dining room for executive feasts and celebrations.",
        ...asset("location-card")
      }
    ],

    infoCards: {
      hours: {
        title: "Hours",
        lines: ["Tue–Thu: 5PM–11PM", "Fri–Sat: 5PM–1AM", "Sun–Mon: Closed"],
        ...asset("hours-card")
      },
      location: {
        title: "Location",
        lines: ["123 Nightfall Avenue", "Downtown District, Metropolis, ST 12345"],
        ...asset("location-card")
      },
      contact: {
        title: "Contact",
        lines: ["+1 (555) 123-4567", "reservations@nocturne.com"],
        ...asset("contact-card")
      }
    }
  };

  root.DATA = DATA;
})(typeof window !== "undefined" ? window : globalThis);

const DATA = (typeof window !== "undefined" ? window : globalThis).DATA;

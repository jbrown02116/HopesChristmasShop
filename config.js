/**
 * ============================================================================
 * HOPE'S CHRISTMAS SHOP — ANNUAL SITE CONFIGURATION
 * ============================================================================
 * Update this single file each year to refresh dates, application status,
 * location/construction notices, impact numbers, gift ideas, and external URLs.
 * No HTML or CSS edits are required for routine yearly updates!
 */

window.HCS_CONFIG = {
  // --------------------------------------------------------------------------
  // 1. BRANDING & LOGO
  // --------------------------------------------------------------------------
  branding: {
    name: "Hope’s Christmas Shop",
    serviceArea: "Boone County, Indiana",
    ageRange: "0–15",
    announcementText:
      "Hope’s Christmas Shop — Helping local families make Christmas brighter for children ages 0–15",
    /**
     * Web-optimized logo (800x800 PNG). Full 2000x2000 master is saved at
     * ./assets/hopes-christmas-shop-logo.png.
     */
    logoSrc: "./assets/logo.png",
    logoAlt:
      "Hope’s Christmas Shop circular emblem featuring a forest-green Christmas tree with a subtle cross, gold star, and double gold rings",
  },

  // --------------------------------------------------------------------------
  // 2. ANNUAL PROGRAM SCHEDULE & APPLICATION STATUS
  // --------------------------------------------------------------------------
  program: {
    year: 2026,
    nextOpenYear: 2027,
    /**
     * Set applicationsOpen to `true` when registration opens next season.
     * When `false`, the hero CTA shows the Burgundy closed/reminder button and
     * opens the 2027 Reminder Signup modal.
     * When `true`, it becomes an active registration link using `applicationUrl`.
     */
    applicationsOpen: false,
    applicationUrl: "", // e.g., "https://forms.gle/your-2027-family-form"

    // Hero primary status button text
    closedButtonLabel: "Application re-opens in 2027",
    openButtonLabel: "Apply for 2027 Christmas Assistance",

    // Schedule dates shown in the Eligibility / Program Details card
    dates: {
      applications: {
        label: "Applications",
        value: "November 20, 2026",
        statusBadge: "Closed — Re-opens 2027",
        isClosed: true,
      },
      giftSelection: {
        label: "Gift Selection",
        value: "12/8/26 – 12/10/26",
        note: "By appointment only",
      },
      pickup: {
        label: "Pickup",
        value: "12/12/26",
        note: "By appointment only",
      },
    },

    // Temporary location / construction notice callout box
    locationNotice: {
      enabled: true, // Set to false once construction is complete
      eyebrow: "2026 Shopping & Pickup Location Update",
      reason:
        "Due to construction at Hope Community Church, pick-up and parent shopping will be held at:",
      venueName: "Countryside Christian Fellowship",
      addressLine: "600 West 500 North, Lebanon, IN 46052",
      mapsQuery: "600 West 500 North, Lebanon, IN 46052",
    },
  },

  // --------------------------------------------------------------------------
  // 3. COMMUNITY IMPACT NUMBERS (3 or 4 items supported automatically)
  // --------------------------------------------------------------------------
  impactStats: [
    {
      value: 250,
      suffix: "+",
      label: "Families Served",
      detail: "Local Boone County families helped each Christmas season",
    },
    {
      value: 1000,
      suffix: "+",
      label: "Gifts Shared",
      detail: "New toys, books, and games placed under local trees",
    },
    {
      value: 100,
      suffix: "+",
      label: "Volunteers",
      detail: "Neighbors sorting, stocking, greeting, and serving with love",
    },
    /*
     * Optional 4th stat — uncomment and customize whenever you want a 4-card row:
     * {
     *   value: 75,
     *   suffix: "+",
     *   label: "Community Partners",
     *   detail: "Local churches, schools, civic groups, and businesses",
     * },
     */
  ],

  // --------------------------------------------------------------------------
  // 4. CONTACT & ADMIN INFORMATION
  // --------------------------------------------------------------------------
  contact: {
    directorName: "Kim Brown",
    directorRole: "Program Director",
    phoneDisplay: "765-482-1709",
    phoneHref: "tel:7654821709",
    adminAddress: "665 West 375 North, Lebanon, IN 46052",
    adminMapsQuery: "665 West 375 North, Lebanon, IN 46052",
    checkPayableTo: "Hope’s Christmas Shop",
  },

  // --------------------------------------------------------------------------
  // 5. EXTERNAL FORM & DONATION LINKS
  // --------------------------------------------------------------------------
  links: {
    /**
     * Add your online giving URL (e.g., PayPal, Tithe.ly, Givebutter, Stripe).
     * If left blank, the "Give Financially" button smoothly reveals mail-in /
     * phone giving details so donors always have a working next step.
     */
    donateUrl: "",
    /**
     * Deployed Google Apps Script Web App URL (ends in /exec) from
     * google-apps-script/Code.gs. Routes all 3 forms to their dedicated Google
     * Sheet and generates a branded PDF receipt in Google Drive automatically.
     */
    googleAppsScriptUrl:
      "https://script.google.com/macros/s/AKfycbxAHpNlluzz-lzyznhlpRXYAhKmN_CqUX-DauGNdrMfMAtQvQGa8F6rFPiCLgmhh7Y2Sg/exec",
    /**
     * Optional per-form endpoint overrides (falls back to googleAppsScriptUrl).
     */
    reminderFormEndpoint: "",
    volunteerFormEndpoint: "",
    eligibilityFormEndpoint: "",
  },

  // --------------------------------------------------------------------------
  // 6. INTERACTIVE GIFT GUIDE IDEAS BY AGE GROUP (0–15)
  // --------------------------------------------------------------------------
  giftGuide: [
    {
      id: "0-2",
      label: "Ages 0–2",
      tagline: "Infants & Toddlers — sensory, safe, and developmental favorites",
      items: [
        { title: "Board Books & Soft Cloth Books", category: "Books" },
        { title: "Stacking Cups, Rings & Wooden Blocks", category: "Toys" },
        { title: "Push-and-Pull Walker Toys", category: "Active Play" },
        { title: "Musical Light-Up Learning Toys", category: "Sensory" },
        { title: "Shape Sorters & Activity Cubes", category: "Early Learning" },
        { title: "Soft Plush Animals & Cozy Blankets", category: "Comfort" },
      ],
    },
    {
      id: "3-5",
      label: "Ages 3–5",
      tagline: "Preschoolers — imagination, storytime, and hands-on discovery",
      items: [
        { title: "Picture Books & Beginner Readers", category: "Books" },
        { title: "Play-Doh Sets & Washable Art Supplies", category: "Creative" },
        { title: "LEGO Duplo & Magnetic Building Tiles", category: "Building" },
        { title: "Baby Dolls, Action Figures & Play Kitchens", category: "Pretend Play" },
        { title: "Candy Land, Chutes & Ladders & Memory Games", category: "Games" },
        { title: "Toy Cars, Trucks, Trains & Dinosaurs", category: "Toys" },
      ],
    },
    {
      id: "6-8",
      label: "Ages 6–8",
      tagline: "Early Elementary — building, reading adventures, and active fun",
      items: [
        { title: "LEGO Classic & Theme Building Sets", category: "Building" },
        { title: "Chapter Book Series & Graphic Novels", category: "Books" },
        { title: "Craft Kits, Friendship Bracelets & Drawing Pads", category: "Creative" },
        { title: "UNO, Connect 4, Sorry! & Junior Monopoly", category: "Games" },
        { title: "Science Kits, Slime Labs & STEM Sets", category: "STEM" },
        { title: "Soccer Balls, Basketballs & Jump Ropes", category: "Sports" },
      ],
    },
    {
      id: "9-11",
      label: "Ages 9–11",
      tagline: "Tweens — strategy games, hobbies, sports, and creative independence",
      items: [
        { title: "Complex LEGO Sets & Model Kits", category: "Building" },
        { title: "Strategy Board Games (Ticket to Ride, Clue, Catan Jr.)", category: "Games" },
        { title: "Art Marker Sets, Sketchbooks & Jewelry Kits", category: "Creative" },
        { title: "Popular Middle-Grade Fiction & Adventure Books", category: "Books" },
        { title: "Nerf Blasters, Skateboards & Outdoor Sports Gear", category: "Active" },
        { title: "Journals, LED Room Lights & Cozy Throws", category: "Room & Lifestyle" },
      ],
    },
    {
      id: "12-15",
      label: "Ages 12–15",
      tagline: "Early Teens — often our highest-need age group for donations!",
      highlight: "High-need age group — teen gifts are always deeply appreciated.",
      items: [
        { title: "Bluetooth Speakers & Wireless Earbuds", category: "Tech" },
        { title: "Young Adult (YA) Books & Graphic Novels", category: "Books" },
        { title: "Party & Strategy Games (Codenames, Exploding Kittens, Catan)", category: "Games" },
        { title: "Personal Care Gift Sets, Bath & Grooming Kits", category: "Personal Care" },
        { title: "Sports Equipment, Water Bottles & Gym Bags", category: "Sports & Lifestyle" },
        { title: "Art Supplies, Calligraphy Kits & Cozy Hoodies/Blankets", category: "Creative & Cozy" },
      ],
    },
  ],

  // --------------------------------------------------------------------------
  // 7. ELIGIBILITY QUICK FAQs
  // --------------------------------------------------------------------------
  eligibilityFaqs: [
    {
      question: "Who is eligible for Hope’s Christmas Shop?",
      answer:
        "Hope’s Christmas Shop serves local families living within the Boone County, Indiana service area who need extra assistance providing Christmas gifts for children ages 0–15. A parent or legal caregiver must complete the family registration.",
    },
    {
      question: "What ages are included in the program?",
      answer:
        "Children ages 0 through 15 are eligible to receive Christmas gifts through Hope’s Christmas Shop. During registration, parents and caregivers share each child’s age and general interests so we can help make Christmas special.",
    },
    {
      question: "What documentation might be requested?",
      answer:
        "Families may be asked to bring a photo ID and proof of Boone County residency (such as a utility bill, lease, or official mail) along with any confirmation details sent after registration is approved.",
    },
    {
      question: "How do Gift Selection and Pickup appointments work?",
      answer:
        "Approved families receive an appointment time and full instructions. For 2026, Gift Selection is by appointment only on 12/8/26 – 12/10/26, and Pickup is by appointment only on 12/12/26.",
    },
    {
      question: "Where will 2026 shopping and pickup take place?",
      answer:
        "Due to construction at Hope Community Church, 2026 parent shopping and gift pick-up are held at Countryside Christian Fellowship, 600 West 500 North, Lebanon, IN 46052.",
    },
    {
      question: "I missed the 2026 deadline. When do applications re-open?",
      answer:
        "2026 applications closed on November 20, 2026. Applications will re-open in fall 2027. You can join our 2027 Application Reminder list to receive an email or text notification as soon as dates are announced.",
    },
  ],
};

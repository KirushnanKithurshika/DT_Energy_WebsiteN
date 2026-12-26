/** All the text on the website. Words in {braces} are filled in by the code. */
export const en = {
  tagline: "Sustainable Energy for a Brighter Future",
  skipToContent: "Skip to content",
  getQuote: "Get a quote",
  /** Used inside sentences as {whatsapp}. */
  messageOnWhatsApp: "message us on WhatsApp",

  pages: {
    home: {
      title: "Rooftop solar in Sri Lanka",
      description:
        "Rooftop solar systems, battery storage and AC installation for homes and businesses in Sri Lanka. Offices in Colombo and Trincomalee.",
    },
    products: {
      title: "Products",
      description:
        "Solar panels, inverters, batteries, air conditioners and solar lights from trusted brands, supplied and installed by DT Energy.",
    },
    services: {
      title: "Services",
      description:
        "Solar installation, battery storage, consultation, financing and AC installation for homes and businesses in Sri Lanka.",
    },
    projects: {
      title: "Projects",
      description:
        "Photos and details of solar systems that DT Energy has installed in and around Trincomalee.",
    },
    billCalculator: {
      title: "Electricity bill calculator",
      description:
        "Work out your CEB (EDL) or LECO electricity bill at the current rates in Sri Lanka, for homes, shops, hotels, factories and more.",
    },
    calculator: {
      title: "Solar calculator",
      description:
        "Enter your electricity bill or units to see what size of solar system suits your home, and what it would earn at the current rates in Sri Lanka.",
    },
    solarCheck: {
      title: "Solar system check",
      description:
        "Find out if your solar system is working well. Enter the units it made or use a screenshot, and we compare them with the real weather in your district.",
    },
    careers: {
      title: "Careers",
      description: "Open positions at DT Energy, and how to apply.",
    },
    contact: {
      title: "Contact us",
      description:
        "Call, message or visit DT Energy in Colombo or Trincomalee, or send us the details for a solar quote.",
    },
    partners: {
      title: "Partners",
      description: "The equipment brands and banks that DT Energy works with.",
    },
  },

  header: {
    home: "Home",
    products: "Products",
    services: "Services",
    projects: "Projects",
    billCalculator: "Calculator",
    careers: "Careers",
    contact: "Contact Us",
    quote: "Get a quote",
    mainMenu: "Main",
    logo: "DT Energy home",
    call: "Call {phone}",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    language: "Language",
  },

  whatsApp: {
    button: "Message us on WhatsApp",
    message: "Hello DT Energy, I would like to know more about solar.",
  },

  footer: {
    partnerTitle: "Want to be a partner with us?",
    partnerText:
      "If you’re interested in a partnership and would like to find out more, one of our advisors will be glad to help.",
    partnerButton: "Email us about partnership",
    partnerEmailSubject: "Partnership",
    partnerEmailBody: "I am interested in a partnership.",
    partnerLink: "See our partners",
    contactTitle: "Contact us",
    solutionsTitle: "Our solutions",
    companyTitle: "Company",
    authorizedTitle: "Authorized by",
    rights: "All rights reserved.",
  },

  hero: {
    text: "Power your life with DT Energy, a sustainable solar service provider for homes and businesses in Sri Lanka.",
    projects: "See our projects",
  },

  /** The moving 3D house at the top of the front page. */
  solarHouse: {
    /** Read out to people who can't see the picture. */
    description:
      "A house in Sri Lanka with solar panels on its roof, and a DT Energy inverter and battery at its wall. By day, the panels run the home, charge the battery and supply the grid. At night, the battery runs the home. On a normal day, a {size} kW system makes about {units} units.",
    system: "{size} kW solar with battery",
    today: "{amount} units today",
    /** Shown beside a still picture. */
    aDay: "{amount} units a day",
    atNight: "The battery runs the home",
    /** How full the battery still is. */
    left: "{amount} left",
    pause: "Pause the moving picture",
    play: "Play the moving picture",
  },

  about: {
    title: "Who we are",
    lead: "Leading Sri Lanka towards a greener tomorrow with solar power.",
    paragraphs: [
      "At DT Energy, we are passionate about using the sun’s abundant energy to create a more sustainable and eco-friendly future for Sri Lanka. As a trusted leader in solar energy solutions, we focus on reliable and efficient rooftop solar systems, tailored to the energy needs of homes and businesses.",
      "Our goal is simple: reduce your energy bills while contributing to a cleaner environment. By choosing DT Energy, you’re investing in a renewable future, with long-term savings and environmental benefits for generations to come.",
    ],
    imageAlt:
      "Solar installers at work, a rooftop system, solar panels under a blue sky, and a light bulb with a young plant",
  },

  calculatorPrompt: {
    title: "How much solar do you need?",
    text: "Enter your electricity bill and see the size of system that suits your home.",
    button: "Try the solar calculator",
  },

  quote: {
    title: "Get a quote",
    lead: "Fill out the form and our friendly team will reach out to you within 24 hours to guide you every step of the way.",
    benefits: [
      "A free consultation tailored just for you",
      "Expert advice from our seasoned professionals",
      "Fast-tracked support for your inquiries",
    ],
    questions: "Got questions? Call {phone} or {whatsapp}.",
  },

  quotePrompt: {
    call: "or call {phone}",
  },

  forms: {
    optional: "(optional)",
    sending: "Sending…",
    contactInstead: "Please call {phone} or {whatsapp}.",
    name: "Name",
    phone: "Phone number",
    email: "Email",
    address: "Address",
    message: "Message",
    quoteSent: "Thank you. We have your request and will contact you within 24 hours.",
    quoteFailed: "We couldn’t send your request.",
    contactMethod: "How should we contact you?",
    contactMethods: { phone: "Phone", email: "Email" },
    position: "Position",
    availability: "When can you start?",
    resume: "Resume",
    coverLetter: "Cover letter",
    fileHint: "PDF or Word. Both files together can be up to {size} MB.",
    apply: "Send application",
    applicationSent: "Thank you. We have your application.",
    applicationFailed: "We couldn’t send your application.",
  },

  /** Used while the website has no address for the backend, so no forms and no weather. */
  withoutBackend: {
    quoteLead:
      "Message, call or email us, and our friendly team will guide you every step of the way.",
    quoteText: "Tell us about your home or business, and we will prepare your quote.",
    /** Above a message about the result of a calculator. */
    readyText:
      "WhatsApp and email open with this message. Add your name and address, then send it.",
    quoteSubject: "Quote request",
    quoteMessage: "Hello DT Energy, I would like a quote.",
    jobText:
      "Email us your resume, and a cover letter if you have one. Tell us the position, your phone number and when you can start.",
    jobSubject: "Job application",
    solarCheck: {
      description:
        "Find out if your solar system is working well. Enter the units it made or use a screenshot, and we compare them with what a good system makes.",
      text: "Is your solar system working well? Enter its size and the units it made, or use a screenshot from your inverter app. We compare them with what a good system makes.",
      districtHint: "Where your system is.",
      unsure: "It depends on the weather",
      unsureAdvice:
        "Rain or clouds may be the reason. If those days were sunny, look at these first:",
      weatherMethod:
        "From 5 to 15 units, rain or clouds may be the reason. If those days were sunny, the system needs a check.",
      estimateMethod:
        "This is an estimate. Shade and the direction of the roof matter too, and only a visit can find a fault.",
    },
  },

  errors: {
    nameMissing: "Enter your name.",
    phoneMissing: "Enter your phone number.",
    phoneInvalid: "Enter a full phone number, such as 071 333 9203.",
    addressMissing: "Enter the address for the installation.",
    emailMissing: "Enter your email address.",
    emailInvalid: "Enter a valid email address.",
    optionalEmailInvalid: "Enter a valid email address, or leave this empty.",
    messageMissing: "Tell us what you need.",
    positionMissing: "Choose a position.",
    availabilityMissing: "Tell us when you can start.",
    resumeMissing: "Attach your resume.",
    fileType: "Choose a PDF or Word file.",
    fileSize: "This file is too large. Both files together can be up to 4 MB.",
    tooLong: "This is too long. Please shorten it.",
    sizeMissing: "Enter the size of your system in kW.",
    unitsMissing: "Enter the units that your system made.",
    dateMissing: "Choose a date.",
    dayNotOver: "This day is not over yet. Use the units of an earlier day or month.",
    datesSwapped: "This date is before the first one.",
    periodTooLong: "Choose at most one year.",
    districtMissing: "Choose the district where your system is.",
  },

  servicesPage: {
    text: "Solar installation, battery storage, consultation, financing and air conditioning, tailored to your needs.",
    homeTitle: "Tailored solutions for you",
    onThisPage: "Services on this page",
    banksTitle: "Our banking partners",
    promptTitle: "Ready to start?",
    promptText: "Book a free consultation and our team will contact you within 24 hours.",
  },

  services: {
    "solar-installation": {
      title: "Solar Installation",
      description: "Customised, efficient solar installations to suit every energy requirement.",
      introduction:
        "Whether you want to power a home, a business or a large project, we design and configure each system around your space and energy needs.",
      points: [
        {
          title: "Rooftop",
          text: "Makes the most of the roof area you already have, which suits properties with limited space.",
        },
        {
          title: "Ground-mounted",
          text: "Suits larger properties and open land, with more flexibility and room for higher production.",
        },
      ],
      imageAlt: "Two installers in hard hats lifting a solar panel into place",
    },
    "battery-storage": {
      title: "Battery Storage Solutions",
      description: "Reliable energy storage that keeps power available whenever you need it.",
      introduction:
        "Our energy storage systems make your supply more efficient and reliable, and help you get the most from your solar investment.",
      points: [
        {
          title: "Advanced batteries",
          text: "Lithium-ion and lead-acid battery systems from three leading brands.",
        },
        {
          title: "Energy management",
          text: "Smart systems monitor your usage and release stored power when electricity costs are high or grid supply is limited.",
        },
        {
          title: "With or without the grid",
          text: "The right storage whether you are connected to the grid or want complete energy independence.",
        },
      ],
      imageAlt: "A storage battery standing beside a row of solar panels",
    },
    consultation: {
      title: "Consultation",
      description: "Professional advice on the right solar system for your site.",
      introduction:
        "We start with a personal energy assessment and recommend systems that suit your needs and budget. We also advise you on financing, savings and incentives, and on the regulations, permits and documents you need.",
      points: [
        {
          title: "Site assessment and consultation",
          text: "We visit your property to check roof space, orientation, shading and energy needs, then work out the best system size and position.",
        },
        {
          title: "Structural analysis",
          text: "We check that the structure can carry the system.",
        },
        {
          title: "Energy production estimates",
          text: "We estimate how much electricity the system will produce.",
        },
        {
          title: "System design, permits and paperwork",
          text: "We complete the design and get the necessary permits from the local authorities before work begins.",
        },
        {
          title: "Panel installation and wiring",
          text: "We mount the panels and complete the electrical wiring.",
        },
        {
          title: "Inspection, approval and grid connection",
          text: "The system is inspected, approved and connected to the grid.",
        },
        {
          title: "Commissioning and activation",
          text: "We switch the system on and confirm that it is working.",
        },
      ],
      imageAlt: "Two consultants looking over a solar panel together",
    },
    financing: {
      title: "Financing Assistance",
      description: "Going solar made easy, with financing options that fit your needs and budget.",
      introduction:
        "Solar lowers your energy bills and your carbon footprint, but the upfront cost can be a barrier. We offer financing options to match your needs and budget.",
      points: [
        {
          title: "Solar loans",
          text: "Loans for homeowners and businesses to pay for solar panels, with competitive interest rates and flexible repayment terms.",
        },
        {
          title: "Affordability",
          text: "You can invest in renewable energy without paying the full cost upfront.",
        },
        {
          title: "Energy savings",
          text: "Solar can reduce your bills substantially. How much you save depends on the size of your system and the sunlight at your location.",
        },
      ],
      imageAlt: "Stacks of coins and a light bulb beside a young plant",
    },
    "ac-installation": {
      title: "AC Installation",
      description:
        "Professional air conditioner installation with high-quality Midea systems, for efficient cooling and long-term performance.",
      introduction:
        "Every space has its own cooling needs. We look at your location, room size and usage, then recommend and install the most suitable system.",
      points: [
        {
          title: "Homes",
          text: "Energy-efficient air conditioning for houses, apartments and villas.",
        },
        {
          title: "Businesses",
          text: "Cooling for offices, shops, hotels and large commercial spaces, designed around your requirements.",
        },
        {
          title: "Midea systems",
          text: "A trusted international brand known for innovation, reliability and energy efficiency.",
        },
        {
          title: "Installation and maintenance",
          text: "We handle selection, installation, testing and upkeep, so the system keeps performing.",
        },
      ],
      imageAlt: "A technician beside an open wall-mounted air conditioner",
    },
  },

  systemTypes: {
    "on-grid": {
      title: "On-grid",
      text: "For places with a reliable grid connection. The system feeds the national grid, and you are paid for the power it supplies.",
      diagramAlt:
        "Diagram: panels feed an inverter, which supplies the house and exchanges power with the grid through a meter",
    },
    "off-grid": {
      title: "Off-grid",
      text: "For remote areas. Advanced battery storage gives you energy independence without a grid connection.",
      diagramAlt:
        "Diagram: panels charge a battery through a charge controller, and an inverter supplies the house",
    },
    hybrid: {
      title: "Hybrid",
      text: "Combines the benefits of both, with battery storage and a grid connection for the most reliability and flexibility.",
      diagramAlt:
        "Diagram: an inverter links the panels, a battery pack, the house loads and the grid",
    },
  },

  productsPage: {
    text: "Quality solar panels, inverters, batteries, air conditioners and solar lights for reliable, sustainable energy.",
    promptTitle: "Not sure what you need?",
    promptText: "Tell us about your home or business and we will recommend the right products.",
  },

  products: {
    "solar-panels": {
      title: "Solar panels",
      paragraphs: [
        "Our installations use premium panels from JA Solar, Phono Solar and Ulica Solar, known for their performance, durability and efficiency.",
        "The manufacturers back their panels with long warranties, covering power output for up to 30 years depending on the model.",
      ],
      imageAlt: "Two solar panels standing side by side",
    },
    inverters: {
      title: "Inverters",
      paragraphs: [
        "We rely on Solis, FoxESS and Huawei inverters to keep solar power systems running smoothly in homes and businesses.",
        "Solis inverters are reliable and easy to use. FoxESS keeps working efficiently in challenging conditions. Huawei adds intelligent monitoring and robust protection.",
      ],
      imageAlt: "A solar inverter with its isolator switches",
    },
    batteries: {
      title: "Batteries",
      paragraphs: [
        "Battery systems from Panasonic, Energynet and SF Sonic store your solar energy, so you have power without interruption and rely less on the grid.",
        "Panasonic batteries offer high energy density and stability. Energynet is designed for efficient storage and backup during outages. SF Sonic batteries are robust and handle changing demand with ease.",
      ],
      imageAlt: "A black storage battery",
    },
    "air-conditioners": {
      title: "Air conditioners",
      paragraphs: [
        "Energy-efficient air conditioners from Midea work with your solar system and cool powerfully while using less electricity.",
        "They suit both homes and businesses, lower your energy costs and keep you comfortable throughout the year.",
      ],
      imageAlt: "A white wall-mounted air conditioner",
    },
    "solar-lights": {
      title: "Solar lights",
      paragraphs: [
        "Solar lights give reliable indoor and outdoor lighting from clean energy, for homes, streets, gardens and commercial spaces.",
        "They are durable, efficient and need little maintenance. They cut electricity bills and improve safety and visibility.",
      ],
      imageAlt: "Solar street lights, one mounted on a pole",
    },
  },

  projectsPage: {
    title: "Our projects",
    text: "Solar systems we have designed and installed, with photos of each one.",
    homeTitle: "Some of our finished solar projects",
    /** The card of a project on the front page. */
    card: {
      system: "{size} kW rooftop solar panel installation",
      city: "City",
      units: "Units",
      perMonth: "{units} a month",
      completed: "Completed",
      benefitsTitle: "Key benefits",
      benefits: [
        "Reliable energy supply",
        "Eco-friendly solution",
        "Cost-effective power generation",
      ],
    },
    allPhotos: "See the full gallery",
    /** The space around the number belongs to the sentence, so the order can change. */
    name: "{size} kW in {city}",
    monthlyUnits: "{units} units a month",
    completed: "Completed in {month}",
    photosOf: "Photos: {name}",
    enlarge: "Enlarge photo: {photo}",
    previous: "Previous photo",
    next: "Next photo",
    close: "Close",
    promptTitle: "Want a system like these?",
    promptText: "Send us your details and we will design one for your roof.",
  },

  projects: {
    "padavi-sripura": {
      city: "Padavi Sripura",
      photos: [
        "Solar panels mounted along an orange metal roof",
        "Close view of the panels and their roof mounts",
        "Inverter in a locked wire cabinet with its own small roof",
        "Solis inverter and isolator switches inside the cabinet",
      ],
    },
    "china-bay": {
      city: "China Bay",
      photos: [
        "House with solar panels along its red tiled roof",
        "The same house seen from the garden during installation",
        "Panels on the upper and lower sections of the roof",
        "Wall-mounted Solis inverter with breakers on both sides",
      ],
    },
    "trincomalee-town": {
      city: "Trincomalee Town",
      photos: [
        "Shop at dusk with a raised solar array on its rooftop",
        "The full array of panels seen from underneath",
        "Steel frame holding the panels above the rooftop",
        "Large Solis inverter wired to the panels",
      ],
    },
    anpuvelipuram: {
      city: "Anpuvelipuram, Trincomalee",
      photos: [
        "Solar panels on both slopes of a roof, with palm trees behind",
        "Panels on both sides of the tiled ridge",
        "Solis inverter with its breakers and switch on a blue wall",
        "Rows of panels covering one side of the roof",
      ],
    },
    kinniya: {
      name: "Three systems in Kinniya",
      system: "Three rooftop solar installations",
      city: "Kinniya",
      note: "We have since cleaned and serviced all three systems free of charge.",
      photos: [
        "Large array of solar panels with trees behind it",
        "Panels next to coconut palms",
        "Panels on a roof beside a street",
        "Large Solis inverter on an outside wall",
      ],
    },
    "raised-frame": {
      name: "Solar panels on a raised frame",
      system: "Raised rooftop solar panel installation",
      photos: [
        "Solar panels on a steel frame above a flat roof",
        "The panels and their frame seen from below",
        "Wall-mounted SolaX inverter with breakers on both sides",
      ],
    },
  },

  calculatorTabs: {
    label: "Calculators",
    billCalculator: "Electricity bill",
    calculator: "Solar system",
    solarCheck: "System check",
  },

  electricityRates: {
    from: "Worked out with the electricity rates in force since {date}.",
    notChecked: "We couldn’t check for newer rates.",
  },

  dates: {
    day: "{day} {month} {year}",
    month: "{month} {year}",
    months: [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ],
  },

  billCalculator: {
    text: "Choose your tariff category and enter the units you used to see what your CEB (now EDL) or LECO bill will be.",
    scheme: "Tariff category",
    schemeHint:
      "Look for “Tariff” on your bill. Most homes are “Domestic”. Most small shops and offices are “General”, which is GP 1.",
    /** The groups in the list of tariff categories, in plain words. */
    customers: {
      homes: "Homes",
      businesses: "Shops, offices and other businesses",
      hotels: "Hotels",
      industry: "Factories and other industry",
      charities: "Places of worship and charities",
      government: "Government schools and hospitals",
      farms: "Farms",
      vehicles: "Vehicle charging stations",
      streets: "Street lights",
    },
    /** The names and codes on the bills. */
    schemes: {
      DOMESTIC: "Domestic",
      DOMESTIC_TIME: "Domestic, time of use",
      GENERAL_1: "GP 1: General Purpose, up to 42 kVA",
      GENERAL_2: "GP 2: General Purpose, above 42 kVA",
      GENERAL_3: "GP 3: General Purpose, 11 kV or more",
      HOTEL_1: "H 1: Hotel, up to 42 kVA",
      HOTEL_2: "H 2: Hotel, above 42 kVA",
      HOTEL_3: "H 3: Hotel, 11 kV or more",
      INDUSTRIAL_1: "IP 1: Industrial, up to 42 kVA",
      INDUSTRIAL_2: "IP 2: Industrial, above 42 kVA",
      INDUSTRIAL_3: "IP 3: Industrial, 11 kV or more",
      RELIGIOUS: "Religious and Charitable",
      GOVERNMENT_1: "GV 1: Government, up to 42 kVA",
      GOVERNMENT_2: "GV 2: Government, above 42 kVA",
      GOVERNMENT_3: "GV 3: Government, 11 kV or more",
      AGRICULTURE: "Agriculture, time of use",
      EV_CHARGING_1: "EVC-1: EV charging, up to 42 kVA",
      EV_CHARGING_2: "EVC-2: EV charging, above 42 kVA",
      STREET_LIGHTING: "Street Lighting",
    },
    units: "Units (kWh) used",
    days: "Days in the bill",
    daysHint: "Between the two meter readings. Leave 30 if you’re not sure.",
    use: {
      day: "Day units",
      peak: "Peak units",
      offPeak: "Off-peak units",
      demand: "Maximum demand (kVA)",
    },
    /** The invisible \u2060 keeps the hours on one line. */
    useHints: {
      day: "05:30–\u206018:30",
      peak: "18:30–\u206022:30",
      offPeak: "22:30–\u206005:30",
      demand: "The highest that the meter measured",
    },
    result: "Your bill",
    rupees: "Rs. {amount}",
    columns: { units: "Units", rate: "Rs. a unit", amount: "Rs." },
    fixedCharge: "Fixed charge",
    levy: "Social security levy (SSCL)",
    total: "Total",
    empty: "Fill in every field to see the bill.",
    solarButton: "See what it would earn",
    quoteMessage:
      "My tariff category is {scheme}. My electricity bill is about Rs. {bill} for {units} units. The bill calculator suggested a {size} kW solar system.",
    method: [
      "We use the rates that the electricity regulator (PUCSL) has set for each tariff category. Customers who use more pay higher rates, so a few more units can raise the whole bill.",
      "The limits between the rates are for 30 days. We raise or lower them to match the days in your bill.",
      "Supplies above 42 kVA and time-of-use customers pay different rates by the time of day. Supplies above 42 kVA also pay for their maximum demand.",
      "For the solar system, we divide your units by the days in the bill and by {sunHours} hours of full sun a day. That gives the kilowatts you need, and we round up to the next size that we install.",
      "This is an estimate. The total includes the social security levy (SSCL), but not amounts still unpaid from earlier bills.",
    ],
  },

  /** The bill calculator's result as a PDF, and the button that makes it. */
  billPdf: {
    button: "Download PDF",
    making: "Making the PDF…",
    failed: "We couldn’t make the PDF. Check your internet connection and try again.",
    name: "Name on the PDF",
    title: "Electricity bill estimate",
    customer: "Prepared for",
    date: "Date",
    reference: "Reference",
    charge: "Charge",
    energyCharge: "Energy charge",
    income:
      "Under the Net Plus scheme, the electricity supplier buys all of this power for Rs. {rate} a unit, and you keep paying your usual bill.",
    whatsApp: "Scan or tap to ask on WhatsApp",
    /** Short, because a long message makes a QR code that phones can't read. */
    quoteMessage: "Please send me a quote for a {size} kW solar system. Reference: {reference}",
    note: "This is an estimate by DT Energy, not an official EDL bill.",
  },

  calculator: {
    text: "Enter your electricity bill or the units you use to see what size of solar system suits your home.",
    question: "Which do you know?",
    byBill: "My monthly bill",
    byUnits: "The units I use",
    bill: "Electricity bill for one month (Rs.)",
    units: "Units (kWh) used in one month",
    homesOnly: "For homes. For a business, choose “Electricity bill” above.",
    result: "Suggested solar system",
    size: "{size} kW",
    use: "You use",
    pay: "You pay",
    generate: "The system generates",
    earn: "You are paid for that power",
    cost: "Cost of the system",
    payback: "It pays for itself in",
    monthlyUnits: "about {units} units a month",
    monthlyRupees: "about Rs. {amount} a month",
    rupees: "Rs. {amount}",
    years: "about {years} years",
    noPrice:
      "The cost depends on your roof and the equipment you choose. Ask for a quote and we will give you the price and the payback time.",
    empty: "Enter an amount to see the size you need.",
    quoteButton: "Get a quote for this system",
    quoteTitle: "Send us your details",
    quoteMessage:
      "My electricity bill is about Rs. {bill} a month. The solar calculator suggested a {size} kW system.",
    methodTitle: "How we work this out",
    method: [
      "We divide the units you use in a month by 30 days and by {sunHours} hours of full sun a day. That gives the kilowatts you need, and we round up to the next size that we install.",
      "We compare your bill with the standard household rates, including the social security levy (SSCL). Time-of-use rates are different.",
      "Each kilowatt of panels generates about {unitsPerKw} units a month. That is what our own installations in and around Trincomalee produce.",
      "We assume the Net Plus scheme: the electricity supplier buys all the power your panels generate, and you keep paying your usual bill. It pays Rs. {smallRate} a unit for systems up to {smallKw} kW, Rs. {largeRate} for systems up to {largeKw} kW, and less for larger ones.",
      "These are estimates, and rates can change. We confirm the size and the figures after we visit your site.",
    ],
  },

  /** The check of a system that is already on the roof. */
  solarCheck: {
    text: "Is your solar system working well? Enter its size and the units it made, or use a screenshot from your inverter app. We compare them with the real weather in your district.",
    picture: "Screenshot from your inverter app",
    pictureHint:
      "Your own phone or computer reads the picture. It is not sent to anyone. Apps in English work best.",
    reading: "Reading the picture. The first time can take a minute.",
    found:
      "We filled in what we could read. Compare it with your picture, and enter what is missing.",
    nothingFound: "We couldn’t find the numbers in this picture. Please enter them yourself.",
    readFailed:
      "We couldn’t read this picture. Check your internet connection and try again, or enter the numbers yourself.",
    /** Describes the small part of the picture under a field. */
    excerpt: "From your picture",
    size: "System size (kW)",
    sizeHint: "All your panels together, for example 5.5.",
    district: "District",
    districtHint: "Where your system is. We look up the weather there.",
    chooseDistrict: "Choose a district",
    districts: {
      colombo: "Colombo",
      gampaha: "Gampaha",
      kalutara: "Kalutara",
      kandy: "Kandy",
      matale: "Matale",
      nuwaraEliya: "Nuwara Eliya",
      galle: "Galle",
      matara: "Matara",
      hambantota: "Hambantota",
      jaffna: "Jaffna",
      kilinochchi: "Kilinochchi",
      mannar: "Mannar",
      vavuniya: "Vavuniya",
      mullaitivu: "Mullaitivu",
      batticaloa: "Batticaloa",
      ampara: "Ampara",
      trincomalee: "Trincomalee",
      kurunegala: "Kurunegala",
      puttalam: "Puttalam",
      anuradhapura: "Anuradhapura",
      polonnaruwa: "Polonnaruwa",
      badulla: "Badulla",
      monaragala: "Monaragala",
      ratnapura: "Ratnapura",
      kegalle: "Kegalle",
    },
    from: "First day",
    to: "Last day",
    datesHint:
      "Each date counts as a full day (24 hours). To check one day, choose the same date in both.",
    units: "Units (kWh) made in that time",
    unitsHint: "Your inverter app calls them Yield, Generation or Production.",
    button: "Check my system",
    checking: "Getting the weather…",
    empty: "Fill in the details to see if your system is working well.",
    verdicts: {
      excellent: "Your production is excellent",
      superb: "Your production is superb",
      good: "Your production is normal and good",
      fine: "Your production is fine",
      fineForWeather: "Your production is fine for this weather",
      low: "Your system needs a check",
      unsure: "We can’t be sure yet",
      impossible: "These numbers don’t fit together",
    },
    unitsADay: "{units} units a day",
    weather: "The weather",
    sunshine: {
      sunny: "Sunny ({percent}% of a normal day’s sunshine)",
      normal: "Normal ({percent}% of a normal day’s sunshine)",
      cloudy: "Cloudy ({percent}% of a normal day’s sunshine)",
      veryCloudy: "Very cloudy ({percent}% of a normal day’s sunshine)",
    },
    made: "Your system made",
    madeUnits: "{units} units",
    normal: "Normal and good for {size} kW",
    lowest: {
      weather: "At least, in this weather",
      sunnyDay: "At least, on a sunny day",
    },
    weatherMissing:
      "We don’t have the weather of {missing} of the {days} days yet, so we counted them like the other days.",
    source: "Sunshine data:",
    advice: {
      excellent: "Your system is working very well.",
      superb: "Your system is working very well.",
      good: "Your system is working well.",
      fine: "Your system is working well. This is enough, even for a sunny day.",
      fineForWeather:
        "Your system is working well. It made less than normal because of the weather.",
      low: "The weather alone rarely explains this. Look at these first:",
      unsure:
        "Rain or clouds may be the reason, but we don’t have the weather of these days yet. Try again in a few days.",
      impossible:
        "A {size} kW system can’t make {units} units in that time. Check the size, the dates and the units.",
    },
    causes: [
      "Is there a red light or an error message on the inverter or in its app?",
      "Is there dust, dirt or a new shadow on the panels? Look from the ground, and don’t climb on the roof.",
      "Was the power cut, or were you asked to switch the system off? It makes nothing at those times.",
    ],
    askButton: "Ask us to check it",
    askMessage:
      "Please check my {size} kW solar system in {district}. From {from} to {to} it made {units} units. That is {daily} units a day, and it should make at least {lowest}.",
    send: "Send",
    method: [
      "A good system makes about 4 units a day for each kW, everywhere in Sri Lanka. So 20 units a day are normal and good for 5 kW. About 25 are superb, and more than 25 are excellent.",
      "On a normal sunny day, 5 kW should make at least 15 units, so 15 to 20 are fine. With less than 5, the system needs a check in any weather.",
      "From 5 to 15 units, rain or clouds may be the reason. So we look up how strong the sun was in your district on those days. With half the sun, half the units are enough. If it was sunny, the system needs a check. NASA’s satellites measure the sunshine, and the numbers come about five days later.",
      "The check is for systems that send their power to the grid. A system without the grid makes only what you use, so it can look weak without a fault.",
      "This is an estimate. The satellites measure large areas, not the cloud above your own roof. Shade and the direction of the roof matter too, and only a visit can find a fault.",
    ],
  },

  careersPage: {
    title: "Join the green revolution with DT Energy 🌱",
    text: "Help us make renewable energy accessible to everyone in Sri Lanka.",
    lead: "We are looking for passionate people to join our growing team. If you want to work with solar installations and energy storage in an innovative company, we would like to hear from you.",
    openPositions: "Open positions",
    columns: {
      position: "Job title",
      type: "Job type",
      location: "Location",
      requirements: "Requirements",
    },
    /** The button that opens and closes the requirements of a job. */
    show: "Show",
    hide: "Close",
    applyTitle: "Apply for a position",
  },

  jobs: {
    "marketing-associate": {
      title: "Marketing Associate",
      type: "Full-time or part-time",
      location: "Sri Lanka",
      requirements: [
        { title: "Experience", text: "At least one year in marketing." },
        { title: "Driving", text: "A valid driver’s licence and the ability to drive." },
        {
          title: "Education",
          text: "A pass in the GCE O/L exams. We prefer candidates who have completed the GCE A/L exams.",
        },
        { title: "Who can apply", text: "Candidates of any gender are welcome." },
      ],
    },
  },

  contactPage: {
    text: "Questions about a new solar system, energy storage or maintenance? Our team is ready to help.",
    phone: "Phone",
    whatsApp: "Message us",
    email: "Email",
    offices: {
      head: "Head office",
      trincomalee: "Trincomalee branch",
    },
  },

  partnersPage: {
    title: "Our partners",
    text: "The equipment brands we install and the banks that help our customers pay for solar.",
    brandsTitle: "Partnering for a greener tomorrow",
    brandsText:
      "We work with trusted partners who share our vision of a more sustainable future, so our customers get long-term value and a positive environmental impact.",
    banksTitle: "Our banking partners",
    banksText:
      "Our banking partners help customers afford solar energy with tailored financing options.",
  },

  notFound: {
    title: "We couldn’t find that page",
    text: "It may have moved. Go back to the home page, or call us on {phone}.",
    button: "Go to the home page",
  },
} as const;

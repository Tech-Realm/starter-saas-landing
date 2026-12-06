/*
 * content.js: the ONE file that holds every word, price and link on the site.
 * Edit this, then run `npm run build` to regenerate the HTML pages.
 * "Prepwell" is a fictional placeholder product (kitchen prep and ordering).
 * Replace the name, the copy, the plans and the FAQ with your own.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.CONTENT = factory();
})(typeof self !== "undefined" ? self : this, function () {
  return {
    site: {
      name: "Prepwell",
      tagline: "Prep lists and supplier orders for small kitchens",
      description:
        "Prepwell is a placeholder product for this template: it turns sales and bookings into a daily prep list, par-level counts and a supplier order.",
      url: "https://example.com/",
      email: "hello@example.com",
      repo: "https://github.com/Tech-Realm/starter-saas-landing",
      topbar: "Template demo: Prepwell is a fictional product. Replace every word in content.js.",
      year: 2026,
    },

    nav: [
      { label: "Features", href: "index.html#features" },
      { label: "How it works", href: "index.html#how" },
      { label: "Integrations", href: "index.html#integrations" },
      { label: "Pricing", href: "pricing.html" },
      { label: "FAQ", href: "index.html#faq" },
    ],
    navCta: { label: "Join the waitlist", href: "index.html#waitlist" },

    hero: {
      badge: "Early access is open",
      title: "Know what to prep before the doors open",
      lede: "Prepwell reads yesterday's sales and tomorrow's bookings, then writes the prep list, the stock count and the supplier order for you.",
      primary: { label: "Join the waitlist", href: "index.html#waitlist" },
      secondary: { label: "See how it works", href: "index.html#how" },
      fine: "Free for one kitchen. No card needed.",
    },

    logos: {
      title: "Placeholder logos. Replace with customers you can name.",
      items: [
        { name: "Northgate Bakehouse", style: "serif" },
        { name: "tin & thistle", style: "light" },
        { name: "OKRA STREET", style: "wide" },
        { name: "Lantern Row", style: "script" },
        { name: "Marrow+Co", style: "bold" },
      ],
    },

    problem: {
      title: "Most kitchens run on three notebooks and a good memory",
      lede: "The work is not cooking. It is knowing how much to cook, what to buy and who does what, every single day.",
      items: [
        {
          icon: "layers",
          title: "Counts live in too many places",
          body: "Stock sits on a clipboard, a spreadsheet and somebody's phone, and none of them agree on Friday.",
        },
        {
          icon: "clock",
          title: "Orders are placed from memory",
          body: "The supplier cut-off is 4 pm, the walk-in is already crowded, and the order is a guess.",
        },
        {
          icon: "repeat",
          title: "Prep follows habit, not demand",
          body: "The same 40 litres of stock get made every Monday, whether or not Tuesday is busy.",
        },
      ],
      stats: [
        { value: "3 h", label: "a week typically spent on ordering by hand" },
        { value: "12%", label: "of purchased food that ends in the bin" },
        { value: "1", label: "list the whole team works from" },
      ],
      statsNote: "Sample figures: replace with numbers you have measured.",
      callout: "Prepwell turns one morning of guesswork into a list the whole kitchen can follow.",
    },

    features: {
      title: "Everything the morning shift needs",
      lede: "Six tools that share one set of numbers, so the list on the pass matches the order in the inbox.",
      items: [
        {
          id: "prep",
          icon: "list",
          title: "Daily prep list",
          body: "Built from forecast covers and what is already on the shelf. Tick things off as they are done.",
        },
        {
          id: "par",
          icon: "gauge",
          title: "Par levels",
          body: "Set a target once. Anything running under it turns amber before it turns into an emergency.",
        },
        {
          id: "orders",
          icon: "truck",
          title: "Supplier orders",
          body: "One draft per supplier, split by delivery day, ready to review and send in a minute.",
        },
        {
          id: "waste",
          icon: "bin",
          title: "Waste log",
          body: "Log a bin run in two taps. See which items you over-prepare, and by how much.",
        },
        {
          id: "cost",
          icon: "coin",
          title: "Recipe costing",
          body: "Plate cost updates when an ingredient price changes, so the menu margin is never a surprise.",
        },
        {
          id: "team",
          icon: "people",
          title: "Shift handoff",
          body: "Notes, allergens and 86'd items travel with the list, from the morning shift to close.",
        },
      ],
    },

    how: {
      title: "From first import to first list in an afternoon",
      lede: "No training day. Bring your menu and the stock you already count.",
      steps: [
        {
          title: "Bring your menu and stock",
          body: "Paste a spreadsheet or connect your till. Prepwell matches dishes to ingredients and asks about the gaps.",
        },
        {
          title: "Set par levels once",
          body: "Pick a target for each item. Start rough; the suggested levels sharpen as real sales come in.",
        },
        {
          title: "Open the morning list",
          body: "Prep, counts and orders are waiting. Change anything, and the rest of the day adjusts around it.",
        },
      ],
    },

    integrations: {
      title: "Plays well with the tools you already pay for",
      lede: "Connectors are grouped by the job they do. Swap these for the real ones you build.",
      note: "Generic category icons. No third-party logos are used in this template.",
      items: [
        { icon: "register", name: "Point of sale", body: "Sales by item" },
        { icon: "ledger", name: "Accounting", body: "Purchase invoices" },
        { icon: "truck", name: "Suppliers", body: "Order sheets" },
        { icon: "calendar", name: "Bookings", body: "Covers ahead" },
        { icon: "chat", name: "Team chat", body: "Shift notices" },
        { icon: "sheet", name: "Spreadsheets", body: "Import and export" },
        { icon: "bike", name: "Delivery apps", body: "Online orders" },
        { icon: "coin", name: "Payroll", body: "Hours and rotas" },
      ],
    },

    pricing: {
      title: "Pricing that grows with the kitchen",
      lede: "Start free. Move up when you run more than one site.",
      yearlyNote: "Yearly billing, 2 months free",
      currency: "$",
      plans: [
        {
          id: "pantry",
          name: "Pantry",
          blurb: "For one kitchen finding its feet.",
          monthly: 0,
          yearly: 0,
          cta: { label: "Start free", href: "index.html#waitlist" },
          points: ["1 kitchen", "50 tracked items", "Daily prep list", "Waste log"],
        },
        {
          id: "kitchen",
          name: "Kitchen",
          blurb: "For a busy kitchen that orders weekly.",
          monthly: 29,
          yearly: 290,
          featured: true,
          badge: "Recommended",
          cta: { label: "Join the waitlist", href: "index.html#waitlist" },
          points: ["Up to 3 kitchens", "Unlimited items", "Par alerts and supplier orders", "Recipe costing"],
        },
        {
          id: "group",
          name: "Group",
          blurb: "For owners who run several sites.",
          monthly: 79,
          yearly: 790,
          cta: { label: "Talk to us", href: "index.html#waitlist" },
          points: ["Unlimited kitchens", "Roles and permissions", "Cross-site reports", "Priority support"],
        },
      ],
      compare: {
        title: "Compare plans",
        rows: [
          { label: "Kitchens", values: ["1", "3", "Unlimited"] },
          { label: "Tracked items", values: ["50", "Unlimited", "Unlimited"] },
          { label: "Daily prep list", values: [true, true, true] },
          { label: "Waste log", values: [true, true, true] },
          { label: "Par-level alerts", values: [false, true, true] },
          { label: "Supplier order drafts", values: [false, true, true] },
          { label: "Recipe costing", values: [false, true, true] },
          { label: "Roles and permissions", values: [false, false, true] },
          { label: "Support", values: ["Community", "Email", "Priority"] },
        ],
      },
    },

    testimonials: {
      title: "What customers say",
      lede: "Nothing here is real yet. These are empty slots for quotes you have permission to publish.",
      items: [
        { quote: "Add one honest sentence about the result a customer got.", who: "Customer name", role: "Role, business" },
        { quote: "Name the specific thing that got easier, in their words.", who: "Customer name", role: "Role, business" },
        { quote: "Use a number only if they gave it to you.", who: "Customer name", role: "Role, business" },
      ],
      sampleLabel: "Sample quote: replace with a real one",
    },

    faq: {
      title: "Questions, answered",
      items: [
        {
          q: "Do I need to change how my kitchen works?",
          a: "No. Prepwell starts from the menu and the stock you already count. Most kitchens keep their own habits and let the list handle the arithmetic.",
        },
        {
          q: "What does it connect to?",
          a: "Sales, bookings, accounting and supplier order sheets are the first connectors. You can also paste from a spreadsheet and export back out.",
        },
        {
          q: "Who can see the costs?",
          a: "On the Group plan, roles decide who sees prices and margins. On other plans everyone on the account sees the same screens.",
        },
        {
          q: "Can I try it before paying?",
          a: "Yes. The Pantry plan is free for one kitchen, and paid plans can be cancelled from the account page at any time.",
        },
        {
          q: "Where is my data stored?",
          a: "Replace this answer with your own region, retention period and export options. This template does not store anything.",
        },
        {
          q: "What happens when the waitlist form is submitted?",
          a: "In this template nothing is sent. The form shows the payload it would post. Wire it to your own endpoint in assets/app.js.",
        },
      ],
    },

    cta: {
      title: "Get the morning list before everyone else does",
      lede: "Leave your email and we will write when your kitchen can start.",
      button: "Join the waitlist",
      emailLabel: "Work email",
      sizeLabel: "Kitchens you run",
      sizes: ["1", "2 to 5", "6 or more"],
      fine: "Template form: nothing leaves this page.",
    },

    footer: {
      blurb: "Placeholder product for the starter-saas-landing template.",
      columns: [
        {
          title: "Product",
          links: [
            { label: "Features", href: "index.html#features" },
            { label: "How it works", href: "index.html#how" },
            { label: "Pricing", href: "pricing.html" },
            { label: "Changelog", href: "changelog.html" },
          ],
        },
        {
          title: "Company",
          links: [
            { label: "Contact", href: "mailto:hello@example.com" },
            { label: "Privacy", href: "privacy.html" },
            { label: "Terms", href: "terms.html" },
          ],
        },
        {
          title: "Template",
          links: [
            { label: "Source on GitHub", href: "https://github.com/Tech-Realm/starter-saas-landing" },
            { label: "Make it yours", href: "https://github.com/Tech-Realm/starter-saas-landing#make-it-yours" },
          ],
        },
      ],
    },

    changelog: {
      title: "Changelog",
      lede: "Sample entries. Replace them with what you actually shipped, newest first.",
      entries: [
        {
          version: "0.4.0",
          date: "2026-11-18",
          tag: "New",
          title: "Supplier order drafts",
          items: ["One draft per supplier, split by delivery day", "Cut-off reminders in the morning list"],
        },
        {
          version: "0.3.2",
          date: "2026-10-30",
          tag: "Fix",
          title: "Par levels on slow days",
          items: ["Suggested levels no longer spike after a single busy night", "Fixed a rounding error on litre units"],
        },
        {
          version: "0.3.0",
          date: "2026-10-04",
          tag: "New",
          title: "Waste log and recipe costing",
          items: ["Two-tap waste entries", "Plate cost recalculates when a price changes"],
        },
        {
          version: "0.2.0",
          date: "2026-09-12",
          tag: "Improved",
          title: "Faster import",
          items: ["Spreadsheet import handles merged cells", "Clearer messages when a dish has no ingredients"],
        },
      ],
    },

    legal: {
      banner: "This page is a template placeholder, not legal advice. Replace it with text written for your business.",
      privacy: {
        title: "Privacy policy",
        updated: "Last updated: replace this date",
        sections: [
          { h: "What we collect", p: "List the data you collect, for example the email address a visitor gives to join the waitlist, and why." },
          { h: "How we use it", p: "Say what each piece of data is used for. Keep it short and specific." },
          { h: "Who we share it with", p: "Name every processor you use, or state that you share nothing." },
          { h: "Your choices", p: "Explain how a person can see, export or delete their data, and how long you keep it." },
          { h: "Contact", p: "Give a real address for privacy questions." },
        ],
      },
      terms: {
        title: "Terms of service",
        updated: "Last updated: replace this date",
        sections: [
          { h: "Using the service", p: "Describe who may use the product and what is not allowed." },
          { h: "Accounts and payment", p: "State how plans, billing periods, renewals and refunds work." },
          { h: "Your content", p: "Say who owns the data customers add, and what licence you need to run the service." },
          { h: "Availability and liability", p: "Set out uptime expectations and the limits of your responsibility." },
          { h: "Changes", p: "Explain how you will tell customers when these terms change." },
        ],
      },
    },

    notFound: {
      title: "This page is not on the menu",
      body: "The link may be old, or the page was never written. Head back to the start.",
      cta: { label: "Back to the home page", href: "index.html" },
    },
  };
});

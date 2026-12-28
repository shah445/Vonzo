// The words on the storefront that do not come from the catalog. Edit them
// here; nothing else needs to change.

export const shopContent = {
  description:
    "Business cards, flyers, posters, banners and stickers, with a live price for every quantity and turnaround.",

  hero: {
    eyebrow: "Online print shop",
    titleLines: ["Proper print,", "priced in"],
    titleAccent: "seconds.",
    body: "Pick a product, set your options and watch the price update for every quantity and turnaround. No quote forms, no waiting.",
    primaryAction: "Shop all products",
    secondaryAction: "How it works",
  },

  categories: {
    eyebrow: "Categories",
    title: "What are you printing?",
  },

  featured: {
    eyebrow: "Featured",
    title: "Start with a favourite",
    action: "View all products",
  },

  steps: {
    eyebrow: "How it works",
    title: "Three steps, one price",
    items: [
      {
        title: "Choose a product",
        body: "Browse by category or search for what you need.",
      },
      {
        title: "Set your options",
        body: "Size, stock, finish. Every choice shows what it adds or saves.",
      },
      {
        title: "Pick quantity and speed",
        body: "One grid shows the price for every quantity at every turnaround.",
      },
    ],
  },

  turnarounds: {
    eyebrow: "Turnaround",
    title: "As fast as you need it",
    body: "Each product lists the speeds it can be made at. Faster costs a little more; the price grid shows exactly how much.",
  },

  footer: {
    blurb: "Print, priced as you build it.",
    priceNote: "All prices are shown excluding VAT.",
  },
} as const;

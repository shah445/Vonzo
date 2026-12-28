// Creates the first admin account and a sample catalog to explore.
//
//   npm run db:seed      Admin account, plus the sample catalog if the
//                        database has no categories yet.
//   npm run db:samples   Adds any sample items that are missing from an
//                        existing catalog.
//
// Both are safe to run again. The admin's password is reset to
// ADMIN_PASSWORD. Sample items are matched by slug or name and only ever
// added: nothing that already exists is changed or removed.

import "dotenv/config";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import bcrypt from "bcryptjs";
import { PrismaClient } from "../src/generated/prisma/client";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error("DATABASE_URL is not set in .env");

const db = new PrismaClient({
  adapter: new PrismaBetterSqlite3({ url: databaseUrl }),
});

async function seedAdmin() {
  const email = (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? "";
  if (!email) throw new Error("ADMIN_EMAIL is not set in .env");
  if (password.length < 10) {
    throw new Error("ADMIN_PASSWORD in .env must be at least 10 characters");
  }

  const passwordHash = await bcrypt.hash(password, 12);
  await db.adminUser.upsert({
    where: { email },
    update: { passwordHash },
    create: { email, name: "Admin", passwordHash },
  });
  console.log(`Admin account ready: ${email}`);
}

// ---- Sample catalog --------------------------------------------------------
// Every name and price below is made up for demonstration.

const CATEGORIES: { name: string; slug: string; description: string }[] = [
  {
    name: "Business Cards",
    slug: "business-cards",
    description: "Heavyweight cards with a choice of stocks and finishes.",
  },
  {
    name: "Flyers & Leaflets",
    slug: "flyers-and-leaflets",
    description: "Flat and folded print for handouts, mailers and menus.",
  },
  {
    name: "Posters",
    slug: "posters",
    description: "From A3 window posters to mounted display boards.",
  },
  {
    name: "Roller Banners",
    slug: "roller-banners",
    description: "Pull-up banners that set up in under a minute.",
  },
  {
    name: "Stickers & Labels",
    slug: "stickers-and-labels",
    description: "Cut-to-shape stickers and labels on rolls.",
  },
  {
    name: "Stationery",
    slug: "stationery",
    description: "Letterheads, notepads and everyday office print.",
  },
];

const TURNAROUNDS = [
  {
    name: "Standard",
    description: "Our everyday service",
    minDays: 3,
    maxDays: 4,
    surchargeBp: 0,
  },
  {
    name: "Fast",
    description: "Printed and dispatched the next working day",
    minDays: 1,
    maxDays: 1,
    surchargeBp: 1200,
  },
  {
    name: "Express",
    description: "Printed and dispatched the same day",
    minDays: 0,
    maxDays: 0,
    surchargeBp: 2500,
  },
];

const OPTIONS: { name: string; helpText: string; labels: string[] }[] = [
  {
    name: "Size",
    helpText: "Finished size after trimming",
    labels: [
      "85 × 55 mm",
      "A6",
      "A5",
      "A4",
      "A3",
      "A2",
      "A1",
      "800 × 2000 mm",
      "850 × 2000 mm",
      "1000 × 2000 mm",
      "A4 folded to A5",
      "A4 folded to DL",
      "A3 folded to A4",
      "25 mm circle",
      "38 mm circle",
      "51 mm circle",
      "76 mm circle",
      "50 × 25 mm",
      "75 × 50 mm",
      "100 × 75 mm",
    ],
  },
  {
    name: "Printed sides",
    helpText: "",
    labels: ["Single sided", "Double sided"],
  },
  {
    name: "Paper",
    helpText: "Weight and finish of the stock",
    labels: [
      "130gsm Silk",
      "170gsm Silk",
      "350gsm Silk",
      "450gsm Silk",
      "350gsm Uncoated",
      "120gsm Uncoated",
      "100gsm Recycled",
      "200gsm Satin photo",
    ],
  },
  {
    name: "Lamination",
    helpText: "",
    labels: ["None", "Matt", "Gloss", "Soft touch"],
  },
  {
    name: "Stand",
    helpText: "",
    labels: ["Standard cassette", "Premium cassette", "Graphic only"],
  },
  {
    name: "Fold",
    helpText: "How the sheet is folded",
    labels: ["Half fold", "Roll fold", "Z-fold"],
  },
  {
    name: "Material",
    helpText: "What it is printed on",
    labels: [
      "Gloss paper",
      "Matt paper",
      "White vinyl",
      "Clear vinyl",
      "5 mm foam board",
      "3 mm rigid PVC",
      "Aluminium composite",
    ],
  },
  {
    name: "Sheets per pad",
    helpText: "",
    labels: ["25 sheets", "50 sheets", "100 sheets"],
  },
];

/** [label, price type, amount]; the first entry is the default choice. */
type Choice = [label: string, priceType: "PERCENT" | "FIXED", amount: number];

interface SampleProduct {
  name: string;
  slug: string;
  category: string;
  summary: string;
  description: string;
  status?: "DRAFT";
  badge?: "NEW" | "HOT" | "POPULAR";
  bleedMm: number;
  safeZoneMm: number;
  minDpi: number;
  fileFormats: string;
  artworkNotes?: string;
  options: [option: string, choices: Choice[]][];
  /** [quantity, base price in pence] */
  tiers: [quantity: number, price: number][];
  turnarounds: string[];
}

const PRODUCTS: SampleProduct[] = [
  {
    name: "Business Cards",
    slug: "business-cards",
    category: "business-cards",
    summary: "Classic 85 × 55 mm cards on heavyweight board.",
    description:
      "Full colour business cards printed on thick board, with a choice of laminated finishes.",
    badge: "POPULAR",
    bleedMm: 3,
    safeZoneMm: 3,
    minDpi: 300,
    fileFormats: "PDF, JPG",
    options: [
      ["Size", [["85 × 55 mm", "PERCENT", 0]]],
      [
        "Printed sides",
        [
          ["Double sided", "PERCENT", 0],
          ["Single sided", "PERCENT", -1000],
        ],
      ],
      [
        "Paper",
        [
          ["450gsm Silk", "PERCENT", 0],
          ["350gsm Silk", "PERCENT", -800],
          ["350gsm Uncoated", "PERCENT", -500],
        ],
      ],
      [
        "Lamination",
        [
          ["Matt", "PERCENT", 0],
          ["Gloss", "PERCENT", 0],
          ["Soft touch", "PERCENT", 1800],
          ["None", "PERCENT", -1000],
        ],
      ],
    ],
    tiers: [
      [100, 1400],
      [250, 1800],
      [500, 2400],
      [1000, 3200],
      [2500, 5600],
    ],
    turnarounds: ["Standard", "Fast", "Express"],
  },
  {
    name: "Folded Business Cards",
    slug: "folded-business-cards",
    category: "business-cards",
    summary: "Twice the space: a card that opens like a tiny booklet.",
    description:
      "Creased and folded to 85 × 55 mm, with room inside for a price list, a map or appointment times.",
    bleedMm: 3,
    safeZoneMm: 4,
    minDpi: 300,
    fileFormats: "PDF",
    artworkNotes: "Keep text at least 4 mm away from the fold.",
    options: [
      ["Size", [["85 × 55 mm", "PERCENT", 0]]],
      [
        "Paper",
        [
          ["350gsm Silk", "PERCENT", 0],
          ["450gsm Silk", "PERCENT", 900],
          ["350gsm Uncoated", "PERCENT", 400],
        ],
      ],
      [
        "Lamination",
        [
          ["Matt", "PERCENT", 0],
          ["Gloss", "PERCENT", 0],
          ["None", "PERCENT", -1000],
        ],
      ],
    ],
    tiers: [
      [100, 2600],
      [250, 3300],
      [500, 4400],
      [1000, 6200],
    ],
    turnarounds: ["Standard", "Fast"],
  },
  {
    name: "Flyers",
    slug: "flyers",
    category: "flyers-and-leaflets",
    summary: "Flat flyers from A6 to A4 for handouts and door drops.",
    description:
      "Full colour flyers on silk paper. Choose a heavier stock for a more premium feel.",
    bleedMm: 3,
    safeZoneMm: 3,
    minDpi: 300,
    fileFormats: "PDF, JPG",
    options: [
      [
        "Size",
        [
          ["A5", "PERCENT", 0],
          ["A6", "PERCENT", -2500],
          ["A4", "PERCENT", 6000],
        ],
      ],
      [
        "Printed sides",
        [
          ["Double sided", "PERCENT", 0],
          ["Single sided", "PERCENT", -1200],
        ],
      ],
      [
        "Paper",
        [
          ["130gsm Silk", "PERCENT", 0],
          ["170gsm Silk", "PERCENT", 1500],
          ["350gsm Silk", "PERCENT", 4500],
        ],
      ],
    ],
    tiers: [
      [250, 2600],
      [500, 3200],
      [1000, 4100],
      [2500, 6400],
      [5000, 9200],
    ],
    turnarounds: ["Standard", "Fast"],
  },
  {
    name: "Folded Leaflets",
    slug: "folded-leaflets",
    category: "flyers-and-leaflets",
    summary: "Menus, price lists and mailers, creased and folded for you.",
    description:
      "Printed both sides on silk paper, then folded in half, rolled into thirds or zig-zagged.",
    bleedMm: 3,
    safeZoneMm: 5,
    minDpi: 300,
    fileFormats: "PDF",
    artworkNotes:
      "Supply one page per side at the flat size. Panels that fold inwards should be 2 mm narrower.",
    options: [
      [
        "Size",
        [
          ["A4 folded to DL", "PERCENT", 0],
          ["A4 folded to A5", "PERCENT", 0],
          ["A3 folded to A4", "PERCENT", 5500],
        ],
      ],
      [
        "Fold",
        [
          ["Roll fold", "PERCENT", 0],
          ["Half fold", "PERCENT", -500],
          ["Z-fold", "PERCENT", 0],
        ],
      ],
      [
        "Paper",
        [
          ["130gsm Silk", "PERCENT", 0],
          ["170gsm Silk", "PERCENT", 1400],
        ],
      ],
    ],
    tiers: [
      [250, 5200],
      [500, 6100],
      [1000, 7600],
      [2500, 11800],
      [5000, 17400],
    ],
    turnarounds: ["Standard", "Fast"],
  },
  {
    name: "Posters",
    slug: "posters",
    category: "posters",
    summary: "Sharp, bright posters from A3 up to A1.",
    description:
      "Printed in full colour on silk paper, or on satin photo paper for richer blacks.",
    badge: "HOT",
    bleedMm: 3,
    safeZoneMm: 5,
    minDpi: 200,
    fileFormats: "PDF, JPG",
    options: [
      [
        "Size",
        [
          ["A3", "PERCENT", 0],
          ["A2", "PERCENT", 8000],
          ["A1", "PERCENT", 19000],
        ],
      ],
      [
        "Paper",
        [
          ["170gsm Silk", "PERCENT", 0],
          ["200gsm Satin photo", "PERCENT", 2500],
        ],
      ],
    ],
    tiers: [
      [1, 600],
      [5, 2400],
      [10, 4200],
      [25, 8800],
      [50, 15000],
    ],
    turnarounds: ["Standard", "Fast", "Express"],
  },
  {
    name: "Mounted Posters",
    slug: "mounted-posters",
    category: "posters",
    summary: "Your poster on a rigid board, ready to stand or hang.",
    description:
      "Printed and mounted on lightweight foam board, rigid PVC or weatherproof aluminium composite.",
    bleedMm: 5,
    safeZoneMm: 10,
    minDpi: 150,
    fileFormats: "PDF",
    options: [
      [
        "Size",
        [
          ["A2", "PERCENT", 0],
          ["A3", "PERCENT", -3500],
          ["A1", "PERCENT", 7000],
        ],
      ],
      [
        "Material",
        [
          ["5 mm foam board", "PERCENT", 0],
          ["3 mm rigid PVC", "PERCENT", 2000],
          ["Aluminium composite", "PERCENT", 6500],
        ],
      ],
    ],
    tiers: [
      [1, 1800],
      [2, 3400],
      [5, 7900],
      [10, 14800],
    ],
    turnarounds: ["Standard", "Fast"],
  },
  {
    name: "Roller Banner",
    slug: "roller-banner",
    category: "roller-banners",
    summary: "Pull-up banner with stand and carry bag.",
    description:
      "A printed graphic in a retractable cassette. Sets up in under a minute.",
    status: "DRAFT",
    badge: "NEW",
    bleedMm: 0,
    safeZoneMm: 50,
    minDpi: 150,
    fileFormats: "PDF",
    artworkNotes:
      "Keep text and logos out of the bottom 150 mm, which stays inside the cassette.",
    options: [
      [
        "Size",
        [
          ["850 × 2000 mm", "PERCENT", 0],
          ["800 × 2000 mm", "PERCENT", 0],
          ["1000 × 2000 mm", "PERCENT", 2000],
        ],
      ],
      [
        "Stand",
        [
          ["Standard cassette", "FIXED", 0],
          ["Premium cassette", "FIXED", 1500],
          ["Graphic only", "FIXED", -1200],
        ],
      ],
    ],
    tiers: [
      [1, 4200],
      [2, 8000],
      [5, 19000],
      [10, 36000],
    ],
    turnarounds: ["Standard", "Fast"],
  },
  {
    name: "Double-Sided Roller Banner",
    slug: "double-sided-roller-banner",
    category: "roller-banners",
    summary: "Two graphics back to back, seen from both directions.",
    description:
      "A premium cassette with a graphic on each face. Ideal for walkways and exhibition aisles.",
    badge: "NEW",
    bleedMm: 0,
    safeZoneMm: 50,
    minDpi: 150,
    fileFormats: "PDF",
    artworkNotes:
      "Supply two files, one per face. Keep text out of the bottom 150 mm.",
    options: [
      [
        "Size",
        [
          ["850 × 2000 mm", "PERCENT", 0],
          ["1000 × 2000 mm", "PERCENT", 2000],
        ],
      ],
      [
        "Stand",
        [
          ["Premium cassette", "FIXED", 0],
          ["Standard cassette", "FIXED", -1000],
        ],
      ],
    ],
    tiers: [
      [1, 8900],
      [2, 17200],
      [5, 41000],
    ],
    turnarounds: ["Standard", "Fast"],
  },
  {
    name: "Round Stickers",
    slug: "round-stickers",
    category: "stickers-and-labels",
    summary: "Circles cut to shape on paper or hard-wearing vinyl.",
    description:
      "Supplied on sheets, kiss-cut so each sticker peels away cleanly.",
    bleedMm: 2,
    safeZoneMm: 2,
    minDpi: 300,
    fileFormats: "PDF, PNG",
    options: [
      [
        "Size",
        [
          ["38 mm circle", "PERCENT", 0],
          ["25 mm circle", "PERCENT", -1500],
          ["51 mm circle", "PERCENT", 2500],
          ["76 mm circle", "PERCENT", 6000],
        ],
      ],
      [
        "Material",
        [
          ["Gloss paper", "PERCENT", 0],
          ["Matt paper", "PERCENT", 0],
          ["White vinyl", "PERCENT", 3000],
          ["Clear vinyl", "PERCENT", 4500],
        ],
      ],
    ],
    tiers: [
      [100, 1500],
      [250, 2100],
      [500, 2900],
      [1000, 4200],
      [2500, 7800],
    ],
    turnarounds: ["Standard", "Fast", "Express"],
  },
  {
    name: "Labels on Rolls",
    slug: "labels-on-rolls",
    category: "stickers-and-labels",
    summary: "Rectangular labels on a roll, for hand or machine application.",
    description:
      "Printed in full colour and wound on a 76 mm core. Good for packaging, jars and bottles.",
    bleedMm: 2,
    safeZoneMm: 2,
    minDpi: 300,
    fileFormats: "PDF",
    options: [
      [
        "Size",
        [
          ["75 × 50 mm", "PERCENT", 0],
          ["50 × 25 mm", "PERCENT", -2000],
          ["100 × 75 mm", "PERCENT", 3500],
        ],
      ],
      [
        "Material",
        [
          ["Gloss paper", "PERCENT", 0],
          ["Matt paper", "PERCENT", 0],
          ["White vinyl", "PERCENT", 2800],
        ],
      ],
    ],
    tiers: [
      [500, 4800],
      [1000, 6200],
      [2500, 9900],
      [5000, 15400],
    ],
    turnarounds: ["Standard"],
  },
  {
    name: "Letterheads",
    slug: "letterheads",
    category: "stationery",
    summary: "A4 letterheads on uncoated paper that takes pen and laser print.",
    description:
      "Printed in full colour on smooth uncoated stock, safe for office printers.",
    bleedMm: 3,
    safeZoneMm: 5,
    minDpi: 300,
    fileFormats: "PDF",
    options: [
      ["Size", [["A4", "PERCENT", 0]]],
      [
        "Printed sides",
        [
          ["Single sided", "PERCENT", 0],
          ["Double sided", "PERCENT", 3500],
        ],
      ],
      [
        "Paper",
        [
          ["120gsm Uncoated", "PERCENT", 0],
          ["100gsm Recycled", "PERCENT", 600],
        ],
      ],
    ],
    tiers: [
      [250, 3400],
      [500, 4200],
      [1000, 5600],
      [2500, 9800],
    ],
    turnarounds: ["Standard", "Fast"],
  },
  {
    name: "Notepads",
    slug: "notepads",
    category: "stationery",
    summary: "Glued pads with your design on every sheet.",
    description:
      "Printed sheets glued along the top edge with a sturdy greyboard backing.",
    bleedMm: 3,
    safeZoneMm: 5,
    minDpi: 300,
    fileFormats: "PDF",
    options: [
      [
        "Size",
        [
          ["A5", "PERCENT", 0],
          ["A6", "PERCENT", -2000],
          ["A4", "PERCENT", 5500],
        ],
      ],
      [
        "Sheets per pad",
        [
          ["50 sheets", "PERCENT", 0],
          ["25 sheets", "PERCENT", -1500],
          ["100 sheets", "PERCENT", 4000],
        ],
      ],
    ],
    tiers: [
      [10, 3200],
      [25, 6200],
      [50, 10400],
      [100, 17900],
    ],
    turnarounds: ["Standard"],
  },
];

/** Adds whatever is missing from the sample catalog. Returns what it added. */
async function addSampleCatalog() {
  const added = { categories: 0, turnarounds: 0, options: 0, products: 0 };

  const categoryIds = new Map<string, string>();
  for (const [index, category] of CATEGORIES.entries()) {
    let row = await db.category.findUnique({ where: { slug: category.slug } });
    if (!row) {
      row = await db.category.create({
        data: { ...category, sortOrder: index },
      });
      added.categories += 1;
    }
    categoryIds.set(category.slug, row.id);
  }

  const turnaroundIds = new Map<string, string>();
  for (const [index, turnaround] of TURNAROUNDS.entries()) {
    let row = await db.turnaround.findUnique({
      where: { name: turnaround.name },
    });
    if (!row) {
      row = await db.turnaround.create({
        data: { ...turnaround, sortOrder: index },
      });
      added.turnarounds += 1;
    }
    turnaroundIds.set(turnaround.name, row.id);
  }

  // option name -> { group id, choice label -> choice id }
  const optionIds = new Map<
    string,
    { id: string; values: Map<string, string> }
  >();
  for (const [index, option] of OPTIONS.entries()) {
    let group = await db.optionGroup.findUnique({
      where: { name: option.name },
      include: { values: true },
    });
    if (!group) {
      group = await db.optionGroup.create({
        data: {
          name: option.name,
          helpText: option.helpText,
          sortOrder: index,
        },
        include: { values: true },
      });
      added.options += 1;
    }
    const values = new Map(
      group.values.map((value) => [value.label, value.id]),
    );
    let nextOrder = group.values.length;
    for (const label of option.labels) {
      if (values.has(label)) continue;
      const value = await db.optionValue.create({
        data: { groupId: group.id, label, sortOrder: nextOrder },
      });
      values.set(label, value.id);
      nextOrder += 1;
    }
    optionIds.set(option.name, { id: group.id, values });
  }

  const lookup = <T>(map: Map<string, T>, key: string, what: string): T => {
    const found = map.get(key);
    if (found === undefined) throw new Error(`Unknown ${what} "${key}"`);
    return found;
  };

  for (const product of PRODUCTS) {
    const exists = await db.product.findUnique({
      where: { slug: product.slug },
      select: { id: true },
    });
    if (exists) continue;

    const { category, options, tiers, turnarounds, status, ...fields } =
      product;
    await db.product.create({
      data: {
        ...fields,
        status: status ?? "PUBLISHED",
        categories: {
          create: [{ categoryId: lookup(categoryIds, category, "category") }],
        },
        options: {
          create: options.map(([optionName, choices], optionIndex) => {
            const option = lookup(optionIds, optionName, "option");
            return {
              groupId: option.id,
              sortOrder: optionIndex,
              values: {
                create: choices.map(([label, priceType, amount], index) => ({
                  optionValueId: lookup(option.values, label, "choice"),
                  isDefault: index === 0,
                  priceType,
                  amount,
                  sortOrder: index,
                })),
              },
            };
          }),
        },
        priceTiers: {
          create: tiers.map(([quantity, price]) => ({ quantity, price })),
        },
        turnarounds: {
          create: turnarounds.map((name) => ({
            turnaroundId: lookup(turnaroundIds, name, "turnaround"),
          })),
        },
      },
    });
    added.products += 1;
  }

  return added;
}

async function main() {
  const topUp = process.argv.includes("--samples");
  if (!topUp) await seedAdmin();

  if (!topUp && (await db.category.count()) > 0) {
    console.log(
      "Catalog already has data; sample catalog skipped. To add any missing samples: npm run db:samples",
    );
    return;
  }

  const added = await addSampleCatalog();
  console.log(
    `Sample catalog: added ${added.categories} categories, ${added.turnarounds} turnarounds, ${added.options} options, ${added.products} products.`,
  );
}

main()
  .then(() => db.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await db.$disconnect();
    process.exit(1);
  });

import { PrismaClient } from "@prisma/client";
import { hashPassword } from "better-auth/crypto";

const prisma = new PrismaClient();

const merchants = [
  {
    slug: "backstube-am-urban",
    name: "Backstube am Urban",
    story:
      "Demo-Händler: Eine kleine Backstube mit handwerklich hergestellten Broten und Backwaren aus der Region.",
    photoUrl: "/images/haendler-backstube.svg",
    email: "backstube@example.invalid",
    phone: "+49 8551 000001",
    street: "Demo-Weg 1",
    postalCode: "94078",
    city: "Freyung",
    isFoundingPartner: true,
    partnerSince: new Date("2020-01-01T00:00:00.000Z"),
    commissionPercent: 15,
    commissionTestStart: new Date("2027-01-01T00:00:00.000Z"),
  },
  {
    slug: "metzgerei-hoefl",
    name: "Metzgerei Höfl",
    story:
      "Demo-Händler: Regionale Fleisch- und Wurstwaren aus handwerklicher Herstellung.",
    photoUrl: "/images/haendler-metzgerei.svg",
    email: "metzgerei@example.invalid",
    phone: "+49 8551 000002",
    street: "Demo-Weg 2",
    postalCode: "94078",
    city: "Freyung",
    isFoundingPartner: true,
    partnerSince: new Date("2021-01-01T00:00:00.000Z"),
    commissionPercent: 15,
    commissionTestStart: new Date("2027-01-01T00:00:00.000Z"),
  },
  {
    slug: "hofladen-perlesreut",
    name: "Hofladen Perlesreut",
    story:
      "Demo-Händler: Eier, Honig und weitere Produkte direkt vom Hof aus Perlesreut.",
    photoUrl: "/images/haendler-hof.svg",
    email: "hofladen@example.invalid",
    phone: "+49 8551 000003",
    street: "Demo-Weg 3",
    postalCode: "94094",
    city: "Perlesreut",
    isFoundingPartner: false,
    partnerSince: new Date("2024-01-01T00:00:00.000Z"),
    commissionPercent: 15,
    commissionTestStart: null,
  },
];

const categories = [
  { slug: "backwaren", name: "Backwaren" },
  { slug: "fleisch-und-wurst", name: "Fleisch & Wurst" },
  { slug: "hofprodukte", name: "Hofprodukte" },
];

const products = [
  {
    merchantSlug: "backstube-am-urban",
    categorySlug: "backwaren",
    slug: "bauernbrot",
    name: "Bauernbrot",
    description: "Demo-Produkt: Kräftiges Bauernbrot als Laib.",
    priceCents: 450,
    unit: "Laib",
  },
  {
    merchantSlug: "backstube-am-urban",
    categorySlug: "backwaren",
    slug: "roggenbroetchen",
    name: "Roggenbrötchen",
    description: "Demo-Produkt: Herzhaftes Roggenbrötchen.",
    priceCents: 180,
    unit: "Stück",
  },
  {
    merchantSlug: "backstube-am-urban",
    categorySlug: "backwaren",
    slug: "apfelstrudel",
    name: "Apfelstrudel",
    description: "Demo-Produkt: Apfelstrudel nach regionalem Rezept.",
    priceCents: 350,
    unit: "Stück",
  },
  {
    merchantSlug: "metzgerei-hoefl",
    categorySlug: "fleisch-und-wurst",
    slug: "rindfleisch",
    name: "Rindfleisch",
    description: "Demo-Produkt: Rindfleisch aus regionaler Erzeugung.",
    priceCents: 2490,
    unit: "kg",
  },
  {
    merchantSlug: "metzgerei-hoefl",
    categorySlug: "fleisch-und-wurst",
    slug: "wurst-im-glas",
    name: "Wurst im Glas",
    description: "Demo-Produkt: Wurst im Glas nach Hausrezept.",
    priceCents: 890,
    unit: "Glas",
  },
  {
    merchantSlug: "hofladen-perlesreut",
    categorySlug: "hofprodukte",
    slug: "frische-eier",
    name: "Frische Eier",
    description: "Demo-Produkt: Frische Eier im Zehnerkarton.",
    priceCents: 420,
    unit: "10 Stück",
  },
  {
    merchantSlug: "hofladen-perlesreut",
    categorySlug: "hofprodukte",
    slug: "waldhonig",
    name: "Waldhonig",
    description: "Demo-Produkt: Waldhonig aus der Region.",
    priceCents: 690,
    unit: "Glas",
  },
];

const configEntries = [
  ["shop.minimumOrderValueCents", 3000, "Mindestbestellwert in Cent"],
  ["shop.deliveryFeeCents", 499, "Liefergebühr in Cent"],
  ["shop.freeDeliveryFromCents", 8000, "Portofrei-Grenze in Cent"],
  ["shop.currency", "EUR", "Shop-Währung"],
  ["commission.standardPercent", 15, "Standardprovision in Prozent"],
  ["commission.minimumPercent", 12, "Provisionsuntergrenze in Prozent"],
  [
    "commission.loyaltyDiscountPerFullYear",
    1,
    "Treuerabatt je vollem Jahr in Prozentpunkten",
  ],
  ["delivery.startHour", 12, "Beginn des Lieferfensters"],
  ["delivery.endHour", 20, "Ende des Lieferfensters"],
  ["delivery.cutoffTime", "23:59", "Bestell-Cutoff in Europe/Berlin"],
];

async function main() {
  const merchantBySlug = new Map();

  for (const merchant of merchants) {
    const saved = await prisma.merchant.upsert({
      where: { slug: merchant.slug },
      update: merchant,
      create: merchant,
    });
    merchantBySlug.set(saved.slug, saved);
  }

  const categoryBySlug = new Map();

  for (const category of categories) {
    const saved = await prisma.category.upsert({
      where: { slug: category.slug },
      update: category,
      create: category,
    });
    categoryBySlug.set(saved.slug, saved);
  }

  for (const product of products) {
    const merchant = merchantBySlug.get(product.merchantSlug);
    const category = categoryBySlug.get(product.categorySlug);

    if (!merchant || !category) {
      throw new Error(`Missing demo relation for ${product.slug}`);
    }

    const data = {
      merchantId: merchant.id,
      categoryId: category.id,
      slug: product.slug,
      name: product.name,
      description: product.description,
      priceCents: product.priceCents,
      unit: product.unit,
      imageUrl: "/images/produkt-demo.svg",
      isActive: true,
    };

    await prisma.product.upsert({
      where: {
        merchantId_slug: {
          merchantId: merchant.id,
          slug: product.slug,
        },
      },
      update: data,
      create: data,
    });
  }

  for (const [key, value, description] of configEntries) {
    await prisma.config.upsert({
      where: { key },
      update: { description },
      create: { key, value, description },
    });
  }

  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (Boolean(adminEmail) !== Boolean(adminPassword)) {
    throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD must be configured together.");
  }

  if (adminEmail && adminPassword) {
    if (adminPassword.length < 12 || adminPassword.length > 128) {
      throw new Error("ADMIN_PASSWORD must contain between 12 and 128 characters.");
    }

    const admin = await prisma.user.upsert({
      where: { email: adminEmail },
      update: {
        name: process.env.ADMIN_NAME?.trim() || "Sale’s FCE Admin",
        emailVerified: true,
        role: "admin",
      },
      create: {
        email: adminEmail,
        name: process.env.ADMIN_NAME?.trim() || "Sale’s FCE Admin",
        emailVerified: true,
        role: "admin",
      },
    });
    const passwordHash = await hashPassword(adminPassword);

    await prisma.account.upsert({
      where: {
        providerId_accountId: {
          providerId: "credential",
          accountId: admin.id,
        },
      },
      update: { userId: admin.id, password: passwordHash },
      create: {
        providerId: "credential",
        accountId: admin.id,
        userId: admin.id,
        password: passwordHash,
      },
    });
  }

  console.log("Demo-Daten, Standardkonfiguration und optionaler Admin-Zugang wurden gespeichert.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());

// Seeder — jalankan dengan: npx prisma db seed
import { PrismaClient, Source, TransactionType, TransactionStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding KopDesa Loop...");

  // 1. USER (pengurus login)
  const passwordHash = await bcrypt.hash("password123", 10);
  await prisma.user.upsert({
    where: { email: "ketua@kopdesa.id" },
    update: {},
    create: {
      name: "Pak Hadi",
      email: "ketua@kopdesa.id",
      password: passwordHash,
      role: "KETUA",
    },
  });

  // 2. PRODUCTS
  const productData = [
    { name: "Pupuk Organik", category: "Pertanian", price: 45000, stock: 18, minimumStock: 20, unit: "sak" },
    { name: "Bibit Cabai", category: "Pertanian", price: 8000, stock: 60, minimumStock: 15, unit: "pack" },
    { name: "Bibit Jagung", category: "Pertanian", price: 12000, stock: 40, minimumStock: 15, unit: "pack" },
    { name: "Gas LPG 3kg", category: "Rumah Tangga", price: 22000, stock: 8, minimumStock: 10, unit: "tabung" },
    { name: "Beras Premium", category: "Sembako", price: 65000, stock: 25, minimumStock: 10, unit: "karung" },
    { name: "Minyak Goreng", category: "Sembako", price: 18000, stock: 30, minimumStock: 12, unit: "liter" },
    { name: "Pakan Ayam", category: "Peternakan", price: 95000, stock: 12, minimumStock: 15, unit: "karung" },
  ];

  const products = [];
  for (const p of productData) {
    const product = await prisma.product.create({ data: p });
    products.push(product);
  }

  // 3. MEMBERS
  const memberData = [
    { name: "Pak Hadi", whatsapp: "6281234500001" },
    { name: "Bu Siti", whatsapp: "6281234500002" },
    { name: "Pak Bambang", whatsapp: "6281234500003" },
    { name: "Pak Joko", whatsapp: "6281234500004" },
    { name: "Bu Lina", whatsapp: "6281234500005" },
  ];

  const members = [];
  for (const m of memberData) {
    const member = await prisma.member.create({ data: m });
    members.push(member);
  }

  // 4. TRANSACTIONS + ITEMS + INVENTORY LOGS (40 each)
  for (let i = 0; i < 40; i++) {
    const product = products[Math.floor(Math.random() * products.length)];
    const member = members[Math.floor(Math.random() * members.length)];
    const quantity = 1 + Math.floor(Math.random() * 5);
    const isRestock = Math.random() < 0.2;
    const total = product.price * quantity;

    const daysAgo = Math.floor(Math.random() * 14);
    const createdAt = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);

    const transaction = await prisma.transaction.create({
      data: {
        memberId: member.id,
        type: isRestock ? TransactionType.RESTOCK : TransactionType.SALE,
        status: Math.random() < 0.9 ? TransactionStatus.SUCCESS : TransactionStatus.FAILED,
        total,
        source: Math.random() < 0.5 ? Source.WHATSAPP : Source.DASHBOARD,
        createdAt,
        items: {
          create: [{ productId: product.id, quantity, price: product.price }],
        },
      },
    });

    const beforeStock = product.stock;
    const afterStock = isRestock ? beforeStock + quantity : Math.max(0, beforeStock - quantity);

    await prisma.inventoryLog.create({
      data: {
        productId: product.id,
        beforeStock,
        afterStock,
        action: isRestock ? "RESTOCK" : "SALE",
        source: transaction.source,
        note: `${isRestock ? "Restock" : "Penjualan"} ${quantity} ${product.unit}`,
        createdAt,
      },
    });
  }

  // 5. AI CONVERSATIONS (50 activity entries)
  const intents = ["CHECK_STOCK", "UPDATE_STOCK", "CREATE_TRANSACTION", "DAILY_SUMMARY", "RESTOCK_RECOMMENDATION"];
  for (let i = 0; i < 50; i++) {
    const member = members[Math.floor(Math.random() * members.length)];
    const intent = intents[Math.floor(Math.random() * intents.length)];
    const product = products[Math.floor(Math.random() * products.length)];
    const daysAgo = Math.floor(Math.random() * 7);

    await prisma.aIConversation.create({
      data: {
        memberId: member.id,
        intent,
        message: `Hermes, stok ${product.name.toLowerCase()}?`,
        response: `Stok ${product.name} tersedia ${product.stock} ${product.unit}.`,
        toolUsed: "checkInventory",
        createdAt: new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000),
      },
    });
  }

  console.log("✅ Seeding selesai.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

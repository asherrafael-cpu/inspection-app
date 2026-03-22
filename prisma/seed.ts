import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // Create a default building if none exists
  const existing = await prisma.building.findFirst();
  if (!existing) {
    await prisma.building.create({
      data: {
        name: "בניין ברקוביץ 5",
        address: "ברקוביץ 5",
        city: "תל אביב",
        floors: 12,
        units: 48,
      },
    });
    console.log("✓ נוצר בניין לדוגמה");
  } else {
    console.log("✓ בניין קיים - אין צורך ביצירה");
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());

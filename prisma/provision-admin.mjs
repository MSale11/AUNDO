import { PrismaClient } from "@prisma/client";
import { provisionAdmin } from "./admin.mjs";

const prisma = new PrismaClient();

async function main() {
  const admin = await provisionAdmin(prisma);

  if (!admin) {
    throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD are required for deployment.");
  }

  console.log("Admin-Zugang wurde ohne Demo-Daten provisioniert.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());

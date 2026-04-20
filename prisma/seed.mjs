import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // Reserved for future seed data.
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

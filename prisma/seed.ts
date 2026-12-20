import { PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

const adapter = new  PrismaBetterSqlite3({
  url: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({ adapter });

async function main() {
  await prisma.user.upsert({
    where: { email: "zorroBig@boy.com" },
    update: {},
    create: {
      id: "e6e50d73-0d94-4400-8e9c-a915801ec5b6",
      name: "Zorro",
      email: "zorroBig@boy.com",
      password: "123456",
    },
  });

  for (const name of ["general", "random", "design", "dev"]) {
    await prisma.channel.upsert({
      where: { name },
      update: {},
      create: { name },
    });
  }
  console.log("seed готов");
}
main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
  
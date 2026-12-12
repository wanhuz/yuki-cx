import { PrismaClient } from "@prisma/client";


const prisma = new PrismaClient();

async function main() {

  await prisma.$transaction([
    prisma.homepageItem.deleteMany(),   // child of both others
    prisma.homepageHero.deleteMany(),
    prisma.animeResource.deleteMany(),
    // restart auto-increment IDs at 1
    prisma.$executeRaw`DELETE FROM sqlite_sequence WHERE name IN ('HomepageItem', 'HomepageHero', 'AnimeResource')`,
  ]);

  console.log("Done.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
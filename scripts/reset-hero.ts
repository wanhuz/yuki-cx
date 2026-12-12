import { PrismaClient } from "@prisma/client";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const TARGET_VERSION = "0.9.4";

const prisma = new PrismaClient();

async function main() {
  const pkg = JSON.parse(
    readFileSync(join(process.cwd(), "package.json"), "utf8")
  );

  if (pkg.version !== TARGET_VERSION) {
    console.log(`Version is ${pkg.version}, not ${TARGET_VERSION}. Nothing to do.`);
    return;
  }

  // Guard so this only runs once, not on every start while on 0.9.4
  const marker = join(process.cwd(), `.reset-${TARGET_VERSION}.done`);
  if (existsSync(marker)) {
    console.log(`Reset for ${TARGET_VERSION} already done. Skipping.`);
    return;
  }

  console.log(`Version ${TARGET_VERSION} detected. Emptying tables...`);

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
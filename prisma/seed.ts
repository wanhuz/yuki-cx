import { PrismaClient } from "@prisma/client";
import { readFile } from "node:fs/promises";
import path from "node:path";

const prisma = new PrismaClient();

async function seedSetting(key: string, value?: string) {
  if (!value) return;

  await prisma.settings.upsert({
    where: { key },
    update: {}, // do nothing if exists
    create: {
      key,
      value,
    },
  });
}

async function seedSubgroups(file = "resources/default-subgroups") {
  if ((await prisma.subgroup.count()) > 0) {
    console.log("Subgroups: table already has data, skipping.");
    return;
  }

  let raw: string;
  try {
    raw = (await readFile(path.resolve(process.cwd(), file), "utf-8")).replace(/^\uFEFF/, ""); // strip BOM
  } catch {
    console.warn(`Subgroups: ${file} not found, skipping.`);
    return;
  }

  // One name per line, top = highest priority. Blank lines and lines starting with # are ignored.
  const seen = new Set<string>();
  const names = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("#"))
    .filter((l) => !seen.has(l.toLowerCase()) && seen.add(l.toLowerCase()));

  if (!names.length) return;

  await prisma.subgroup.createMany({
    data: names.map((name, position) => ({ name, position })),
  });
  console.log(`Subgroups: seeded ${names.length} defaults.`);
}

async function main() {
  await seedSetting("qb_url", process.env.QB_BASEURL);
  await seedSetting("qb_port", process.env.QB_PORT);
  await seedSetting("qb_username", process.env.QB_USERNAME);
  await seedSetting("qb_password", process.env.QB_PASSWORD);
  await seedSetting("ab_key", process.env.AB_PASSKEY);
  await seedSetting("ab_username", process.env.AB_USERNAME);
  await seedSetting("fanart_api_key", process.env.FANARTTV_APIKEY);
  await seedSetting("qb_scheduler_pause_torrent", "false");
  await seedSetting("qb_scheduler_default_label", "");
  await seedSubgroups();
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect()
);

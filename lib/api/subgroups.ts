"use server";

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function getSubgroups() {
    const subgroups = (await prisma.subgroup.findMany({ orderBy: { position: "asc" } })).map((s) =>
      s.name.toLowerCase()
    );

    return subgroups;
}

export async function getSubgroupsOrderByAsc() {
    const subgroups = await prisma.subgroup.findMany({ orderBy: { position: "asc" } });

    return subgroups;
}

export async function saveSubgroups(names: string[]) {
  const seen = new Set<string>();
  const clean = (names ?? [])
    .map((name) => name.trim())
    .filter((name) => {
      const key = name.toLowerCase();
      if (!name || seen.has(key)) return false;
      seen.add(key);
      return true;
    });

  await prisma.$transaction([
    prisma.subgroup.deleteMany(),
    prisma.subgroup.createMany({
      data: clean.map((name, position) => ({ name, position })),
    }),
  ]);

  return clean;
}
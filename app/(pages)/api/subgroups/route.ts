import { NextResponse } from "next/server";
import {
  getSubgroupsOrderByAsc,
  saveSubgroups,
} from "@/lib/api/subgroups";

export async function GET() {
  const rows = await getSubgroupsOrderByAsc();

  return NextResponse.json({ names: rows.map((row) => row.name) });
}

export async function PUT(req: Request) {
  const { names } = (await req.json()) as { names: string[] };

  const clean = await saveSubgroups(names);
  
  return NextResponse.json({ names: clean });
}
import { NextResponse } from "next/server";
import { getSubgroups } from "@/lib/api/subgroups";
import { getAnimes } from "@/lib/api/animebytes";   // your file, adjust path if different
import { scoreGroup, cleanText } from "@/lib/util/batch/scoring";
import { pickTorrent } from "@/lib/util/batch/filter";
import { getABSettings } from "@/lib/api/settings";
import type { Candidate, MatchRequest } from "@/lib/type/Batch";

const MAX_CANDIDATES = 6;

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as MatchRequest;
    const title = body.title?.trim();
    const ab_settings = await getABSettings();

    if (!title) return NextResponse.json({ error: "Missing title" }, { status: 400 });

    const subgroups = await getSubgroups();

    const limitBytes = Math.max(0, body.sizeLimitGb) * 1_000_000_000;

    const groups =
      (await getAnimes(
        { passkey: ab_settings.ab_key!, username: ab_settings.ab_username! },
        { title: encodeURIComponent(title), type: body.type, maxItem: 15 }
      )) ?? [];

    const candidates: Candidate[] = groups
      .map((g) => ({
        id: g.ID,
        name: cleanText(g.FullName),
        seriesName: cleanText(g.SeriesName ?? g.FullName),
        year: g.Year ? Number(g.Year) : undefined,
        image: g.Image,
        score: Math.round(scoreGroup(title, g)),
        torrent: null as Candidate["torrent"],
        _group: g,
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, MAX_CANDIDATES)
      .map(({ _group, ...c }) => ({
        ...c,
        torrent: pickTorrent(_group.Torrents ?? [], subgroups, body.positive, body.negative, limitBytes, body.minSeeders ?? 0),
      }));

    return NextResponse.json({ candidates });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 502 });
  }
}
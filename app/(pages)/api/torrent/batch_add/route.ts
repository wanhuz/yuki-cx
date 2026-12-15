import { NextResponse } from 'next/server';
import { addTorrent } from "@/lib/api/qbittorent";
import { addToLog, getQBClientSettings } from '@/lib/api/settings';

export async function POST(request: Request) {
    const body = await request.json();
    const { torrentLink, torrentName, paused, category } = body;

    if (!torrentLink) {
        return NextResponse.json({ error: 'Missing parameters torrent link' }, { status: 400 });
    }

    if (!torrentLink.includes("animebytes")) {
        return NextResponse.json({ error: 'Invalid torrent link' }, { status: 403 });
    }

    const qbSettings = await getQBClientSettings();

    const pauseTorrent =
        typeof paused === "boolean" ? paused : qbSettings.add.manual.pauseTorrent;
    const label =
        typeof category === "string" && category.trim()
            ? category.trim()
            : qbSettings.add.manual.label;

    const status = await addTorrent(
        torrentLink,
        qbSettings.connection.url,
        qbSettings.connection.port,
        qbSettings.connection.username,
        qbSettings.connection.password,
        pauseTorrent,
        label,
        Array.isArray(torrentName) ? torrentName : [torrentName],
        addToLog
    );

    return NextResponse.json(status);
}
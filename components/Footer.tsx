"use client";
import { useEffect, useState } from "react";

const kaomoji = [
    "(◕‿◕)",
    "ヽ(•‿•)ノ",
    "(ﾉ◕ヮ◕)ﾉ*:･ﾟ✧",
    "(｡•̀ᴗ-)✧",
    "¯\\_(ツ)_/¯",
    "(つ✧ω✧)つ",
    "٩(◕‿◕｡)۶",
    "( ˘▽˘)っ♨",
    "(≧▽≦)",
    "ʕ•ᴥ•ʔ",
];

const phrases = [
    { jp: "また明日", en: "See you tomorrow" },
    { jp: "七転び八起き", en: "Fall seven times, stand up eight" },
    { jp: "猿も木から落ちる", en: "Even monkeys fall from trees" },
    { jp: "継続は力なり", en: "Persistence is power" },
    { jp: "一期一会", en: "One time, one meeting" },
    { jp: "花より団子", en: "Dumplings over flowers" },
    { jp: "頑張って", en: "Do your best" },
    { jp: "お疲れ様", en: "Thanks for your hard work" },
    { jp: "もう一話だけ", en: "Just one more episode" },
    { jp: "いただきます", en: "Let's eat" },
];

const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

export default function Footer() {
    const [face, setFace] = useState("");
    const [phrase, setPhrase] = useState<{ jp: string; en: string } | null>(null);

    useEffect(() => {
        setFace(pick(kaomoji));
        setPhrase(pick(phrases));
    }, []);

    return (
        <footer className="bg-[#2B303F] mt-2 p-3 min-h-8">
            <div className="container mx-auto text-center text-gray-400 text-sm">
                {phrase && (
                    <div>
                        {face} {phrase.jp} <span className="text-gray-500">({phrase.en})</span>
                    </div>
                )}
            </div>
        </footer>
    );
}
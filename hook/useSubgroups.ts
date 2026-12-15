"use client";
import { useEffect, useState } from "react";

export function useSubgroups() {
  const [text, setText] = useState("");
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    fetch("/api/subgroups").then((r) => r.json()).then((d) => setText(d.names.join("\n")));
  }, []);

  async function save() {
    const res = await fetch("/api/subgroups", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ names: text.split("\n") }),
    });
    const d = await res.json();
    setText(d.names.join("\n"));
    setDirty(false);
  }

  return { text, dirty, save, edit: (v: string) => { setText(v); setDirty(true); } };
}
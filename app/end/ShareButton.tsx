"use client";

import { useState } from "react";
import { ArrowUpRight, Check, Share2 } from "lucide-react";

export default function ShareButton({ className, label }: { className: string; label: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "fallback">("idle");
  const url = "https://www.brht.ai/end";
  async function share() {
    setStatus("idle");
    try {
      if (navigator.share) {
        try { await navigator.share({ title: "Electronic Never Dies", text: "Human stories. Electric energy.", url }); return; }
        catch (error) { if (error instanceof Error && error.name === "AbortError") return; }
      }
      await navigator.clipboard.writeText(url);
      setStatus("copied");
    } catch { setStatus("fallback"); }
  }
  if (status === "fallback") return <a className={className} href={url} target="_blank" rel="noopener noreferrer">Open share link <ArrowUpRight size={15}/></a>;
  return <button type="button" onClick={share} className={className} aria-live="polite">{status === "copied" ? <><Check size={16}/> Link copied</> : <><Share2 size={16}/> {label}</>}</button>;
}

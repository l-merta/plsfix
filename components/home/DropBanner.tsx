"use client";

/** "⏳ DROP 01 — reserve before 15 October 2026. 12d 3h 4m left" */
import { useEffect, useState } from "react";
import { SHOP, formatDropDate } from "@/lib/config";

function timeLeft(): string {
  const diff = new Date(SHOP.dropDeadline).getTime() - Date.now();
  if (diff <= 0) return "ORDERS CLOSED";
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff % 86400000) / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  return `${d}d ${h}h ${m}m left`;
}

export default function DropBanner() {
  const [left, setLeft] = useState("—");
  useEffect(() => {
    const tick = () => setLeft(timeLeft());
    tick();
    const id = setInterval(tick, 60_000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="drop-banner">
      ⏳ DROP 01 &mdash; reserve before <strong>{formatDropDate()}</strong>. <span className="countdown">{left}</span>
    </div>
  );
}

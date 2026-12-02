"use client";

/** Cosmetic visitor counter: starts at 836 and ticks up every 7 seconds. */
import { useEffect, useState } from "react";

export default function VisitorCounter() {
  const [count, setCount] = useState(836);
  useEffect(() => {
    const id = setInterval(() => setCount((c) => c + 1), 7000);
    return () => clearInterval(id);
  }, []);
  return <div className="counter-display">{String(count).padStart(6, "0")}</div>;
}

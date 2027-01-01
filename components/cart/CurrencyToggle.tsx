"use client";

/** Two small Win98 buttons: [CZK] [EUR]. */
import { CURRENCIES } from "@/lib/config";
import { useCart } from "./CartProvider";

export default function CurrencyToggle() {
  const { prefs, setPrefs } = useCart();
  return (
    <span className="inline-flex" role="group" aria-label="Currency">
      {CURRENCIES.map((c) => (
        <button
          key={c}
          aria-pressed={prefs.currency === c}
          onClick={() => setPrefs({ currency: c })}
          className={`cursor-pointer border-2 px-2 font-vt text-sm leading-tight text-black ${
            prefs.currency === c
              ? "border-t-[#808080] border-l-[#808080] border-r-white border-b-white bg-win-yellow"
              : "border-t-white border-l-white border-r-[#808080] border-b-[#808080] bg-win-gray"
          }`}
        >
          {c.toUpperCase()}
        </button>
      ))}
    </span>
  );
}

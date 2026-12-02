"use client";

/**
 * Top part of a product page: big photo, info panel with the quantity picker
 * and "Add to cart", plus the about + gallery windows underneath.
 * This is the ONLY place where things get added to the cart.
 */
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { SHOP, formatEur, type Slug } from "@/lib/config";
import type { ProductContent } from "@/lib/product-content";
import { useCart } from "@/components/cart/CartProvider";

type Props = {
  slug: Slug;
  name: string;
  nickname: string;
  priceCents: number;
  soldOut: boolean;
  closed: boolean;
  dropDate: string;
  content: ProductContent;
};

const DETAILS = [
  "Recycled organic cotton",
  "White Garamond italic embroidery",
  "One size, adjustable strap",
  "Ships within Europe in 5–7 days",
];

export default function HatStage({ slug, name, nickname, priceCents, soldOut, closed, dropDate, content: c }: Props) {
  // Gallery: clicking a thumbnail swaps it with the big photo (like the old image-switch.js).
  const [main, setMain] = useState(c.mainImage);
  const [thumbs, setThumbs] = useState(c.gallery);
  const swap = (i: number) => {
    const next = [...thumbs];
    const clicked = next[i];
    next[i] = main;
    setThumbs(next);
    setMain(clicked);
  };

  const { cart, add } = useCart();
  const inCart = cart.find((i) => i.slug === slug)?.qty ?? 0;
  const maxMore = SHOP.maxPerColourway - inCart;
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState<number | null>(null);
  const canBuy = !soldOut && !closed && maxMore > 0;
  const shownQty = Math.min(qty, Math.max(maxMore, 1));

  function addNow() {
    if (!canBuy) return;
    add(slug, shownQty);
    setAdded(shownQty);
    setQty(1);
  }

  let stock = `● Pre-order — reserve before ${dropDate}`;
  if (soldOut) stock = "● Sold out";
  else if (closed) stock = "● Orders closed";

  return (
    <>
      <div className="window">
        <div className="window-titlebar">
          <div className="wt-left"><span className="excl">!</span> {c.windowTitle}</div>
          <div className="win-btns"><div className="wb">_</div><div className="wb">⬜</div><div className="wb">✕</div></div>
        </div>
        <div className="hat-stage">
          <div className="hat-visual">
            <Image src={main} alt={c.alt} className="hat-photo" width={1024} height={1536} sizes="(max-width: 600px) 100vw, 430px" priority />
          </div>

          <div className="hat-info-panel">
            <div className="hat-num">{c.num}</div>
            <div className="hat-name">{c.heading}</div>
            <div className="hat-sub">{c.sub}</div>
            <div className="hat-price">€{priceCents / 100}</div>
            <div className="hat-stock">{stock}</div>

            {canBuy ? (
              <div className="mb-3 flex flex-wrap items-stretch gap-2">
                <QtyPicker value={shownQty} max={maxMore} onChange={setQty} />
                <button className="btn-cart" style={{ marginBottom: 0 }} onClick={addNow}>
                  Add to cart →
                </button>
              </div>
            ) : (
              <button className="btn-cart" style={{ opacity: 0.5, cursor: "not-allowed" }} disabled>
                {soldOut ? "Sold out" : closed ? "Orders closed" : `Max ${SHOP.maxPerColourway} in cart`}
              </button>
            )}
            {inCart > 0 && (
              <div className="mb-2 text-[11px] text-white/60" style={{ fontFamily: "Tahoma,Arial,sans-serif" }}>
                {inCart} in your cart · <Link href="/cart" className="text-win-yellow underline">view cart</Link>
              </div>
            )}

            <div className="hat-details-row">
              {DETAILS.map((d) => (
                <div className="hat-det" key={d}>{d}</div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="bottom-grid">
        <div className="window">
          <div className="window-titlebar">
            <div className="wt-left"><span className="excl">!</span> about_{slug}.txt</div>
            <div className="win-btns"><div className="wb">✕</div></div>
          </div>
          <div className="about-body">
            {c.about.map((p) => (
              <p key={p}>{p}</p>
            ))}
            <p style={{ color: "#cc0000", fontStyle: "italic" }}>
              {c.aboutRed[0]}
              <br />
              {c.aboutRed[1]}
            </p>
          </div>
        </div>

        <div className="window">
          <div className="window-titlebar">
            <div className="wt-left"><span className="excl">!</span> gallery (4 photos)</div>
            <div className="win-btns"><div className="wb">✕</div></div>
          </div>
          <div className="gallery-inner">
            {thumbs.map((src, i) => (
              <div className="gallery-slot" key={i} onClick={() => swap(i)}>
                <Image src={src} alt={c.alt} width={1024} height={1536} sizes="200px" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {added !== null && (
        <div className="modal-bg open" onClick={(e) => e.target === e.currentTarget && setAdded(null)}>
          <div className="modal">
            <div className="modal-head">
              <span>🛒 &nbsp;{name}</span>
              <span style={{ cursor: "pointer" }} onClick={() => setAdded(null)}>✕</span>
            </div>
            <div className="modal-body">
              <p>
                Added to cart: <strong>{added} × {name}{nickname ? ` "${nickname}"` : ""}</strong>
                <br />
                Price: <strong style={{ color: "#cc0000" }}>{formatEur(priceCents * added)}</strong>
                <br />
                <br />
                <strong>Pre-order for Drop 01.</strong> Payment is taken at checkout and secured via Stripe. Ships after the order window closes (<strong>{dropDate}</strong>).
              </p>
              <Link className="btn btn-primary" href="/cart" style={{ fontSize: 18, marginTop: 4 }}>
                GO TO CART →
              </Link>
              <button className="btn" onClick={() => setAdded(null)} style={{ fontSize: 14 }}>
                Keep browsing
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/** − [n] + picker in Win98 style. */
function QtyPicker({ value, max, onChange }: { value: number; max: number; onChange: (n: number) => void }) {
  const btn =
    "w-8 border-2 border-t-white border-l-white border-r-[#808080] border-b-[#808080] bg-win-gray font-vt text-xl text-black active:border-t-[#808080] active:border-l-[#808080] active:border-r-white active:border-b-white disabled:opacity-40";
  return (
    <div className="flex items-stretch" role="group" aria-label="Quantity">
      <button className={btn} onClick={() => onChange(Math.max(1, value - 1))} disabled={value <= 1} aria-label="One less">−</button>
      <div className="flex w-10 items-center justify-center border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white bg-white font-vt text-xl text-black" aria-live="polite">
        {value}
      </div>
      <button className={btn} onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} aria-label="One more">+</button>
    </div>
  );
}

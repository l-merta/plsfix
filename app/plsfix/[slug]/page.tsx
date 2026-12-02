import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PRODUCTS, formatDropDate, getProduct, isDropClosed } from "@/lib/config";
import { CONTENT, LOCKED_DROP_LABEL } from "@/lib/product-content";
import HatStage from "@/components/hat/HatStage";

type Props = { params: Promise<{ slug: string }> };

// Build /plsfix/green, /plsfix/navy and /plsfix/black as static pages.
export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}
export const dynamicParams = false;
// Re-check sold-out / deadline at most once a minute.
export const revalidate = 60;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = getProduct(slug);
  return { title: product ? CONTENT[product.slug].pageTitle : "PLS FIX (ME)" };
}

export default async function HatPage({ params }: Props) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();
  const c = CONTENT[product.slug];
  const others = PRODUCTS.filter((p) => p.slug !== product.slug);

  return (
    <div className={`skin-hat theme-${product.slug}`}>
      <div className="win-bar">
        <div className="win-title">📄 &nbsp;{c.fileName}</div>
        <div className="win-btns"><div className="wb">_</div><div className="wb">⬜</div><div className="wb">✕</div></div>
      </div>

      <div className="back-bar">
        <span>📁</span>
        <Link className="back-link" href="/">← Back to plsfix-me.com</Link>
        <span style={{ color: "#888" }}>&nbsp;/&nbsp; {c.crumb}</span>
      </div>

      <div className="page">
        {/* Hat stage + gallery share state (clicking a gallery photo swaps the main photo). */}
        <HatStage
          slug={product.slug}
          name={product.name}
          nickname={product.nickname}
          priceCents={product.priceCents}
          soldOut={product.soldOut}
          closed={isDropClosed()}
          dropDate={formatDropDate()}
          content={c}
        />

        {/* OTHER COLORWAYS */}
        <div className="window" style={{ marginTop: 12 }}>
          <div className="window-titlebar">
            <div className="wt-left"><span className="excl">!</span> other colorways</div>
            <div className="win-btns"><div className="wb">✕</div></div>
          </div>
          <div className="colorways-inner">
            {others.map((o) => (
              <Link className="colorway-chip" href={`/plsfix/${o.slug}`} key={o.slug}>
                <div className="chip-swatch" style={{ background: CONTENT[o.slug].swatch }} />
                <div className="chip-label">{o.colour}</div>
              </Link>
            ))}
            <span className="colorway-chip" style={{ opacity: 0.4, cursor: "not-allowed" }}>
              <div className="chip-swatch" style={{ background: "#0a0a0a", borderStyle: "dashed" }} />
              <div className="chip-label" style={{ color: "#888" }}>{LOCKED_DROP_LABEL}</div>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

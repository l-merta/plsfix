import Image from "next/image";
import Link from "next/link";
import { PRODUCTS } from "@/lib/config";
import { CONTENT } from "@/lib/product-content";
import { WindowControls } from "@/components/WindowControls";
import CurrencyToggle from "@/components/cart/CurrencyToggle";
import Price from "@/components/cart/Price";
import VisitorCounter from "@/components/home/VisitorCounter";
import AlertBox from "@/components/home/AlertBox";
import StapleModal from "@/components/home/StapleModal";

const GUESTBOOK = [
  ["anonymous_consultant", "wore it on a client call. they thought it was about them. it was."],
  ["ex_bcg_2023", "my exit gift to myself. no regrets."],
  ["slide_goblin", "partner saw it, said nothing. that was alignment."],
  ["powerpoint_life", "it's the most honest thing i own"],
  ["cancun_edition_fan", "saw the pool photo. ordered immediately."],
];

const linkStyle = { color: "var(--link)", display: "block", textDecoration: "none" } as const;
const NBSP = "    ·    ";

export default function HomePage() {
  return (
    <div className="skin-home">
      {/* TOP MARQUEE */}
      <div className="topbar">
        <div className="marquee-inner">
          {[
            "⚠ PLS FIX (ME) ⚠",
            "New drop",
            "Available throughout the night",
            "Utilization: 0%",
            "WARNING: wearing this hat does not reduce billable hours",
            "⚠ PLS FIX (ME) ⚠",
          ].join(NBSP)}
          {"   "}
        </div>
      </div>

      {/* HERO WINDOW */}
      <div className="window hero-window" style={{ marginBottom: 0 }}>
        <div className="window-titlebar">
          <div className="title-left">
            <span className="excl-icon">!</span>
            plsfix-me.com — Welcome
          </div>
          <WindowControls />
        </div>
        <div className="window-content" style={{ padding: 0 }}>
          <div className="hero-inner">
            <div className="scanlines" />
            <div className="hero-dvd">
              <div className="hero-glitch">pls fix (me)</div>
              <div className="hero-sub">hats for the broken</div>
            </div>
          </div>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="main-grid">
        {/* LEFT: PRODUCTS */}
        <div className="main-grid-content">
          <div className="window">
            <div className="window-titlebar">
              <div className="title-left">
                <span className="excl-icon">!</span>
                Shop — pls choose carefully
              </div>
              <WindowControls />
            </div>
            <div className="window-content">
              <div className="mb-2 flex items-center justify-end gap-2 text-[11px]">Prices in <CurrencyToggle /></div>
              <div className="product-grid">
                {PRODUCTS.map((p) => {
                  const c = CONTENT[p.slug];
                  const href = `/plsfix/${p.slug}`;
                  return (
                    <div className="product-card" key={p.slug}>
                      <Link className={`product-img ${p.slug}-hat`} href={href} title={`View ${c.crumb}`}>
                        <div className="hat-display">
                          <Image src={c.mainImage} alt={c.alt} width={1024} height={1536} sizes="(max-width: 600px) 100vw, 450px" style={{ height: "auto" }} priority />
                        </div>
                        <div style={{ position: "absolute", bottom: 6, right: 8, fontSize: 9, fontFamily: "var(--font-vt323),monospace", color: "rgba(255,255,255,0.4)", letterSpacing: ".1em" }}>VIEW →</div>
                      </Link>
                      <div className="product-info">
                        <div className="product-name">{p.name.toUpperCase()}</div>
                        <div className="product-desc">{c.draft && <strong>[DRAFT] </strong>}{c.cardDesc}</div>
                        <div className="product-price"><Price money={p.price} /></div>
                        {p.soldOut ? (
                          <div className="product-status sold-out">● SOLD OUT</div>
                        ) : (
                          <div className="product-status in-stock">● IN STOCK</div>
                        )}
                        <Link className="btn btn-primary" href={href}>
                          RESERVE — <Price money={p.price} /> →
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* ABOUT WINDOW */}
          <div className="window">
            <div className="window-titlebar">
              <div className="title-left">
                <span className="excl-icon">!</span>
                about.txt
              </div>
              <WindowControls />
            </div>
            <div className="window-content">
              <div className="about-text">
                junior analyst. beached. counseled out gently.<br />
                start date deferred. utilization: zero.<br />
                AI made the deck. partner still said pls fix.<br />
                wore the hat to the feedback session.<br />
                no further questions.<br /><br />
                <strong style={{ color: "#cc0000" }}>pls fix. thx.</strong>
              </div>
            </div>
          </div>
        </div>

        {/* SIDEBAR */}
        <div className="sidebar">
          <div className="window">
            <div className="window-titlebar">
              <div className="title-left">visitors</div>
              <WindowControls only="close" />
            </div>
            <div className="window-content" style={{ padding: 8, textAlign: "center" }}>
              <div style={{ fontSize: 10, marginBottom: 4, fontFamily: "var(--font-vt323),monospace" }}>YOU ARE VISITOR #</div>
              <VisitorCounter />
              <div style={{ fontSize: 9, marginTop: 4, color: "#555", fontFamily: "var(--font-vt323),monospace" }}>best viewed 800×600</div>
            </div>
          </div>

          <AlertBox />

          {/* GUESTBOOK — still hardcoded, like on the old site. SIGN does nothing yet. */}
          <div className="window">
            <div className="window-titlebar">
              <div className="title-left">
                <span className="excl-icon">!</span>
                guestbook
              </div>
              <WindowControls only="close" />
            </div>
            <div className="window-content" style={{ padding: 8 }}>
              <div className="guestbook-entries">
                {GUESTBOOK.map(([name, text]) => (
                  <div className="entry" key={name}>
                    <span className="entry-name">{name}:</span>
                    <br />
                    <span className="entry-text">&quot;{text}&quot;</span>
                  </div>
                ))}
              </div>
              <input type="text" className="modal-input" style={{ marginTop: 8 }} placeholder="sign the guestbook..." />
              <button className="btn" style={{ fontSize: 14 }}>SIGN →</button>
            </div>
          </div>

          <div className="window">
            <div className="window-titlebar">
              <div className="title-left">links</div>
              <WindowControls only="close" />
            </div>
            <div className="window-content" style={{ padding: 8, fontFamily: "var(--font-vt323),monospace", fontSize: 16, lineHeight: 2 }}>
              <a href="https://www.instagram.com/pls_fix/" target="_blank" rel="noreferrer" style={linkStyle}>▶ <span style={{ textDecoration: "underline" }}>instagram</span></a>
              <a href="https://www.linkedin.com/company/pls-fix-me/" target="_blank" rel="noreferrer" style={linkStyle}>▶ <span style={{ textDecoration: "underline" }}>linkedIn</span></a>
              <a href="mailto:plsfix-me@smartshark.tech" style={linkStyle}>▶ <span style={{ textDecoration: "underline" }}>plsfix-me@smartshark.tech</span></a>
              <div className="star-div" style={{ marginTop: 8, fontSize: 13 }}>add us to your blogroll</div>
            </div>
          </div>
        </div>
      </div>

      {/* FOOTER */}
      <div className="footer">
        © 2024–2026 PLS FIX (ME) &nbsp;|&nbsp; <Link href="/privacy">privacy</Link> &nbsp;|&nbsp; <Link href="/terms">terms</Link> &nbsp;|&nbsp;{" "}
        <a href="mailto:plsfix-me@smartshark.tech">contact</a>
        <br />
        <span style={{ fontSize: 11, color: "#aaa", letterSpacing: 1 }}>
          payments secured by stripe
        </span>
      </div>

      <StapleModal />
    </div>
  );
}

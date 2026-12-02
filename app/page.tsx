import Image from "next/image";
import Link from "next/link";
import { PRODUCTS, formatEur } from "@/lib/config";
import { CONTENT } from "@/lib/product-content";
import { WindowControls } from "@/components/WindowControls";
import DropBanner from "@/components/home/DropBanner";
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

      {/* DROP DEADLINE BANNER — the date comes from SHOP.dropDeadline in lib/config.ts */}
      <DropBanner />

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
                        <div className="product-desc">{c.cardDesc}</div>
                        <div className="product-price">{formatEur(p.priceCents)}</div>
                        {p.soldOut ? (
                          <div className="product-status sold-out">● SOLD OUT</div>
                        ) : (
                          <div className="product-status in-stock">● IN STOCK</div>
                        )}
                        <Link className="btn btn-primary" href={href}>
                          RESERVE — €{p.priceCents / 100} →
                        </Link>
                      </div>
                    </div>
                  );
                })}

                {/* PRODUCT 4: LOCKED */}
                <div className="product-card" style={{ position: "relative", cursor: "not-allowed" }}>
                  <div className="product-img special" style={{ filter: "brightness(0.3)", position: "relative" }}>
                    <div className="hat-display">
                      <svg className="hat-svg" viewBox="0 0 160 100" xmlns="http://www.w3.org/2000/svg">
                        <ellipse cx="80" cy="78" rx="75" ry="14" fill="#0a0a0a" />
                        <path d="M20 78 Q20 30 80 28 Q140 30 140 78 Z" fill="#111" />
                        <text x="80" y="58" textAnchor="middle" fill="#333" fontFamily="Courier Prime, monospace" fontSize="8">? ? ?</text>
                      </svg>
                    </div>
                    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6 }}>
                      <svg width="32" height="38" viewBox="0 0 32 38" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <rect x="4" y="16" width="24" height="20" fill="#FFD700" stroke="#000" strokeWidth="2" />
                        <path d="M9 16V11a7 7 0 0 1 14 0v5" stroke="#FFD700" strokeWidth="3" fill="none" strokeLinecap="square" />
                        <rect x="13" y="23" width="6" height="6" fill="#000" />
                      </svg>
                      <span style={{ fontFamily: "var(--font-vt323),monospace", fontSize: 13, color: "#FFD700", letterSpacing: 2 }}>LOCKED</span>
                    </div>
                  </div>
                  <div className="product-info" style={{ opacity: 0.45 }}>
                    <div className="product-name" style={{ color: "#888" }}>??? — RARE DROP</div>
                    <div className="product-price" style={{ color: "#555" }}>— —</div>
                    <div className="product-status rare-drop">★ COMING SOON. ALIGNMENT PENDING</div>
                    <button className="btn" style={{ opacity: 0.4, cursor: "not-allowed" }} disabled>LOCKED</button>
                  </div>
                </div>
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
          payments secured by stripe &nbsp;•&nbsp; pre-order drop — ships after orders close
        </span>
      </div>

      <StapleModal />
    </div>
  );
}

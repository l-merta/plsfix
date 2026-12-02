import type { Metadata } from "next";
import DocWindow from "@/components/DocWindow";

/**
 * Maintenance page. When MAINTENANCE_MODE=true every page shows this one
 * (see proxy.ts). Replaces the old hidden/under-construction.flag.
 */
export const metadata: Metadata = { title: "PLS FIX (ME) — Under Construction", robots: { index: false } };

export default function UnderConstruction() {
  return (
    <DocWindow file="under-construction.html" windowTitle="under_construction.txt" back={false}>
      <div className="content">
        <h1>Currently being “pls fixed”</h1>
        <div className="subtitle">Error: <span className="placeholder">503</span></div>
        <p>The page is waiting for final approval, and one completely unnecessary comment from a senior…</p>
        <br />
        <p>
          We’ll launch it soon. <br />
          Until then, follow us on{" "}
          <a href="https://www.instagram.com/pls_fix/" target="_blank" rel="noreferrer">Instagram</a> and{" "}
          <a href="https://www.linkedin.com/company/pls-fix-me/" target="_blank" rel="noreferrer">LinkedIn</a>.
        </p>
        <br />
        <p>Thx</p>
      </div>
    </DocWindow>
  );
}

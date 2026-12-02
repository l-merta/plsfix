"use client";

/**
 * The Clippy-style "staple" pop-up. On the old site the line that opens it was
 * commented out, so it never showed. Same here: flip STAPLE_POPUP_ENABLED to
 * true to bring it back (it opens 5 s after load unless "don't show" was ticked).
 */
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

const STAPLE_POPUP_ENABLED = false;
const DONT_SHOW_KEY = "stapleDontShow";

export default function StapleModal() {
  const [open, setOpen] = useState(false);
  const dontShow = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!STAPLE_POPUP_ENABLED) return;
    let skip = false;
    try {
      skip = localStorage.getItem(DONT_SHOW_KEY) === "true";
    } catch {}
    if (skip) return;
    const id = setTimeout(() => setOpen(true), 5000);
    return () => clearTimeout(id);
  }, []);

  function close() {
    if (dontShow.current?.checked) {
      try {
        localStorage.setItem(DONT_SHOW_KEY, "true");
      } catch {}
    }
    setOpen(false);
  }

  if (!open) return null;
  return (
    <div className="modal-overlay staple-modal-overlay" onClick={(e) => e.target === e.currentTarget && close()}>
      <div className="modal-window">
        <div className="window-titlebar">
          <div className="title-left">
            <span className="excl-icon">!</span>
            <span>System alert</span>
          </div>
          <div className="window-controls">
            <div className="window-btn modal-close" onClick={close}>✕</div>
          </div>
        </div>
        <div className="modal-content">
          <div className="modal-row" style={{ display: "flex", gap: 14 }}>
            <div className="staple-cont">
              <Image src="/images/staple-small.png" alt="Windows 95 staple" width={768} height={512} />
            </div>
            <div>
              <p style={{ fontSize: "0.8rem" }}>
                It looks like you&apos;re fixing another presentation. <br /><br />
                We can&apos;t help with the deck. <br />
                Nobody can. <br /><br />
                But we can offer a limited cap for those who know that &quot;pls fix&quot; was never really about the slide. <br /><br />
                Welcome to Drop 01.
              </p>
              <div style={{ margin: "4px 0 10px" }}>
                <div style={{ display: "flex", alignItems: "flex-start", gap: 8, fontSize: 11, lineHeight: 1.5 }}>
                  <input type="checkbox" id="staple-dont-show" ref={dontShow} style={{ marginTop: 2, flexShrink: 0 }} />
                  <label htmlFor="staple-dont-show">Don&apos;t show me this message again.</label>
                </div>
              </div>
            </div>
          </div>
          <div className="modal-row" style={{ display: "flex", gap: "0.6rem", marginTop: 12 }}>
            <button className="btn" onClick={close} style={{ fontSize: 14, marginTop: 0 }}>Reserve cap</button>
            <button className="btn" onClick={close} style={{ fontSize: 14, marginTop: 0 }}>Return to deck</button>
          </div>
        </div>
      </div>
    </div>
  );
}

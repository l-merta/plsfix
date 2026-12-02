"use client";

import { useState } from "react";

/** The "system alert" in the sidebar. OK and Cancel both just close it. */
export default function AlertBox() {
  const [open, setOpen] = useState(true);
  if (!open) return null;
  return (
    <div className="alert-box window">
      <div className="alert-title">
        <span className="excl-icon" style={{ fontSize: 13, width: 18, height: 18, lineHeight: "18px" }}>!</span>
        system alert
      </div>
      <div className="alert-body">
        <strong>WARNING:</strong>
        <br />
        Wearing this hat will not:
        <br />• Fix the deck
        <br />• Reduce client comments
        <br />• Make your manager align
        <br />• End the engagement early
        <br />
        <br />
        It will make you look correct about everything.
        <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
          <button className="btn" style={{ fontSize: 14 }} onClick={() => setOpen(false)}>OK</button>
          <button className="btn" style={{ fontSize: 14 }} onClick={() => setOpen(false)}>Cancel</button>
        </div>
      </div>
    </div>
  );
}

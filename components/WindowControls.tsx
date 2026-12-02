/** The fake "_ □ ✕" buttons in a Win98 title bar. Purely decorative. */
export function WindowControls({ only }: { only?: "close" }) {
  return (
    <div className="window-controls">
      {only !== "close" && <div className="window-btn">_</div>}
      {only !== "close" && <div className="window-btn">□</div>}
      <div className="window-btn">✕</div>
    </div>
  );
}

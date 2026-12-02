import Link from "next/link";

/**
 * The plain "text file in a window" layout used by terms, privacy, thx, cart,
 * 404 and under-construction (old styles/terms.css).
 */
export default function DocWindow({
  file,
  windowTitle,
  back = true,
  children,
}: {
  /** e.g. "terms.html" → shown as "plsfix-me.com — terms.html" */
  file: string;
  /** e.g. "terms_and_conditions.txt" */
  windowTitle: string;
  back?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="skin-doc">
      <div className="win-bar">
        <span>📄 &nbsp;plsfix-me.com — {file}</span>
        <div className="win-btns"><div className="wb">_</div><div className="wb">⬜</div><div className="wb">✕</div></div>
      </div>
      {back && (
        <div className="back-bar">
          📁 <Link href="/">← Back to plsfix-me.com</Link>
        </div>
      )}
      <div className="page">
        <div className="window">
          <div className="window-titlebar"><span className="excl">!</span> {windowTitle}</div>
          {children}
        </div>
      </div>
    </div>
  );
}

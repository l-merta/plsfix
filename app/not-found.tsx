import type { Metadata } from "next";
import Link from "next/link";
import DocWindow from "@/components/DocWindow";

export const metadata: Metadata = { title: "PLS FIX (ME) — Page Not Found" };

export default function NotFound() {
  return (
    <DocWindow file="404.html" windowTitle="page_not_found.txt">
      <div className="content">
        <h1>Page not found</h1>
        <div className="subtitle">Error: <span className="placeholder">404</span></div>
        <p>
          It seems that the page you are looking for does not exist. Please check if the URL is correct, or return to the{" "}
          <Link href="/">home page</Link>.
        </p>
      </div>
    </DocWindow>
  );
}

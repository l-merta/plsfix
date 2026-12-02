import type { Metadata } from "next";
import { Courier_Prime, EB_Garamond, VT323 } from "next/font/google";
import "./globals.css";
import CartButton from "@/components/cart/CartButton";
import { CartProvider } from "@/components/cart/CartProvider";

// Fonts are downloaded at build time and served from our own domain
// (no request to Google from the visitor's browser — nicer for GDPR).
const courier = Courier_Prime({ subsets: ["latin", "latin-ext"], weight: ["400", "700"], variable: "--font-courier" });
const vt323 = VT323({ subsets: ["latin", "latin-ext"], weight: "400", variable: "--font-vt323" });
const garamond = EB_Garamond({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-garamond",
});

export const metadata: Metadata = {
  title: "PLS FIX (ME) — Hats for the broken",
  icons: { icon: "/favicon.ico?v1" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${courier.variable} ${vt323.variable} ${garamond.variable}`}>
      <body>
        <CartProvider>
          {children}
          <CartButton />
        </CartProvider>
      </body>
    </html>
  );
}

/**
 * Texts and photos for each colourway, copied from the old HTML pages.
 * Prices / sold-out / Stripe ids are NOT here — they live in lib/config.ts.
 */
import type { Slug } from "./config";

export type ProductContent = {
  /** <title> */
  pageTitle: string;
  /** Text in the top window bar. */
  fileName: string;
  /** Breadcrumb after "Back to plsfix-me.com /". */
  crumb: string;
  /** Title of the big window. */
  windowTitle: string;
  /** "01 / 03 · Drop 01 · "Bruce"" */
  num: string;
  /** Big italic name. */
  heading: string;
  sub: string;
  /** Short line on the home page card. */
  cardDesc: string;
  /** Paragraphs in about_<colour>.txt; the last one is the red italic one. */
  about: string[];
  aboutRed: [string, string];
  /** Main photo + 4 gallery photos (paths under /public). */
  mainImage: string;
  gallery: string[];
  alt: string;
  /** Swatch colour for "other colorways". */
  swatch: string;
  /** Line shown on the /thx receipt. */
  thx: string;
};

export const CONTENT: Record<Slug, ProductContent> = {
  green: {
    pageTitle: 'PLS FIX (ME) — Forest Green "Bruce"',
    fileName: "plsfix-me.com / green — pls_fix_green.html",
    crumb: "Forest Green",
    windowTitle: 'pls fix (me) — forest green "bruce"',
    num: '01 / 03 \u00a0·\u00a0 Drop 01 \u00a0·\u00a0 "Bruce"',
    heading: "Forest Green",
    sub: '"Bruce" — for those who left. or are about to.',
    cardDesc: "Forest green. Corporate-acceptable. For when you technically still work there.",
    about: [
      "Green is for those who technically still work there but have already left in every meaningful sense.",
      "Worn to client sites, exit interviews, and airports in cities that were expensed but not enjoyed.",
    ],
    aboutRed: ["counseled out gently.", "hat arrived on time."],
    mainImage: "/images/green-front.png",
    gallery: ["/images/green-back.png", "/images/green-nature.jpeg", "/images/green-nature-2.jpeg", "/images/all-nature-2.jpeg"],
    alt: "PLS FIX (ME) — GREEN",
    swatch: "#1E4D2B",
    thx: "Bruce is calm. Bruce is structured. Bruce still has 17 unresolved comments and pretends this is fine. thx for aligning emotionally.",
  },
  navy: {
    pageTitle: 'PLS FIX (ME) — Navy "James"',
    fileName: "plsfix-me.com / navy — pls_fix_navy.html",
    crumb: "Navy",
    windowTitle: 'pls fix (me) — navy "james"',
    num: '02 / 03 \u00a0·\u00a0 Drop 01 \u00a0·\u00a0 "James"',
    heading: "Navy",
    sub: '"James" — corporate-acceptable. passes the dress code.',
    cardDesc: "Navy. Passes the dress code. No one needs to know what it means. You do.",
    about: [
      "Navy passes every dress code. No one at the client site needs to know what it means.",
      "You do. That is enough.",
    ],
    aboutRed: ["worn at airports in cities you expensed.", "available throughout the night."],
    mainImage: "/images/navy-front.png",
    gallery: ["/images/navy-back.png", "/images/navy-nature.jpeg", "/images/navy-nature-2.jpeg", "/images/all-nature-2.jpeg"],
    alt: "PLS FIX (ME) — NAVY",
    swatch: "#1B2A4A",
    thx: "James is for quiet professionals, late calls, and feedback that begins with “small thing.” It was never a small thing. thx for your continued resilience.",
  },
  black: {
    pageTitle: "PLS FIX (ME) — Black",
    fileName: "plsfix-me.com / black — pls_fix_black.html",
    crumb: "Black",
    windowTitle: "pls fix (me) — black",
    num: "03 / 03 \u00a0·\u00a0 Drop 01",
    heading: "Black",
    sub: "for airports, client sites, and sunday powerpoint.",
    cardDesc: "Classic. For airports, client sites, and the quiet despair of Sunday PowerPoint.",
    about: [
      "The original. No subtext required. Black goes everywhere the work takes you.",
      "Airports, client sites, the 11pm slide revision. The quiet despair of a Sunday in PowerPoint.",
    ],
    aboutRed: ["AI made the deck.", "partner still said pls fix."],
    mainImage: "/images/black-front.png",
    gallery: ["/images/black-back.png", "/images/black-nature.jpeg", "/images/black-nature-2.jpeg", "/images/all-nature-2.jpeg"],
    alt: "PLS FIX (ME) — BLACK",
    swatch: "#111",
    thx: "Final_v7 is for people who know the deck was final three versions ago. Thanks for keeping the illusion alive. thx, pls don’t reopen the file.",
  },
};

/** The 4th card on the home page / the dashed chip on product pages. */
export const LOCKED_DROP_LABEL = "July 26";

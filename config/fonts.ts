import { Fira_Code as FontMono, Hanken_Grotesk, Inter as FontSans } from "next/font/google";

export const fontSans = FontSans({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const fontMono = FontMono({
  subsets: ["latin"],
  variable: "--font-mono",
});

/** Typeface of the public website (see styles/site.css). */
export const fontSite = Hanken_Grotesk({
  subsets: ["latin"],
  variable: "--font-site",
  display: "swap",
});

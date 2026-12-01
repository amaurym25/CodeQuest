import type { Metadata } from "next";
import { Comfortaa, Quicksand } from "next/font/google";
import "./globals.css";
import Nav from "@/components/Nav";

const comfortaa = Comfortaa({
  subsets: ["latin"],
  weight: ["500", "700"],
  variable: "--font-display",
  display: "swap",
});

const quicksand = Quicksand({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  title: "CodeQuest — Learn to Code, Path by Path",
  description:
    "An Odin-Project-style learning platform: software engineering, data engineering, cybersecurity, and company tracks for IBM, Google, Meta, Microsoft, and SpaceX — 155 lessons with hands-on, checked exercises.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${comfortaa.variable} ${quicksand.variable}`}>
      <body>
        <Nav />
        <main className="wrap">{children}</main>
        <footer className="site">
          <div className="wrap">
            CodeQuest — learn by building. Lessons are checked by automated tests in your browser;
            progress saves to your account when you sign in.
          </div>
        </footer>
      </body>
    </html>
  );
}

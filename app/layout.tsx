import type { Metadata } from "next";
import { Comfortaa, Quicksand } from "next/font/google";
import "./globals.css";
import Nav from "@/components/Nav";
import { PATHS, TOTAL_LESSONS } from "@/lib/curriculum";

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

const SITE_URL = "https://mycodequest.vercel.app";
const DESCRIPTION = `An Odin-Project-style learning platform: full language courses in Java, Python, JavaScript, C++, and SQL, plus software engineering, data engineering, machine learning, DevOps, mobile development, cybersecurity, and company tracks for IBM, Google, Meta, Microsoft, and SpaceX — ${TOTAL_LESSONS} lessons across ${PATHS.length} paths, with hands-on, checked exercises.`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "CodeQuest — Learn to Code, Path by Path",
  description: DESCRIPTION,
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "CodeQuest",
    title: "CodeQuest — Learn to Code, Path by Path",
    description: DESCRIPTION,
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "CodeQuest — Learn to code, lesson by lesson" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "CodeQuest — Learn to Code, Path by Path",
    description: DESCRIPTION,
    images: ["/og.png"],
  },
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

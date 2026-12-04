
import type { Metadata } from "next";
import Starfield from "@/components/Starfield";
import CinematicIntro from "@/components/CinematicIntro";
import CinematicScroll from "@/components/CinematicScroll";
import "./globals.css";

export const metadata: Metadata = {
  title: "StpLYF — Simplify Work. Amplify Life.",
  description:
    "Artificial Intelligence, Automation, Software and Innovation.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <Starfield />

        <CinematicIntro />

        <CinematicScroll />

        <div className="site-content">
          {children}
        </div>
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import "@fontsource-variable/manrope";
import "leaflet/dist/leaflet.css";
import "./coachconnect-theme-v2.css";

export const metadata: Metadata = {
  title: "CoachConnect",
  description: "Find a coach who fits the way you train.",
  icons: {
    icon: [{ type: "image/svg+xml", url: "/icon.svg" }],
    shortcut: "/icon.svg",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

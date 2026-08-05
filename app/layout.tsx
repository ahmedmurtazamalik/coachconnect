import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CoachConnect",
  description: "Find a coach who fits the way you train.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

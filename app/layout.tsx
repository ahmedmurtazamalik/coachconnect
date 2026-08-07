import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CoachConnect · Sports Coaching Marketplace",
  description: "Find a coach who fits the way you train. Compare coaching styles, real open sessions, and AI intent search.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="bg-[#0d1114] text-white antialiased selection:bg-[#e3fe00] selection:text-[#0d1114]">{children}</body>
    </html>
  );
}

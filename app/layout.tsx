import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NEXORA — Global Intelligence",
  description: "Evidence-first crypto research and opportunity/risk intelligence.",
  applicationName: "NEXORA Global Intelligence",
  themeColor: "#090A12"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
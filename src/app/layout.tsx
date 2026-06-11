import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Congressional Districts Explorer",
  description: "Interactive 2026 congressional district map",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full">
      <body className="h-full">{children}</body>
    </html>
  );
}

import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/lib/auth-context";

export const metadata: Metadata = {
  title: "BookBloom — Discover. Read. Remember. Connect.",
  description:
    "An AI-powered reading companion for discovering books, saving notes & quotes, learning words, and connecting with book clubs.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="bg-bloom-pattern">
      <body className="min-h-screen text-ink-800">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}

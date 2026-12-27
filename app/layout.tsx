
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CampusTrack | Campus Expense Tracker",
  description:
    "Track your university commute, meals, and daily campus expenses.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

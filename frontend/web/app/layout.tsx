import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DentalHub — Expert Care for Every Smile",
  description: "Book appointments, explore treatments, and meet our expert dental team.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

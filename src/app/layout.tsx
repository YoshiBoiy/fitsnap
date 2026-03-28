import type { Metadata, Viewport } from "next";
import SessionWrapper from "@/components/SessionWrapper";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export const metadata: Metadata = {
  title: "FitSnap",
  description: "Your AI Wardrobe Assistant",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <SessionWrapper>
          <main className="mobile-container">
            {children}
          </main>
        </SessionWrapper>
      </body>
    </html>
  );
}

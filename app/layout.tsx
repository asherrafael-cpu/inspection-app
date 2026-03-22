import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "שובל פרימיום AI | ניהול מתחמים חכם",
  description: "מערכת ניהול בניינים ומתחמים מבוססת AI לסטנדרט אפס טעויות",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="he" dir="rtl">
      <body className="font-heebo antialiased">{children}</body>
    </html>
  );
}

import type { Metadata } from "next";
import { Anton, Frank_Ruhl_Libre, Heebo } from "next/font/google";
import "./globals.css";

const heebo = Heebo({
  subsets: ["hebrew", "latin"],
  weight: ["400", "500", "700", "900"],
  variable: "--font-heebo",
});

const frank = Frank_Ruhl_Libre({
  subsets: ["hebrew", "latin"],
  weight: ["700", "900"],
  variable: "--font-frank",
});

const anton = Anton({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-anton",
});

export const metadata: Metadata = {
  title: "KamaKama | כמה-כמה?",
  description: "השאלה היומית שמפוצצת בועות — תבחרו צד, תהמרו כמה אחוזים מהעם איתכם, ותגלו את המציאות.",
  openGraph: {
    title: "KamaKama | כמה-כמה?",
    description: "חושבים שאתם יודעים מה כולם בחרו? בואו לגלות תוך 10 שניות.",
    locale: "he_IL",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="he"
      dir="rtl"
      className={`${heebo.variable} ${frank.variable} ${anton.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}

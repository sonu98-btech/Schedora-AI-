import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = { title: "Schedora AI", description: "AI-powered academic timetable planning for multidisciplinary education" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}

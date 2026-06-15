import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TeachFlow AI",
  description: "AI × CBME × EPA × OSCE 智慧臨床訓練平台",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="zh-Hant"><body>{children}</body></html>;
}

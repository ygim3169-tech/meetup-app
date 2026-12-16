import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "모임한칸",
  description: "가까운 소모임을 한눈에 살펴보는 모임한칸",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}

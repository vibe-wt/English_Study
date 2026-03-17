import type { Metadata } from "next";
import type { ReactNode } from "react";

import "@/app/globals.css";

const appName = process.env.NEXT_PUBLIC_APP_NAME ?? "English Study Coach";

export const metadata: Metadata = {
  title: appName,
  description: "A lightweight daily English speaking coach for fast practice, feedback, and review.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

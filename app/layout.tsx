import "./globals.css";
import { ReactNode } from "react";

export const metadata = {
  title: "ShortForge | YouTube Shorts Automation",
  description:
    "Plan, script, and automate YouTube Shorts production with AI-assisted workflows and smart templates."
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

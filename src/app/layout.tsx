import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/providers";

export const metadata: Metadata = {
  title: "Axiora — AI Business Operating System",
  description: "The world's most intelligent Business Operating System. Unify operations, automate workflows, and empower your team with AI-powered intelligence.",
  keywords: ["business operating system", "AI", "automation", "CRM", "business intelligence", "HafTech"],
  authors: [{ name: "HafTech" }],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

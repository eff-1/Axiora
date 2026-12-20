import type { Metadata } from "next";
import "./globals.css";
import "./marketing.css";
import { Providers } from "@/components/providers";

export const metadata: Metadata = {
  title: "Axiora | The Business Operating System",
  description:
    "Run your customers, finances, people, projects and operations from one connected workspace. Practical intelligence with human oversight.",
  keywords: [
    "business operating system",
    "AI business operations",
    "CRM",
    "invoicing",
    "HR management",
    "project management",
    "workflow automation",
    "Axiora",
  ],
  authors: [{ name: "Axiora" }],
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

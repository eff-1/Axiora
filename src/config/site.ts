export const siteConfig = {
  name: process.env.NEXT_PUBLIC_COMPANY_NAME || "Axiora",
  supportEmail: process.env.NEXT_PUBLIC_SUPPORT_EMAIL || process.env.SUPPORT_EMAIL || "support@axiora.app",
  appUrl: process.env.NEXT_PUBLIC_APP_URL || "https://axiora.app",
  description:
    "Run your customers, finances, people, projects and operations from one connected workspace. Practical intelligence with human oversight.",
} as const;

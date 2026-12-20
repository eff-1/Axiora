export default function robots() {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://axiora.app";

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/product", "/ai", "/solutions", "/pricing", "/about", "/docs", "/contact", "/privacy", "/terms"],
        disallow: ["/dashboard/", "/app/", "/api/", "/login", "/register", "/forgot-password"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}

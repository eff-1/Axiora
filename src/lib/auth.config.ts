import type { NextAuthConfig } from "next-auth";

export const authConfig = {
  trustHost: true,
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  providers: [], // Added in auth.ts (Node.js environment)
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        const u = user as any;
        token.id = u.id;
        token.orgId = u.orgId;
        token.orgName = u.orgName;
        token.role = u.role;
        token.firstName = u.firstName;
        token.lastName = u.lastName;
      }
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        const s = session.user as any;
        s.id = token.id;
        s.orgId = token.orgId;
        s.orgName = token.orgName;
        s.role = token.role;
        s.firstName = token.firstName;
        s.lastName = token.lastName;
      }
      return session;
    },
  },
} satisfies NextAuthConfig;

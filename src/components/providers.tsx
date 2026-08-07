"use client";

import { SessionProvider } from "next-auth/react";
import { ReactQueryProvider } from "@/components/providers/ReactQueryProvider";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ReactQueryProvider>
      <SessionProvider>{children}</SessionProvider>
    </ReactQueryProvider>
  );
}

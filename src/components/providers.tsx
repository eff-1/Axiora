"use client";

import React from "react";
import { SessionProvider } from "next-auth/react";
import { ReactQueryProvider } from "./providers/ReactQueryProvider";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <ReactQueryProvider>
        {children}
      </ReactQueryProvider>
    </SessionProvider>
  );
}

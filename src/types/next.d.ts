declare module "next" {
  export interface Metadata {
    title?: string;
    description?: string;
    keywords?: string[];
    authors?: Array<{ name: string; url?: string }>;
  }
  export interface NextConfig {
    reactStrictMode?: boolean;
    [key: string]: any;
  }
}

declare module "next/link" {
  import React from "react";
  const Link: React.ComponentType<any>;
  export default Link;
}

declare module "next/navigation" {
  export function usePathname(): string;
  export function useRouter(): any;
  export function redirect(url: string): never;
}

declare module "next/types.js";
declare module "next/dist/*";

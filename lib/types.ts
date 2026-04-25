import { type Locale } from "./locale";

/**
 * Standard Next.js Page Props for Next.js 15+ 
 * Both params and searchParams are now Promises.
 */
export type PageProps<T extends Record<string, string> = Record<string, string>> = {
  params: Promise<T>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/**
 * Localized route params for [lang] segments.
 */
export type LocalizedPageProps = {
  params: Promise<{ lang: Locale }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

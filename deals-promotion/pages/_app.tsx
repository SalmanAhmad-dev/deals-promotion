import type { AppProps } from "next/app";

/**
 * Next.js App wrapper - provides global styles and layout.
 * Required for pages router.
 */
export default function App({ Component, pageProps }: AppProps) {
  return <Component {...pageProps} />;
}

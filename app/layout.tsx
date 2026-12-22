import type { Metadata } from "next";
import "./globals.css";
import { Shell } from "@/components/shell";
import { markPath } from "@/components/lab-mark";
import { pageMetadata, siteDescription, siteTitle, siteUrl } from "@/lib/seo";

export const metadata: Metadata = {
  ...pageMetadata({
    title: siteTitle,
    description: siteDescription,
    path: "/",
  }),
  metadataBase: new URL(siteUrl),
  title: {
    default: siteTitle,
    template: "%s | Shaligram Labs",
  },
  applicationName: "Shaligram Labs",
  authors: [{ name: "Siddid Pandey", url: "https://github.com/qvost" }],
  creator: "Siddid Pandey, qvost",
  publisher: "Shaligram Labs",
  manifest: "/site.webmanifest",
  icons: {
    icon: [
      { url: markPath, sizes: "any", type: "image/svg+xml" },
      {
        url: "/favicon.ico",
        sizes: "16x16 32x32 48x48 64x64",
        type: "image/x-icon",
      },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link
          rel="preload"
          href="/fonts/newsreader.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="/fonts/newsreader-italic.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}

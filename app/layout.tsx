import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://black-boyle-heights.indigo-iris-5804.chatgpt.site"),
  title: {
    default: "Black Boyle Heights | Know what happened. Build your record.",
    template: "%s | Black Boyle Heights",
  },
  description:
    "A Black-centered incident navigator for Boyle Heights: verified facts, resident evidence tools, agency routes, and organizing demands.",
  openGraph: {
    title: "Black Boyle Heights",
    description:
      "Know what happened. Build your record. Press for repair.",
    type: "website",
    images: [
      {
        url: "/og.png",
        width: 1680,
        height: 945,
        alt: "Black Boyle Heights — Know what happened. Build your record. Press for repair.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Black Boyle Heights",
    description:
      "Know what happened. Build your record. Press for repair.",
    images: ["/og.png"],
  },
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}

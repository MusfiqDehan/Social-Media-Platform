import type { Metadata } from "next";
import "bootstrap/dist/css/bootstrap.min.css";
import "./globals.css";
import BootstrapClient from "@/lib/BootstrapClient";
import Providers from "./providers";

export const metadata: Metadata = {
  title: "Buddy Script",
  description: "Social Media Platform",
  icons: {
    icon: "/images/logo-copy.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
        <BootstrapClient />
      </body>
    </html>
  );
}

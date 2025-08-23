import type { Metadata } from "next";
import { Geist, Geist_Mono, Figtree, Instrument_Serif } from "next/font/google";
import "./globals.css";
import '@rainbow-me/rainbowkit/styles.css';
import { Providers } from './providers';
import ShaderBackground from "@/components/shader-background"
import PulsingCircle from "@/components/pulsing-circle"
import Header from "@/components/header"

const figtree = Figtree({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-figtree",
  // display: "swap",
})

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
})

export const metadata: Metadata = {
  title: "Todo App",
  description: "Todo App is a simple task management application that allows users to create, update, and delete tasks.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${figtree.className} ${figtree.className} antialiased`}
      >
        <ShaderBackground>
          <Providers>
            <Header />
            {children}
            <PulsingCircle />
          </Providers>
        </ShaderBackground>
      </body>
    </html>
  );
}

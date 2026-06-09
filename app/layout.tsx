import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

import { ThemeProvider } from "@/components/theme-provider";

export const metadata: Metadata = {
  title: "GearVault | Premium Equipment Tracker",
  description: "A luxury digital vault for your equipment.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={cn(
          inter.variable,
          jetbrainsMono.variable,
          "antialiased bg-background text-foreground min-h-screen overflow-hidden selection:bg-accent/30 selection:text-white"
        )}
      >
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
          <div className="fixed inset-0 grid-pattern opacity-10 pointer-events-none z-0" />
          {/* isolate bounds the mix-blend-* compositing scope to the scene,
              keeping the magnetic header's per-frame blend repaints cheap */}
          <main className="w-screen h-screen relative z-10 isolate">
            {children}
          </main>
        </ThemeProvider>
      </body>
    </html>
  );
}

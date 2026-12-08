import type { Metadata } from "next";
import localFont from "next/font/local";
import { ThemeProvider } from "next-themes";
import { AuthProvider } from "@/components/auth-provider";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

// The Android app's own font files (res/font), so the dashboard reads like the app.
const barlow = localFont({
  variable: "--font-barlow",
  src: [
    { path: "./fonts/barlow_regular.ttf", weight: "400", style: "normal" },
    { path: "./fonts/barlow_medium.ttf", weight: "500", style: "normal" },
    { path: "./fonts/barlow_semibold.ttf", weight: "600", style: "normal" },
    { path: "./fonts/barlow_bold.ttf", weight: "700", style: "normal" },
  ],
});

// Signage: page titles, card titles and big figures.
const barlowCondensed = localFont({
  variable: "--font-barlow-condensed",
  src: [
    { path: "./fonts/barlow_condensed_semibold.ttf", weight: "600", style: "normal" },
    { path: "./fonts/barlow_condensed_bold.ttf", weight: "700", style: "normal" },
  ],
});

export const metadata: Metadata = {
  title: "HairConsultant Admin",
  description: "Manage the HairConsultant catalog, users, feedback and analytics.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${barlow.variable} ${barlowCondensed.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <AuthProvider>{children}</AuthProvider>
          <Toaster richColors position="top-right" />
        </ThemeProvider>
      </body>
    </html>
  );
}

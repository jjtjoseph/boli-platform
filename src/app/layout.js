import { Inter } from "next/font/google";
import "./globals.css";
import BottomNav from "@/components/BottomNav";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata = {
  title: "WorkPlates",
  description: "Swipe. Match. Grow. B2B partnership intelligence for local businesses.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "WorkPlates",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#09090b",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased dark`}>
      <body className="h-full bg-zinc-950 text-zinc-100 font-[family-name:var(--font-inter)] overflow-hidden">
        <div className="flex flex-col h-full max-w-md mx-auto relative">
          <main className="flex-1 overflow-y-auto pb-20">{children}</main>
          <BottomNav />
        </div>
      </body>
    </html>
  );
}

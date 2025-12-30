import type { Metadata } from "next";
import { Fredoka, Nunito } from "next/font/google";
import "./globals.css";
import { AlertProvider } from "@/components/providers/AlertProvider";

const fredoka = Fredoka({ 
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-fredoka",
});

const nunito = Nunito({ 
  subsets: ["latin"],
  variable: "--font-nunito",
});

export const metadata: Metadata = {
  title: "Mafia Party Game",
  description: "A juicy real-time social deduction game",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${fredoka.variable} ${nunito.variable} font-body bg-space-950 text-white h-screen w-screen overflow-hidden`}>
        <AlertProvider>
          {/* Global Background Texture */}
          <div className="absolute inset-0 bg-grid-pattern opacity-50 pointer-events-none z-0" />
          
          {/* Main Game Container */}
          <main className="relative z-10 w-full h-full flex flex-col">
            {children}
          </main>
        </AlertProvider>
      </body>
    </html>
  );
}

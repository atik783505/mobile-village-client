import type { Metadata } from "next";
import { Inter, Hind_Siliguri } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AiAssistant from "@/components/AiAssistant";
import { Toaster } from "react-hot-toast";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const hindSiliguri = Hind_Siliguri({
  variable: "--font-hind-siliguri",
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  colorScheme: "light",
  title: "Mobile Village — Mobile Shop",
  description: "Mobile Village — smartphones, accessories, repair and exchange, with Cash on Delivery in Bangladesh.",
  openGraph: {
    title: "Mobile Village — Mobile Shop",
    description: "Smartphones, accessories, repair and exchange — Cash on Delivery.",
    type: "website",
  },
  twitter: { card: "summary", title: "Mobile Village — Mobile Shop" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${hindSiliguri.variable} light h-full antialiased`}
      style={{ colorScheme: "light" }}
    >
    
      <body className="min-h-full flex flex-col bg-white text-slate-900">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
        <AiAssistant />
        <Toaster position="bottom-center" toastOptions={{ duration: 2200, style: { fontSize: "14px", fontWeight: 600 } }} />
      </body>
    </html>
  );
}

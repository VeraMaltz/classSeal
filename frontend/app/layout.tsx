import type { Metadata } from "next";
import { Quicksand } from "next/font/google";
import "./globals.css";
import { Sidebar } from "@/components/Sidebar";
import { ClearLocal } from "@/components/ClearLocal";

const quicksand = Quicksand({ 
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"]
});

export const metadata: Metadata = {
  title: "Class Seal - 加密课堂凭证",
  description: "使用全同态加密证明出勤，保护隐私的区块链考勤系统",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className={`${quicksand.className} min-h-screen relative`}>
        <ClearLocal />
        <div className="flex min-h-screen">
          {/* Sidebar */}
          <Sidebar />
          
          {/* Main Content */}
          <main className="flex-1 relative z-10 ml-0 md:ml-72 p-6 md:p-12">
            <div className="max-w-7xl mx-auto">
              {children}
            </div>
          </main>
        </div>

        {/* Decorative floating elements */}
        <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
          <div className="absolute top-[10%] left-[5%] w-72 h-72 bg-brand-yellow/10 rounded-full blur-3xl animate-float" />
          <div className="absolute top-[50%] right-[10%] w-96 h-96 bg-brand-pink/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
          <div className="absolute bottom-[15%] left-[30%] w-80 h-80 bg-brand-orange/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '4s' }} />
        </div>
      </body>
    </html>
  );
}

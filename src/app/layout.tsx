import type {Metadata} from "next";
import {Noto_Serif_HK} from 'next/font/google';
import {ReactNode} from "react";
import Image from "next/image";
import "./globals.css";
import {AuthProvider} from "@/context/AuthContext";
import {Header, Footer, Category} from '@/app/components';
import {Toaster} from "sonner";
// 1. 实例化字体
const notoSerifHK = Noto_Serif_HK({
    subsets: ['latin'],
    weight: ['400', '700'],
    variable: '--font-noto-serif-hk',
    display: 'swap',
})

// Next.js 会自动读取这个对象并生成 <head> 里的 <title>、<meta> 等标签
export const metadata: Metadata = {
    title: "浪白马博客",
    description: "浪白马博客",
};

export default function RootLayout({
                                       children,
                                   }: Readonly<{
    children: ReactNode;
}>) {
    return (
        <html lang="zh-HK" suppressHydrationWarning>
        <body
            className={`${notoSerifHK.variable} ${notoSerifHK.className} antialiased bg-linear-to-b from-[#050611] to-[#04000c] text-white relative`}
        >

        <Toaster richColors position="top-center"/>
        <AuthProvider>
            <Header/>
            {children}
        </AuthProvider>
        <Footer/>
        </body>
        </html>
    );
}
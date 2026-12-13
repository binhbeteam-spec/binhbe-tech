import type { Metadata } from "next";
import { Be_Vietnam_Pro, JetBrains_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { getSessionUser } from "@/lib/auth";

const beVietnamPro = Be_Vietnam_Pro({
  variable: "--font-be-vietnam",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://binhbe.tech";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "binhbe.tech — Công cụ kiểm tra Gear, Tech Lab & Quy trình AI",
    template: "%s | binhbe.tech",
  },
  description:
    "Công cụ kiểm tra tay cầm, tính thông số OBS, đánh giá thiết bị công nghệ kiểm chứng dài hạn và kho quy trình AI/VPS tiếng Việt.",
  openGraph: {
    type: "website",
    locale: "vi_VN",
    siteName: "binhbe.tech",
    title: "binhbe.tech — Công cụ kiểm tra Gear, Tech Lab & Quy trình AI",
    description:
      "Công cụ chạy ngay trên trình duyệt, đánh giá phần cứng từ trải nghiệm thật và bản thiết kế tự động hóa AI áp dụng liền.",
  },
  verification: process.env.NEXT_PUBLIC_GSC_VERIFICATION
    ? { google: process.env.NEXT_PUBLIC_GSC_VERIFICATION }
    : undefined,
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getSessionUser();
  const umamiUrl = process.env.NEXT_PUBLIC_UMAMI_SCRIPT_URL;
  const umamiId = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID;

  return (
    <html
      lang="vi"
      className={`${beVietnamPro.variable} ${jetbrainsMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider>
          <SiteHeader user={user} />
          <main className="flex-1">{children}</main>
          <SiteFooter />
        </ThemeProvider>
        {umamiUrl && umamiId ? (
          <Script src={umamiUrl} data-website-id={umamiId} strategy="afterInteractive" />
        ) : null}
      </body>
    </html>
  );
}

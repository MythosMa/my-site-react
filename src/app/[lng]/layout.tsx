import type { Metadata } from "next";
import "@fontsource-variable/archivo/wdth.css";
import "@fontsource/azeret-mono/latin-400.css";
import "@fontsource/azeret-mono/latin-700.css";
import "@/app/globals.css";
import "@/assets/styles.scss";
import "@/assets/print.scss";
import { languages } from "@/app/i18n/config";
import { AntdProviders } from "@/app/providers/antdProvider";
import { ClientCookiesProvider } from "@/app/providers/cookiesProvider";

import Header from "@/components/header";
import Footer from "@/components/footer";

import StarBackground from "@/components/starBackground";
import { Params } from "@/types/common";

export async function generateStaticParams() {
  return languages.map((lng) => ({ lng }));
}

const META: Record<string, { title: string; description: string }> = {
  cn: {
    title: "Mythos Ma · 前端 / 全栈工程师",
    description:
      "十三年开发经验。从单机手游客户端到品牌官网，再到智能仓储中后台。这个站点的后端是自己用 Rust 写的。",
  },
  en: {
    title: "Mythos Ma · Frontend / Full-stack Engineer",
    description:
      "Thirteen years in software: standalone mobile game clients, brand sites, warehouse back-office systems. This site's backend is my own Rust code.",
  },
};

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { lng } = await params;
  const meta = META[lng || "cn"] ?? META.cn;
  return { ...meta, title: meta.title };
}

export default async function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Params;
}>) {
  const { lng } = await params;
  return (
    <html lang={lng || "cn"}>
      <body className="font-display bg-void text-ink antialiased">
        <ClientCookiesProvider>
          <AntdProviders>
            <StarBackground />
            {/* 静态噪点层，压在星空之上、内容之下 */}
            <div className="grain-layer" aria-hidden />
            <div className="relative z-10 flex min-h-screen flex-col">
              <Header lng={lng || "cn"} />
              <main className="flex-1">{children}</main>
              <Footer />
            </div>
          </AntdProviders>
        </ClientCookiesProvider>
      </body>
    </html>
  );
}

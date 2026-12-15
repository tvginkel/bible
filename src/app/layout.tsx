import type { Metadata } from "next";
import { SiteNav } from "@/components/SiteNav";
import { VoiceFooter } from "@/components/VoiceFooter";
import { VoiceProvider } from "@/components/VoiceProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bible Study",
  description: "Public-domain Bible reading, word study, and knowledge-graph linking",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* Appearance settings load optional Google fonts; System stack is the default. */}
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Literata:opsz,wght@7..72,400;7..72,600&family=Merriweather:wght@400;700&family=Source+Sans+3:wght@400;600&family=Source+Serif+4:opsz,wght@8..60,400;8..60,600&display=swap"
          rel="stylesheet"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var s=localStorage.getItem('bible-appearance');if(!s)return;var a=JSON.parse(s);var r=document.documentElement;if(a.theme&&a.theme!=='system')r.setAttribute('data-theme',a.theme);if(a.font)r.setAttribute('data-font',a.font);if(a.size)r.style.setProperty('--reader-size',a.size);}catch(e){}})();`,
          }}
        />
      </head>
      <body className="min-h-screen antialiased">
        <VoiceProvider>
          <SiteNav />
          <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
          <VoiceFooter />
        </VoiceProvider>
      </body>
    </html>
  );
}

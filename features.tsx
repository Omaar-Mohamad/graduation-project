import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { PWARegister } from "@/components/pwa/pwa-register";
import { LocaleHtml } from "@/components/locale-html";
import { Providers } from "@/components/providers";

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;

  if (!routing.locales.includes(locale as "en" | "ar")) {
    notFound();
  }

  const messages = await getMessages();

  return (
    <NextIntlClientProvider messages={messages}>
      <Providers>
        <LocaleHtml locale={locale} />
        <PWARegister />
        {children}
      </Providers>
    </NextIntlClientProvider>
  );
}

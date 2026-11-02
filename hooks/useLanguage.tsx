import { useRouter } from "next/router";
import en from "../locales/en";
import fa from "../locales/fa";
import vi from "../locales/vi";

const translations = {
  en,
  fa,
  vi
}

export const useLanguage = () => {
  const { locale } = useRouter();
  // const t = locale === "en" ? en : fa;
  // return { t, locale };

  const t = translations[locale as keyof typeof translations] ?? en;

  return {
    t,
    locale,
  };
};

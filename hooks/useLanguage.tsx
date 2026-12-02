import vi from "../locales/vi";

export const useLanguage = () => {
  const locale: string = "vi";

  return {
    t: vi,
    locale,
  };
};

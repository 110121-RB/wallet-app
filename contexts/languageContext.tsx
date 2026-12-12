import AsyncStorage from "@react-native-async-storage/async-storage";
import { AppLanguage, TranslationKey, translations } from "@/locales/translations";
import React, { createContext, useCallback, useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "wallet-app-language";

const detectLanguage = (): AppLanguage => {
  const locale = Intl.DateTimeFormat().resolvedOptions().locale.toLowerCase();
  if (locale.startsWith("ja")) return "ja";
  if (locale.startsWith("vi")) return "vi";
  return "en";
};

type LanguageContextValue = {
  language: AppLanguage;
  setLanguage: (language: AppLanguage) => Promise<void>;
  t: (key: TranslationKey) => string;
};

export const LanguageContext = createContext<LanguageContextValue | null>(null);

export const LanguageProvider = ({ children }: { children: React.ReactNode }) => {
  const [language, setCurrentLanguage] = useState<AppLanguage>(detectLanguage);

  useEffect(() => {
    void AsyncStorage.getItem(STORAGE_KEY).then((stored) => {
      if (stored === "en" || stored === "ja" || stored === "vi") setCurrentLanguage(stored);
    });
  }, []);

  const setLanguage = useCallback(async (next: AppLanguage) => {
    setCurrentLanguage(next);
    await AsyncStorage.setItem(STORAGE_KEY, next);
  }, []);

  const value = useMemo(
    () => ({ language, setLanguage, t: (key: TranslationKey) => translations[language][key] }),
    [language, setLanguage],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export const useLanguage = () => {
  const context = React.useContext(LanguageContext);
  if (!context) throw new Error("useLanguage must be used inside LanguageProvider");
  return context;
};

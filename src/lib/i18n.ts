import en from "@/i18n/en.json";
import fr from "@/i18n/fr.json";
import nl from "@/i18n/nl.json";

export const LANGUAGES = ["nl", "en", "fr"] as const;
export type Lang = (typeof LANGUAGES)[number];

const translations: Record<Lang, unknown> = { nl, en, fr };

/** Returns a function that looks up a text such as "pages.home.seoTitle". */
export const useTranslations = (lang: Lang) => (key: string): string => {
	const text = key.split(".").reduce<any>((node, part) => node?.[part], translations[lang]);
	if (typeof text !== "string") throw new Error(`Missing text "${key}" in src/i18n/${lang}.json`);
	return text;
};

export const languagePaths = () => LANGUAGES.map((lang) => ({ params: { lang } }));

import { es } from '@/i18n/es';

/** The shape every locale's dictionary must have: the Spanish one. */
type Dictionary = typeof es;

/**
 * Locales with a dictionary. Adding English: write `src/i18n/en.ts` typed as
 * `Dictionary`, add it here and add 'en' to `i18n.locales` in
 * astro.config.mjs.
 */
const dictionaries = { es } satisfies Record<string, Dictionary>;

type Locale = keyof typeof dictionaries;

const DEFAULT_LOCALE: Locale = 'es';

const isLocale = (value: unknown): value is Locale =>
	typeof value === 'string' && Object.hasOwn(dictionaries, value);

/**
 * The dictionary of a page's locale.
 * @param locale - `Astro.currentLocale`; unknown values fall back to Spanish.
 * @returns The UI strings of that locale.
 */
export const getDictionary = (locale: string | undefined): Dictionary =>
	dictionaries[isLocale(locale) ? locale : DEFAULT_LOCALE];

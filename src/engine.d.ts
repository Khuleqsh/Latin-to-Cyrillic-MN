export type Direction = 'lat-cyr' | 'cyr-lat';
export interface ConvertOptions { direction?: Direction; dict?: Record<string, string>; }
export function convert(text: string, options?: ConvertOptions): string;
export function toCyrillic(text: string, dict?: Record<string, string>): string;
export function toLatin(text: string): string;
export function smartTransliterate(word: string, direction: Direction): string;
export function basicReplace(text: string, direction: Direction): string;
export const smartDict: Readonly<Record<string, string>>;
export const suffixes: Readonly<Record<string, string>>;

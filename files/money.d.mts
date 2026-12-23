export function parseEuros(raw: string, limit?: number): number | null;
export function divideEuros(amount: number, price: number): { count: number; remainder: number };
export function perPerson(amount: number, locale: string): string;

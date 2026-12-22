import { readItem, writeItem } from './storage';

// Cópia no aparelho de dados que vêm do banco, em JSON, para abrir na hora e ler sem internet.
// Cada tipo de dado tem a sua chave (ex.: 'ledger:entries').

export async function writeCachedJson(key: string, value: unknown): Promise<void> {
  await writeItem(key, JSON.stringify(value));
}

export async function readCachedJson<T>(key: string): Promise<T | null> {
  const saved = await readItem(key);
  if (!saved) return null;
  try {
    return JSON.parse(saved) as T;
  } catch {
    return null;
  }
}

// Versão web de storage.ts: usa o localStorage do navegador. O SQLite do expo-sqlite na
// web exige cabeçalhos que o GitHub Pages não permite configurar.

export async function readItem(key: string): Promise<string | null> {
  try {
    return globalThis.localStorage?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

export async function writeItem(key: string, value: string): Promise<void> {
  try {
    globalThis.localStorage?.setItem(key, value);
  } catch {
    // Navegação privada ou armazenamento cheio: o site só não funciona offline.
  }
}

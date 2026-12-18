import Storage from 'expo-sqlite/kv-store';

// Armazenamento chave-valor no aparelho, para cache de dados (como o cardápio) e,
// no futuro, a sessão do login. No celular usa o SQLite do expo-sqlite; a web usa
// storage.web.ts. O resto do código só conhece estas duas funções.

export async function readItem(key: string): Promise<string | null> {
  try {
    return await Storage.getItemAsync(key);
  } catch {
    return null;
  }
}

export async function writeItem(key: string, value: string): Promise<void> {
  try {
    await Storage.setItemAsync(key, value);
  } catch {
    // Cache é opcional: sem ele, o app só não funciona offline.
  }
}

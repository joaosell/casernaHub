import { useState } from "react";

const STORAGE_KEY = "casernahub:recent-searches";
const MAX_ITEMS = 8;

function load(): string[] {
  try {
    const parsed: unknown = JSON.parse(
      localStorage.getItem(STORAGE_KEY) ?? "[]",
    );
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string")
      : [];
  } catch {
    return [];
  }
}

function save(items: string[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // navegação privada / storage bloqueado: o histórico só não persiste
  }
}

/** Histórico de buscas recentes, salvo no navegador (mais recente primeiro). */
export function useRecentSearches() {
  const [recent, setRecent] = useState(load);

  function update(next: string[]) {
    setRecent(next);
    save(next);
  }

  return {
    recent,
    add(term: string) {
      const lower = term.toLowerCase();
      update(
        [term, ...recent.filter((item) => item.toLowerCase() !== lower)].slice(
          0,
          MAX_ITEMS,
        ),
      );
    },
    remove(term: string) {
      update(recent.filter((item) => item !== term));
    },
    clear() {
      update([]);
    },
  };
}

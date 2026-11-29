import { useEffect, useState } from "react";
import { categoriesApi, type Category } from "../api/categories";

let cache: Promise<Category[]> | null = null;

export function invalidateCategories() {
  cache = null;
}

export function useCategories() {
  const [categories, setCategories] = useState<Category[]>();

  useEffect(() => {
    let active = true;
    cache ??= categoriesApi.list().catch((error: unknown) => {
      cache = null;
      throw error;
    });
    cache.then(
      (list) => active && setCategories(list),
      () => active && setCategories([]),
    );
    return () => {
      active = false;
    };
  }, []);

  return categories;
}

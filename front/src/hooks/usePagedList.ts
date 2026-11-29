import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { errorMessage } from "../api/client";
import type { Page } from "../api/types";

interface PageRequest {
  key: string;
  page: number;
}

interface PagedResult<T> {
  request: PageRequest;
  items: T[];
  total: number;
  hasMore: boolean;
  loadedPage: number;
  error: string | null;
}

export function usePagedList<T>(
  key: string,
  fetchPage: (page: number) => Promise<Page<T>>,
) {
  const [request, setRequest] = useState<PageRequest>({ key, page: 1 });
  const [result, setResult] = useState<PagedResult<T>>();
  const fetchRef = useRef(fetchPage);
  useLayoutEffect(() => {
    fetchRef.current = fetchPage;
  });

  if (request.key !== key) {
    setRequest({ key, page: 1 });
  }

  useEffect(() => {
    let active = true;
    fetchRef.current(request.page).then(
      (data) =>
        active &&
        setResult((previous) => ({
          request,
          items:
            request.page > 1 && previous
              ? [...previous.items, ...data.items]
              : data.items,
          total: data.total,
          hasMore: data.hasMore,
          loadedPage: data.page,
          error: null,
        })),
      (error: unknown) =>
        active &&
        setResult((previous) => ({
          ...(request.page > 1 && previous
            ? previous
            : { items: [], total: 0, hasMore: false, loadedPage: 0 }),
          request,
          error: errorMessage(error),
        })),
    );
    return () => {
      active = false;
    };
  }, [request]);

  const current = result?.request.key === key ? result : undefined;
  const loading = result?.request !== request;

  return {
    items: current?.items ?? [],
    total: current?.total ?? 0,
    hasMore: current?.hasMore ?? false,
    loading,
    error: loading ? null : (current?.error ?? null),
    loadMore: () => {
      if (!loading && current?.hasMore) {
        setRequest({ key, page: current.loadedPage + 1 });
      }
    },
    reload: () => setRequest({ key, page: 1 }),
    updateItem: (match: (item: T) => boolean, update: (item: T) => T | null) =>
      setResult((previous) => {
        if (!previous) return previous;
        const items = previous.items.flatMap((item) => {
          if (!match(item)) return [item];
          const next = update(item);
          return next ? [next] : [];
        });
        const removed = previous.items.length - items.length;
        return { ...previous, items, total: previous.total - removed };
      }),
  };
}

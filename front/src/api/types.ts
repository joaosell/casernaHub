export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

export interface PageParams {
  page?: number;
  pageSize?: number;
}

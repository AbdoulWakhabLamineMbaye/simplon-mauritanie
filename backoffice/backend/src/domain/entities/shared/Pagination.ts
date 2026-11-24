export const MAX_PAGE_SIZE = 100;

/** Page demandée d'une liste : `page` commence à 1. */
export interface PageRequest {
  page: number;
  pageSize: number;
}

/** Une page d'une liste, avec le nombre total d'éléments qui correspondent au filtre. */
export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export function offsetOf({ page, pageSize }: PageRequest): number {
  return (Math.max(1, page) - 1) * pageSize;
}

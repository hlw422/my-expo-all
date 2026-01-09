export interface PageRequest {
  pageIndex: number;
  pageSize: number;
  orderBy?: string;
  desc?: boolean;
}

export interface PageResult<T> {
  pageIndex: number;
  pageSize: number;
  total: number;
  items: T[];
}

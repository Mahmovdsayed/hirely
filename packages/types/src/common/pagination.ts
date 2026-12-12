export type PaginationInput = {
  page: number
  pageSize: number
}

export type Paginated<T> = {
  items: T[]
  page: number
  pageSize: number
  total: number
}

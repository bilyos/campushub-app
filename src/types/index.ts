export * from './database'

export interface NavItem {
  label: string
  to: string
  icon: string
  roles?: Array<import('./database').UserRole>
  badge?: string | number
  children?: NavItem[]
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  pageSize: number
}

export interface ApiError {
  message: string
  code?: string
  status?: number
}

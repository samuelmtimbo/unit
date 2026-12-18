export interface W<T = any> {
  write(data: T, ...extra: any[]): void
}

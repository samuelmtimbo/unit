export interface A<T = any> {
  append(a: T, ...extra: any[]): Promise<void>
  put(i: number, data: any, ...extra: any[]): Promise<void>
  at(i: number, ...extra: any[]): Promise<any>
  length(): Promise<number>
  indexOf(a: T): Promise<number>
  pop(...extra: any[]): Promise<T>
  shift(...extra: any[]): Promise<T>
}

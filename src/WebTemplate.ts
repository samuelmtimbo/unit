export type MetaTag = {
  name: string
  content: string
  attribute?: 'property' | 'name'
}

export type WebTemplate = {
  pathname?: string
  hostname?: string
  title?: string
  description?: string
  head?: string
  pwa?: boolean
  html?: string
  background?: boolean
  installable?: boolean
  inline?: boolean
  system?: boolean
  csp?: string
  script?: boolean
  manifest?: string
  sw?: string
  meta?: MetaTag[]
}

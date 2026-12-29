import { MetaTag, WebTemplate } from './WebTemplate'
import { HTML_STYLE, ROOT_STYLE } from './client/render/attachStyle'
import { BundleSpec } from './types/BundleSpec'

export const DEFAULT_CONTENT_SECURITY_POLICY = `connect-src 'self' ws: https: http: blob: ipfs: ipns: hyper: data: unit:`
export const ALLOW_ALL_CONTENT_SECURITY_POLICY = `${DEFAULT_CONTENT_SECURITY_POLICY} *`

function escapeAttr(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;')
}

function renderMetaTags(meta: MetaTag[]): string {
  return meta
    .map(({ name, content, attribute = 'name' }) => {
      return `<meta ${attribute}="${escapeAttr(name)}" content="${escapeAttr(content)}" />`
    })
    .join('\n    ')
}

function safeJson(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}

export async function html(
  opt: WebTemplate,
  bundle: BundleSpec = {}
): Promise<string> {
  let {
    pathname,
    title = 'Unit',
    description = 'This website was developed with the Unit Programming Language.',
    head = '',
    html: baseHtml,
    pwa = false,
    background = true,
    csp = DEFAULT_CONTENT_SECURITY_POLICY,
    script = true,
    manifest = '/manifest.json',
    sw = '/sw.js',
    meta = [],
  } = opt

  const metaTags = renderMetaTags(meta)

  /* html */
  const html = `
<!DOCTYPE html>
<html
  lang="en"
  style="
    ${background ? 'background-color: #1f1f1f;' : ''}
    color: #f1f1f1;
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
  "
  translate="no"
>
  <head>
    <title>${title}</title>
    <meta charset="utf-8" />
    <meta
      name="viewport"
      content="width=device-width, height=device-height, user-scalable=no, initial-scale=1.00, maximum-scale=1.00, minimum-scale=1.00"
    />
    <meta
      http-equiv="Content-Security-Policy"
      content="${csp}"
    />
    <meta
      name="description"
      content="${description}"
    />
    <meta name="theme-color" content="#ffffff" />
    ${pwa ? `<link rel="manifest" href="${manifest}" />` : ''}
    ${metaTags}
    <link rel="shortcut icon" href="${pathname && !pathname.endsWith('/') ? `${pathname}/` : ''}favicon.svg" />
    <style>
    ${HTML_STYLE}
    ${ROOT_STYLE}
    </style>
    ${head}
  </head>
  <body>
    <div
      id="__SYSTEM__BUNDLE__"
      style="
        display: none;
      "
    >
      ${safeJson(bundle)}
    </div>    
    <div
      id="__SYSTEM__ROOT__"
      style="
        display: block;
        position: absolute;
        top: 0;
        width: 100%;
        height: 100%;
        overflow: auto;
      "
    >
      ${baseHtml || ''}
    </div>${
      script
        ? `<script type="text/javascript" src="${pathname ? `${pathname}/` : ''}index.js"></script>`
        : ``
    }${
      pwa
        ? `<script type="text/javascript">
      if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
          navigator.serviceWorker.register('${sw}')
        })
      }
    </script>`
        : ''
    }
  </body>
</html>
  `

  return html.trim()
}

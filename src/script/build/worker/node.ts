import { readFile } from 'node:fs/promises'
import { build } from '../../build'

const jsdomXhrPlugin = {
  name: 'jsdom-xhr-patch',
  setup(build) {
    build.onLoad({ filter: /XMLHttpRequest-impl\.js$/ }, async (args) => {
      const contents = await readFile(args.path, 'utf8')
      return {
        contents: contents.replace(
          'require.resolve("./xhr-sync-worker.js")',
          'null'
        ),
        loader: 'js',
      }
    })
  },
}

build({
  minify: false,
  sourcemap: false,
  platform: 'node',
  bundle: true,
  logLevel: 'warning',
  entryPoints: ['src/client/platform/node/worker/system.ts'],
  define: {
    'globalThis.env': '{"NODE_ENV": "production"}',
  },
  outfile: 'public/_node_worker.js',
  plugins: [jsdomXhrPlugin],
})

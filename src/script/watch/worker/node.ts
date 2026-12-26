import { readFile } from 'node:fs/promises'
import { watch } from '../../build'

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

watch({
  minify: false,
  sourcemap: true,
  bundle: true,
  platform: 'node',
  logLevel: 'warning',
  entryPoints: ['src/client/platform/node/worker/system.ts'],
  define: {
    'globalThis.env': '{"NODE_ENV": "development"}',
  },
  outfile: 'public/_worker.js',
  plugins: [jsdomXhrPlugin],
})

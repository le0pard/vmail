import { defineConfig } from 'astro/config'
import svelte from '@astrojs/svelte'
import icon from 'astro-icon'
import yaml from '@rollup/plugin-yaml'
import { AstroPWAIntegration } from '@vite-pwa/astro'
import { defineHastPlugin } from 'satteri'
import { satteri } from '@astrojs/markdown-satteri'

const mdExternalLinks = defineHastPlugin({
  name: 'external-links',
  element: {
    filter: ['a'],
    visit(node, ctx) {
      const href = node.properties.href
      if (typeof href === 'string' && href.startsWith('http')) {
        ctx.setProperty(node, 'target', '_blank')
        ctx.setProperty(node, 'rel', 'noopener noreferrer')
      }
    }
  }
})

const SITE = 'https://vmail.leopard.in.ua/'

// https://astro.build/config
export default defineConfig({
  site: SITE,
  base: '/',
  integrations: [icon(), svelte(), AstroPWAIntegration({
    injectRegister: null,
    strategies: 'buildSW',
    registerType: 'prompt',
    base: '/',
    scope: '/',
    maximumFileSizeToCacheInBytes: 3145728,
    includeAssets: ['favicon.svg', 'favicon.ico', 'icon-192x192.png', 'icon-512x512.png', 'maskable_icon.png'],
    buildSW: {
      swSrc: 'src/sw.js'
    },
    devOptions: {
      enabled: true,
      type: 'module'
    },
    manifest: {
      name: 'VMail',
      short_name: 'VMail',
      description: 'VMail - check the markup (HTML, CSS) of HTML email template compatibility with email clients',
      theme_color: '#f9fafb',
      icons: [{
        'src': '/icon-192x192.png',
        'type': 'image/png',
        'sizes': '192x192'
      }, {
        'src': '/icon-512x512.png',
        'type': 'image/png',
        'sizes': '512x512'
      }, {
        'src': '/maskable_icon.png',
        'type': 'image/png',
        'sizes': '1024x1024',
        'purpose': 'maskable'
      }]
    }
  })],
  markdown: {
    processor: satteri({
      hastPlugins: [
        mdExternalLinks
      ],
      features: {
        gfm: true,
        frontmatter: true
      }
    })
  },
  compressHTML: true,
  build: {
    assets: 'assets',
    format: 'file',
    inlineStylesheets: 'never'
  },
  vite: {
    plugins: [yaml()],
    build: {
      cssCodeSplit: false,
      chunkSizeWarningLimit: 1024,
      rollupOptions: {
        output: {
          manualChunks: (id) => {
            if (id.includes('node_modules')) {
              return 'vendor'
            }

            return null
          }
        }
      }
    }
  }
})

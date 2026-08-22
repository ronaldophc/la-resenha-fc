// https://nuxt.com/docs/api/configuration/nuxt-config
import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  ssr: true,
  // tailwind.css primeiro: declara a ordem das cascade layers (legacy < utilities).
  css: [
    '~/assets/css/tailwind.css',
    '~/assets/css/main.css'
  ],
  vite: {
    plugins: [tailwindcss()],
    ssr: {
      // O @vercel/analytics fica içado na raiz do monorepo, mas o vue-router
      // mora em apps/web/node_modules: a resolução do Node não alcança e o
      // `nuxt dev` responde 500 em todas as rotas. Processando o pacote pelo
      // Vite (em vez de externalizar), quem resolve é o bundler.
      noExternal: ['@vercel/analytics']
    }
  },
  app: {
    head: {
      // Favicon estático do projeto — pacote em apps/web/public/favicon/
      link: [
        // Fontes do novo design — Bebas Neue (display) + Barlow (corpo)
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Barlow:ital,wght@0,400;0,500;0,600;0,700;0,800;1,400;1,600&display=swap' },
        { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon/favicon-32x32.png' },
        { rel: 'icon', type: 'image/png', sizes: '96x96', href: '/favicon/favicon-96x96.png' },
        { rel: 'icon', type: 'image/png', sizes: '16x16', href: '/favicon/favicon-16x16.png' },
        { rel: 'icon', type: 'image/png', sizes: '192x192', href: '/favicon/android-icon-192x192.png' },
        { rel: 'shortcut icon', href: '/favicon.ico' },
        { rel: 'apple-touch-icon', sizes: '180x180', href: '/favicon/apple-icon-180x180.png' },
        { rel: 'apple-touch-icon', sizes: '152x152', href: '/favicon/apple-icon-152x152.png' },
        { rel: 'apple-touch-icon', sizes: '120x120', href: '/favicon/apple-icon-120x120.png' },
        { rel: 'apple-touch-icon', sizes: '76x76', href: '/favicon/apple-icon-76x76.png' },
        // Manifest gerado em runtime (server/routes) para usar o nome do clube
        { rel: 'manifest', href: '/manifest.webmanifest' }
      ],
      meta: [
        { name: 'msapplication-TileColor', content: '#ffffff' },
        { name: 'msapplication-TileImage', content: '/favicon/ms-icon-144x144.png' }
      ]
    }
  },
  runtimeConfig: {
    public: {
      apiBase: process.env.NUXT_PUBLIC_API_BASE || 'http://localhost:3001'
    }
  }
})


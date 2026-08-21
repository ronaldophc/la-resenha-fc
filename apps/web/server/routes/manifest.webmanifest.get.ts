/**
 * Manifest do PWA gerado em tempo de execução.
 *
 * O nome exibido na instalação/tela inicial é o do clube configurado em
 * /admin/configuracoes (SiteSettings.clubName) — por isso não pode ser um
 * arquivo estático: o mesmo build atende clubes diferentes.
 *
 * Se a API não responder, cai num rótulo genérico em vez de expor o nome
 * de um cliente específico.
 */
const FALLBACK_NAME = 'Clube';

const ICONS = [
  { src: '/favicon/android-icon-36x36.png', sizes: '36x36', type: 'image/png', density: '0.75' },
  { src: '/favicon/android-icon-48x48.png', sizes: '48x48', type: 'image/png', density: '1.0' },
  { src: '/favicon/android-icon-72x72.png', sizes: '72x72', type: 'image/png', density: '1.5' },
  { src: '/favicon/android-icon-96x96.png', sizes: '96x96', type: 'image/png', density: '2.0' },
  { src: '/favicon/android-icon-144x144.png', sizes: '144x144', type: 'image/png', density: '3.0' },
  { src: '/favicon/android-icon-192x192.png', sizes: '192x192', type: 'image/png', density: '4.0' },
];

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event);
  const apiBase = String(config.public.apiBase || 'http://localhost:3001').replace(/\/$/, '');

  let name = FALLBACK_NAME;
  try {
    const res = await $fetch<any>(`${apiBase}/settings`);
    const data = res?.data || res;
    if (data?.clubName) name = String(data.clubName);
  } catch {
    // API indisponível: mantém o rótulo genérico.
  }

  setHeader(event, 'content-type', 'application/manifest+json; charset=utf-8');
  setHeader(event, 'cache-control', 'public, max-age=300');

  return { name, short_name: name, icons: ICONS };
});

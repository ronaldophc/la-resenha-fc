/**
 * Transformações de entrega de imagem do Cloudinary.
 *
 * As imagens são enviadas cruas (o upload não transforma nada, de propósito:
 * o original fica preservado). Quem ajusta é a entrega, via parâmetros na URL.
 *
 * Resolve dois problemas:
 *  1. Peso — as fotos chegam em até 4096px e vários MB. `f_auto,q_auto` entrega
 *     WebP/AVIF e `w_` limita ao tamanho realmente exibido.
 *  2. Recorte — o navegador cortava pelo centro via `object-cover`. Aqui o
 *     recorte é feito no servidor, na proporção certa e com `g_auto`, que tenta
 *     manter o assunto no quadro.
 *
 * URLs que não são do Cloudinary (placeholders, links externos, data:) passam
 * intactas — a função é segura de aplicar em qualquer `src`.
 */

/** Marca o ponto de inserção nas URLs de entrega do Cloudinary. */
const UPLOAD_MARKER = '/image/upload/';

export interface CloudinaryOptions {
  /** Largura máxima entregue, em px (considere o dobro para telas retina). */
  width?: number;
  /** Proporção do recorte, ex: '3:4'. Sem isso, não recorta. */
  aspect?: string;
  /**
   * `fill` recorta para preencher a proporção (usar com aspect).
   * `limit` só reduz, sem recortar nem ampliar — para logos e escudos.
   */
  crop?: 'fill' | 'limit';
  /** Foco do recorte. `auto` tenta manter o assunto; só vale com crop 'fill'. */
  gravity?: 'auto' | 'face' | 'center';
}

/**
 * Injeta as transformações na URL do Cloudinary.
 * Devolve a URL original se ela não for do Cloudinary.
 */
export function cldUrl(url: string | null | undefined, opts: CloudinaryOptions = {}): string {
  if (!url) return '';
  const at = url.indexOf(UPLOAD_MARKER);
  if (at === -1 || !url.includes('res.cloudinary.com')) return url;

  const params: string[] = [];

  if (opts.crop === 'fill') {
    params.push('c_fill', `g_${opts.gravity || 'auto'}`);
    if (opts.aspect) params.push(`ar_${opts.aspect.replace('/', ':')}`);
  } else if (opts.crop === 'limit') {
    params.push('c_limit');
  }

  if (opts.width) params.push(`w_${opts.width}`);

  // f_auto/q_auto negociam formato e qualidade com o navegador; dpr_auto
  // entrega a densidade da tela sem precisarmos dobrar a largura na mão.
  params.push('f_auto', 'q_auto', 'dpr_auto');

  const cut = at + UPLOAD_MARKER.length;
  return `${url.slice(0, cut)}${params.join(',')}/${url.slice(cut)}`;
}

// ---------------------------------------------------------------------------
// Presets — mantêm as proporções em sintonia com as classes aspect-* do layout.
// Se mudar o aspect no template, mude aqui também.
// ---------------------------------------------------------------------------

/** Foto de jogador nos cards do elenco e da home (aspect-[3/4]). */
export const imgPlayer = (url?: string | null) =>
  cldUrl(url, { crop: 'fill', aspect: '3:4', width: 600 });

/**
 * Banner do topo da home (aspect-[16/9]).
 *
 * Era 21:9, que cortava os pés dos jogadores na foto do time (as fotos vêm em
 * 3:2). 16:9 preserva quase todo o enquadramento. Se quiser corte ZERO, use
 * '3:2' aqui e `aspect-[3/2]` no template — o banner fica mais alto.
 */
export const imgBanner = (url?: string | null) =>
  cldUrl(url, { crop: 'fill', aspect: '16:9', width: 1920 });

/** Imagem de card de notícia na home (aspect-[4/3]). */
export const imgNewsCard = (url?: string | null) =>
  cldUrl(url, { crop: 'fill', aspect: '4:3', width: 800 });

/** Imagem grande no topo da notícia. */
export const imgNewsHero = (url?: string | null) =>
  cldUrl(url, { crop: 'fill', aspect: '16:9', width: 1200 });

/**
 * Logo ou escudo. Usa `limit` (não recorta) porque no layout eles aparecem com
 * `object-contain` — recortar cortaria o escudo.
 */
export const imgLogo = (url?: string | null, width = 96) =>
  cldUrl(url, { crop: 'limit', width });

/** Logo de patrocinador, exibido com altura maior e object-contain. */
export const imgSponsor = (url?: string | null) => cldUrl(url, { crop: 'limit', width: 400 });

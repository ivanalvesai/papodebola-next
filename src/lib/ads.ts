// Google AdSense (conta papodebolamedia@gmail.com, pub-5802007717322888).
// Blocos criados em 08/12/2026 no painel (Anúncios → Por bloco de anúncios).
export const ADSENSE_CLIENT = "ca-pub-5802007717322888";

export const AD_SLOTS = {
  /** Display responsivo: faixa da home e fim do post (antes do "Leia também"). */
  horizontal: "3601692756",
  /** Display responsivo: coluna lateral (desktop). */
  lateral: "3588542473",
  /** In-article (fluid): entre parágrafos do post. */
  artigo: "4120567503",
} as const;

export type AdSlotName = keyof typeof AD_SLOTS;

/** Só o domínio aprovado no AdSense carrega anúncios; dev/localhost mostram o espaço vazio. */
export function adsAllowedHost(host: string): boolean {
  return host === "www.papodebola.com.br" || host === "papodebola.com.br";
}

// Categorias sem anúncio: Casas de Apostas (política do AdSense para jogos de azar) e
// Cupons (pedido do Ivan, 10/12: anúncio automático de produto se mistura com as nossas
// vitrines de afiliado).
export const NO_ADS_CATEGORIES = new Set(["Casas de Apostas", "Cupons"]);

const CONTAINER_TAGS = new Set(["div", "ul", "ol", "table", "blockquote", "figure", "details", "section", "aside", "pre"]);

/**
 * Divide o HTML do corpo do post em trechos para inserir anúncios ENTRE parágrafos,
 * só no nível de cima (nunca dentro de lista, tabela, card ou FAQ). Regras, pensando
 * na leitura: o 1º anúncio entra depois do 3º parágrafo (só se o texto tiver 6 ou
 * mais); o 2º só em texto longo (14+), pelo menos 7 parágrafos depois do 1º.
 */
export function splitBodyForAds(html: string): string[] {
  const cuts: number[] = [];
  let depth = 0;
  let paras = 0;
  const re = /<(\/?)([a-zA-Z0-9]+)\b[^>]*?(\/?)>/g;
  const ends: number[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(html))) {
    const closing = m[1] === "/";
    const tag = m[2].toLowerCase();
    if (CONTAINER_TAGS.has(tag) && !m[3]) depth += closing ? -1 : 1;
    if (depth < 0) depth = 0;
    if (closing && tag === "p" && depth === 0) {
      paras++;
      ends.push(m.index + m[0].length);
    }
  }
  if (paras >= 6) cuts.push(ends[2]);
  if (paras >= 14) cuts.push(ends[Math.min(9, paras - 4)]);
  if (!cuts.length) return [html];
  const parts: string[] = [];
  let last = 0;
  for (const c of cuts) {
    parts.push(html.slice(last, c));
    last = c;
  }
  parts.push(html.slice(last));
  return parts;
}

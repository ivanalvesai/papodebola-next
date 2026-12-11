// Sorteio da Copa do Mundo Feminina 2027 (11/12/2026, MAM Rio): grupos definidos.
// 1) Atualiza e publica o hub /futebol/copa-do-mundo-feminina (página 23) com os 8 grupos.
// 2) Cria/atualiza e PUBLICA o post do sorteio (pedido do Ivan).
// Rodar no servidor: bash ~/run-seed-cupons.sh create-post-sorteio-grupos-copa-feminina-2027.mjs
import fs from "fs";

const LOG = "/app/out.txt";
const log = (m) => fs.appendFileSync(LOG, `${m}\n`);

const T = (text, format = 0) => ({ type: "text", text, format, detail: 0, mode: "normal", style: "", version: 1 });
const B = 1;
const LK = (text, url, newTab = false) => ({
  type: "link", version: 3, fields: { linkType: "custom", url, newTab },
  children: [T(text)], direction: "ltr", format: "", indent: 0,
});
const P = (...c) => ({ type: "paragraph", children: c.length ? c : [T("")], direction: "ltr", format: "", indent: 0, version: 1, textFormat: 0 });
const H = (tag, text) => ({ type: "heading", tag, children: [T(text)], direction: "ltr", format: "", indent: 0, version: 1 });
const LI = (...c) => ({ type: "listitem", children: c, direction: "ltr", format: "", indent: 0, version: 1, value: 1 });
const UL = (...items) => ({
  type: "list", listType: "bullet", tag: "ul", start: 1,
  children: items.map((li, i) => ({ ...li, value: i + 1 })), direction: "ltr", format: "", indent: 0, version: 1,
});
const RT = (...nodes) => ({ root: { type: "root", children: nodes, direction: "ltr", format: "", indent: 0, version: 1 } });
let bid = 0;
const BLOCK = (blockType, fields) => ({
  type: "block", version: 2, format: "",
  fields: { id: `s27g${(++bid).toString(16).padStart(20, "0")}`, blockName: "", blockType, ...fields },
});
const IMG = (mediaId, caption) => ({
  type: "upload", version: 3, format: "", relationTo: "media", value: mediaId,
  fields: { alignment: "center", caption },
});

const HUB = "/futebol/copa-do-mundo-feminina";
const POST_ESTREIA = `${HUB}/brasil-x-nova-zelandia-estreia-copa-do-mundo-feminina-2027`;
const POST_POTES = `${HUB}/copa-do-mundo-feminina-2027-potes-sorteio-final`;

// [confederação, id do escudo da seleção FEMININA na API]
const TEAM = {
  Brasil: ["Conmebol", "7411"], Espanha: ["Uefa", "37371"], Inglaterra: ["Uefa", "7415"],
  Alemanha: ["Uefa", "23992"], "Estados Unidos": ["Concacaf", "7424"], "Japão": ["AFC", "7418"],
  "França": ["Uefa", "32485"], "Canadá": ["Concacaf", "7412"],
  Holanda: ["Uefa", "32484"], "Suécia": ["Uefa", "7423"], Dinamarca: ["Uefa", "7414"],
  "Coreia do Norte": ["AFC", "7421"], Noruega: ["Uefa", "7422"], "Itália": ["Uefa", "22025"],
  "Austrália": ["AFC", "7410"], "Islândia": ["Uefa", "22024"],
  Irlanda: ["Uefa", "22028"], China: ["AFC", "7413"], "Coreia do Sul": ["AFC", "21922"],
  "Colômbia": ["Conmebol", "46631"], "México": ["Concacaf", "35317"], Argentina: ["Conmebol", "7409"],
  "Nova Zelândia": ["OFC", "7419"], Jamaica: ["Concacaf", "178950"],
  Filipinas: ["AFC", "195588"], "Camarões": ["CAF", "69218"], Marrocos: ["CAF", "261908"],
  "Argélia": ["CAF", "180004"], Malawi: ["CAF", "298498"],
  "Áustria ou El Salvador": ["Uefa / Concacaf", ""],
  "Venezuela ou África do Sul": ["Conmebol / CAF", ""],
  "Haiti ou Gana": ["Concacaf / CAF", ""],
};

// Grupos do sorteio (11/12/2026), na ordem das posições do quadro oficial da Fifa.
const GROUPS = [
  ["A", ["Brasil", "Nova Zelândia", "Coreia do Norte", "Áustria ou El Salvador"]],
  ["B", ["Inglaterra", "Marrocos", "Colômbia", "Dinamarca"]],
  ["C", ["Espanha", "Austrália", "Malawi", "Argentina"]],
  ["D", ["Canadá", "China", "Itália", "Venezuela ou África do Sul"]],
  ["E", ["Alemanha", "Haiti ou Gana", "Coreia do Sul", "Noruega"]],
  ["F", ["França", "Islândia", "Camarões", "Jamaica"]],
  ["G", ["Japão", "México", "Holanda", "Argélia"]],
  ["H", ["Estados Unidos", "Filipinas", "Irlanda", "Suécia"]],
];

const groupTable = ([letter, teams]) =>
  BLOCK("teamsTable", {
    title: `Grupo ${letter}`,
    col1Label: "Seleção",
    col2Label: "Confederação",
    col3Label: "",
    numbered: false,
    half: true,
    note: teams.some((t) => t.includes(" ou ")) ? "Uma vaga sai da repescagem (fev/mar de 2027)." : "",
    rows: teams.map((name) => ({
      name,
      teamId: TEAM[name]?.[1] || "",
      col2: TEAM[name]?.[0] || "",
      col3: "",
      highlight: name === "Brasil",
    })),
  });

const brasilJogos = BLOCK("teamsTable", {
  title: "Jogos do Brasil na fase de grupos",
  col1Label: "Adversária",
  col2Label: "Data",
  col3Label: "Estádio",
  numbered: false,
  note: "Horários ainda serão confirmados pela Fifa.",
  rows: [
    { name: "Nova Zelândia", teamId: "7419", col2: "Qui, 24/06/2027 (abertura)", col3: "Maracanã, Rio de Janeiro", highlight: false },
    { name: "Coreia do Norte", teamId: "7421", col2: "Ter, 29/06/2027", col3: "Neo Química Arena, São Paulo", highlight: false },
    { name: "Áustria ou El Salvador", teamId: "", col2: "Dom, 04/07/2027", col3: "Mané Garrincha, Brasília", highlight: false },
  ],
});

const repescagem = BLOCK("teamsTable", {
  title: "Repescagem: quem fica com as 3 últimas vagas",
  col1Label: "Confronto",
  col2Label: "Vencedora vai para",
  col3Label: "",
  numbered: false,
  note: "Jogos únicos na data Fifa de 23/02 a 06/03/2027, em sede a ser confirmada. Áustria x El Salvador está previsto para 23/02, às 17h (de Brasília).",
  rows: [
    { name: "Áustria x El Salvador", teamId: "34014", col2: "Grupo A (com o Brasil)", col3: "", highlight: true },
    { name: "Venezuela x África do Sul", teamId: "255979", col2: "Grupo D", col3: "", highlight: false },
    { name: "Haiti x Gana", teamId: "178948", col2: "Grupo E", col3: "", highlight: false },
  ],
});

const VENUES = [
  ["Rio de Janeiro", "Maracanã", "73.139"],
  ["Brasília", "Mané Garrincha", "69.910"],
  ["Belo Horizonte", "Mineirão", "66.658"],
  ["Fortaleza", "Arena Castelão", "57.867"],
  ["Porto Alegre", "Beira-Rio", "50.848"],
  ["São Paulo", "Neo Química Arena", "48.905"],
  ["Salvador", "Arena Fonte Nova", "47.915"],
  ["Recife", "Arena Pernambuco", "45.440"],
];
const tableBlock = (headers, rows) => ({
  blockType: "table",
  headers: headers.map((label) => ({ label })),
  rows: rows.map((cells) => ({ cells: cells.map((value) => ({ value })) })),
});

const { getPayload } = await import("payload");
const config = (await import("@payload-config")).default;
const payload = await getPayload({ config });

// ── 1) HUB ───────────────────────────────────────────────────────────────────
const pageLayout = [
  {
    blockType: "richText",
    content: RT(
      P(
        T("A Copa do Mundo Feminina de 2027 é a primeira disputada na América do Sul. São "),
        T("32 seleções", B),
        T(" em oito grupos de quatro, entre 24 de junho e 25 de julho de 2027, em oito cidades brasileiras. O sorteio de 11 de dezembro de 2026, no MAM Rio, definiu os grupos; três vagas ainda saem da repescagem.")
      ),
      P(
        T("O Brasil abre o Grupo A e faz o jogo de abertura contra a Nova Zelândia, em 24 de junho, no Maracanã. As duas primeiras de cada grupo avançam às oitavas de final.")
      )
    ),
  },
  { blockType: "heading", level: "h2", text: "Os grupos da Copa do Mundo Feminina 2027" },
  { blockType: "richText", content: RT(...GROUPS.map(groupTable)) },
  { blockType: "heading", level: "h2", text: "Os jogos do Brasil" },
  {
    blockType: "richText",
    content: RT(
      brasilJogos,
      P(T("Leia a prévia da estreia: "), LK("Brasil x Nova Zelândia abre a Copa no Maracanã", POST_ESTREIA), T("."))
    ),
  },
  { blockType: "heading", level: "h2", text: "Repescagem" },
  { blockType: "richText", content: RT(repescagem) },
  { blockType: "heading", level: "h2", text: "Sedes, datas e formato" },
  {
    blockType: "richText",
    content: RT(
      P(T("O torneio começa em 24 de junho e termina em 25 de julho de 2027, com a final no Maracanã. São 64 jogos: oito grupos de quatro seleções, e as duas melhores de cada grupo avançam às oitavas de final."))
    ),
  },
  tableBlock(["Cidade-sede", "Estádio", "Capacidade"], VENUES),
  { blockType: "note", text: "Grupos conforme o sorteio de 11 de dezembro de 2026. Horários dos jogos serão incluídos quando a Fifa divulgar a tabela detalhada." },
];

// Hub: agora é mantido por scripts/update-hub-copa-feminina-2027-tabela.mjs (não reescrever daqui).
void pageLayout;

// ── 2) POST ──────────────────────────────────────────────────────────────────
const SLUG = "sorteio-copa-do-mundo-feminina-2027-grupos";
const findMedia = async (alt) =>
  (await payload.find({ collection: "media", where: { alt: { equals: alt } }, limit: 1, depth: 0 })).docs[0]?.id;
const mamId = await findMedia("Taça da Copa do Mundo Feminina diante do Museu de Arte Moderna do Rio, sede do sorteio final");
const maracanaId = await findMedia("Arquibancadas e gramado do Maracanã, palco de Brasil x Nova Zelândia na abertura da Copa do Mundo Feminina 2027");
if (!mamId) throw new Error("foto do MAM não encontrada");
let sorteioId = await findMedia("Formiga e Kaká durante o sorteio dos grupos da Copa do Mundo Feminina 2027");
if (!sorteioId) {
  const m = await payload.create({ collection: "media", filePath: "/app/banners/cwc27-formiga-kaka.jpg", data: { alt: "Formiga e Kaká durante o sorteio dos grupos da Copa do Mundo Feminina 2027" } });
  sorteioId = m.id;
  log(`media ${m.id} criada (Formiga e Kaká)`);
}
let quadroId = await findMedia("Quadro oficial da Fifa com os oito grupos da Copa do Mundo Feminina 2027");
if (!quadroId) {
  const m = await payload.create({ collection: "media", filePath: "/app/banners/cwc27-grupos-fifa.jpg", data: { alt: "Quadro oficial da Fifa com os oito grupos da Copa do Mundo Feminina 2027" } });
  quadroId = m.id;
  log(`media ${m.id} criada (quadro dos grupos)`);
}

const content = RT(
  P(
    T("A Copa do Mundo Feminina de 2027 tem grupos. O sorteio desta sexta-feira (11), no Museu de Arte Moderna do Rio de Janeiro, colocou o "),
    T("Brasil no Grupo A com Nova Zelândia, Coreia do Norte e a vencedora de Áustria x El Salvador", B),
    T(", que ainda vão disputar a repescagem. A seleção abre o Mundial contra as neozelandesas em 24 de junho de 2027, no Maracanã.")
  ),
  P(
    T("Das 32 seleções, 29 já tinham vaga garantida. As três últimas saem de jogos únicos entre fevereiro e março de 2027 e já têm grupo definido: além da chave do Brasil, a repescagem completa os grupos D e E.")
  ),

  IMG(sorteioId, "Formiga e Kaká, durante o sorteio dos grupos da Copa do Mundo Feminina 2027. Foto: FIFA"),

  BLOCK("statCard", {
    title: "Grupo A",
    subtitle: "O caminho do Brasil na primeira fase",
    imageUrl: "",
    cor: "dourado",
    rows: [
      { label: "24/06 (qui)", value: "Brasil x Nova Zelândia · Maracanã" },
      { label: "29/06 (ter)", value: "Brasil x Coreia do Norte · Neo Química Arena" },
      { label: "04/07 (dom)", value: "Áustria ou El Salvador x Brasil · Mané Garrincha" },
    ],
  }),

  H("h2", "Os oito grupos da Copa do Mundo Feminina 2027"),
  IMG(quadroId, "O quadro final do sorteio, exibido na transmissão oficial. Imagem: Reprodução/FIFA"),
  ...GROUPS.map(groupTable),

  H("h2", "O grupo do Brasil"),
  P(
    T("O sorteio foi tranquilo para a anfitriã, ao menos no papel. A "),
    T("Nova Zelândia", B),
    T(", adversária da abertura, venceu seu primeiro jogo de Copa só em 2023, quando era coanfitriã. A "),
    T("Coreia do Norte", B),
    T(", do Pote 2, volta a uma Copa pela primeira vez desde 2011 e chega embalada pela força de suas seleções de base, campeãs mundiais sub-17 e sub-20 em 2024.")
  ),
  P(
    T("A última vaga do grupo é de "),
    T("Áustria ou El Salvador", B),
    T(". Nenhuma das duas jamais jogou uma Copa feminina. A Áustria, semifinalista da Eurocopa de 2017, é favorita no confronto, que está previsto para 23 de fevereiro de 2027. Quem passar fecha a fase de grupos contra o Brasil, em Brasília, no dia 4 de julho.")
  ),
  P(
    T("Leia mais sobre a estreia: "),
    LK("Brasil x Nova Zelândia abre a Copa do Mundo Feminina 2027 no Maracanã", POST_ESTREIA),
    T(".")
  ),

  H("h2", "Os grupos mais pesados"),
  UL(
    LI(T("Grupo E: ", B), T("Alemanha, bicampeã mundial, e Noruega, campeã em 1995, dividem a chave com a Coreia do Sul. A quarta vaga é de Haiti ou Gana.")),
    LI(T("Grupo H: ", B), T("os Estados Unidos, maiores campeões da história com quatro títulos, encaram a Suécia, que eliminou as americanas nas oitavas de 2023, além de Irlanda e Filipinas.")),
    LI(T("Grupo G: ", B), T("Japão, campeão em 2011, e Holanda, vice em 2019, se cruzam logo na primeira fase, com México e Argélia.")),
    LI(T("Grupo B: ", B), T("a Inglaterra, vice em 2023, pega a Dinamarca, a Colômbia, campeã da Liga das Nações sul-americana, e o Marrocos."))
  ),
  P(
    T("A atual campeã, a "),
    T("Espanha", B),
    T(", ficou no Grupo C, com Austrália, Argentina e a estreante Malawi. Já a França lidera o Grupo F, com Islândia, Jamaica e Camarões.")
  ),

  H("h2", "A repescagem que ainda completa três grupos"),
  repescagem,
  P(
    T("Os três confrontos são em jogo único, na data Fifa de 23 de fevereiro a 6 de março de 2027, em sede centralizada que a Fifa ainda vai anunciar.")
  ),

  ...(maracanaId ? [IMG(maracanaId, "O Maracanã recebe a abertura, em 24 de junho, e a final, em 25 de julho de 2027. Foto: Elvis Boaventura / Wikimedia Commons (CC BY 3.0)")] : []),

  H("h2", "Próximos passos"),
  P(
    T("Com os grupos fechados, a Fifa vai publicar a tabela detalhada, com horário e estádio de todos os 64 jogos. A divulgação também abre uma nova fase de venda de ingressos, só pelo site oficial da entidade (FIFA.com/tickets).")
  ),
  P(
    T("Acompanhe a tabela, os grupos e as notícias na "),
    LK("página da Copa do Mundo Feminina 2027", HUB),
    T(". Veja também como estavam os "),
    LK("potes do sorteio", POST_POTES),
    T(".")
  ),

  BLOCK("faq", {
    title: "Perguntas frequentes",
    firstOpen: true,
    items: [
      { question: "Qual é o grupo do Brasil na Copa do Mundo Feminina 2027?", answer: RT(P(T("O Grupo A, com Nova Zelândia, Coreia do Norte e a vencedora de Áustria x El Salvador."))) },
      { question: "Quando o Brasil estreia?", answer: RT(P(T("Em 24 de junho de 2027, contra a Nova Zelândia, no Maracanã. É o jogo de abertura da Copa."))) },
      { question: "Quais são os jogos do Brasil na fase de grupos?", answer: RT(P(T("Brasil x Nova Zelândia (24/06, Maracanã), Brasil x Coreia do Norte (29/06, Neo Química Arena) e Áustria ou El Salvador x Brasil (04/07, Mané Garrincha)."))) },
      { question: "Em que grupo está a Espanha, atual campeã?", answer: RT(P(T("No Grupo C, com Austrália, Argentina e Malawi."))) },
      { question: "Quantas seleções avançam de cada grupo?", answer: RT(P(T("As duas primeiras de cada um dos oito grupos vão às oitavas de final."))) },
    ],
  }),

  P(T("Fotos: FIFA (sorteio e quadro dos grupos, reprodução) e Elvis Boaventura / Wikimedia Commons, CC BY 3.0 (Maracanã)."))
);

const data = {
  title: "Sorteio da Copa do Mundo Feminina 2027: Brasil cai com Nova Zelândia e Coreia do Norte; veja todos os grupos",
  slug: SLUG,
  category: "Copa do Mundo Feminina",
  tags: ["Copa do Mundo Feminina", "Copa do Mundo Feminina 2027", "Seleção Brasileira Feminina", "Sorteio", "Grupos"].map((tag) => ({ tag })),
  author: "Ivan Alves",
  authorProfile: 1,
  cover: sorteioId,
  excerpt:
    "Brasil está no Grupo A com Nova Zelândia, Coreia do Norte e Áustria ou El Salvador. Espanha, atual campeã, pega Austrália, Argentina e Malawi. Veja os oito grupos.",
  seo: {
    metaTitle: "Grupos da Copa do Mundo Feminina 2027: veja o sorteio",
    metaDescription:
      "Sorteio da Copa Feminina 2027: Brasil no Grupo A com Nova Zelândia, Coreia do Norte e Áustria ou El Salvador. Veja os 8 grupos, jogos do Brasil e a repescagem.",
  },
  publishedDate: new Date().toISOString(),
  _status: "published",
  content,
};
const found = await payload.find({ collection: "posts", where: { slug: { equals: SLUG } }, limit: 1, draft: true, depth: 0 });
if (found.docs[0]) {
  const r = await payload.update({ collection: "posts", id: found.docs[0].id, draft: false, data });
  log(`OK: post ${r.id} atualizado (publicado)`);
} else {
  const r = await payload.create({ collection: "posts", draft: false, data });
  log(`OK: post ${r.id} criado (publicado)`);
}

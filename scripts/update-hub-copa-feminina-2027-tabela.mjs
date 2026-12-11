// Hub /futebol/copa-do-mundo-feminina (página 23): grupos + classificação zerada + tabela
// completa da 1ª fase (48 jogos) + mata-mata, conforme a tabela por posições da Fifa aplicada
// ao sorteio de 11/12/2026. Horários ainda não divulgados. Onde a Fifa ainda escolhe entre
// duas sedes/datas para o par de jogos, mostramos as duas opções.
// Fonte da tabela: Fifa (calendário por sedes) / Wikipedia "2027 FIFA Women's World Cup Group A–H".
// Rodar no servidor: bash ~/run-seed-cupons.sh update-hub-copa-feminina-2027-tabela.mjs
import fs from "fs";

const LOG = "/app/out.txt";
const log = (m) => fs.appendFileSync(LOG, `${m}\n`);

const T = (text, format = 0) => ({ type: "text", text, format, detail: 0, mode: "normal", style: "", version: 1 });
const B = 1;
const LK = (text, url) => ({
  type: "link", version: 3, fields: { linkType: "custom", url, newTab: false },
  children: [T(text)], direction: "ltr", format: "", indent: 0,
});
const P = (...c) => ({ type: "paragraph", children: c.length ? c : [T("")], direction: "ltr", format: "", indent: 0, version: 1, textFormat: 0 });
const RT = (...nodes) => ({ root: { type: "root", children: nodes, direction: "ltr", format: "", indent: 0, version: 1 } });
let bid = 0;
const BLOCK = (blockType, fields) => ({
  type: "block", version: 2, format: "",
  fields: { id: `h27t${(++bid).toString(16).padStart(20, "0")}`, blockName: "", blockType, ...fields },
});

const HUB = "/futebol/copa-do-mundo-feminina";
const POST_ESTREIA = `${HUB}/brasil-x-nova-zelandia-estreia-copa-do-mundo-feminina-2027`;
const POST_SORTEIO = `${HUB}/sorteio-copa-do-mundo-feminina-2027-grupos`;

const ID = {
  Brasil: "7411", Espanha: "37371", Inglaterra: "7415", Alemanha: "23992", "Estados Unidos": "7424",
  "Japão": "7418", "França": "32485", "Canadá": "7412", Holanda: "32484", "Suécia": "7423",
  Dinamarca: "7414", "Coreia do Norte": "7421", Noruega: "7422", "Itália": "22025", "Austrália": "7410",
  "Islândia": "22024", Irlanda: "22028", China: "7413", "Coreia do Sul": "21922", "Colômbia": "46631",
  "México": "35317", Argentina: "7409", "Nova Zelândia": "7419", Jamaica: "178950", Filipinas: "195588",
  "Camarões": "69218", Marrocos: "261908", "Argélia": "180004", Malawi: "298498",
};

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

// Estádios
const MAR = "Maracanã (Rio de Janeiro)", MG = "Mané Garrincha (Brasília)", NQA = "Neo Química Arena (São Paulo)";
const MIN = "Mineirão (Belo Horizonte)", BR = "Beira-Rio (Porto Alegre)", CAS = "Castelão (Fortaleza)";
const FN = "Fonte Nova (Salvador)", PE = "Arena Pernambuco (Recife)";
const or = (a, b) => `${a} ou ${b}`;

// [data, mandante, visitante, estádio] — 6 jogos por grupo, 1ª/2ª/3ª rodada
const AE = "Áustria ou El Salvador", VA = "Venezuela ou África do Sul", HG = "Haiti ou Gana";
const MATCHES = {
  A: [
    ["Qui, 24/06", "Brasil", "Nova Zelândia", MAR],
    ["Sex, 25/06", "Coreia do Norte", AE, FN],
    ["Ter, 29/06", "Brasil", "Coreia do Norte", NQA],
    ["Ter, 29/06", AE, "Nova Zelândia", PE],
    ["Dom, 04/07", AE, "Brasil", MG],
    ["Dom, 04/07", "Nova Zelândia", "Coreia do Norte", FN],
  ],
  B: [
    ["Sex, 25/06", "Inglaterra", "Marrocos", or(MG, NQA)],
    ["Sex, 25/06", "Colômbia", "Dinamarca", or(MG, NQA)],
    ["Qua, 30/06", "Inglaterra", "Colômbia", or(MIN, BR)],
    ["Qua, 30/06", "Dinamarca", "Marrocos", or(MIN, BR)],
    ["Seg, 05/07", "Dinamarca", "Inglaterra", or(PE, MAR)],
    ["Seg, 05/07", "Marrocos", "Colômbia", or(PE, MAR)],
  ],
  C: [
    ["Sáb, 26/06", "Espanha", "Austrália", or(MIN, BR)],
    ["Sáb, 26/06", "Malawi", "Argentina", or(MIN, BR)],
    ["30/06 ou 01/07", "Espanha", "Malawi", or(MAR, MG)],
    ["30/06 ou 01/07", "Argentina", "Austrália", or(MAR, MG)],
    ["Seg, 05/07", "Argentina", "Espanha", or(MIN, BR)],
    ["Seg, 05/07", "Austrália", "Malawi", or(MIN, BR)],
  ],
  D: [
    ["Sáb, 26/06", "Canadá", "China", or(CAS, MAR)],
    ["Sáb, 26/06", "Itália", VA, or(CAS, MAR)],
    ["Qui, 01/07", "Canadá", "Itália", or(PE, NQA)],
    ["Qui, 01/07", VA, "China", or(PE, NQA)],
    ["Ter, 06/07", VA, "Canadá", or(CAS, MG)],
    ["Ter, 06/07", "China", "Itália", or(CAS, MG)],
  ],
  E: [
    ["Dom, 27/06", "Alemanha", HG, or(PE, MG)],
    ["Dom, 27/06", "Coreia do Sul", "Noruega", or(PE, MG)],
    ["Sex, 02/07", "Alemanha", "Coreia do Sul", or(CAS, FN)],
    ["Sex, 02/07", "Noruega", HG, or(CAS, FN)],
    ["Qua, 07/07", "Noruega", "Alemanha", or(PE, MIN)],
    ["Qua, 07/07", HG, "Coreia do Sul", or(PE, MIN)],
  ],
  F: [
    ["Dom, 27/06", "França", "Islândia", or(FN, NQA)],
    ["Dom, 27/06", "Camarões", "Jamaica", or(FN, NQA)],
    ["02 ou 03/07", "França", "Camarões", or(MIN, BR)],
    ["02 ou 03/07", "Jamaica", "Islândia", or(MIN, BR)],
    ["Qua, 07/07", "Jamaica", "França", or(FN, MAR)],
    ["Qua, 07/07", "Islândia", "Camarões", or(FN, MAR)],
  ],
  G: [
    ["Seg, 28/06", "Japão", "México", or(CAS, MIN)],
    ["Seg, 28/06", "Holanda", "Argélia", or(CAS, MIN)],
    ["Sáb, 03/07", "Japão", "Holanda", or(PE, MAR)],
    ["Sáb, 03/07", "Argélia", "México", or(PE, MAR)],
    ["Qui, 08/07", "Argélia", "Japão", or(CAS, NQA)],
    ["Qui, 08/07", "México", "Holanda", or(CAS, NQA)],
  ],
  H: [
    ["28 ou 29/06", "Estados Unidos", "Filipinas", or(BR, FN)],
    ["28 ou 29/06", "Irlanda", "Suécia", or(BR, FN)],
    ["Dom, 04/07", "Estados Unidos", "Irlanda", or(CAS, NQA)],
    ["Dom, 04/07", "Suécia", "Filipinas", or(CAS, NQA)],
    ["Qui, 08/07", "Suécia", "Estados Unidos", or(MG, BR)],
    ["Qui, 08/07", "Filipinas", "Irlanda", or(MG, BR)],
  ],
};

// sanidade: todo jogo usa seleções do próprio grupo e cada uma joga 3 vezes
for (const [g, teams] of GROUPS) {
  const n = Object.fromEntries(teams.map((t) => [t, 0]));
  for (const [, a, b] of MATCHES[g]) {
    if (!(a in n) || !(b in n)) throw new Error(`grupo ${g}: ${a} x ${b} fora do grupo`);
    n[a]++; n[b]++;
  }
  if (Object.values(n).some((v) => v !== 3)) throw new Error(`grupo ${g}: contagem errada ${JSON.stringify(n)}`);
}

const table = (headers, rows) => ({
  blockType: "table",
  headers: headers.map((label) => ({ label })),
  rows: rows.map((cells) => ({ cells: cells.map((value) => ({ value })) })),
});

const standings = ([letter, teams]) =>
  BLOCK("teamsTable", {
    title: `Grupo ${letter}`,
    col1Label: "Seleção",
    col2Label: "Pts",
    col3Label: "J",
    numbered: true,
    half: true,
    note: "",
    rows: teams.map((name) => ({ name, teamId: ID[name] || "", col2: "0", col3: "0", highlight: name === "Brasil" })),
  });

const KO = [
  ["Oitavas", "Sáb, 10/07", "1º do Grupo A x 2º do Grupo B", CAS],
  ["Oitavas", "Sáb, 10/07", "1º do Grupo C x 2º do Grupo D", PE],
  ["Oitavas", "Dom, 11/07", "1º do Grupo B x 2º do Grupo A", MIN],
  ["Oitavas", "Dom, 11/07", "1º do Grupo D x 2º do Grupo C", NQA],
  ["Oitavas", "Seg, 12/07", "1º do Grupo E x 2º do Grupo F", BR],
  ["Oitavas", "Seg, 12/07", "1º do Grupo G x 2º do Grupo H", FN],
  ["Oitavas", "Ter, 13/07", "1º do Grupo F x 2º do Grupo E", CAS],
  ["Oitavas", "Ter, 13/07", "1º do Grupo H x 2º do Grupo G", MG],
  ["Quartas", "Sex, 16/07", "Vencedores de 1ºA x 2ºB e 1ºC x 2ºD", MIN],
  ["Quartas", "Sex, 16/07", "Vencedores de 1ºE x 2ºF e 1ºG x 2ºH", MAR],
  ["Quartas", "Sáb, 17/07", "Vencedores de 1ºB x 2ºA e 1ºD x 2ºC", CAS],
  ["Quartas", "Sáb, 17/07", "Vencedores de 1ºF x 2ºE e 1ºH x 2ºG", NQA],
  ["Semifinal", "Ter, 20/07", "Vencedores das quartas de 16/07", NQA],
  ["Semifinal", "Qua, 21/07", "Vencedores das quartas de 17/07", MAR],
  ["3º lugar", "Sáb, 24/07", "Perdedores das semifinais", NQA],
  ["Final", "Dom, 25/07", "Vencedores das semifinais", MAR],
];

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
        T("O Brasil abre o Grupo A e faz o jogo de abertura contra a Nova Zelândia, em 24 de junho, no Maracanã. As duas primeiras de cada grupo avançam às oitavas de final. Veja como foi o "),
        LK("sorteio dos grupos", POST_SORTEIO),
        T(".")
      )
    ),
  },

  { blockType: "heading", level: "h2", text: "Os jogos do Brasil" },
  {
    blockType: "richText",
    content: RT(
      BLOCK("teamsTable", {
        title: "Brasil na primeira fase (Grupo A)",
        col1Label: "Adversária",
        col2Label: "Data",
        col3Label: "Estádio",
        numbered: false,
        note: "Horários ainda serão divulgados pela Fifa.",
        rows: [
          { name: "Nova Zelândia", teamId: "7419", col2: "Qui, 24/06/2027 (abertura)", col3: MAR, highlight: false },
          { name: "Coreia do Norte", teamId: "7421", col2: "Ter, 29/06/2027", col3: NQA, highlight: false },
          { name: "Áustria ou El Salvador", teamId: "", col2: "Dom, 04/07/2027", col3: MG, highlight: false },
        ],
      }),
      P(T("Prévia da estreia: "), LK("Brasil x Nova Zelândia abre a Copa no Maracanã", POST_ESTREIA), T("."))
    ),
  },

  { blockType: "heading", level: "h2", text: "Classificação dos grupos" },
  { blockType: "richText", content: RT(...GROUPS.map(standings)) },
  { blockType: "note", text: "A classificação começa a andar em 24 de junho de 2027. Avançam às oitavas as duas primeiras de cada grupo." },

  { blockType: "heading", level: "h2", text: "Tabela da primeira fase" },
  {
    blockType: "richText",
    content: RT(
      P(
        T("Os 48 jogos da fase de grupos, de 24 de junho a 8 de julho. A Fifa ainda vai divulgar os horários e, em parte dos grupos, escolher entre duas sedes (ou duas datas) para cada par de jogos da rodada; nesses casos, mostramos as duas opções.")
      )
    ),
  },
  ...GROUPS.flatMap(([g]) => [
    { blockType: "heading", level: "h3", text: `Grupo ${g}` },
    table(["Data", "Jogo", "Estádio"], MATCHES[g].map(([d, a, b, v]) => [d, `${a} x ${b}`, v])),
  ]),

  { blockType: "heading", level: "h2", text: "Mata-mata" },
  table(["Fase", "Data", "Confronto", "Estádio"], KO.map((r) => r)),
  {
    blockType: "note",
    text: "As duas primeiras colocadas do ranking entre as classificadas ficam em lados opostos da chave; o mesmo vale para a 3ª e a 4ª. A final é no Maracanã, em 25 de julho de 2027.",
  },

  { blockType: "heading", level: "h2", text: "Repescagem" },
  {
    blockType: "richText",
    content: RT(
      BLOCK("teamsTable", {
        title: "Quem fica com as 3 últimas vagas",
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
      })
    ),
  },

  { blockType: "heading", level: "h2", text: "Sedes" },
  table(["Cidade-sede", "Estádio", "Capacidade"], VENUES),
  { blockType: "note", text: "Tabela conforme o sorteio de 11 de dezembro de 2026 e o calendário por sedes da Fifa. Horários serão incluídos quando a Fifa divulgar a tabela detalhada." },
];

const { getPayload } = await import("payload");
const config = (await import("@payload-config")).default;
const payload = await getPayload({ config });

const found = await payload.find({ collection: "pages", where: { slug: { equals: "copa-do-mundo-feminina" } }, limit: 1, depth: 0 });
const page = found.docs[0];
await payload.update({
  collection: "pages",
  id: page.id,
  draft: false,
  data: {
    hero: {
      ...page.hero,
      subtitle: "De 24 de junho a 25 de julho de 2027, em oito cidades brasileiras. Grupos, classificação, tabela completa da primeira fase, mata-mata e os jogos do Brasil.",
    },
    seo: {
      ...(page.seo || {}),
      metaTitle: "Tabela da Copa do Mundo Feminina 2027: grupos, jogos e classificação",
      metaDescription: "Tabela completa da Copa do Mundo Feminina 2027: os 8 grupos, a classificação, as datas e estádios dos 48 jogos da 1ª fase, o mata-mata e os jogos do Brasil.",
    },
    layout: pageLayout,
    _status: "published",
  },
});
log(`OK: hub (página ${page.id}) com grupos, classificação, 48 jogos e mata-mata`);

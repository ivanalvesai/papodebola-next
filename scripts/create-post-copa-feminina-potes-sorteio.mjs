// Post: potes do sorteio final da Copa do Mundo Feminina 2027 (fonte: FIFA, 07/12/2026 e 12/11/2026).
// Cria (ou atualiza) como RASCUNHO. Publicar é decisão do Ivan.
// Rodar no servidor: bash ~/run-seed-cupons.sh create-post-copa-feminina-potes-sorteio.mjs
// Imagens esperadas em /app/banners/cwc27-capa.jpg e /app/banners/cwc27-sorteio.jpg
// (fotos oficiais da FIFA; crédito no fim do texto).
import fs from "fs";

const LOG = "/app/out.txt";
const log = (m) => fs.appendFileSync(LOG, `${m}\n`);

// ── helpers Lexical ──────────────────────────────────────────────────────────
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
  fields: { id: `c27e${(++bid).toString(16).padStart(20, "0")}`, blockName: "", blockType, ...fields },
});
const IMG = (mediaId, caption) => ({
  type: "upload", version: 3, format: "", relationTo: "media", value: mediaId,
  fields: { alignment: "center", caption },
});

const HUB = "/futebol/copa-do-mundo-feminina";
const FIFA_POTES = "https://www.fifa.com/pt/tournaments/womens/womensworldcup/brazil-2027/articles/procedimentos-potes-sorteio-final-copa-do-mundo-feminina-brasil-2027";
const FIFA_SORTEIO = "https://www.fifa.com/pt/tournaments/womens/womensworldcup/brazil-2027/articles/sorteio-final-data-local-paises-regras";

// ── dados (FIFA, ranking feminino de 07/12/2026) ─────────────────────────────
// [seleção, confederação, id do escudo da seleção FEMININA na API]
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
};
const POTS = [
  ["Brasil", "Espanha", "Inglaterra", "Alemanha", "Estados Unidos", "Japão", "França", "Canadá"],
  ["Holanda", "Suécia", "Dinamarca", "Coreia do Norte", "Noruega", "Itália", "Austrália", "Islândia"],
  ["Irlanda", "China", "Coreia do Sul", "Colômbia", "México", "Argentina", "Nova Zelândia", "Jamaica"],
  ["Filipinas", "Camarões", "Marrocos", "Argélia", "Malawi", "Repescagem (chave 1)", "Repescagem (chave 2)", "Repescagem (chave 3)"],
];
const potOf = (name) => POTS.findIndex((p) => p.includes(name)) + 1;

const potTable = (i) =>
  BLOCK("teamsTable", {
    title: `Pote ${i + 1}`,
    col1Label: "Seleção",
    col2Label: "Confederação",
    col3Label: "",
    numbered: false,
    half: true,
    note: i === 0 ? "Brasil, anfitrião, já está na posição A1." : i === 3 ? "Vagas da repescagem: definidas em fev/mar de 2027." : "",
    rows: POTS[i].map((name) => ({
      name,
      teamId: TEAM[name]?.[1] || "",
      col2: TEAM[name]?.[0] || "A definir",
      col3: "",
      highlight: name === "Brasil",
    })),
  });

const CONF_ORDER = ["Conmebol", "Concacaf", "Uefa", "AFC", "CAF", "OFC"];
const CONF_NOME = {
  Conmebol: "Conmebol (América do Sul)", Concacaf: "Concacaf (Américas do Norte e Central e Caribe)",
  Uefa: "Uefa (Europa)", AFC: "AFC (Ásia)", CAF: "CAF (África)", OFC: "OFC (Oceania)",
};
const qualified = Object.entries(TEAM)
  .sort((a, b) => CONF_ORDER.indexOf(a[1][0]) - CONF_ORDER.indexOf(b[1][0]) || a[0].localeCompare(b[0], "pt"))
  .map(([name, [conf, teamId]]) => ({
    name, teamId, col2: CONF_NOME[conf], col3: `Pote ${potOf(name)}`, highlight: name === "Brasil",
  }));

const VENUES = [
  ["Rio de Janeiro", "Maracanã · 73.139 (final)"],
  ["Brasília", "Mané Garrincha · 69.910"],
  ["Belo Horizonte", "Mineirão · 66.658"],
  ["Fortaleza", "Arena Castelão · 57.867"],
  ["Porto Alegre", "Beira-Rio · 50.848"],
  ["São Paulo", "Neo Química Arena · 48.905"],
  ["Salvador", "Arena Fonte Nova · 47.915"],
  ["Recife", "Arena Pernambuco · 45.440"],
];

// ── execução ─────────────────────────────────────────────────────────────────
const { getPayload } = await import("payload");
const config = (await import("@payload-config")).default;
const payload = await getPayload({ config });

const SLUG = "copa-do-mundo-feminina-2027-potes-sorteio-final";

async function media(file, alt) {
  const found = await payload.find({ collection: "media", where: { alt: { equals: alt } }, limit: 1, depth: 0 });
  if (found.docs[0]) return found.docs[0].id;
  const m = await payload.create({ collection: "media", filePath: file, data: { alt } });
  log(`media ${m.id} criada (${file})`);
  return m.id;
}
const coverId = await media(
  "/app/banners/cwc27-capa.jpg",
  "Taça da Copa do Mundo Feminina com o Cristo Redentor ao fundo, no Rio de Janeiro"
);
const drawImgId = await media(
  "/app/banners/cwc27-sorteio.jpg",
  "Taça da Copa do Mundo Feminina diante do Museu de Arte Moderna do Rio, sede do sorteio final"
);

const content = RT(
  P(
    T("Faltam três dias para a Copa do Mundo Feminina de 2027 ganhar cara. A Fifa fechou na segunda-feira (7) os "),
    T("quatro potes do sorteio final", B),
    T(", marcado para esta "),
    T("sexta-feira, 11 de dezembro, às 13h30 (de Brasília), no Museu de Arte Moderna do Rio de Janeiro (MAM Rio)", B),
    T(". Ao fim da cerimônia, as seleções saem sabendo quem enfrentam na fase de grupos e qual caminho podem percorrer até a final de 25 de julho de 2027, no Maracanã.")
  ),
  P(
    T("A divisão seguiu o ranking feminino da Fifa publicado no mesmo dia 7. O Brasil, anfitrião, ficou no Pote 1 com as sete seleções mais bem colocadas entre as classificadas. Das 32 vagas, 29 já têm dona; as três restantes saem de uma repescagem intercontinental e já estão reservadas no Pote 4.")
  ),

  IMG(coverId, "A taça da Copa do Mundo Feminina diante do Cristo Redentor, no Rio de Janeiro. Foto: Buda Mendes – FIFA/FIFA via Getty Images"),

  BLOCK("statCard", {
    title: "Sorteio final da Copa Feminina 2027",
    subtitle: "Tudo o que você precisa saber",
    imageUrl: "",
    cor: "dourado",
    rows: [
      { label: "Data", value: "Sexta-feira, 11/12/2026" },
      { label: "Horário", value: "13h30 (de Brasília)" },
      { label: "Local", value: "MAM Rio, Rio de Janeiro" },
      { label: "Seleções classificadas", value: "29 de 32" },
      { label: "Grupos", value: "8, de A a H, com 4 seleções" },
      { label: "Posição do Brasil", value: "A1 (já definida)" },
      { label: "Copa do Mundo", value: "24/06 a 25/07/2027" },
    ],
  }),

  H("h2", "Os quatro potes do sorteio"),
  P(
    T("Cada pote tem oito seleções. O Pote 1 junta o Brasil às sete mais bem ranqueadas, o Pote 2 recebe as oito seguintes e o Pote 3, as próximas oito. O Pote 4 ficou com as cinco classificadas restantes e as três vagas da repescagem.")
  ),
  potTable(0),
  potTable(1),
  potTable(2),
  potTable(3),

  H("h2", "Como vai funcionar o sorteio"),
  IMG(drawImgId, "A taça da Copa Feminina em frente ao MAM Rio, onde acontece o sorteio final. Foto: FIFA"),
  P(
    T("O sorteio começa pelo Pote 1, distribuindo uma seleção em cada grupo, de A a H. Depois vêm os potes 2, 3 e 4, nessa ordem. Como o Brasil já ocupa a posição A1, as outras sete cabeças de chave disputam as vagas de B a H.")
  ),
  P(T("As regras que vão moldar os grupos:")),
  UL(
    LI(T("Uma por confederação: ", B), T("sempre que possível, nenhum grupo terá duas seleções da mesma confederação.")),
    LI(T("Exceção europeia: ", B), T("a Uefa tem 11 classificadas e pode chegar a 12 com a repescagem. Por isso, todo grupo terá pelo menos uma europeia e no máximo duas.")),
    LI(T("Caminhos separados: ", B), T("como na Copa masculina de 2026, a chave foi dividida em dois lados até as semifinais. A 1ª e a 2ª colocadas do ranking entre as classificadas caem em lados opostos; o mesmo vale para a 3ª e a 4ª. Se vencerem seus grupos, as duas melhores só podem se cruzar na final."))
  ),
  BLOCK("callout", {
    style: "highlight",
    content: RT(
      P(
        T("O que isso significa para o Brasil: ", B),
        T("a seleção abre o Grupo A e não pega nenhuma rival sul-americana na primeira fase, já que Argentina e Colômbia também são da Conmebol. Em compensação, pode receber até duas europeias.")
      )
    ),
  }),

  H("h2", "As 29 seleções já classificadas"),
  P(
    T("As eliminatórias continentais terminaram na semana passada. Ásia, África, América do Sul, Concacaf, Oceania e Europa preencheram todas as suas vagas diretas. Veja a lista completa e o pote de cada uma:")
  ),
  BLOCK("teamsTable", {
    title: "Classificadas para a Copa do Mundo Feminina 2027 (29 de 32)",
    col1Label: "Seleção",
    col2Label: "Confederação",
    col3Label: "Pote",
    numbered: true,
    note: "Faltam 3 vagas, que serão decididas na repescagem intercontinental, entre fevereiro e março de 2027.",
    rows: qualified,
  }),

  H("h2", "Repescagem: seis seleções brigam pelas últimas três vagas"),
  P(
    T("Gana e África do Sul garantiram no sábado (5), em Rabat, no Marrocos, as duas primeiras posições da fase preliminar e avançaram à fase final da repescagem. Lá, juntam-se a El Salvador e Haiti (Concacaf), Venezuela (Conmebol) e Áustria (Uefa). São três confrontos em jogo único, e quem vencer vai à Copa.")
  ),
  BLOCK("teamsTable", {
    title: "Fase final da repescagem",
    col1Label: "Seleção",
    col2Label: "Confederação",
    col3Label: "No sorteio",
    numbered: false,
    note: "Duas seleções da mesma confederação não podem cair na mesma chave.",
    rows: [
      { name: "Áustria", teamId: "34014", col2: "Uefa", col3: "Cabeça de chave", highlight: false },
      { name: "Venezuela", teamId: "255979", col2: "Conmebol", col3: "Cabeça de chave", highlight: false },
      { name: "Haiti", teamId: "178948", col2: "Concacaf", col3: "Cabeça de chave", highlight: false },
      { name: "África do Sul", teamId: "65336", col2: "CAF", col3: "Pote único", highlight: false },
      { name: "Gana", teamId: "7417", col2: "CAF", col3: "Pote único", highlight: false },
      { name: "El Salvador", teamId: "132932", col2: "Concacaf", col3: "Pote único", highlight: false },
    ],
  }),
  P(
    T("O sorteio da repescagem acontece um dia antes, na "),
    T("quinta-feira, 10 de dezembro, às 11h (de Brasília)", B),
    T(", também no Rio. Áustria, Venezuela e Haiti, as mais bem ranqueadas, são cabeças de chave e ficam em chaves diferentes. África do Sul, Gana e El Salvador vão para um pote único e são sorteadas uma em cada chave. Como El Salvador e Haiti são da Concacaf, as salvadorenhas vão encarar Áustria ou Venezuela.")
  ),
  P(
    T("Os jogos serão disputados na data Fifa de 23 de fevereiro a 6 de março de 2027, em local ainda não confirmado.")
  ),

  H("h2", "As oito cidades-sede da Copa do Mundo Feminina 2027"),
  P(
    T("A Copa vai ocupar oito cidades de quatro regiões do país, todas com estádios que receberam o Mundial masculino de 2014. É a primeira vez que o torneio, em sua décima edição, é disputado na América do Sul.")
  ),
  BLOCK("statCard", {
    title: "Cidades-sede e estádios",
    subtitle: "8 sedes, 64 jogos",
    imageUrl: "",
    cor: "verde",
    rows: VENUES.map(([label, value]) => ({ label, value })),
  }),

  H("h2", "Tabela com estádios e horários sai depois do sorteio"),
  P(
    T("Com os grupos definidos, a Fifa vai publicar a tabela atualizada da Copa, com o estádio e o horário de cada partida. Segundo a entidade, a distribuição dos jogos leva em conta as melhores condições para as seleções e, quando possível, horários que favoreçam torcedores de fusos diferentes.")
  ),
  P(
    T("A publicação da tabela também abre uma nova rodada de venda de ingressos: primeiro uma pré-venda para clientes Visa e, depois, fases para o público geral, só pelo site oficial da Fifa (FIFA.com/tickets).")
  ),
  P(
    T("O Papo de Bola vai acompanhar o sorteio e publicar a tabela completa da Copa Feminina, grupo a grupo, assim que ela sair. Fique de olho na "),
    LK("página da Copa do Mundo Feminina 2027", HUB),
    T(".")
  ),

  BLOCK("faq", {
    title: "Perguntas frequentes",
    firstOpen: true,
    items: [
      {
        question: "Quando é o sorteio da Copa do Mundo Feminina 2027?",
        answer: RT(P(T("Na sexta-feira, 11 de dezembro de 2026, às 13h30 (de Brasília), no Museu de Arte Moderna do Rio de Janeiro."))),
      },
      {
        question: "Onde assistir ao sorteio?",
        answer: RT(P(T("A Fifa transmite o sorteio ao vivo no FIFA.com (em territórios selecionados) e pelos seus parceiros de mídia."))),
      },
      {
        question: "Em que grupo está o Brasil?",
        answer: RT(P(T("No Grupo A. Como país-sede, o Brasil foi colocado no Pote 1 e na posição A1. As adversárias saem dos potes 2, 3 e 4 no sorteio."))),
      },
      {
        question: "Quando começa a Copa do Mundo Feminina 2027?",
        answer: RT(P(T("Em 24 de junho de 2027. A final está marcada para 25 de julho, no Maracanã."))),
      },
      {
        question: "Quantas seleções disputam a Copa?",
        answer: RT(P(T("São 32 seleções em oito grupos de quatro. As duas primeiras de cada grupo avançam às oitavas de final."))),
      },
    ],
  }),

  P(
    T("Com informações da Fifa (", 0),
    LK("potes do sorteio", FIFA_POTES, true),
    T(" e "),
    LK("guia do sorteio final", FIFA_SORTEIO, true),
    T("). Fotos: Buda Mendes – FIFA/FIFA via Getty Images (capa) e FIFA.")
  )
);

const data = {
  title: "Copa do Mundo Feminina 2027: Fifa define os potes do sorteio; veja data, regras e cidades-sede",
  slug: SLUG,
  category: "Copa do Mundo Feminina",
  tags: ["Copa do Mundo Feminina", "Copa do Mundo Feminina 2027", "Seleção Brasileira Feminina", "Sorteio"].map((tag) => ({ tag })),
  author: "Ivan Alves",
  authorProfile: 1,
  cover: coverId,
  excerpt:
    "Brasil abre o Grupo A no Pote 1 com Espanha, Inglaterra, Alemanha, Estados Unidos, Japão, França e Canadá. Sorteio é nesta sexta (11), às 13h30, no MAM Rio. Veja os potes, as regras, as classificadas e as oito sedes.",
  seo: {
    metaTitle: "Sorteio da Copa Feminina 2027: potes, data, horário e sedes",
    metaDescription:
      "Veja os 4 potes do sorteio da Copa do Mundo Feminina 2027, marcado para 11/12 às 13h30 no Rio, as regras, as 29 classificadas, a repescagem e as 8 cidades-sede.",
  },
  publishedDate: new Date().toISOString(),
  _status: "draft",
  content,
};

const found = await payload.find({ collection: "posts", where: { slug: { equals: SLUG } }, limit: 1, draft: true, depth: 0 });
if (found.docs[0]) {
  const r = await payload.update({ collection: "posts", id: found.docs[0].id, draft: true, data });
  log(`OK: post ${r.id} atualizado (rascunho)`);
} else {
  const r = await payload.create({ collection: "posts", draft: true, data });
  log(`OK: post ${r.id} criado (rascunho)`);
}

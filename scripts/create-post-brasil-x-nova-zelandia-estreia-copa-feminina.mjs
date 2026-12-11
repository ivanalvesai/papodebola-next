// Post: estreia do Brasil na Copa do Mundo Feminina 2027 — Brasil x Nova Zelândia, 24/06/2027, Maracanã.
// Grupo definido no sorteio de 11/12/2026 (MAM Rio). Cria/atualiza e PUBLICA (pedido do Ivan).
// Rodar no servidor: bash ~/run-seed-cupons.sh create-post-brasil-x-nova-zelandia-estreia-copa-feminina.mjs
// Imagem: /app/banners/cwc27-maracana.jpg (Wikimedia Commons, Elvis Boaventura, CC BY 3.0).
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
  fields: { id: `b27n${(++bid).toString(16).padStart(20, "0")}`, blockName: "", blockType, ...fields },
});
const IMG = (mediaId, caption) => ({
  type: "upload", version: 3, format: "", relationTo: "media", value: mediaId,
  fields: { alignment: "center", caption },
});

const HUB = "/futebol/copa-do-mundo-feminina";
const POTES = "/futebol/copa-do-mundo-feminina/copa-do-mundo-feminina-2027-potes-sorteio-final";

const { getPayload } = await import("payload");
const config = (await import("@payload-config")).default;
const payload = await getPayload({ config });

const SLUG = "brasil-x-nova-zelandia-estreia-copa-do-mundo-feminina-2027";

async function media(file, alt) {
  const found = await payload.find({ collection: "media", where: { alt: { equals: alt } }, limit: 1, depth: 0 });
  if (found.docs[0]) return found.docs[0].id;
  const m = await payload.create({ collection: "media", filePath: file, data: { alt } });
  log(`media ${m.id} criada (${file})`);
  return m.id;
}
const coverId = await media(
  "/app/banners/cwc27-maracana.jpg",
  "Arquibancadas e gramado do Maracanã, palco de Brasil x Nova Zelândia na abertura da Copa do Mundo Feminina 2027"
);
// foto oficial da Fifa já no acervo (post 618)
const trophy = await payload.find({
  collection: "media",
  where: { alt: { equals: "Taça da Copa do Mundo Feminina com o Cristo Redentor ao fundo, no Rio de Janeiro" } },
  limit: 1, depth: 0,
});
const trophyId = trophy.docs[0]?.id;

const content = RT(
  P(
    T("O sorteio desta sexta-feira (11), no Museu de Arte Moderna do Rio, deu ao Brasil a primeira adversária da Copa do Mundo Feminina de 2027: a "),
    T("Nova Zelândia", B),
    T(". As duas seleções fazem o "),
    T("jogo de abertura do Mundial, no dia 24 de junho de 2027, no Maracanã", B),
    T(", no Rio de Janeiro. É a primeira vez que a Copa feminina é disputada na América do Sul, e o pontapé inicial será dado pela anfitriã.")
  ),
  P(
    T("O Brasil já sabia que estrearia no Maracanã desde que a Fifa montou a tabela por sedes, com a seleção na posição A1. Faltava o nome do outro lado do campo. As neozelandesas, as Football Ferns, vieram do Pote 3 e caíram no Grupo A, na posição A2. A Coreia do Norte ficou com a A3. A quarta vaga, A4, é da vencedora de Áustria x El Salvador, confronto da repescagem intercontinental que ainda vai ser disputado.")
  ),

  BLOCK("statCard", {
    title: "Brasil x Nova Zelândia",
    subtitle: "Abertura da Copa do Mundo Feminina 2027",
    imageUrl: "",
    cor: "dourado",
    rows: [
      { label: "Data", value: "Quinta-feira, 24/06/2027" },
      { label: "Estádio", value: "Maracanã, Rio de Janeiro" },
      { label: "Fase", value: "1ª rodada do Grupo A" },
      { label: "Horário", value: "A confirmar pela Fifa" },
      { label: "Ingressos", value: "Só pelo FIFA.com/tickets" },
    ],
  }),

  BLOCK("teamsTable", {
    title: "Grupo A da Copa do Mundo Feminina 2027",
    col1Label: "Seleção",
    col2Label: "Confederação",
    col3Label: "Posição",
    numbered: false,
    note: "Ordem conforme o sorteio de 11/12/2026, no MAM Rio. A4 sai de Áustria x El Salvador, na repescagem (jogo previsto para 23/02/2027).",
    rows: [
      { name: "Brasil", teamId: "7411", col2: "Conmebol", col3: "A1 (Pote 1)", highlight: true },
      { name: "Nova Zelândia", teamId: "7419", col2: "OFC", col3: "A2 (Pote 3)", highlight: false },
      { name: "Coreia do Norte", teamId: "7421", col2: "AFC", col3: "A3 (Pote 2)", highlight: false },
      { name: "Áustria ou El Salvador", teamId: "", col2: "Uefa / Concacaf", col3: "A4 (Pote 4)", highlight: false },
    ],
  }),

  H("h2", "Quem é a Nova Zelândia"),
  P(
    T("A Nova Zelândia é a força dominante da Oceania no futebol feminino e garantiu a vaga pelas eliminatórias da OFC. Em 2027, chega à sua sétima Copa do Mundo: esteve em 1991, 2007, 2011, 2015, 2019 e 2023.")
  ),
  P(
    T("Por muito tempo, a seleção carregou um incômodo: nunca tinha vencido um jogo de Copa. A escrita caiu justamente numa estreia, a de 2023, quando as Football Ferns, como coanfitriãs ao lado da Austrália, bateram a Noruega por 1 a 0 no Eden Park, em Auckland. Mesmo com a vitória, a equipe parou na fase de grupos.")
  ),
  P(
    T("É um time que costuma jogar fechado, com bom porte físico e força na bola parada. Contra seleções de mais posse, como o Brasil, a tendência é marcar em bloco baixo e apostar no contra-ataque.")
  ),

  H("h2", "O histórico do confronto"),
  P(
    T("Brasil e Nova Zelândia já se cruzaram em Copa do Mundo. Na China, em 2007, as brasileiras golearam por 5 a 0 na fase de grupos, a caminho do vice-campeonato, o melhor resultado da seleção em Mundiais. Cinco anos depois, nos Jogos Olímpicos de Londres 2012, as duas voltaram a se encontrar na primeira fase, e o Brasil venceu por 1 a 0.")
  ),
  P(
    T("Em amistosos, porém, as neozelandesas já levaram a melhor algumas vezes. O retrospecto é favorável ao Brasil, mas não é de passeio.")
  ),

  H("h2", "Por que a estreia pesa tanto"),
  ...(trophyId ? [IMG(trophyId, "A taça da Copa do Mundo Feminina diante do Cristo Redentor, no Rio. Foto: Buda Mendes – FIFA/FIFA via Getty Images")] : []),
  P(
    T("Abrir a Copa em casa, num Maracanã cheio, é o tipo de jogo que pode embalar uma campanha. Num grupo de quatro em que as duas primeiras avançam às oitavas, começar com vitória diante da adversária do Pote 3 deixa o Brasil mais perto da classificação antes de encarar a Coreia do Norte, a adversária do Pote 2, cinco dias depois em São Paulo.")
  ),
  P(
    T("O Brasil nunca ganhou a Copa do Mundo feminina. O melhor resultado é o vice de 2007, e a eliminação na fase de grupos de 2023, na Austrália, ainda está fresca. Jogar em casa é a grande chance de mudar essa história.")
  ),

  H("h2", "Os outros jogos do Brasil no Grupo A"),
  UL(
    LI(T("1ª rodada: ", B), T("Brasil x Nova Zelândia, 24/06, Maracanã (Rio de Janeiro)")),
    LI(T("2ª rodada: ", B), T("Brasil x Coreia do Norte, terça-feira, 29/06, Neo Química Arena (São Paulo)")),
    LI(T("3ª rodada: ", B), T("Áustria ou El Salvador x Brasil, domingo, 04/07, Mané Garrincha (Brasília)"))
  ),
  P(
    T("A última adversária do Brasil na primeira fase ainda não tem nome. Áustria e El Salvador se enfrentam em jogo único na repescagem intercontinental, previsto para 23 de fevereiro de 2027, às 17h (de Brasília), em sede centralizada que a Fifa ainda vai confirmar. Nenhuma das duas jamais disputou uma Copa do Mundo feminina. Quem vencer entra no Grupo A e fecha a fase de grupos contra o Brasil em Brasília.")
  ),
  P(
    T("A Fifa vai divulgar a tabela completa, com o horário de cada partida, depois do sorteio. O Papo de Bola atualiza esta página assim que os horários saírem.")
  ),
  P(
    T("Veja também como ficaram os "),
    LK("potes do sorteio", POTES),
    T(" e acompanhe tudo na "),
    LK("página da Copa do Mundo Feminina 2027", HUB),
    T(".")
  ),

  BLOCK("faq", {
    title: "Perguntas frequentes",
    firstOpen: true,
    items: [
      {
        question: "Quando é o primeiro jogo do Brasil na Copa do Mundo Feminina 2027?",
        answer: RT(P(T("Na quinta-feira, 24 de junho de 2027, contra a Nova Zelândia, no Maracanã. É o jogo de abertura da Copa."))),
      },
      {
        question: "Em que grupo está o Brasil?",
        answer: RT(P(T("No Grupo A, como cabeça de chave (A1), com Nova Zelândia (A2), Coreia do Norte (A3) e a vencedora de Áustria x El Salvador (A4), da repescagem."))),
      },
      {
        question: "Qual o horário de Brasil x Nova Zelândia?",
        answer: RT(P(T("A Fifa ainda vai confirmar o horário na tabela detalhada, que sai depois do sorteio."))),
      },
      {
        question: "Brasil e Nova Zelândia já se enfrentaram em Copa do Mundo?",
        answer: RT(P(T("Sim. Na Copa de 2007, na China, o Brasil venceu por 5 a 0 na fase de grupos."))),
      },
    ],
  }),

  P(
    T("Foto de capa: Elvis Boaventura / Wikimedia Commons (CC BY 3.0). Foto da taça: Buda Mendes – FIFA/FIFA via Getty Images.")
  )
);

const data = {
  title: "Brasil x Nova Zelândia abre a Copa do Mundo Feminina 2027 no Maracanã, em 24 de junho",
  slug: SLUG,
  category: "Copa do Mundo Feminina",
  tags: ["Copa do Mundo Feminina", "Copa do Mundo Feminina 2027", "Seleção Brasileira Feminina", "Nova Zelândia", "Sorteio"].map((tag) => ({ tag })),
  author: "Ivan Alves",
  authorProfile: 1,
  cover: coverId,
  excerpt:
    "Sorteio no MAM Rio definiu a Nova Zelândia como primeira adversária do Brasil. A partida abre a Copa do Mundo Feminina em 24 de junho de 2027, no Maracanã.",
  seo: {
    metaTitle: "Brasil x Nova Zelândia: estreia na Copa Feminina 2027",
    metaDescription:
      "Brasil estreia contra a Nova Zelândia em 24/06/2027, no Maracanã, na abertura da Copa do Mundo Feminina. Veja o Grupo A, o histórico e os próximos jogos.",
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

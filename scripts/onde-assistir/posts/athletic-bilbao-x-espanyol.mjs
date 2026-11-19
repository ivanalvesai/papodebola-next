// Athletic Bilbao x Espanyol — La Liga 2026/27, 13ª rodada, sexta 20/11/2026 17h (21h na Espanha). Jogo 16421112.
// Autor: Ivan Alves (1). Canal: Disney+ = FONTE ÚNICA (guia de transmissão do Athletic, athletic-club.eus, 17/11) → canalConfirmado:false.
// Árbitro: escala não saiu até a madrugada de 19/11 (omitido).
// Fontes: athletic-club.eus (horário/ingressos), La Grada (previa J13, bajas do Athletic, Sarabia), FútbolFantasy e Bilbao Hiria
// (parte médico de Vivian, Paredes, Guruzeta, Egiluz, Sannadi, internacionais), COPE, El Desmarque e pericos.es
// (Calatrava, Kike García, Edu Expósito), Jornada Perfecta (alineaciones probables J13: Yeray por Vivian, Javi Hernández x Calatrava),
// Comuniate (Rayo x Athletic suspenso, retomada em 9/12), LaLiga.com e Kirolakeitb (confrontos 2025/26), Kirolakeitb/VAVEL (Terzić).
import { B, P } from "../lexical.mjs";
import { watchPostV2, SEX20 } from "../template-v2.mjs";

export const opts = {
  comp: "laliga", data: SEX20, matchId: 16421112, authorId: 1, A: "Athletic Bilbao", Bn: "Espanyol", hora: "17h",
  canal: "Disney+", canalConfirmado: false,
  canalLongo: "Disney+ (streaming), segundo a programação divulgada; confirme perto do jogo",
  canalCapaAlt: "no Disney+",
  competicaoLinha: "La Liga 2026/27, 13ª rodada",
  localCurto: "San Mamés, em Bilbao (Espanha)",
  ondeFrase: "no San Mamés, em Bilbao, no País Basco (Espanha)",
  // Dani Vivian (lesão no sóleo, parte médico do clube) sai; Yeray Álvarez é o substituto natural ao lado de Laporte.
  swapHome: [["Dani Vivian", { name: "Yeray Álvarez", number: "5", id: "807648" }]],
  // Álex Calatrava rompeu o ligamento cruzado (comunicado do clube, 18/11); Javi Hernández é quem disputava a vaga com ele.
  swapAway: [["Álex Calatrava", { name: "Javi Hernández", number: "28", id: "1514913" }]],
  lead: P("O ", B("Athletic Bilbao"), " recebe o ", B("Espanyol"), " nesta sexta-feira (20/11), às ", B("17h (de Brasília)"), ", no San Mamés, na abertura da 13ª rodada de ", B("La Liga"), ". Segundo a programação divulgada, o jogo passa no ", B("Disney+"), "; confirme perto do jogo. O time de Edin Terzić, sétimo colocado, quer encostar no pelotão que briga por vaga europeia. O Espanyol, 13º, faz o primeiro jogo fora de casa com o técnico Eder Sarabia e tenta abrir distância da zona de rebaixamento, que está a dois pontos."),
  comoChegam: [
    "O Athletic vive a primeira temporada sem Ernesto Valverde, substituído pelo alemão Edin Terzić, ex-Borussia Dortmund. O começo foi ruim: derrota por 3 a 1 para o Sevilla, em casa, na estreia, e 2 a 0 para o Barcelona no Camp Nou. O time reagiu com vitórias sobre Celta (2 a 0, fora) e Atlético de Madrid (3 a 0, no San Mamés), emendou três empates e perdeu por 3 a 1 para o Levante em 21 de outubro, no jogo atrasado da 6ª rodada. Desde então, são três partidas sem derrota: 4 a 0 no Getafe, 2 a 1 no clássico basco contra a Real Sociedad e 1 a 1 com o Osasuna, em Pamplona, no último compromisso antes da Data Fifa. Como mandante, o time soma três vitórias, dois empates e uma derrota, com 11 gols marcados e cinco sofridos.",
    "O Athletic tem 16 pontos em 11 jogos, um a menos que quase todos os rivais. A partida da 8ª rodada contra o Rayo Vallecano foi suspensa no intervalo, ainda 0 a 0, por incidentes na arquibancada de Vallecas, e os 45 minutos restantes estão marcados para 9 de dezembro.",
    "O Espanyol trocou de comando no fim de outubro. Eder Sarabia, ex-auxiliar de Quique Setién no Barcelona, estreou no 0 a 0 com o Deportivo, em casa, no dia 7, e passou o time para uma linha de três zagueiros, com mais posse de bola. A campanha tem três vitórias, três empates e seis derrotas, com 13 gols marcados e 14 sofridos em 12 jogos. Depois do 3 a 0 no Levante na estreia, o time só venceu mais duas vezes: 2 a 0 no Osasuna, em Pamplona, e 1 a 0 no Villarreal, fora de casa, em 30 de outubro. Na pausa, Sarabia levou o elenco para um período de treinos em La Garrotxa, com amistoso contra o Inter Club d'Escaldes, em que Marcos Fernández marcou três gols.",
  ],
  cardTitulo: "Situação em La Liga", cardSub: "Antes da 13ª rodada",
  extraRows: [
    ["Líder", "Barcelona, 33 pontos"],
    ["Zona de rebaixamento", "Elche (18º), 10 pontos"],
    ["Em 2025/26", "Athletic 1 x 2 Espanyol e Espanyol 2 x 0 Athletic"],
  ],
  tabela: [5, 18], tabelaTitulo: "Classificação de La Liga (5º ao 18º)",
  emJogo: [
    "Como o jogo abre a rodada, o Athletic pode dormir na sexta em sexto lugar. Uma vitória leva o time a 19 pontos, um acima do Sevilla (18), e o deixa a três da Real Sociedad, quinta colocada com 22. Os rivais só entram em campo no fim de semana, e o Athletic ainda tem os 45 minutos contra o Rayo para disputar. Um tropeço em casa mantém o time no meio da tabela, com Villarreal e Deportivo, ambos com 15 pontos, logo atrás.",
    "Para o Espanyol, a conta olha para baixo. Com 12 pontos, divide a pontuação com Rayo, Getafe e Osasuna e tem dois de vantagem sobre o Elche, primeiro time da zona de rebaixamento. Se vencer em Bilbao, chega a 15 e alcança Villarreal e Deportivo. Se perder, pode ser ultrapassado pelo Elche já no fim de semana, caso o adversário vença, e ver o Valencia (19º, 9 pontos) se aproximar.",
    "O retrospecto recente favorece os catalães. Na temporada passada, o Espanyol venceu os dois jogos: 2 a 1 no San Mamés, em 22 de dezembro de 2025, de virada, com gols de Carlos Romero e Pere Milla depois de Berenguer abrir o placar, e 2 a 0 em Cornellà, em maio de 2026, com Pere Milla e Kike García. Pere Milla segue como titular no ataque de Sarabia. \"Temos argumentos de sobra para ganhar lá em San Mamés\", disse o técnico do Espanyol nesta semana.",
  ],
  desfalques: [
    P(B("Athletic Bilbao: "), "a defesa preocupa Terzić. Dani Vivian, titular nos três últimos jogos ao lado de Laporte, tem lesão moderada no músculo sóleo da perna esquerda, segundo o parte médico do clube, e está fora; ele já tinha sido cortado da seleção basca. Aitor Paredes sentiu desconforto muscular, treinou separado do grupo no início da semana e é dúvida. Gorka Guruzeta e Unai Egiluz se recuperam de ruptura do ligamento cruzado, e Maroan Sannadi trata lesão na posterior da coxa. Yeray Álvarez, que treinou normalmente, deve formar a dupla de zaga com Laporte, que voltou da seleção espanhola depois de jogar contra a Inglaterra. Nico Williams, também convocado pela Espanha, treinou sem restrições na terça-feira (17/11)."),
    P(B("Espanyol: "), "o meia-atacante Álex Calatrava rompeu o ligamento cruzado anterior do joelho esquerdo no treino de quarta-feira (18/11), e o clube informou que ele passará por cirurgia nos próximos dias; a temporada dele acabou. O centroavante Kike García, com lesão no bíceps femoral desde o meio do ano, também segue fora. A boa notícia para Sarabia é Edu Expósito, recuperado e cotado para começar jogando."),
  ],
  lineupNote: "Os técnicos só confirmam os titulares perto do jogo. Os campinhos abaixo partem da última formação de cada time na liga, em 7 de novembro, com duas mudanças forçadas: no Athletic, Yeray Álvarez entra no lugar de Dani Vivian, lesionado; no Espanyol, Javi Hernández ocupa a vaga de Álex Calatrava, que rompeu o ligamento do joelho. A lista oficial sai cerca de uma hora antes da bola rolar.",
  provHome: "Unai Simón; Hugo Rincón, Yeray Álvarez, Laporte e Yuri Berchiche; Peio Canales e Beñat Gerenabarrena; Berenguer, Robert Navarro e Nico Williams; Iñaki Williams (Ruiz de Galarreta disputa a vaga com Gerenabarrena, e Sancet briga com Robert Navarro; se Paredes não tiver condições, o jovem Iker Monreal, do time B, é a alternativa para a zaga)",
  provAway: "Fortuño; El Hilali, Cabrera e Hartman; Dolan, Edu Expósito, Pol Lozano e Alejandro Santiago; Javi Hernández; Pere Milla e Roberto Fernández (Unai Núñez disputa a vaga de Hartman no lado esquerdo da zaga, e Bryan Zaragoza é opção pelos lados)",
  local: [
    "O jogo é no San Mamés, em Bilbao, às 21h no horário local. É o sétimo jogo do Athletic em casa nesta edição de La Liga; o único revés diante da torcida foi na estreia, contra o Sevilla.",
    "A arbitragem ainda não havia sido divulgada pelo Comitê Técnico de Árbitros até a publicação deste guia.",
  ],
  faqCanal: "Segundo a programação divulgada, a partida passa no Disney+, no streaming, às 17h de Brasília. Como só um guia confirmou o canal até agora, confirme perto do jogo.",
  faqExtra: [
    ["Quem venceu o último Athletic Bilbao x Espanyol?", "O Espanyol. Na temporada 2025/26, ganhou os dois jogos: 2 a 1 no San Mamés, em dezembro de 2025, e 2 a 0 em Cornellà, em maio de 2026."],
    ["Quem são os técnicos de Athletic Bilbao e Espanyol?", "O Athletic é dirigido pelo alemão Edin Terzić, que substituiu Ernesto Valverde nesta temporada. O Espanyol é comandado por Eder Sarabia, contratado no fim de outubro."],
  ],
  excerpt: "Athletic Bilbao e Espanyol se enfrentam às 17h desta sexta-feira (20/11), no San Mamés, pela 13ª rodada de La Liga. Veja onde assistir, desfalques e prováveis escalações.",
  metaDescription: "Saiba onde assistir a Athletic Bilbao x Espanyol nesta sexta (20/11), às 17h, no San Mamés, por La Liga. Transmissão, desfalques e escalações prováveis.",
};
export default (ctx) => watchPostV2(opts, ctx);

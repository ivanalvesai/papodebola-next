// Bayern de Munique x Colônia — Bundesliga 2026/27, 10ª rodada, sexta 20/11/2026 16h30 (20h30 na Alemanha). Jogo 16434097.
// Autor: Lucas Lima (2). SporTV (horabrasil.com.br 18/11, Portal da TV, grade do guiadetv.com).
// Fontes: DFB Datencenter e fc.de (data, hora, Allianz Arena, René Wagner), ig-schiedsrichter.de e ogol.com.br (escala de Robin Braun),
// Sky Sport e Sportschau/BR (volta de Kompany, Neuer, Davies, Musiala, Díaz, Saibari, Gnabry), ESPN e khelnow (desfalques dos dois
// lados), ran.de (último confronto, 5 a 1), Goal (3 a 1 em Colônia, janeiro), fussballtransfers e 90min (especulação sobre Wagner).
import { B, P } from "../lexical.mjs";
import { watchPostV2, SEX20 } from "../template-v2.mjs";

export const opts = {
  comp: "bundesliga", data: SEX20, matchId: 16434097, authorId: 2, A: "Bayern de Munique", Bn: "Colônia", hora: "16h30",
  canal: "SporTV", canalLongo: "SporTV (TV por assinatura)", canalCapaAlt: "no SporTV",
  competicaoLinha: "Bundesliga 2026/27, 10ª rodada",
  localCurto: "Allianz Arena, em Munique (Alemanha)",
  ondeFrase: "na Allianz Arena, em Munique, na Alemanha",
  arbitro: "Robin Braun; VAR: Nicolas Winter",
  // Neuer machucou o pé contra o Mainz (saiu no intervalo) e desfalca o time por algumas semanas; Urbig, que entrou no lugar dele, assume o gol.
  swapHome: [
    ["Manuel Neuer", { name: "Jonas Urbig", number: "40", id: "1130647" }],
  ],
  lead: P("O ", B("Bayern de Munique"), " recebe o ", B("Colônia"), " nesta sexta-feira (20/11), às ", B("16h30 (de Brasília)"), ", na Allianz Arena, na abertura da 10ª rodada da ", B("Bundesliga"), ". A transmissão no Brasil é do ", B("SporTV"), ", na TV por assinatura. O líder volta da pausa de seleções com o técnico Vincent Kompany de novo no banco, depois de quatro semanas afastado, e sem o goleiro Manuel Neuer. O Colônia, 15º colocado, está a dois pontos da zona de rebaixamento."),
  comoChegam: [
    "O Bayern é um dos dois invictos da Bundesliga, ao lado do Borussia Dortmund. São seis vitórias e três empates em nove rodadas, com o melhor ataque do campeonato (29 gols) e a segunda melhor defesa (9 sofridos, atrás dos 7 do Dortmund). Em casa, ganhou de Stuttgart (5 a 1), Union Berlin (7 a 0) e RB Leipzig (6 a 1) e só empatou com o Dortmund, por 2 a 2, em 31 de outubro. No último jogo antes da pausa, venceu o Mainz por 2 a 1 fora de casa, com gols de Joshua Kimmich e Lennart Karl. Foi nesse jogo que Neuer sentiu o pé e deu lugar a Jonas Urbig no intervalo.",
    "As últimas semanas foram atípicas em Munique. Kompany passou mal durante um treino da equipe B em 23 de outubro, foi levado ao hospital e recebeu o diagnóstico de uma irritação nas meninges. O auxiliar Aaron Danks comandou o time nos cinco jogos seguintes, com quatro vitórias e um empate. O presidente-executivo Jan-Christian Dreesen confirmou a volta do belga para esta sexta, e Kompany já dirigiu os treinos da semana.",
    "O Colônia de René Wagner não vence há quatro rodadas e marcou só dois gols nesse período: perdeu para o Eintracht Frankfurt (1 a 0), empatou com o Schalke (0 a 0) e com o Union Berlin (1 a 1) e caiu diante do Bayer Leverkusen por 2 a 1, em casa, no dia 8. A última vitória foi o 2 a 1 sobre o Borussia Mönchengladbach, em 11 de outubro. Fora de casa, o time ainda não ganhou: são três derrotas e um empate em quatro jogos.",
  ],
  cardTitulo: "Situação na Bundesliga", cardSub: "Antes da 10ª rodada",
  extraRows: [["Outro invicto", "Borussia Dortmund, 21 pontos, saldo +9"], ["Último confronto", "Bayern 5 x 1 Colônia, em 16/05/2026, na Allianz Arena"]],
  tabela: [1, 18], tabelaTitulo: "Classificação da Bundesliga",
  emJogo: [
    "Bayern e Dortmund têm 21 pontos, e o time de Munique lidera pelo saldo (+20 contra +9). Como o jogo abre a rodada, uma vitória põe o Bayern três pontos à frente por pelo menos um dia. O Dortmund só entra em campo no sábado (21/11), contra o Borussia Mönchengladbach, fora de casa. Freiburg (19 pontos) e RB Leipzig (18), terceiro e quarto colocados, também jogam no sábado.",
    "Para o Colônia, a conta olha para baixo. O time tem 9 pontos, os mesmos do Augsburg, e só dois a mais que o Union Berlin, 16º e hoje na zona do playoff de rebaixamento. Se perder em Munique e o Union vencer o RB Leipzig no sábado, o Colônia cai para o 16º lugar. O Schalke, 17º com 6 pontos, recebe o Stuttgart e também pode alcançá-lo. Na quarta-feira (18/11), Wagner respondeu na entrevista coletiva a especulações sobre um possível substituto e disse não sentir pressão interna. O próximo compromisso do Colônia é contra o Elversberg, em casa, no dia 28.",
    "O retrospecto recente é todo do Bayern. Na temporada passada, venceu os dois jogos da Bundesliga: 3 a 1 em Colônia, em janeiro, e 5 a 1 em Munique, na última rodada, em 16 de maio.",
  ],
  desfalques: [
    P(B("Bayern de Munique: "), "Manuel Neuer, com lesão no pé, fica fora por algumas semanas, e Jonas Urbig deve começar no gol. Alphonso Davies, que entrou contra o Mainz, voltou a sentir a musculatura com a seleção do Canadá, saiu aos seis minutos de jogo e é desfalque. Serge Gnabry, recuperando-se de uma lesão muscular, ainda treina separado. Luis Díaz também trata uma lesão muscular e não deve ser relacionado, e Ismael Saibari, com lesão no tornozelo, só deve voltar em 2027. A boa notícia é Jamal Musiala: recuperado de lesão na coxa, ele voltou a treinar com o grupo, e Dreesen afirmou que o meia joga na sexta."),
    P(B("Colônia: "), "o departamento médico segue cheio. Ellyes Skhiri (tornozelo) deve ficar fora até o início de 2027, Thijs Dallinga (ligamento cruzado) também tem longa recuperação, e Timo Hübers, Rav van den Berg e Imad Rondić continuam em tratamento. Ragnar Ache, com dores na coxa, é dúvida. Nenhum deles começou o jogo contra o Leverkusen. Wagner iniciou a preparação no domingo (15/11) sem os jogadores que estavam nas seleções e completou o treino com quatro garotos da base."),
  ],
  provHome: "Urbig; Laimer, Upamecano, Tah e Stanišić; Kimmich e Pavlović; Olise, Lennart Karl e Nathaniel Brown; Harry Kane (Musiala pode ganhar a vaga de Karl ou entrar no decorrer do jogo)",
  provAway: "Schwäbe; Schmied, Simpson-Pusey e Krauß; Sebulonsen, Maina, Okon-Engstler, Mikey Moore e Sosa; Bülter e Said El Mala (Ísak Bergmann Jóhannesson disputa lugar no meio-campo)",
  local: [
    "O árbitro é Robin Braun, de 29 anos, que chegou ao quadro da Bundesliga na temporada passada. Os assistentes são Lasse Koslowski e Asmir Osmanagic, o quarto árbitro é Timo Gansloweit, e o VAR fica com Nicolas Winter e Henrik Bramlage.",
    "A partida é na Allianz Arena, em Munique, onde o Bayern marcou 20 gols e sofreu 4 em quatro jogos nesta Bundesliga. Na Alemanha, a bola rola às 20h30 no horário local, quatro horas à frente de Brasília.",
  ],
  faqCanal: "O jogo passa no SporTV, na TV por assinatura, às 16h30 de Brasília. Não há transmissão na TV aberta.",
  faqExtra: [
    ["Kompany volta ao banco do Bayern contra o Colônia?", "Sim. O técnico estava afastado desde 23 de outubro, quando passou mal num treino e foi diagnosticado com uma irritação nas meninges. A volta foi confirmada pelo presidente-executivo do clube, Jan-Christian Dreesen."],
    ["Neuer joga contra o Colônia?", "Não. O goleiro machucou o pé contra o Mainz, saiu no intervalo e deve desfalcar o Bayern por algumas semanas. Jonas Urbig é o substituto."],
  ],
  excerpt: "Bayern de Munique e Colônia abrem a 10ª rodada da Bundesliga às 16h30 desta sexta-feira (20/11), na Allianz Arena. Veja onde assistir, desfalques e prováveis escalações.",
  metaDescription: "Saiba onde assistir a Bayern de Munique x Colônia nesta sexta (20/11), às 16h30, pela Bundesliga. Transmissão do SporTV, desfalques e escalações.",
};
export default (ctx) => watchPostV2(opts, ctx);

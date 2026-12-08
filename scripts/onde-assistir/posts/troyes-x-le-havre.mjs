// Troyes x Le Havre — Ligue 1 2026/27, 11ª rodada, sexta 20/11/2026 16h45 (20h45 na França). Jogo 16311019.
// Autor: Ivan Alves (1). CazéTV (agendacazetv.com, Live Soccer TV, Sport Flash; direitos até 2026/27: Terra, Sportcal).
// Horário e estádio: programa da LFP reproduzido pelo Ouest-France/Made in Foot e site do HAC (20h45, Stade de l'Aube).
// Árbitro: Eurofootnews e Antichambre (Jérémie Pignard; VAR Mathieu Vernice e Antoine Valnet).
// Fontes: ICI Normandie e Tendance Ouest (Ismaël, retorno de Seko, Pembélé fora), WhoScored e Sports Mole (desfalques),
// Ouest-France e Get Football News France (saída de Digard, Roussier e Demba Ba; interino Jaïr Karam), hac.football.
import { B, P } from "../lexical.mjs";
import { watchPostV2, SEX20 } from "../template-v2.mjs";

export const opts = {
  comp: "ligue1", data: SEX20, matchId: 16311019, authorId: 1, A: "Troyes", Bn: "Le Havre", hora: "16h45",
  canal: "CazéTV", canalLongo: "CazéTV (YouTube, sem custo)", canalCapaAlt: "na CazéTV",
  competicaoLinha: "Ligue 1 2026/27, 11ª rodada",
  localCurto: "Stade de l'Aube, em Troyes (França)",
  ondeFrase: "no Stade de l'Aube, em Troyes, no nordeste da França",
  arbitro: "Jérémie Pignard; VAR: Mathieu Vernice e Antoine Valnet",
  lead: P("O ", B("Troyes"), " recebe o ", B("Le Havre"), " nesta sexta-feira (20/11), às ", B("16h45 (de Brasília)"), ", no Stade de l'Aube, na abertura da 11ª rodada da ", B("Ligue 1"), ". A transmissão no Brasil é da ", B("CazéTV"), ", no YouTube. É o encontro dos dois últimos colocados do Campeonato Francês na volta da pausa para a Data Fifa, e marca a estreia de Valérien Ismaël no comando do Le Havre, único time da liga que ainda não venceu na temporada."),
  comoChegam: [
    "O Troyes voltou à elite nesta temporada, ao lado do Le Mans, e sofreu para se adaptar. Depois de um começo razoável, com empate por 0 a 0 com o Paris FC e vitória por 2 a 1 sobre o Lorient fora de casa, o time do técnico Stéphane Dumont perdeu cinco jogos seguidos, entre eles a derrota por 6 a 2 para o Strasbourg no Stade de l'Aube. A reação veio no fim de outubro: 0 a 0 com o Toulouse fora e 2 a 0 no Le Mans, com gols de Ismaël Boura e Mouhamed Diop. Na última rodada, perdeu por 1 a 0 para o PSG, no Parque dos Príncipes, com gol de Ilya Zabarnyi. O ataque é o mais fraco da liga, com sete gols em dez jogos, cada um marcado por um jogador diferente. Em casa, o Troyes soma uma vitória, um empate e três derrotas.",
    "O Le Havre chega em crise. São dois empates e oito derrotas, seis delas seguidas, e 22 gols sofridos. Depois da goleada por 5 a 1 para o PSG, em 30 de outubro, a diretoria demitiu o técnico Didier Digard; o presidente Jean-Michel Roussier e o diretor esportivo Demba Ba também deixaram o clube. Com o diretor da base, Jaïr Karam, como interino, o time perdeu por 2 a 0 para o Lorient em casa, em 8 de novembro. Na pausa, o clube contratou Valérien Ismaël, de 51 anos, ex-técnico de Barnsley e West Bromwich, na Inglaterra, com contrato até o fim da temporada. Fora de casa, o Le Havre fez um ponto em quatro jogos, no 1 a 1 com o Lyon, na 2ª rodada. O artilheiro é o atacante Josh Maja, com quatro gols.",
  ],
  cardTitulo: "Situação na Ligue 1", cardSub: "Antes da 11ª rodada",
  extraRows: [["Zona de rebaixamento", "17º e 18º caem direto; o 16º disputa o playoff com um time da Ligue 2"], ["Distância", "Le Havre está 6 pontos atrás de Troyes, Angers e Le Mans"]],
  tabela: [13, 18], tabelaTitulo: "Classificação da Ligue 1 (13º ao 18º)",
  emJogo: [
    "O Troyes divide os 8 pontos com Le Mans e Angers e fica em 17º, atrás dos dois nos critérios de desempate. Como o jogo abre a rodada, uma vitória leva o time a 11 pontos e o coloca, ao menos até sábado, em 13º, à frente de Strasbourg e Auxerre, que têm 10. Um empate leva o Troyes a 9 pontos e o tira provisoriamente da zona de rebaixamento direto. Le Mans visita o Marseille e o Angers vai ao Paris FC no fim de semana.",
    "Para o Le Havre, a conta é de recuperação. O time está a seis pontos do 16º colocado e, mesmo vencendo, continua em último, com 5 pontos. Ismaël tratou o desafio sem rodeios na apresentação, na quarta-feira (18/11): \"Restam 24 jogos e 72 pontos\", disse, e acrescentou que o objetivo é manter o Le Havre na Ligue 1 no ano que vem. Uma derrota em Troyes abriria nove pontos para o adversário direto, com a próxima rodada em casa contra o Strasbourg.",
    "Depois desta sexta, o Troyes visita o Nice e o Le Havre recebe o Strasbourg, na 12ª rodada. Os dois ainda não se enfrentaram nesta Ligue 1; o returno está marcado para abril, no Stade Océane, pela 26ª rodada.",
  ],
  desfalques: [
    P(B("Troyes: "), "o clube não divulgou lista de desfalques. A imprensa francesa aponta Anis Ouzenadji, com lesão no tornozelo, e Yacouba Koné, com dores no joelho, como baixas prováveis; nenhum dos dois começou o último jogo. A tendência é que Dumont repita a base que perdeu para o PSG."),
    P(B("Le Havre: "), "o zagueiro japonês Ayumu Seko volta depois de cumprir suspensão e é opção para a linha de três defensores. O lateral Timothée Pembélé, com dores na virilha, segue fora. O goleiro Lionel Mpasi e o atacante Félix Mambimbi tratam rupturas no tendão de Aquiles, e o zagueiro Stephan Zagadou se recupera de lesão no ligamento cruzado. O lateral Elias Jelert e o meia Rassoul Ndiaye, capitão do time, aparecem como dúvidas."),
  ],
  lineupNote: "Os técnicos só confirmam os titulares perto do jogo. Os campinhos abaixo repetem a última formação usada por cada time na Ligue 1, antes da Data Fifa; no Le Havre, a estreia de Valérien Ismaël pode trazer mudanças. A lista oficial sai cerca de uma hora antes da bola rolar.",
  provHome: "Hillel Konaté; Lucas Maronnier, Adrien Monfray, Michel Diaz e Ismaël Boura; Merwan Ifnaoui, Antoine Mille, Karim Dermane, Mouhamed Diop e Kandet Diawara; Renaud Ripart (Jérémy Le Douaron e Timothé Nkada, que já marcaram na temporada, disputam vaga no ataque)",
  provAway: "Arnaud Bodart; Vincent Sasso, Ahmed Touba e Enzo Koffi; Djibril Ouziad, Simon Ebonog, Junior Mwanga e Ally Samatta; Rayan Fofana e Kaito Mizuta; Josh Maja (Ayumu Seko, de volta da suspensão, pode entrar na zaga, e Amir Richardson briga por vaga no meio-campo)",
  local: [
    "A LFP escalou Jérémie Pignard para apitar o jogo. Os assistentes são Aurélien Drouet e Hicham Zakrani, o quarto árbitro é Jean-Guillaume Dasque, e o VAR fica com Mathieu Vernice e Antoine Valnet.",
    "A partida é no Stade de l'Aube, em Troyes, às 20h45 no horário local, quatro horas à frente de Brasília. Na França, o jogo passa no Ligue 1+.",
  ],
  faqCanal: "A partida passa na CazéTV, no YouTube, às 16h45 de Brasília. A CazéTV tem os direitos da Ligue 1 no Brasil até o fim da temporada 2026/27.",
  faqExtra: [
    ["Quem é o técnico do Le Havre?", "Valérien Ismaël, contratado em novembro até o fim da temporada para substituir Didier Digard, demitido depois da derrota por 5 a 1 para o PSG. O jogo em Troyes é a estreia dele."],
    ["O Le Havre já venceu na Ligue 1 2026/27?", "Não. Em dez rodadas, o Le Havre empatou duas vezes, com Lyon e Angers, e perdeu oito. É o lanterna, com 2 pontos."],
  ],
  excerpt: "Troyes e Le Havre abrem a 11ª rodada da Ligue 1 às 16h45 desta sexta (20/11), no Stade de l'Aube. Veja onde assistir, desfalques e prováveis escalações.",
  metaDescription: "Saiba onde assistir a Troyes x Le Havre nesta sexta (20/11), às 16h45, pela Ligue 1. Transmissão da CazéTV, desfalques e escalações prováveis.",
};
export default (ctx) => watchPostV2(opts, ctx);

/**
 * Textos de apresentação.
 *
 * APP_DESCRIPTION é o Sobre da comunidade Coletânea de Louvor (id padrao).
 * CANTAVI_ABOUT é o Sobre do aplicativo Cantavi.
 * A versão numérica vem de releases.js e aparece no Sobre do Cantavi.
 */
import { APP_VERSION } from "./releases.js";

export const CANTAVI_ABOUT = {
  titulo: "Cantavi",
  versao: APP_VERSION,
  subtitulo: "O aplicativo",
  aplicativo:
    "Cantavi é o aplicativo da coletânea. Ele reúne o site, a versão para computador e, no futuro, o aplicativo para celular.",
  comunidades:
    "Cada comunidade tem o próprio hinário, com letras, cifras e vozes.",
};

export const APP_DESCRIPTION = {
  titulo: "Coletânea de Louvor",
  versao: APP_VERSION,
  subtitulo: "Sobre a comunidade",
  boasVindas: "Seja muito bem-vindo(a)!",
  introducao:
    "Este aplicativo foi criado com carinho para auxiliar na consulta de cifras e letras de louvores cristãos.",
  versiculo: {
    introducao: "A Bíblia nos convida:",
    citacao: "“Cantai ao Senhor, bendizei o seu nome; proclamai a sua salvação, dia após dia.”",
    referencia: "Salmos 96:2",
  },
  mensagem: [
    "Nosso desejo é que esta ferramenta seja uma bênção e um instrumento de auxílio para a Igreja, incentivando um louvor fundamentado na Palavra de Deus, verdadeiramente teocêntrico, no qual o Senhor seja sempre o centro de tudo.",
    "Que cada acorde, cada letra e cada canção sejam uma oportunidade de exaltar a Deus, pois somente a Ele pertencem toda honra, toda glória e todo louvor!",
  ],
  direitosAutorais: {
    titulo: "Sobre os direitos autorais:",
    texto:
      "As letras, cifras e músicas disponibilizadas pertencem aos seus respectivos autores, compositores e detentores dos direitos autorais. Reconhecemos e respeitamos o trabalho de cada um, preservando os devidos créditos.",
  },
};

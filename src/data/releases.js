/**
 * Histórico de versões exibido em Mais+ > Versões.
 *
 * Regras:
 * - A lista fica da versão mais nova para a mais antiga.
 * - A primeira entrada é a versão atual do aplicativo (APP_VERSION).
 * - Ao publicar uma nova versão, acrescente uma entrada no topo com versão, data (AAAA-MM-DD),
 *   título e as notas.
 * - `commit` indica o commit do repositório que originou a versão (vazio na versão ainda
 *   não commitada).
 */
export const RELEASES = [
  {
    versao: "1.15.1",
    data: "2026-12-21",
    titulo: "Correção de temas e atualização do aplicativo",
    commit: "",
    notas: [
      "Temas antigos de 'Categoria padrão' migrados para o menu Temas (descrição e cor opcionais).",
      "Botão Publicar no menu Temas envia os temas para todos os dispositivos; em sites estáticos, baixa song-themes.json para substituir no repositório.",
      "Catálogo e temas carregados da rede primeiro, com fallback off-line; cache do aplicativo atualizado (v16).",
      "Botão Atualizar aplicativo na tela Versões para forçar a atualização do cache.",
      "O aplicativo recarrega automaticamente ao atualizar o cache.",
    ],
  },
  {
    versao: "1.15.0",
    data: "2026-12-21",
    titulo: "Temas unificados com descrição, cor e várias músicas",
    commit: "",
    notas: [
      "Categorias personalizadas e categorias padrão agora aparecem como um único menu, Temas, com atalho na barra inferior e na lateral da versão web.",
      "Cada tema pode ter uma descrição de até 300 caracteres e uma das oito cores disponíveis; o app evita repetir a mesma cor entre temas.",
      "Uma música pode estar em vários temas; ao editar a música, na aba Informações, marque ou desmarque os temas.",
      "Os temas podem ser publicados em data/song-themes.json com npm run themes:publish e ficam disponíveis offline.",
      "Catálogo atualizado: todas as músicas ganham o texto completo das vozes da letra e do refrão e o nome da capa.",
      "Menu Admin deixou de listar Categorias e Importers; as rotas continuam acessíveis diretamente.",
      "Cache do app atualizado para incluir a lista de temas e a nova versão do catálogo.",
    ],
  },
  {
    versao: "1.14.0",
    data: "2026-12-20",
    titulo: "Projetor somente em localhost e leitura web estilo mobile",
    commit: "",
    notas: [
      "Funcionalidade de projeção ocultada na versão publicada; disponível somente em ambiente local (localhost).",
      "Mesa de leitura web exibe a letra da música como no celular, aproveitando a largura da tela web.",
      "Botão Apresentar e aba Projeção do formulário removidos fora do ambiente local.",
      "Cache do app atualizado para a nova versão.",
    ],
  },
  {
    versao: "1.13.0",
    data: "2026-12-20",
    titulo: "Removido o período de restrição de músicas",
    commit: "",
    notas: [
      "Removida a funcionalidade de período de restrição (temas por dia e horário).",
      "Todas as músicas ficam visíveis no catálogo, favoritos e busca em qualquer horário.",
      "Reprodução de prévias e playlists liberada a qualquer momento.",
      "Cache do app atualizado para a nova versão.",
    ],
  },
  {
    versao: "1.12.0",
    data: "2026-12-10",
    titulo: "Prévias: autor da música e fundo padrão do app",
    commit: "",
    notas: [
      "Prévias mostram o autor da música (campo autor) abaixo do título em vez do álbum.",
      "Fundo da página de prévias alterado para o padrão do app (bg-paper), funcionando em temas claro e escuro.",
      "Novas músicas com áudio e capa: Jesus em breve do céu virá! (89), Isaías 53 (97), Jesus é o rei da glória (98) e Incrível Graça (117).",
      "Atualizada música Jesus Nazareno (47) com autor e informações completas.",
    ],
  },
  {
    versao: "1.11.0",
    data: "2026-12-08",
    titulo: "Mesa web de leitura e edição com projeção",
    commit: "9bbaf64",
    notas: [
      "Mesa web para leitura e edição de músicas com projeção de slides.",
      "Redução do catálogo para as 10 primeiras músicas para testes sem alterar o site publicado.",
      "Melhorias e novidades implementadas no catálogo, capas e áudios.",
    ],
  },
  {
    versao: "1.10.0",
    data: "2026-12-06",
    titulo: "Créditos, Playlists e acessibilidade",
    commit: "",
    notas: [
      "Informações da música organizadas entre letra e gravação, com créditos antigos migrados para autor da letra e grupo/banda.",
      "A prévia pode ser aberta na letra e nas informações, mantendo a reprodução ao alternar entre elas.",
      "Playlists mostram capas, músicas com prévia pendente e um miniplayer durante a rolagem.",
      "Ao sair das Playlists, o áudio é pausado; ao minimizar o aplicativo, continua nas telas de música, informações e Playlists.",
      "O usuário pode escolher exibir autor, banda e ano e aumentar o tamanho dos menus; o menu Versões fica oculto por padrão.",
      "Administração local inclui uma home experimental opcional e páginas reservadas para funcionalidades futuras.",
      "Atualizados áudios, capas e informações do catálogo.",
    ],
  },
  {
    versao: "1.9.0",
    data: "2026-12-03",
    titulo: "Categorias e melhorias na reprodução",
    commit: "",
    notas: [
      "Categorias beta organizam músicas por autor, álbum e ano de lançamento.",
      "Os créditos ficam reunidos no campo Autor; álbuns e anos podem ser cadastrados sem vínculo a compositor.",
      "O player da letra e das Playlists compartilha a reprodução e a posição da música.",
      "Ao minimizar, o áudio continua apenas na letra e nas Playlists, conforme o suporte do dispositivo.",
      "A prévia iniciada na letra não avança automaticamente; em Playlists, a reprodução automática continua.",
      "Playlists exibem a logo do aplicativo quando não há capa, e a lista mantém o botão de favoritos.",
      "A abertura do aplicativo não espera o download das prévias, que continuam em segundo plano.",
      "Playlists vêm ativadas por padrão; Categorias pode ser ativada nas configurações beta.",
      "Ações administrativas ficam fixas acima da navegação inferior.",
    ],
  },
  {
    versao: "1.8.0",
    data: "2026-12-03",
    titulo: "Playlists, compartilhamento e configurações",
    commit: "5fec1e5",
    notas: [
      "Playlists beta com player integrado, capas, reprodução automática e opção de áudio em segundo plano.",
      "No menu de cada música da playlist, é possível favoritar e consultar informações; downloads estarão disponíveis em breve.",
      "Compartilhamento beta do link e QR Code do app, com exportação e importação de favoritos e configurações.",
      "Temas de músicas disponíveis em beta para organizar listas próprias no dispositivo.",
      "Configurações organizadas em Geral, Temas, Reprodução e Funcionalidades Beta, com controles individuais para cada beta.",
      "Acessibilidade reunida em Temas e opção para exibir ou ocultar o menu Versões em Geral.",
      "Novos áudios e informações no catálogo de músicas.",
      "Notificações estão desativadas; outras funcionalidades futuras aparecem como Em breve.",
      "Na versão web, a abertura não exibe mais a tela de carregamento nem o aviso de prévias offline.",
    ],
  },
  {
    versao: "1.7.2",
    data: "2026-12-01",
    titulo: "Ajuste na publicação",
    commit: "f38dd24",
    notas: [
      "A publicação automática foi dividida em etapas de compilação e implantação.",
    ],
  },
  {
    versao: "1.7.1",
    data: "2026-12-01",
    titulo: "Tela inicial mais limpa",
    commit: "d6d25d4",
    notas: [
      "O botão de baixar o app na tela inicial só aparece no celular ou tablet.",
      "O botão de baixar também fica oculto quando o app já está instalado.",
      "A versão do app agora aparece na tela inicial.",
    ],
  },
  {
    versao: "1.7.0",
    data: "2026-12-01",
    titulo: "Prévias offline e mais personalização",
    commit: "9e3c7f6",
    notas: [
      "Novo menu Versões em Mais+, com o histórico de todas as atualizações.",
      "Prévias de áudio ficam salvas no aparelho e tocam sem internet, com sincronização automática.",
      "Tela de abertura com logo, nome, versão e barra de progresso dos downloads.",
      "Menus mais rápidos: o catálogo passou a ficar em memória.",
      "A música abre pela letra e a prévia carrega em segundo plano.",
      "Animações curtas entre telas, no sentido em que cada menu abre, com o cabeçalho fixo.",
      "Configuração da música com Letra/Vozes e botão de favoritar, em amarelo.",
      "Controle de tamanho da letra simplificado em − e +.",
      "Oito novas cores de destaque.",
      "Novas opções de acessibilidade: alto contraste, modo de leitura (anti luz azul) e modo monocromático.",
      "A opção de instalar o app só aparece enquanto ele não estiver instalado.",
      "Admin: dados da música (compositor, autor, intérprete, álbum, ano e observações) no cadastro e na edição.",
    ],
  },
  {
    versao: "1.6.0",
    data: "2026-11-30",
    titulo: "Ferramentas de administração e downloads de documentos",
    commit: "28a00e9",
    notas: [
      "Menu Admin com ferramentas de administração, cifrador e configurações.",
      "Geração de documentos das músicas para download em PDF e DOCX.",
      "Configuração para instalar o aplicativo direto em Configurações.",
      "Ajustes em favoritos, informações e prévias faltantes.",
    ],
  },
  {
    versao: "1.5.3",
    data: "2026-11-26",
    titulo: "Correção na publicação",
    commit: "9e48e67",
    notas: ["Correção do nome do artefato na publicação automática no GitHub Pages."],
  },
  {
    versao: "1.5.2",
    data: "2026-11-24",
    titulo: "Publicação automática",
    commit: "eb6140a",
    notas: ["Ajuste da publicação automática no GitHub Pages com nome de artefato definido."],
  },
  {
    versao: "1.5.1",
    data: "2026-11-24",
    titulo: "Nova logo",
    commit: "ad003e1",
    notas: [
      "Logo do aplicativo atualizada nos ícones, na tela inicial e em Informações.",
    ],
  },
  {
    versao: "1.5.0",
    data: "2026-11-13",
    titulo: "Acesso e instalação do app",
    commit: "78a7511",
    notas: [
      "Fluxo de acesso (web ou aplicativo) e de instalação do PWA melhorado.",
      "Ajustes na tela inicial e nas cores do tema.",
    ],
  },
  {
    versao: "1.4.0",
    data: "2026-11-13",
    titulo: "Favoritos, temas e prévias",
    commit: "fb3f8a1",
    notas: [
      "Favoritos: marque músicas com a estrela e veja todas em uma lista.",
      "Temas de músicas: criar, ver e adicionar músicas a cada tema.",
      "Pré-visualização: lista das músicas que têm demonstração em áudio.",
      "Página de prévias faltantes e melhorias no áudio.",
      "Página de instalação do aplicativo.",
    ],
  },
  {
    versao: "1.3.3",
    data: "2026-11-11",
    titulo: "Correções gerais e app mais enxuto",
    commit: "837a383",
    notas: [
      "Novas logo e ícones do aplicativo.",
      "Ajustes nas telas Informações, Categorias, Configurações, Música e tela inicial.",
      "Correções gerais e redução do tamanho do app.",
    ],
  },
  {
    versao: "1.3.2",
    data: "2026-11-11",
    titulo: "Cor de destaque no celular",
    commit: "0439837",
    notas: ["A cor de destaque passou a valer também nos menus inferiores no celular."],
  },
  {
    versao: "1.3.1",
    data: "2026-11-11",
    titulo: "Gerenciamento só no local",
    commit: "c5fb6a7",
    notas: ["As opções de criar, editar e apagar músicas ficam ocultas fora do localhost."],
  },
  {
    versao: "1.3.0",
    data: "2026-11-11",
    titulo: "Tela inicial, player e Sobre o app",
    commit: "a9a6acf",
    notas: [
      "Tela inicial para escolher entre usar na web ou instalar o aplicativo.",
      "Player das prévias com barra de progresso.",
      "Temas padrão de cores.",
      "Página Informações com a descrição do aplicativo.",
      "Cabeçalhos padronizados em todas as telas.",
      "Publicação automática no GitHub Pages.",
    ],
  },
  {
    versao: "1.2.0",
    data: "2026-11-11",
    titulo: "Categorias, configurações e PWA",
    commit: "58969aa",
    notas: [
      "Menu inferior com Louvor, Categorias e Configurações.",
      "Categorias: Temas, Autores, Data de Lançamento e Álbum.",
      "Informações da música: título, compositor, álbum, ano e adicionais.",
      "Demonstração em áudio com botão de tocar e barra de tempo.",
      "Configurações: tamanho da letra, tema claro/escuro, botão de cifras e cor de destaque.",
      "Suporte a PWA: instalação como aplicativo e funcionamento offline.",
      "Aba Arranjo Vocal renomeada para Vozes; botões Cancelar e Salvar fixos na edição.",
    ],
  },
  {
    versao: "1.1.0",
    data: "2026-11-10",
    titulo: "Vozes e melhorias no editor",
    commit: "67083d8",
    notas: [
      "Editor de arranjo vocal (vozes) para as músicas.",
      "Melhorias nos editores de letra e de cifras.",
      "Ajustes na transposição de tom e correções gerais.",
    ],
  },
  {
    versao: "1.0.1",
    data: "2026-11-10",
    titulo: "Cifras e transposição",
    commit: "75c671f",
    notas: [
      "Editor de cifras.",
      "Barra de transposição para mudar o tom da música.",
      "Pequenas correções em letras e vozes.",
    ],
  },
  {
    versao: "1.0.0",
    data: "2026-11-06",
    titulo: "Primeira versão",
    commit: "5ed6f1c",
    notas: [
      "Publicação da coletânea com o catálogo completo de músicas.",
      "Busca, leitura de letras e rolagem automática.",
      "Tema claro e escuro.",
      "Cadastro e edição de músicas com editor de letras.",
    ],
  },
];

export const APP_VERSION = RELEASES[0].versao;

export function getRelease(versao) {
  return RELEASES.find((release) => release.versao === versao) || null;
}

export function formatReleaseDate(isoDate) {
  const [year, month, day] = String(isoDate).split("-");
  return year && month && day ? `${day}/${month}/${year}` : String(isoDate);
}

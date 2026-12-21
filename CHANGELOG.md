# Histórico de versões

O que mudou em cada versão da Coletânea de Louvor. Também disponível no app em Mais+ > Versões.

## 1.15.1 — 21/12/2026

**Correção de temas e atualização do aplicativo**

- Temas antigos de “Categoria padrão” migrados para o menu Temas (descrição e cor opcionais)
- Botão Publicar no menu Temas envia os temas para todos os dispositivos; em sites estáticos, baixa song-themes.json para substituir no repositório
- Catálogo e temas carregados da rede primeiro, com fallback off-line; cache do app atualizado (v16)
- Botão Atualizar aplicativo na tela Versões para forçar a atualização do cache
- O app recarrega automaticamente ao atualizar o cache

## 1.15.0 — 21/12/2026

**Temas unificados, com descrição, cor e várias músicas**

- Categorias personalizadas e categorias padrão agora aparecem como um único menu, Temas, com atalho na barra inferior e na lateral da versão web
- Cada tema pode ter descrição (até 300 caracteres) e cor; o app evita repetir a mesma cor entre temas
- Uma música pode estar em vários temas; na aba Informações do editor, marque ou desmarque os temas
- Temas publicados em data/song-themes.json com npm run themes:publish e disponíveis offline
- Catálogo atualizado com texto completo das vozes da letra e do refrão e nome da capa em todas as músicas
- Menu Admin deixou de listar Categorias e Importers; as rotas continuam acessíveis diretamente
- Cache do app atualizado para incluir a lista de temas e o novo catálogo

## 1.14.0 — 20/12/2026

**Projetor somente em localhost e leitura web estilo mobile**

- Funcionalidade de projeção ocultada na versão publicada; disponível somente em ambiente local (localhost)
- Mesa de leitura web exibe a letra da música como no celular, aproveitando a largura da tela web
- Botão Apresentar e aba Projeção do formulário removidos fora do ambiente local
- Cache do app atualizado para a nova versão

## 1.13.0 — 20/12/2026

**Removido o período de restrição de músicas**

- Removida a funcionalidade de período de restrição (temas por dia e horário)
- Todas as músicas ficam visíveis no catálogo, favoritos e busca em qualquer horário
- Reprodução de prévias e playlists liberada a qualquer momento
- Cache do app atualizado para a nova versão

## 1.12.0 — 08/12/2026

**Adicionado menu Importers no Admin**

- Adiciona menu Importers no Admin com Main importer, Cifraclub importer e Letramus importer
- Cria página ImportersPage com links para os importadores
- Adiciona rotas /admin/importers e sub-rotas para cada importador
- Alterado algumas configuracoes de menus e categorias.

## 1.11.0 — 08/12/2026

**Mesa web de leitura e edição com projeção**

- Mesa web para leitura e edição de músicas com projeção de slides.
- Melhorias e novidades implementadas no catálogo, capas e áudios.

## 1.10.0 — 06/12/2026

**Créditos, Playlists e acessibilidade**

- Informações da música organizadas entre letra e gravação, com migração de créditos antigos para autor da letra e grupo/banda.
- Prévia compartilhada entre letra e informações, sem interromper a reprodução ao alternar entre elas.
- Playlists com capas, músicas com prévia pendente e miniplayer ao rolar.
- Áudio pausado ao sair das Playlists e mantido ao minimizar nas telas de música, informações e Playlists.
- Configuração para exibir autor, banda e ano; ajuste de tamanho dos menus e menu Versões oculto por padrão.
- Home experimental opcional e páginas reservadas para funcionalidades futuras na administração local.
- Atualizações de áudios, capas e informações do catálogo.

## 1.9.0 — 03/12/2026

**Categorias e melhorias na reprodução**

- Categorias beta organizam músicas por autor, compositor, álbum e ano de lançamento.
- No Admin, cadastre autores, compositores, álbuns e anos para selecionar nas músicas; os álbuns são filtrados por compositor.
- O player da letra e das Playlists compartilha a reprodução e a posição da música.
- Ao minimizar, o áudio continua apenas na letra e nas Playlists, conforme o suporte do dispositivo.
- A prévia iniciada na letra não avança automaticamente; em Playlists, a reprodução automática continua.
- Playlists exibem a logo do aplicativo quando não há capa, e a lista mantém o botão de favoritos.
- A abertura do aplicativo não espera o download das prévias, que continuam em segundo plano.
- Playlists vêm ativadas por padrão; Categorias pode ser ativada nas configurações beta.
- Ações administrativas ficam fixas acima da navegação inferior.

## 1.8.0 — 03/12/2026

**Playlists, compartilhamento e configurações**

- Playlists beta com player integrado, capas, reprodução automática e opção de áudio em segundo plano.
- No menu de cada música da playlist, é possível favoritar e consultar informações; downloads estarão disponíveis em breve.
- Compartilhamento beta do link e QR Code do app, com exportação e importação de favoritos e configurações.
- Temas de músicas disponíveis em beta para organizar listas próprias no dispositivo.
- Configurações organizadas em Geral, Temas, Reprodução e Funcionalidades Beta, com controles individuais para cada beta.
- Acessibilidade reunida em Temas e opção para exibir ou ocultar o menu Versões em Geral.
- Novos áudios e informações no catálogo de músicas.
- Notificações estão desativadas; outras funcionalidades futuras aparecem como Em breve.
- Na versão web, a abertura não exibe mais a tela de carregamento nem o aviso de prévias offline.

## 1.7.2 — 01/12/2026

**Ajuste na publicação**

- A publicação automática foi dividida em etapas de compilação e implantação.

## 1.7.1 — 01/12/2026

**Tela inicial mais limpa**

- O botão de baixar o app na tela inicial só aparece no celular ou tablet.
- O botão de baixar também fica oculto quando o app já está instalado.
- A versão do app agora aparece na tela inicial.

## 1.7.0 — 01/12/2026

**Prévias offline e mais personalização**

- Novo menu Versões em Mais+, com o histórico de todas as atualizações.
- Prévias de áudio ficam salvas no aparelho e tocam sem internet, com sincronização automática.
- Tela de abertura com logo, nome, versão e barra de progresso dos downloads.
- Menus mais rápidos: o catálogo passou a ficar em memória.
- A música abre pela letra e a prévia carrega em segundo plano.
- Animações curtas entre telas, no sentido em que cada menu abre, com o cabeçalho fixo.
- Configuração da música com Letra/Vozes e botão de favoritar, em amarelo.
- Controle de tamanho da letra simplificado em − e +.
- Oito novas cores de destaque.
- Novas opções de acessibilidade: alto contraste, modo de leitura (anti luz azul) e modo monocromático.
- A opção de instalar o app só aparece enquanto ele não estiver instalado.
- Admin: dados da música (compositor, autor, intérprete, álbum, ano e observações) no cadastro e na edição.

## 1.6.0 — 30/11/2026

**Ferramentas de administração e downloads de documentos**

- Menu Admin com ferramentas de administração, cifrador e configurações.
- Geração de documentos das músicas para download em PDF e DOCX.
- Configuração para instalar o aplicativo direto em Configurações.
- Ajustes em favoritos, informações e prévias faltantes.

## 1.5.3 — 26/11/2026

**Correção na publicação**

- Correção do nome do artefato na publicação automática no GitHub Pages.

## 1.5.2 — 24/11/2026

**Publicação automática**

- Ajuste da publicação automática no GitHub Pages com nome de artefato definido.

## 1.5.1 — 24/11/2026

**Nova logo**

- Logo do aplicativo atualizada nos ícones, na tela inicial e em Informações.

## 1.5.0 — 13/11/2026

**Acesso e instalação do app**

- Fluxo de acesso (web ou aplicativo) e de instalação do PWA melhorado.
- Ajustes na tela inicial e nas cores do tema.

## 1.4.0 — 13/11/2026

**Favoritos, temas e prévias**

- Favoritos: marque músicas com a estrela e veja todas em uma lista.
- Temas de músicas: criar, ver e adicionar músicas a cada tema.
- Pré-visualização: lista das músicas que têm demonstração em áudio.
- Página de prévias faltantes e melhorias no áudio.
- Página de instalação do aplicativo.

## 1.3.3 — 11/11/2026

**Correções gerais e app mais enxuto**

- Novas logo e ícones do aplicativo.
- Ajustes nas telas Informações, Categorias, Configurações, Música e tela inicial.
- Correções gerais e redução do tamanho do app.

## 1.3.2 — 11/11/2026

**Cor de destaque no celular**

- A cor de destaque passou a valer também nos menus inferiores no celular.

## 1.3.1 — 11/11/2026

**Gerenciamento só no local**

- As opções de criar, editar e apagar músicas ficam ocultas fora do localhost.

## 1.3.0 — 11/11/2026

**Tela inicial, player e Sobre o app**

- Tela inicial para escolher entre usar na web ou instalar o aplicativo.
- Player das prévias com barra de progresso.
- Temas padrão de cores.
- Página Informações com a descrição do aplicativo.
- Cabeçalhos padronizados em todas as telas.
- Publicação automática no GitHub Pages.

## 1.2.0 — 11/11/2026

**Categorias, configurações e PWA**

- Menu inferior com Louvor, Categorias e Configurações.
- Categorias: Temas, Autores, Data de Lançamento e Álbum.
- Informações da música: título, compositor, álbum, ano e adicionais.
- Demonstração em áudio com botão de tocar e barra de tempo.
- Configurações: tamanho da letra, tema claro/escuro, botão de cifras e cor de destaque.
- Suporte a PWA: instalação como aplicativo e funcionamento offline.
- Aba Arranjo Vocal renomeada para Vozes; botões Cancelar e Salvar fixos na edição.

## 1.1.0 — 10/11/2026

**Vozes e melhorias no editor**

- Editor de arranjo vocal (vozes) para as músicas.
- Melhorias nos editores de letra e de cifras.
- Ajustes na transposição de tom e correções gerais.

## 1.0.1 — 10/11/2026

**Cifras e transposição**

- Editor de cifras.
- Barra de transposição para mudar o tom da música.
- Pequenas correções em letras e vozes.

## 1.0.0 — 06/11/2026

**Primeira versão**

- Publicação da coletânea com o catálogo completo de músicas.
- Busca, leitura de letras e rolagem automática.
- Tema claro e escuro.
- Cadastro e edição de músicas com editor de letras.


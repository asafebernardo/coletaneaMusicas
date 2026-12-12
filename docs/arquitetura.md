# Arquitetura prevista do Cantavi

Este documento descreve a arquitetura do Cantavi. O modo **arquivo** (`data/songs.json`, sem `DATABASE_URL`) continua disponível para desenvolvimento e GitHub Pages. O modo **Postgres** (schema, seed, API de comunidades e versões publicadas) já existe neste repositório; o aplicativo móvel com Capacitor ainda não está implementado.

## O que existe hoje

O Cantavi é um site React + Vite que também se instala como PWA. O hinário publicado viaja dentro do próprio build:

- `data/songs.json` guarda músicas, letras, cifras e vozes. O Vite copia esse arquivo para o pacote estático.
- `data/audios` e `data/capas` guardam as prévias e as capas no disco, e o build as publica junto com o site.
- A API Express em `server/index.js` atende a administração local. Ela lê e grava esses arquivos. No desenvolvimento, o Vite encaminha `/api` para essa API (porta local).
- Fora do ambiente local, a administração fica oculta: `canManageSongs()` só libera criar, editar e apagar quando o host é localhost. O site publicado consulta o `songs.json` estático.
- Comunidades, logos enviadas, pacotes baixados e o versionamento da comunidade ficam no `localStorage` do aparelho (`src/lib/communities.js` e `src/lib/communityVersions.js`).
- A página Admin → Planos (`src/pages/PlansPage.jsx`) lista funcionalidades. Ela não tem preços, interruptores nem vínculo com comunidade ou conta.
- O histórico em Mais+ → Versões (`src/data/releases.js`) é o histórico do aplicativo Cantavi. Ele é independente do versionamento de cada comunidade.

Publicar uma música nova, hoje, significa alterar o arquivo estático e gerar outro build. A versão do aplicativo e o conteúdo da coletânea sobem juntos.

## Catálogo dinâmico

O Cantavi deixa o modelo estático e passa a ser dinâmico. A hospedagem vai para um VPS, em containers, com PostgreSQL.

Músicas, letras, cifras e vozes passam a viver no banco. Uma música deixa de ser versionada dentro do pacote do aplicativo e deixa de depender de um novo `songs.json` embarcado. O site, a versão para computador e o aplicativo móvel leem o hinário publicado pela API.

O build do Cantavi continua levando a interface: telas, player, projeção, temas e o casco offline da PWA. O catálogo e as prévias de áudio deixam de fazer parte desse pacote.

## Versionamento da comunidade

O mecanismo de atualização do hinário é o versionamento da comunidade, por comunidade. Ele já existe no aparelho e continua separado do histórico de versões do Cantavi.

Hoje, em Admin → Versionamento, cada comunidade tem o próprio estado no dispositivo:

- rascunho, com nota e a lista do que mudou em cada música;
- publicar, que gera a próxima versão daquela comunidade (a primeira é `1.0.0`, as seguintes sobem o último número);
- atualização automática ou manual: no modo automático a versão publicada entra na hora; no manual o membro aplica quando quiser;
- prévia de áudio opcional: a versão pode incluir o áudio ou seguir só com letras, cifras e vozes.

Esse estado é local. Trocar de aparelho não leva o rascunho nem a preferência de atualização. A comunidade padrão e as comunidades criadas no aparelho não compartilham um servidor.

Quando a API existir, o mesmo fluxo passa a ter o banco como fonte do que está publicado. O desenho sugerido:

| Ideia no produto | No Postgres |
| --- | --- |
| Comunidade (nome, descrição, código, logo) | `communities` |
| Músicas, letras, cifras e vozes da comunidade | `songs`, sempre com a comunidade a que pertencem |
| Versão publicada, com número, data e nota | `community_versions`, marcadas como publicadas |
| Rascunho ainda não publicado | a mesma tabela, ou uma linha de rascunho, distinta da versão publicada |
| Nota da versão | campo da versão (a nota que o admin escreve antes de publicar) |
| Prévia de áudio opcional | indicador na versão (`inclui_audio`), no mesmo papel de `incluirAudio` hoje |
| Preferência do membro: automática ou manual | preferência por membro (ou por aparelho, enquanto não houver conta), separada do conteúdo publicado |
| Versão já aplicada naquele membro | registro da última versão aplicada, para saber se ainda há atualização pendente |

O conteúdo publicado é comum à comunidade. A escolha entre receber na hora ou aplicar depois é do membro. O rascunho permanece invisível para quem só consulta o hinário. Publicar é o momento em que a nota e as músicas selecionadas viram a versão que a API entrega.

A versão `1.12.0` do Cantavi e a versão `1.0.0` de uma comunidade são numeradores diferentes. O primeiro acompanha o aplicativo. O segundo acompanha o hinário daquela comunidade.

## Dois entregáveis

O projeto se divide em dois produtos, os dois clientes da mesma API:

1. **Site e versão para computador.** Web dinâmica. O navegador abre o Cantavi no domínio público. A mesa larga (leitura, edição e projeção) continua sendo a versão desktop. O conteúdo vem da API, não de um `songs.json` novo a cada publicação de música.
2. **Aplicativo móvel com Capacitor.** Primeiro Android, depois iOS. O Capacitor embala a interface web num projeto nativo. O celular consome a mesma API do site. Uma comunidade aberta no celular é a mesma comunidade aberta no computador.

A interface pode ser um só código. O canal de instalação é que muda: o site e a PWA de um lado, a loja do outro.

## Novas comunidades

Cada comunidade é um hinário isolado dentro do Cantavi.

- **Código.** Seis caracteres, como o código já gerado hoje. A busca aceita o código digitado ou o valor do QR (`cantavi-comunidade:` seguido do código).
- **QR Code.** Aponta para a comunidade. A marca no centro do QR é a logo da comunidade. Sem logo própria, a marca continua sendo o pássaro do Cantavi. A Coletânea de Louvor, quando não tem logo enviada, mantém a marca de música e cruz (`logo-coletanea.jpeg`).
- **Logo.** Cada comunidade pode ter a sua. A logo do aplicativo (pássaro, ícones e favicon) é do Cantavi e não substitui a marca da Coletânea de Louvor.
- **Download.** Ao abrir uma comunidade, o cliente baixa letras, cifras e vozes da versão publicada. As prévias de áudio entram só quando a versão as inclui e a preferência da comunidade permite. O áudio permanece opcional: o hinário funciona com letra, cifra e voz.
- **Isolamento.** Músicas, versões, notas e logo de uma comunidade não aparecem em outra. Favoritos, temas do aparelho e a preferência de atualização continuam ligados à comunidade aberta. A API filtra pelo identificador da comunidade; o cliente guarda em cache o pacote da comunidade que está aberta, no mesmo espírito do pacote local de hoje.

Criar uma comunidade, no modelo dinâmico, é criar o registro no banco, gerar o código e passar a editar o hinário dela no rascunho. Publicar a primeira versão é o que a torna disponível para quem lê o QR.

## Endereços

O site público usa um domínio com HTTPS. É o endereço que a pessoa abre no navegador e que o QR do aplicativo pode indicar.

A API tem a própria URL base, definida por variável de ambiente (no build do Vite, algo no papel de `VITE_API_URL`). O site e o Capacitor leem essa variável. Nenhum cliente de produção aponta para `localhost` ou `127.0.0.1`. O proxy local do Vite para a API de desenvolvimento permanece só no desenvolvimento.

No VPS, os containers conversam pela rede interna do compose: o serviço web chama o serviço da API pelo nome interno, e a API chama o Postgres pelo nome interno do banco. O Postgres não fica publicado na internet. A porta da API pode ficar só na rede interna, atrás do mesmo proxy HTTPS que serve o site, num caminho como `/api` do domínio público. Assim o navegador fala com um único domínio HTTPS, e o container da API continua acessível só por dentro.

A administração deixa de depender do hostname `localhost`. No servidor público, criar e publicar músicas exige sessão autenticada. O critério atual de “está em localhost” não serve como proteção quando o site tem um domínio.

## Play Store

O Android entra como projeto Capacitor. O fluxo prático:

- gerar o projeto Android com Capacitor a partir do mesmo frontend;
- assinar o pacote de release com a chave da Play Store (keystore guardada fora do repositório);
- enviar o AAB assinado ao Play Console.

`versionCode` é o inteiro que a Play Store exige, e sobe a cada envio. `versionName` acompanha a versão do aplicativo Cantavi (`APP_VERSION` em `src/data/releases.js`, por exemplo `1.12.0`). Os dois números não se misturam com a versão da comunidade.

O pacote da loja leva a interface. Ele não leva o catálogo de áudio nem o `songs.json`. Esses arquivos ficam no servidor e chegam pela API, no download da comunidade. Uma atualização de letras não espera uma nova ficha na Play Store.

Há dois canais de atualização:

- **Aplicativo.** Play Store (e, no iOS futuro, App Store) entrega mudanças de interface, player, projeção e correções do Cantavi. A PWA do site segue o mesmo código, publicada no domínio.
- **Conteúdo da comunidade.** A API entrega a versão publicada do hinário. Quem está em atualização automática recebe ao abrir; quem está em atualização manual aplica quando quiser. Uma prévia de áudio nova segue a mesma regra e só baixa se a versão a incluir.

O iOS reutiliza a API e o projeto Capacitor quando o Android já estiver estável. A loja da Apple tem o próprio número de build, também separado da versão de cada comunidade.

## Planos

Admin → Planos hoje é um catálogo estático das funcionalidades já existentes: louvor, playlists, comunidades, categorias, apresentação, aplicativo e administração. Não há preço, não há interruptor e não há plano atribuído a ninguém.

O registro futuro de planos usa essa lista. Um plano é um conjunto dessas funcionalidades, atribuído a uma comunidade ou a uma conta. O que o plano liga ou desliga sai dos identificadores que a página já mostra (lista, busca, cifra, vozes, prévia, projeção, versionamento, e os demais).

Preços não estão definidos. A tela de configuração do plano, a cobrança e o bloqueio de uma funcionalidade conforme o plano ainda não existem. Até lá, a página continua sendo a relação do que o Cantavi oferece.

## O que fica no cliente e o que fica no servidor

**Cliente (site, desktop e Capacitor)**

- telas, player, projeção, temas, acessibilidade e tamanho de letra;
- cache do hinário da comunidade aberta, para consulta depois do download;
- preferências do aparelho: atualização automática ou manual, áudio incluído ou não na leitura local, favoritos e temas pessoais;
- leitura do QR e troca da comunidade ativa;
- casco da PWA ou do aplicativo, instalável sem o catálogo completo dentro do pacote.

**Servidor (API + Postgres, no VPS)**

- comunidades, códigos, logos e o hinário de cada uma;
- rascunho, nota, publicação e o histórico de versões da comunidade;
- arquivos de prévia e de capa, referenciados pela música, servidos sob demanda;
- a versão publicada que o site e o celular baixam;
- sessão de quem administra, no lugar da trava por localhost.

O histórico de versões do Cantavi (`releases.js`) pode continuar no cliente enquanto for o diário do produto. Ele não substitui `community_versions`.

## Sequência sugerida

1. **Schema.** Criar no Postgres as tabelas de comunidades, músicas (letra, cifra e vozes), versões da comunidade (rascunho e publicada), notas e a preferência de atualização do membro. Incluir o indicador de prévia de áudio opcional na versão.
2. **API.** Expor leitura da versão publicada, download de letras, cifras e vozes, download opcional das prévias, e as ações de rascunho, nota e publicar. Autenticar a administração.
3. **Deixar de embarcar o hinário.** O build do Vite e o service worker param de publicar `songs.json` e o catálogo de áudio como conteúdo do aplicativo. O pacote fica com a interface.
4. **Apontar os clientes.** O site, a versão desktop e o projeto Capacitor usam a URL base da API vinda do ambiente, em HTTPS no ar. Conferir que a build de produção não contém `localhost`.
5. **Android.** Abrir o projeto Capacitor, assinar, alinhar `versionName` à versão do Cantavi e `versionCode` à Play Store, e publicar sem o catálogo de áudio. O iOS vem depois, na mesma API.

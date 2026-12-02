# Coletânea de Louvor

App web de músicas cristãs, no formato de um aplicativo de celular. Ele abre no navegador e, no futuro, entra no site da igreja sem instalação à parte.

Este repositório é independente de [icer](https://github.com/asafebernardo/icer). Nada aqui chama a API, o banco ou o código daquele site.

## Stack

- React 18 e Vite na interface
- Node.js e Express na API
- Catálogo em `data/songs.json`

Cada música tem `id`, `numero`, `titulo` e `letra`. É o mesmo formato de `MusicaLetra` do hinário do ICER (`/Apps/musicas`), para a integração futura copiar os dados sem traduzir o modelo.

## Desenvolvimento

Requisitos: Node.js 22.

```bash
npm install
npm run dev:all
```

- Interface: http://127.0.0.1:5174
- API: http://127.0.0.1:3002 (`/api/health` e `/api/songs`)

`npm run dev` sobe só o Vite. `npm run dev:server` sobe só a API. As portas ficam fora das do ICER (5173 e 3001) para os dois poderem rodar ao mesmo tempo.

## Produção local

```bash
npm run build
set NODE_ENV=production
npm start
```

No PowerShell: `$env:NODE_ENV="production"; npm start`. O Node serve a API e a interface em http://127.0.0.1:3002.

## Prévias offline

Ao abrir o aplicativo com internet, as prévias do catálogo são baixadas automaticamente no dispositivo, inclusive usando dados móveis. A tela de pré-visualização mostra o andamento e informa se houve falha; mantenha o aplicativo aberto e conectado até o download terminar. Ao voltar a ficar online, o aplicativo verifica atualizações e tenta novamente os downloads incompletos.

Ao iniciar o aplicativo, uma tela apresenta a versão e o progresso da preparação das prévias. Se não houver download em andamento, a tela dura 2,5 segundos; durante um download, é possível continuar usando o aplicativo sem aguardar. A tela não reaparece ao retornar ao aplicativo ainda aberto.

Depois do download, as prévias podem ser reproduzidas sem conexão no mesmo navegador ou aplicativo instalado. O armazenamento depende do espaço disponível e pode ser removido pelo navegador ou pelo usuário. A primeira instalação, novas prévias e atualizações exigem internet; o aplicativo precisa ser servido via HTTPS ou localhost para permitir o uso offline.

O catálogo é mantido em memória entre a lista de músicas, favoritos e prévias. Na abertura, o app público usa a cópia offline disponível e verifica atualizações em segundo plano; também verifica novamente ao recuperar a conexão. Alterações feitas pelo administrador atualizam a lista em memória após serem salvas.

## Notificações e versões

Após a tela de abertura, o app pergunta uma única vez se o usuário permite notificações (a escolha pode ser mudada em Configurações). Com a permissão, o app mostra:

- o andamento do download quando há prévias sendo baixadas (barra, porcentagem e quantidade) e um aviso ao concluir;
- um aviso "Aplicativo atualizado" na primeira abertura após uma nova versão, com a versão e as novidades; ao tocar, abre Mais+ > Versões.

A versão atual e o histórico ficam em `src/data/releases.js` (do mais novo para o mais antigo). **Ao publicar uma nova versão, acrescente uma entrada no topo** com versão, data, título e notas: a primeira entrada é a versão exibida no app e a que dispara o aviso de atualização. A versão instalada é guardada no dispositivo e comparada a cada abertura; na primeira instalação nenhum aviso é enviado. Notificações exigem HTTPS ou localhost e, no iPhone, o app instalado na tela inicial.

## Integração futura

Quando for a hora de colocar a coletânea dentro do ICER, o encaixe previsto é a rota do hinário que já existe lá. Até lá, este app guarda e edita o próprio catálogo.

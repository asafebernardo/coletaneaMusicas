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

Ao abrir o aplicativo com internet, as prévias do catálogo são baixadas automaticamente no dispositivo, inclusive usando dados móveis. No aplicativo instalado, a tela de Playlists mostra o andamento e informa se houve falha; mantenha o aplicativo aberto e conectado até o download terminar. Ao voltar a ficar online, o aplicativo verifica atualizações e tenta novamente os downloads incompletos.

Ao iniciar o aplicativo instalado, uma tela apresenta a versão e o progresso da preparação das prévias. Se não houver download em andamento, a tela dura 2,5 segundos; durante um download, é possível continuar usando o aplicativo sem aguardar. A tela não aparece na versão web nem ao retornar ao aplicativo ainda aberto.

Depois do download, as prévias podem ser reproduzidas sem conexão no mesmo navegador ou aplicativo instalado. O armazenamento depende do espaço disponível e pode ser removido pelo navegador ou pelo usuário. A primeira instalação, novas prévias e atualizações exigem internet; o aplicativo precisa ser servido via HTTPS ou localhost para permitir o uso offline.

Compartilhamento, Playlists e Temas são funcionalidades beta, ocultas por padrão em Mais+. Em Configurações > Funcionalidades Beta, ative o controle geral e habilite individualmente as opções desejadas. Desativar o controle geral desativa também todas as opções individuais. Temas permite organizar músicas em listas próprias, salvas apenas no dispositivo.

Em Mais+ > Playlists, o player oferece capa, controles de faixa e reprodução automática, e permanece ativo ao navegar pelo aplicativo. A opção “Continuar tocando em segundo plano” fica ativada por padrão e pode ser alterada em Configurações; ela só permite reprodução em segundo plano nas Playlists. Nas letras das músicas, o áudio pausa quando o app fica em segundo plano. Administradores podem enviar capas JPG, PNG ou WebP no formulário da música; elas são centralizadas e recortadas em formato quadrado.

O catálogo é mantido em memória entre a lista de músicas, favoritos e prévias. Na abertura, o app público usa a cópia offline disponível e verifica atualizações em segundo plano; também verifica novamente ao recuperar a conexão. Alterações feitas pelo administrador atualizam a lista em memória após serem salvas.

## Compartilhamento

Em Mais+ > Compartilhamento, copie ou compartilhe o link público do aplicativo ou apresente o QR Code para outra pessoa abri-lo e instalar o PWA. Endereços como localhost e 127.0.0.1 não funcionam em outros dispositivos.

Na mesma tela, baixe ou compartilhe um arquivo com favoritos e preferências. No dispositivo de destino, abra o app instalado, selecione o arquivo em Compartilhamento e confirme se deseja juntar ou substituir os favoritos e aplicar as configurações. O arquivo não inclui músicas nem áudios e contém dados pessoais: envie apenas a pessoas de confiança. A importação é uma cópia pontual, sem sincronização automática.

## Versões

A versão atual e o histórico ficam em `src/data/releases.js` (do mais novo para o mais antigo). **Ao publicar uma nova versão, acrescente uma entrada no topo** com versão, data, título e notas: a primeira entrada é a versão exibida no app. O histórico também fica disponível em Mais+ > Versões; esse menu pode ser ocultado em Configurações > Geral e é exibido por padrão. As opções de acessibilidade ficam em Configurações > Temas.

## Integração futura

Quando for a hora de colocar a coletânea dentro do ICER, o encaixe previsto é a rota do hinário que já existe lá. Até lá, este app guarda e edita o próprio catálogo.

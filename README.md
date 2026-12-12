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

### Catálogo dinâmico (Postgres)

Por padrão o app usa `data/songs.json` no build (GitHub Pages). Para testar a arquitetura com banco:

```bash
docker compose up -d
cp env.example .env
```

No `.env`, defina pelo menos `DATABASE_URL=postgres://cantavi:cantavi@127.0.0.1:5432/cantavi`, `ADMIN_TOKEN` e `VITE_DYNAMIC_CATALOG=true`.

```bash
npm run db:migrate
npm run db:seed
npm run dev:all
```

- Leitores: `GET /api/communities/padrao/catalog`
- Administração: token em Admin → Configurações do ADM (mesmo valor de `ADMIN_TOKEN`)

Detalhes em [docs/arquitetura.md](docs/arquitetura.md). **Planos e limites de compartilhamento** ainda não estão implementados.

## Produção local

```bash
npm run build
set NODE_ENV=production
npm start
```

No PowerShell: `$env:NODE_ENV="production"; npm start`. O Node serve a API e a interface em http://127.0.0.1:3002.

## Prévias offline

Ao abrir o aplicativo com internet, as prévias disponíveis do catálogo são baixadas automaticamente em segundo plano, inclusive usando dados móveis. A preparação pode ocorrer enquanto o navegador instala o aplicativo. A instalação e os downloads são controlados pelo navegador e podem ser interrompidos: mantenha a página aberta e conectada até terminar. No iPhone ou iPad, pode ser necessário concluir o download ao abrir o aplicativo instalado. A tela de Playlists informa eventuais falhas e permite tentar novamente. Ao voltar a ficar online, o aplicativo verifica atualizações e tenta novamente os downloads incompletos.

Depois do download, as prévias podem ser reproduzidas sem conexão no mesmo navegador ou aplicativo instalado. O armazenamento depende do espaço disponível e pode ser removido pelo navegador ou pelo usuário. A primeira instalação, novas prévias e atualizações exigem internet; o aplicativo precisa ser servido via HTTPS ou localhost para permitir o uso offline.

Categorias, Compartilhamento, Playlists e Temas são funcionalidades beta. Por padrão, o controle geral e Playlists vêm ativados; Categorias, Compartilhamento e Temas ficam desativados. Em Configurações > Funcionalidades Beta, é possível alterar essas escolhas. Desativar o controle geral desativa também todas as opções individuais. Preferências já salvas são preservadas. Temas permite organizar músicas em listas próprias, salvas apenas no dispositivo.

Em Mais+ > Categorias, consulte as músicas agrupadas por autor, álbum ou ano de lançamento. Músicas sem o dado correspondente não aparecem nessa categoria. No cadastro da música, autor, álbum e ano de lançamento são campos livres, sem necessidade de cadastrar opções antes. Admin > Cadastro de categorias continua disponível para administrar autores, álbuns e anos; os cadastros administrativos são salvos em `data/categories.json`, e os dados de cada música são salvos nela própria.

Em Mais+ > Playlists, o player oferece capa, controles de faixa e reprodução automática. Ao sair de Playlists para outra tela, o áudio é pausado. Ao minimizar o aplicativo, o áudio continua nas telas da letra, informações da música e Playlists; nas demais telas, é pausado. A letra e as informações compartilham o player e sua posição, sem interromper a reprodução ao alternar entre elas. Em dispositivos compatíveis, os controles de mídia do sistema também permitem controlar a reprodução. Ao fechar o aplicativo, a reprodução termina. A reprodução em segundo plano depende do suporte do navegador e do sistema operacional. Administradores podem enviar capas JPG, PNG ou WebP no formulário da música; elas são centralizadas e recortadas em formato quadrado.

A logo do aplicativo aparece no player das Playlists quando a música não tem capa cadastrada.

Em Configurações > Geral, a opção “Exibir autor, banda e ano” controla o autor e o ano no catálogo e no cabeçalho da música, e a banda nas Playlists. Ela vem desativada por padrão; o álbum e as informações completas da música continuam disponíveis.

Em Configurações > Temas > Acessibilidade, “Tamanho dos menus” amplia textos e controles do aplicativo. A letra mantém seu ajuste de tamanho independente. A escolha é salva no dispositivo e incluída no compartilhamento de configurações.

Na administração local, Configurações do ADM oferece a home experimental, desativada por padrão e disponível somente em desenvolvimento ou localhost. Ela apresenta listas de Letras e Vozes, mantém Cifras como “Em breve” e respeita a configuração beta de Playlists. A escolha é local ao dispositivo e não altera a home publicada.

O menu Admin também oferece uma página vazia para Cifras, reservada para uma funcionalidade futura.

A prévia iniciada na letra termina sem passar automaticamente para outra música. Na tela da letra, isso também se aplica à reprodução iniciada em Playlists.

O catálogo é mantido em memória entre a lista de músicas, favoritos e prévias. Na abertura, o app público usa a cópia offline disponível e verifica atualizações em segundo plano; também verifica novamente ao recuperar a conexão. Alterações feitas pelo administrador atualizam a lista em memória após serem salvas.

## Compartilhamento

Em Mais+ > Compartilhamento, copie ou compartilhe o link público do aplicativo ou apresente o QR Code para outra pessoa abri-lo e instalar o PWA. Endereços como localhost e 127.0.0.1 não funcionam em outros dispositivos.

Na mesma tela, baixe ou compartilhe um arquivo com favoritos e preferências. No dispositivo de destino, abra o app instalado, selecione o arquivo em Compartilhamento e confirme se deseja juntar ou substituir os favoritos e aplicar as configurações. O arquivo não inclui músicas nem áudios e contém dados pessoais: envie apenas a pessoas de confiança. A importação é uma cópia pontual, sem sincronização automática.

## Versões

A versão atual e o histórico ficam em `src/data/releases.js` (do mais novo para o mais antigo). **Ao publicar uma nova versão, acrescente uma entrada no topo** com versão, data, título e notas: a primeira entrada é a versão exibida no app. O histórico também fica disponível em Mais+ > Versões; esse menu fica oculto por padrão e pode ser exibido em Configurações > Geral. As opções de acessibilidade ficam em Configurações > Temas.

## Integração futura

Quando for a hora de colocar a coletânea dentro do ICER, o encaixe previsto é a rota do hinário que já existe lá. Até lá, este app guarda e edita o próprio catálogo.

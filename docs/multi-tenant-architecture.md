# Comunidades multi-tenant

## O que foi incluído

- `server/db/schema.sql` cria usuários, planos, assinaturas, papéis de comunidade, dispositivos, músicas com metadados de áudio e uso mensal de IA. Os quatro planos e limites pedidos são inseridos na migração.
- `server/middleware/communityAuth.js` valida `device_token` armazenado como SHA-256, restringe papéis e remove os campos de cifra para `lyrics_viewer`. `requireSuperAdmin` consome `req.user`, preenchido pelo middleware de autenticação de conta.
- `server/services/communityInvites.js` cria convites com 256 bits aleatórios, armazena apenas o hash, faz entrada por apelido/PIN e recuperação de aparelho. O PIN é armazenado com scrypt.
- `server/services/communityLimits.js` valida limite de músicas, assinatura ativa, tamanho por arquivo, assinatura do formato e cota de áudio com lock da comunidade dentro da transação. O binário é gravado em `data/uploads/community_<hash>/song_<uuid>.<ext>`; a tabela guarda somente caminho, tipo e bytes.
- A API de catálogo comunitário agora exige `X-Device-Token`. A rota `/api/communities/:communityId/secure-catalog` também fornece o catálogo relacional e filtra cifras para papel de letras.
- `src/api/communitiesApi.js` oferece chamadas de entrada/recuperação e envia o token do dispositivo nas requisições seguintes.

## Rotas novas e alteradas

- `POST /api/communities/access/join`: `{ inviteToken, nickname, pin, deviceName }`.
- `POST /api/communities/access/recover`: `{ communityId, nickname, pin, deviceName }`.
- `GET /api/communities/:communityId/catalog` e `GET /api/communities/:communityId/secure-catalog`: exigem token ativo. Respostas de `lyrics_viewer` não têm `chords`, `cifra` nem `cifras`.
- `POST /api/communities/:communityId/invites/:mode/rotate`: `mode` é `lyrics` ou `chords`; exige dispositivo `owner` e retorna o token novo uma única vez.
- `GET /api/communities/:communityId/devices` e `DELETE /api/communities/:communityId/devices/:deviceId`: gestão de dispositivos pelo `owner`.
- `POST /api/communities/:communityId/songs`: cadastro de música por `owner`/`editor`, com `audioDataUrl` opcional; os bytes reais são decodificados, validados e só então gravados após a checagem transacional de cota.

## Organização sugerida para separar Web e Mobile

```text
src/
  core/                 # domínio, permissões, sincronização, cache IndexedDB
  services/              # API, autenticação, uploads, convites, planos
  features/
    account/             # menu condicional e páginas por papel
    community/           # membros, convites e dispositivos
    songs/               # letras, cifras e projeção
  web/                   # DesktopEditorLayout, editor, upload e administração
  mobile/                # MobileStageLayout, leitura, ensaio e projeção
```

O componente de conta deve renderizar itens a partir de `membership.role`: `owner` recebe Perfil, Minhas Comunidades/Links, Membros e Vagas, Plano e Armazenamento, Preferências e Sair; membros via convite recebem Identificação/PIN, Modo de Acesso, Armazenamento Offline, Preferências, Vincular E-mail opcional e Sair da Comunidade. `super_admin` recebe adicionalmente o caminho `/admin`; o servidor precisa validar esse papel em cada endpoint administrativo.

## Integração necessária no modelo atual

O catálogo existente ainda é armazenado em `community_drafts`/`community_versions` como JSON para compatibilidade. O schema novo oferece `community_songs` como destino normalizado, mas não migra automaticamente os documentos JSON existentes. Também não há provedor de login de conta no servidor hoje: antes de habilitar criação de comunidades por usuários, vincule o usuário autenticado a `communities.owner_user_id`, crie o registro `owner` e seu primeiro dispositivo. O endpoint `/api/admin` existente continua sendo o fluxo legado protegido por `ADMIN_TOKEN`; a autenticação de conta e o painel `/admin` precisam ser conectados ao novo `req.user`.

O endpoint de cadastro aceita data URL por compatibilidade com o cliente atual e limita o arquivo decodificado a 10 MiB. Para uploads maiores, substitua o transporte por multipart streaming, mantendo a mesma validação dos bytes e a transação; qualquer arquivo escrito deve ser removido se a gravação dos metadados falhar.

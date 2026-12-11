import PageHeader from "@/components/PageHeader.jsx";
import { useI18n } from "@/lib/i18n.js";

const FEATURE_GROUPS = [
  {
    id: "louvor",
    title: "Músicas",
    features: [
      { id: "lista", label: "Lista de músicas", description: "Consulta da coletânea em ordem alfabética" },
      { id: "busca", label: "Busca", description: "Pesquisa por número, título ou trecho da letra" },
      { id: "letra", label: "Letra", description: "Leitura da letra e do refrão" },
      { id: "cifra", label: "Cifra", description: "Cifra da letra e do refrão" },
      { id: "transposicao", label: "Transposição", description: "Mudança de tom da cifra" },
      { id: "vozes", label: "Vozes", description: "Arranjo e leitura por vozes" },
      { id: "cronologia", label: "Cronologia", description: "Refrão repetido depois de cada estrofe" },
      { id: "tamanho-letra", label: "Tamanho da letra", description: "Ajuste do texto na música" },
      { id: "favoritos", label: "Favoritos", description: "Músicas marcadas neste dispositivo" },
      { id: "creditos", label: "Créditos", description: "Autor, banda e ano na lista e na música" },
    ],
  },
  {
    id: "playlists",
    title: "Playlists",
    features: [
      { id: "previa", label: "Prévia de áudio", description: "Reprodução das músicas da coletânea" },
      { id: "segundo-plano", label: "Reprodução em segundo plano", description: "Áudio continua fora da tela de Playlists" },
    ],
  },
  {
    id: "comunidades",
    title: "Comunidades",
    features: [
      { id: "busca-comunidade", label: "Busca de comunidades", description: "Código digitado ou leitura do QR Code" },
      { id: "criar-comunidade", label: "Criar comunidade", description: "Nova comunidade neste dispositivo" },
      { id: "info-comunidade", label: "Comunidade atual", description: "Músicas, letras e cifras da comunidade aberta" },
      { id: "trocar-comunidade", label: "Trocar comunidade", description: "Abre outra comunidade depois do download" },
      { id: "versao-comunidade", label: "Versão da comunidade", description: "Atualização automática ou manual da comunidade aberta" },
    ],
  },
  {
    id: "categorias",
    title: "Categorias e temas",
    features: [
      { id: "categorias", label: "Categorias", description: "Músicas por autor, álbum e ano" },
      { id: "temas", label: "Temas personalizados", description: "Grupos de músicas criados no dispositivo" },
      { id: "temas-padrao", label: "Temas padrão", description: "Temas definidos pela administração" },
    ],
  },
  {
    id: "apresentacao",
    title: "Apresentação",
    features: [
      { id: "projecao", label: "Projeção", description: "Apresentação da música na tela" },
      { id: "compartilhar", label: "Compartilhar aplicativo", description: "Link e QR Code da coletânea" },
    ],
  },
  {
    id: "app",
    title: "Aplicativo",
    features: [
      { id: "informacoes", label: "Sobre", description: "Sobre o Cantavi e sobre a comunidade aberta" },
      { id: "versoes", label: "Versões", description: "Adições ao app e à comunidade" },
      { id: "instalar", label: "Instalação", description: "Instalar o aplicativo no dispositivo" },
      { id: "tema", label: "Tema", description: "Aparência clara ou escura" },
      { id: "temas-visuais", label: "Temas visuais", description: "Fundos oficiais da letra e fundo próprio com imagem" },
      { id: "cor", label: "Cor de destaque", description: "Cor dos menus e destaques" },
      { id: "tamanho-menu", label: "Tamanho dos menus", description: "Textos e controles maiores" },
      { id: "contraste", label: "Alto contraste", description: "Texto e bordas mais fortes" },
      { id: "leitura", label: "Modo de leitura", description: "Tom âmbar com menos luz azul" },
      { id: "monocromatico", label: "Modo monocromático", description: "Aplicativo em tons de cinza" },
    ],
  },
  {
    id: "admin",
    title: "Administração",
    features: [
      { id: "cadastro-musica", label: "Cadastro de músicas", description: "Incluir, editar e apagar músicas" },
      { id: "versionamento", label: "Versionamento da comunidade", description: "Nota, publicação e geração da versão da comunidade aberta" },
      { id: "previas-versao", label: "Prévias na versão", description: "Baixar áudio na atualização ou manter só letras, cifras e vozes" },
      { id: "midia", label: "Capas e áudios", description: "Capa e prévia de cada música" },
      { id: "audios-pendentes", label: "Áudios pendentes", description: "Músicas que ainda não têm prévia" },
      { id: "cadastro-categorias", label: "Cadastro de categorias", description: "Autores, álbuns e anos" },
      { id: "restricao", label: "Período de restrição", description: "Horário em que só algumas músicas ficam disponíveis" },
      { id: "visualizacao", label: "Visualização padrão", description: "Abrir a música em letra, vozes ou cifra" },
      { id: "home-experimental", label: "Home experimental", description: "Atalhos no lugar da lista inicial" },
      { id: "download", label: "Download", description: "Baixar músicas em Word ou PDF" },
      { id: "importers", label: "Importers", description: "Importar músicas e cifras" },
      { id: "cifrador", label: "Cifrador", description: "Converter cifras de outros sites" },
      { id: "chat-ia", label: "Chat IA", description: "Adição de letras automatizadas por IA" },
    ],
  },
];

export default function PlansPage() {
  const { t } = useI18n();
  return (
    <>
      <PageHeader
        title="Planos"
        subtitle="Cadastro de planos"
        backTo="/admin"
        backLabel="Voltar para Admin"
      />
      <div className="px-4 py-4">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-ink-soft">
          {t("Funcionalidades do aplicativo")}
        </h2>
        <div className="mt-4 space-y-6">
          {FEATURE_GROUPS.map((group) => (
            <section key={group.id} aria-labelledby={`planos-${group.id}`}>
              <h3 id={`planos-${group.id}`} className="text-sm font-semibold text-ink">
                {t(group.title)}
              </h3>
              <ul className="mt-2">
                {group.features.map((feature) => (
                  <li key={feature.id} className="border-b border-line/80 py-3 last:border-b-0">
                    <p className="text-[0.9375rem] font-medium text-ink">{t(feature.label)}</p>
                    <p className="mt-0.5 text-xs leading-snug text-ink-soft">{t(feature.description)}</p>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </>
  );
}

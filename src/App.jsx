import { lazy, Suspense } from "react";
import { Navigate, Route, Routes, useParams } from "react-router-dom";
import AppFrame from "@/components/AppFrame.jsx";
import HomeLayout from "@/components/HomeLayout.jsx";
import WebSidebar from "@/components/WebSidebar.jsx";
import { useIsWebLayout, useMobileChrome, useWebApp } from "@/lib/webLayout.js";
import { useShowsAdminUi } from "@/lib/adminUiPreview.js";
import { useShowVersionNotes } from "@/lib/versionsPreference.js";
import { ADMIN_PLACEHOLDER_FEATURES } from "@/lib/betaFeatures.js";
import AppInfoPage from "@/pages/AppInfoPage.jsx";
import CantaviAboutPage from "@/pages/CantaviAboutPage.jsx";
import AdminPage from "@/pages/AdminPage.jsx";
import AdminPlaceholderPage from "@/pages/AdminPlaceholderPage.jsx";
import CifradorPage from "@/pages/CifradorPage.jsx";
import CatalogPage from "@/pages/CatalogPage.jsx";
import ExperimentalHomePage from "@/pages/ExperimentalHomePage.jsx";
import OnboardingPage from "@/pages/OnboardingPage.jsx";
import { useOnboarding } from "@/lib/onboarding.js";
import CategoriesPage from "@/pages/CategoriesPage.jsx";
import SharingPage from "@/pages/SharingPage.jsx";
import FavoritesPage from "@/pages/FavoritesPage.jsx";
import MissingPreviewsPage from "@/pages/MissingPreviewsPage.jsx";
import PreviewsPage from "@/pages/PreviewsPage.jsx";
import ProjectionPage from "@/pages/ProjectionPage.jsx";
import AdminServiceThemesPage from "@/pages/AdminServiceThemesPage.jsx";
import SettingsPage, {
  SettingsAccessibilityPage,
  SettingsGeneralPage,
  SettingsThemesPage,
} from "@/pages/SettingsPage.jsx";
import CommunitiesConnectedPage from "@/pages/CommunitiesConnectedPage.jsx";
import CommunitiesMinePage from "@/pages/CommunitiesMinePage.jsx";
import CommunityCreatePage from "@/pages/CommunityCreatePage.jsx";
import CommunityDetailPage from "@/pages/CommunityDetailPage.jsx";
import CommunitiesSettingsPage from "@/pages/CommunitiesSettingsPage.jsx";
import SongFormPage from "@/pages/SongFormPage.jsx";
import SongCategoriesPage from "@/pages/SongCategoriesPage.jsx";
import AdminCategoriesPage from "@/pages/AdminCategoriesPage.jsx";
import SongInfoPage from "@/pages/SongInfoPage.jsx";
import SongThemeAddPage from "@/pages/SongThemeAddPage.jsx";
import SongThemePage from "@/pages/SongThemePage.jsx";
import SongThemesPage from "@/pages/SongThemesPage.jsx";
import CategoriesThemesPage from "@/pages/CategoriesThemesPage.jsx";
import CommunitiesPage from "@/pages/CommunitiesPage.jsx";
import StandardThemesPage from "@/pages/StandardThemesPage.jsx";
import StandardThemePage from "@/pages/StandardThemePage.jsx";
import StandardThemeAddPage from "@/pages/StandardThemeAddPage.jsx";
import ImportersPage from "@/pages/ImportersPage.jsx";
import PlansPage from "@/pages/PlansPage.jsx";
import CommunityVersionsPage from "@/pages/CommunityVersionsPage.jsx";
import SongPage from "@/pages/SongPage.jsx";
import VersionsPage from "@/pages/VersionsPage.jsx";

const DownloadPage = lazy(() => import("@/pages/DownloadPage.jsx"));

export default function App() {
  const onboarding = useOnboarding();
  const canManage = useShowsAdminUi();
  const web = useIsWebLayout();

  if (!onboarding.completed) {
    return (
      <AppFrame>
        <OnboardingPage />
      </AppFrame>
    );
  }

  return (
    <AppFrame navigation={web ? <WebSidebar /> : null}>
      <Routes>
        <Route path="/start" element={<Navigate to="/" replace />} />
        <Route element={<HomeLayout />}>
          <Route path="/" element={<ExperimentalHomePage />} />
          <Route path="/catalog" element={<CatalogPage />} />
          <Route path="/catalog/:mode" element={<CatalogModePage />} />
          <Route path="/more" element={<CategoriesPage />} />
          <Route path="/projection" element={<ProjectionRoute />} />
          <Route path="/categories" element={<SongCategoriesPage />} />
          <Route path="/categories/:type" element={<SongCategoriesPage />} />
          <Route path="/share" element={<SharingPage />} />
          <Route path="/favorites" element={<FavoritesPage />} />
          <Route path="/previews" element={<PreviewsPage />} />
          <Route path="/versions" element={<VersionsRoute />} />
          <Route
            path="/admin"
            element={canManage ? <AdminPage /> : <Navigate to="/more" replace />}
          />
          <Route
            path="/admin/categories"
            element={canManage ? <AdminCategoriesPage /> : <Navigate to="/more" replace />}
          />
          <Route
            path="/admin/previews"
            element={canManage ? <MissingPreviewsPage /> : <Navigate to="/more" replace />}
          />
          <Route
            path="/admin/themes"
            element={canManage ? <AdminServiceThemesPage /> : <Navigate to="/more" replace />}
          />
          <Route path="/admin/general" element={<Navigate to="/settings/geral" replace />} />
          <Route
            path="/admin/versioning"
            element={canManage ? <CommunityVersionsPage /> : <Navigate to="/more" replace />}
          />
          <Route
            path="/admin/plans"
            element={canManage ? <PlansPage /> : <Navigate to="/more" replace />}
          />
          <Route path="/admin/settings" element={<Navigate to="/settings/geral" replace />} />
          <Route
            path="/admin/chords"
            element={
              canManage ? <CifradorPage /> : <Navigate to="/more" replace />
            }
          />
          <Route
            path="/admin/chords/cifraclub"
            element={
              canManage ? (
                <AdminPlaceholderPage
                  title="Cifraclub para Cifras"
                  backTo="/admin/chords"
                />
              ) : (
                <Navigate to="/more" replace />
              )
            }
          />
          <Route
            path="/admin/chords/letramus"
            element={
              canManage ? (
                <AdminPlaceholderPage
                  title="Letramus para Cifras"
                  backTo="/admin/chords"
                />
              ) : (
                <Navigate to="/more" replace />
              )
            }
          />
          <Route
            path="/admin/chat-ia"
            element={canManage ? (
              <AdminPlaceholderPage
                title="Chat IA"
                subtitle="Adição de letras automatizadas por IA"
              />
            ) : (
              <Navigate to="/more" replace />
            )}
          />
          <Route
            path="/admin/download"
            element={
              canManage ? (
                <Suspense fallback={<p className="p-4 text-sm text-ink-soft">Carregando downloads…</p>}>
                  <DownloadPage />
                </Suspense>
              ) : (
                <Navigate to="/more" replace />
              )
            }
          />
          <Route
            path="/admin/importers"
            element={canManage ? <ImportersPage /> : <Navigate to="/more" replace />}
          />
          <Route
            path="/admin/importers/main"
            element={canManage ? <AdminPlaceholderPage title="Main importer" backTo="/admin/importers" /> : <Navigate to="/more" replace />}
          />
          <Route
            path="/admin/importers/cifraclub"
            element={canManage ? <AdminPlaceholderPage title="Cifraclub importer" backTo="/admin/importers" /> : <Navigate to="/more" replace />}
          />
          <Route
            path="/admin/importers/letramus"
            element={canManage ? <AdminPlaceholderPage title="Letramus importer" backTo="/admin/importers" /> : <Navigate to="/more" replace />}
          />
          {ADMIN_PLACEHOLDER_FEATURES.map((feature) => (
            <Route
              key={feature.id}
              path={`/admin/${feature.id}`}
              element={canManage ? <AdminPlaceholderPage title={feature.label} /> : <Navigate to="/more" replace />}
            />
          ))}
          <Route path="/install" element={<Navigate to="/" replace />} />
          <Route path="/communities" element={<CommunitiesPage />} />
          <Route path="/communities/conectadas" element={<CommunitiesConnectedPage />} />
          <Route path="/communities/minhas" element={<CommunitiesMinePage />} />
          <Route path="/communities/minhas/nova" element={<CommunityCreatePage />} />
          <Route path="/communities/minhas/:communityId/editar" element={<CommunityCreatePage />} />
          <Route path="/communities/minhas/:communityId" element={<CommunityDetailPage />} />
          <Route path="/communities/configuracoes" element={<CommunitiesSettingsPage />} />
          <Route path="/about" element={<Navigate to="/about/community" replace />} />
          <Route path="/about/community" element={<AppInfoPage />} />
          <Route path="/about/cantavi" element={<CantaviAboutPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/settings/geral" element={<SettingsGeneralPage />} />
          <Route path="/settings/temas" element={<SettingsThemesPage />} />
          <Route path="/settings/acessibilidade" element={<SettingsAccessibilityPage />} />
          <Route path="/settings/comunidade" element={<Navigate to="/communities/configuracoes" replace />} />
          <Route path="/settings/:section" element={<Navigate to="/settings" replace />} />
          <Route path="/themes" element={<SongThemesPage />} />
          <Route path="/themes/:themeId/add" element={<SongThemeAddPage />} />
          <Route path="/themes/:themeId" element={<SongThemePage />} />
          <Route path="/category-themes" element={<CategoriesThemesPage />} />
          <Route path="/standard-themes" element={<StandardThemesPage />} />
          <Route path="/standard-themes/:themeId/add" element={<StandardThemeAddPage />} />
          <Route path="/standard-themes/:themeId" element={<StandardThemePage />} />
          <Route path="/inicio" element={<Navigate to="/start" replace />} />
          <Route path="/mais" element={<Navigate to="/more" replace />} />
          <Route path="/projecao" element={<Navigate to="/projection" replace />} />
          <Route path="/compartilhamento" element={<Navigate to="/share" replace />} />
          <Route path="/favoritos" element={<Navigate to="/favorites" replace />} />
          <Route path="/previsualizacao" element={<Navigate to="/previews" replace />} />
          <Route path="/versoes" element={<Navigate to="/versions" replace />} />
          <Route path="/comunidades" element={<Navigate to="/communities" replace />} />
          <Route path="/configuracoes/geral" element={<Navigate to="/settings/geral" replace />} />
          <Route path="/configuracoes/temas" element={<Navigate to="/settings/temas" replace />} />
          <Route path="/configuracoes/acessibilidade" element={<Navigate to="/settings/acessibilidade" replace />} />
          <Route path="/configuracoes/comunidade" element={<Navigate to="/communities/configuracoes" replace />} />
          <Route path="/configuracoes/:section" element={<Navigate to="/settings" replace />} />
          <Route path="/configuracoes" element={<Navigate to="/settings" replace />} />
          <Route path="/sobre/comunidade" element={<Navigate to="/about/community" replace />} />
          <Route path="/sobre/cantavi" element={<Navigate to="/about/cantavi" replace />} />
          <Route path="/sobre" element={<Navigate to="/about/community" replace />} />
          <Route path="/categorias-temas" element={<Navigate to="/category-themes" replace />} />
          <Route path="/categorias/:type" element={<LegacyParam to={(params) => `/categories/${params.type}`} />} />
          <Route path="/categorias" element={<Navigate to="/categories" replace />} />
          <Route path="/temas-padrao/:themeId/adicionar" element={<LegacyParam to={(params) => `/standard-themes/${params.themeId}/add`} />} />
          <Route path="/temas-padrao/:themeId" element={<LegacyParam to={(params) => `/standard-themes/${params.themeId}`} />} />
          <Route path="/temas-padrao" element={<Navigate to="/standard-themes" replace />} />
          <Route path="/temas/:themeId/adicionar" element={<LegacyParam to={(params) => `/themes/${params.themeId}/add`} />} />
          <Route path="/temas/:themeId" element={<LegacyParam to={(params) => `/themes/${params.themeId}`} />} />
          <Route path="/temas" element={<Navigate to="/themes" replace />} />
          <Route path="/catalogo/:mode" element={<LegacyCatalog />} />
          <Route path="/musicas/nova" element={<Navigate to="/songs/new" replace />} />
          <Route path="/musicas/:id/editar" element={<LegacyParam to={(params) => `/songs/${params.id}/edit`} />} />
          <Route path="/musicas/:id/info" element={<LegacyParam to={(params) => `/songs/${params.id}/info`} />} />
          <Route path="/musicas/:id" element={<LegacyParam to={(params) => `/songs/${params.id}`} />} />
          <Route path="/admin/geral" element={<Navigate to="/settings/geral" replace />} />
          <Route path="/admin/categorias" element={<Navigate to="/admin/categories" replace />} />
          <Route path="/admin/temas" element={<Navigate to="/admin/themes" replace />} />
          <Route path="/admin/versionamento" element={<Navigate to="/admin/versioning" replace />} />
          <Route path="/admin/planos" element={<Navigate to="/admin/plans" replace />} />
          <Route path="/admin/configuracoes" element={<Navigate to="/settings" replace />} />
          <Route path="/admin/cifrador/*" element={<Navigate to="/admin/chords" replace />} />
          <Route path="/admin/cifrador" element={<Navigate to="/admin/chords" replace />} />
          <Route path="/instalar" element={<Navigate to="/" replace />} />
          <Route path="*" element={<CatalogPage />} />
        </Route>
        <Route
          path="/songs/new"
          element={canManage ? <PhoneSongForm /> : <Navigate to="/" replace />}
        />
        <Route
          path="/songs/:id/edit"
          element={canManage ? <PhoneSongForm /> : <Navigate to="/" replace />}
        />
        <Route path="/songs/:id/info" element={<SongInfoPage />} />
        <Route path="/songs/:id" element={<SongPage />} />
      </Routes>
    </AppFrame>
  );
}

function ProjectionRoute() {
  const web = useWebApp();
  if (!web) return <Navigate to="/more" replace />;
  return <ProjectionPage />;
}

function PhoneSongForm() {
  const preview = useMobileChrome();
  const { id } = useParams();
  if (preview) return <Navigate to={id ? `/songs/${id}` : "/catalog"} replace />;
  return <SongFormPage />;
}

function VersionsRoute() {
  const visible = useShowVersionNotes();
  if (!visible) return <Navigate to="/more" replace />;
  return <VersionsPage />;
}

function CatalogModePage() {
  const { mode } = useParams();
  const internal = mode === "lyrics" ? "letras" : mode === "voices" ? "vozes" : "";
  if (!internal) return <Navigate to="/catalog" replace />;
  return <CatalogPage mode={internal} />;
}

function LegacyParam({ to }) {
  const params = useParams();
  return <Navigate to={to(params)} replace />;
}

function LegacyCatalog() {
  const { mode } = useParams();
  const next = mode === "letras" ? "lyrics" : mode === "vozes" ? "voices" : mode;
  return <Navigate to={`/catalog/${next}`} replace />;
}

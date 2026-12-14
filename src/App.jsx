import { lazy, Suspense } from "react";
import { Navigate, Route, Routes, useParams } from "react-router-dom";
import AppFrame from "@/components/AppFrame.jsx";
import HomeLayout from "@/components/HomeLayout.jsx";
import WebSidebar from "@/components/WebSidebar.jsx";
import { useIsWebLayout, useMobileChrome, useWebApp } from "@/lib/webLayout.js";
import { useShowsAdminUi } from "@/lib/adminUiPreview.js";
import { useShowVersionNotes } from "@/lib/versionsPreference.js";
import { ADMIN_PLACEHOLDER_FEATURES } from "@/lib/betaFeatures.js";
import { isHomologationEnvironment } from "@/lib/appMenu.js";
import { useCustomerPlan } from "@/lib/customerPlan.js";
import AppInfoPage from "@/pages/AppInfoPage.jsx";
import AccountPage from "@/pages/AccountPage.jsx";
import ChatAiPage from "@/pages/ChatAiPage.jsx";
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
import CategoriesThemesPage from "@/pages/CategoriesThemesPage.jsx";
import StandardThemesPage from "@/pages/StandardThemesPage.jsx";
import StandardThemePage from "@/pages/StandardThemePage.jsx";
import StandardThemeAddPage from "@/pages/StandardThemeAddPage.jsx";
import ImportersPage from "@/pages/ImportersPage.jsx";
import PlansPage from "@/pages/PlansPage.jsx";
import CommunityVersionsPage from "@/pages/CommunityVersionsPage.jsx";
import SongPage from "@/pages/SongPage.jsx";
import VersionsPage from "@/pages/VersionsPage.jsx";

const DownloadPage = lazy(() => import("@/pages/DownloadPage.jsx"));
const PrototypeFdPage = lazy(() => import("@/pages/PrototypeFdPage.jsx"));

export default function App() {
  const onboarding = useOnboarding();
  const canManage = useShowsAdminUi();
  const web = useIsWebLayout();
  const webApp = useWebApp();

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
          <Route path="/account" element={<AccountPage />} />
          <Route path="/account/members" element={webApp ? <AccountPage key="account-members" initialTab="members" /> : <Navigate to="/account" replace />} />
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
          <Route path="/admin/general" element={<Navigate to="/settings/general" replace />} />
          <Route
            path="/admin/versioning"
            element={canManage ? <CommunityVersionsPage /> : <Navigate to="/more" replace />}
          />
          <Route
            path="/admin/plans"
            element={canManage ? <PlansPage adminMode /> : <Navigate to="/more" replace />}
          />
          <Route path="/admin/settings" element={<Navigate to="/settings/general" replace />} />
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
              <ChatAiPage />
            ) : (
              <Navigate to="/more" replace />
            )}
          />
          <Route
            path="/chat-ia"
            element={<ChatAiPage />}
          />
          <Route
            path="/fd-prototype"
            element={isHomologationEnvironment() ? (
              <Suspense fallback={<p className="p-6 text-sm text-ink-soft">Abrindo o Protótipo FD...</p>}>
                <PrototypeFdPage />
              </Suspense>
            ) : <Navigate to="/more" replace />}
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
          <Route path="/communities" element={<Navigate to="/communities/connected" replace />} />
          <Route path="/communities/connected" element={webApp ? <CommunitiesConnectedPage /> : <Navigate to="/more" replace />} />
          <Route path="/communities/mine" element={webApp ? <CommunitiesMinePage /> : <Navigate to="/more" replace />} />
          <Route path="/communities/mine/new" element={webApp ? <CommunityCreatePage /> : <Navigate to="/more" replace />} />
          <Route path="/communities/mine/:communityId/edit" element={webApp ? <CommunityCreatePage /> : <Navigate to="/more" replace />} />
          <Route path="/communities/mine/:communityId" element={webApp ? <CommunityDetailPage /> : <Navigate to="/more" replace />} />
          <Route path="/communities/settings" element={webApp ? <CommunitiesSettingsPage /> : <Navigate to="/more" replace />} />
          <Route path="/communities/conectadas" element={<Navigate to="/communities/connected" replace />} />
          <Route path="/communities/minhas/nova" element={<Navigate to="/communities/mine/new" replace />} />
          <Route path="/communities/minhas/:communityId/editar" element={<LegacyParam to={(params) => `/communities/mine/${params.communityId}/edit`} />} />
          <Route path="/communities/minhas/:communityId" element={<LegacyParam to={(params) => `/communities/mine/${params.communityId}`} />} />
          <Route path="/communities/minhas" element={<Navigate to="/communities/mine" replace />} />
          <Route path="/communities/configuracoes" element={<Navigate to="/communities/settings" replace />} />
          <Route path="/about" element={<Navigate to="/about/community" replace />} />
          <Route path="/about/community" element={<AppInfoPage />} />
          <Route path="/about/cantavi" element={<CantaviAboutPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/settings/general" element={<SettingsGeneralPage />} />
          <Route path="/settings/themes" element={<SettingsThemesPage />} />
          <Route path="/settings/accessibility" element={<SettingsAccessibilityPage />} />
          <Route path="/settings/community" element={<Navigate to="/communities/settings" replace />} />
          <Route path="/settings/geral" element={<Navigate to="/settings/general" replace />} />
          <Route path="/settings/temas" element={<Navigate to="/settings/themes" replace />} />
          <Route path="/settings/acessibilidade" element={<Navigate to="/settings/accessibility" replace />} />
          <Route path="/settings/comunidade" element={<Navigate to="/communities/settings" replace />} />
          <Route path="/settings/:section" element={<Navigate to="/settings" replace />} />
          <Route path="/category-themes" element={<CategoriesThemesPage />} />
          <Route path="/standard-themes" element={canManage ? <StandardThemesPage /> : <Navigate to="/category-themes" replace />} />
          <Route path="/standard-themes/:themeId/add" element={canManage ? <StandardThemeAddPage /> : <Navigate to="/category-themes" replace />} />
          <Route path="/standard-themes/:themeId" element={<StandardThemePage />} />
          <Route path="/inicio" element={<Navigate to="/start" replace />} />
          <Route path="/mais" element={<Navigate to="/more" replace />} />
          <Route path="/projecao" element={<Navigate to="/projection" replace />} />
          <Route path="/compartilhamento" element={<Navigate to="/share" replace />} />
          <Route path="/favoritos" element={<Navigate to="/favorites" replace />} />
          <Route path="/previsualizacao" element={<Navigate to="/previews" replace />} />
          <Route path="/versoes" element={<Navigate to="/versions" replace />} />
          <Route path="/comunidades" element={<Navigate to="/communities/connected" replace />} />
          <Route path="/configuracoes/geral" element={<Navigate to="/settings/general" replace />} />
          <Route path="/configuracoes/temas" element={<Navigate to="/settings/themes" replace />} />
          <Route path="/configuracoes/acessibilidade" element={<Navigate to="/settings/accessibility" replace />} />
          <Route path="/configuracoes/comunidade" element={<Navigate to="/communities/settings" replace />} />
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
          <Route path="/temas-padrao" element={<Navigate to={canManage ? "/standard-themes" : "/category-themes"} replace />} />
          <Route path="/temas/:themeId/adicionar" element={<Navigate to="/category-themes" replace />} />
          <Route path="/temas/:themeId" element={<Navigate to="/category-themes" replace />} />
          <Route path="/temas" element={<Navigate to="/category-themes" replace />} />
          <Route path="/catalogo/:mode" element={<LegacyCatalog />} />
          <Route path="/musicas/nova" element={<Navigate to="/songs/new" replace />} />
          <Route path="/musicas/:id/editar" element={<LegacyParam to={(params) => `/songs/${params.id}/edit`} />} />
          <Route path="/musicas/:id/info" element={<LegacyParam to={(params) => `/songs/${params.id}/info`} />} />
          <Route path="/musicas/:id" element={<LegacyParam to={(params) => `/songs/${params.id}`} />} />
          <Route path="/admin/geral" element={<Navigate to="/settings/general" replace />} />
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
  const { canUseProjection } = useCustomerPlan();
  if (!web || !canUseProjection) return <Navigate to="/more" replace />;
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
  const web = useWebApp();
  if (!web && !visible) return <Navigate to="/more" replace />;
  return <VersionsPage appOnly={web} />;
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

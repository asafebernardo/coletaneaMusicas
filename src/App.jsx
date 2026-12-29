import { lazy, Suspense, useEffect, useState } from "react";
import { Navigate, Route, Routes, useLocation, useNavigate, useParams } from "react-router-dom";
import AppFrame from "@/components/AppFrame.jsx";
import HomeLayout from "@/components/HomeLayout.jsx";
import WebSidebar from "@/components/WebSidebar.jsx";
import { useIsWebLayout, useMobileChrome, useWebApp } from "@/lib/webLayout.js";
import { isStandaloneMode } from "@/lib/pwa.js";
import { isLocalhost } from "@/lib/localhost.js";
import { canManageSongs } from "@/lib/songs.js";
import { ADMIN_PLACEHOLDER_FEATURES } from "@/lib/betaFeatures.js";
import { useExperimentalHome } from "@/lib/experimentalHome.js";
import AppInfoPage from "@/pages/AppInfoPage.jsx";
import AdminPage from "@/pages/AdminPage.jsx";
import AdminPlaceholderPage from "@/pages/AdminPlaceholderPage.jsx";
import CifradorPage from "@/pages/CifradorPage.jsx";
import CatalogPage from "@/pages/CatalogPage.jsx";
import ExperimentalHomePage from "@/pages/ExperimentalHomePage.jsx";
import CategoriesPage from "@/pages/CategoriesPage.jsx";
import SharingPage from "@/pages/SharingPage.jsx";
import FavoritesPage from "@/pages/FavoritesPage.jsx";
import LandingPage from "@/pages/LandingPage.jsx";
import MissingPreviewsPage from "@/pages/MissingPreviewsPage.jsx";
import PreviewsPage from "@/pages/PreviewsPage.jsx";
import ProjectionPage from "@/pages/ProjectionPage.jsx";
import AdminSettingsPage from "@/pages/AdminSettingsPage.jsx";
import SettingsPage, { AdminGeneralPage } from "@/pages/SettingsPage.jsx";
import SongFormPage from "@/pages/SongFormPage.jsx";
import SongCategoriesPage from "@/pages/SongCategoriesPage.jsx";
import AdminCategoriesPage from "@/pages/AdminCategoriesPage.jsx";
import SongInfoPage from "@/pages/SongInfoPage.jsx";
import SongThemeAddPage from "@/pages/SongThemeAddPage.jsx";
import SongThemePage from "@/pages/SongThemePage.jsx";
import CategoriesThemesPage from "@/pages/CategoriesThemesPage.jsx";
import ImportersPage from "@/pages/ImportersPage.jsx";
import SongPage from "@/pages/SongPage.jsx";
import VersionsPage from "@/pages/VersionsPage.jsx";
import { trackPageView } from "@/analytics/pwaAnalytics.js";

const WEB_MODE_KEY = "coletanea-web-mode";
const DownloadPage = lazy(() => import("@/pages/DownloadPage.jsx"));

function readEnteredWeb() {
  if (isStandaloneMode()) return true;
  try {
    return sessionStorage.getItem(WEB_MODE_KEY) === "1";
  } catch {
    return false;
  }
}

export default function App() {
  const canManage = canManageSongs();
  const web = useIsWebLayout();
  const [enteredWeb, setEnteredWeb] = useState(readEnteredWeb);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    trackPageView(location.pathname + location.search);
  }, [location.pathname, location.search]);

  const enterWebApp = () => {
    try {
      sessionStorage.setItem(WEB_MODE_KEY, "1");
    } catch {
      /* ignore */
    }
    setEnteredWeb(true);
  };

  if (!enteredWeb) {
    return (
      <AppFrame wide={web}>
        <LandingPage onEnterWeb={enterWebApp} />
      </AppFrame>
    );
  }

  return (
    <AppFrame navigation={web ? <WebSidebar /> : null}>
      <Routes>
        <Route
          path="/inicio"
          element={
            <LandingPage
              embedded
              onEnterWeb={() => {
                enterWebApp();
                navigate("/", { replace: true });
              }}
            />
          }
        />
        <Route element={<HomeLayout />}>
          <Route path="/" element={canManage ? <AdminHome /> : <CatalogPage />} />
          <Route path="/catalogo/:mode" element={canManage ? <ExperimentalCatalog /> : <Navigate to="/" replace />} />
          <Route path="/mais" element={<CategoriesPage />} />
          <Route path="/projecao" element={<ProjectionRoute />} />
          <Route path="/categorias" element={canManage ? <SongCategoriesPage /> : <Navigate to="/mais" replace />} />
          <Route path="/categorias/:type" element={canManage ? <SongCategoriesPage /> : <Navigate to="/mais" replace />} />
          <Route path="/compartilhamento" element={<SharingPage />} />
          <Route path="/favoritos" element={<FavoritesPage />} />
          <Route path="/previsualizacao" element={<PreviewsPage />} />
          <Route path="/versoes" element={<VersionsPage />} />
          <Route
            path="/admin"
            element={canManage ? <AdminPage /> : <Navigate to="/mais" replace />}
          />
          <Route
            path="/admin/categorias"
            element={canManage ? <AdminCategoriesPage /> : <Navigate to="/mais" replace />}
          />
          <Route
            path="/admin/previews"
            element={canManage ? <MissingPreviewsPage /> : <Navigate to="/mais" replace />}
          />
          <Route
            path="/admin/geral"
            element={canManage ? <AdminGeneralPage /> : <Navigate to="/mais" replace />}
          />
          <Route
            path="/admin/configuracoes"
            element={canManage ? <AdminSettingsPage /> : <Navigate to="/mais" replace />}
          />
          <Route
            path="/admin/cifrador"
            element={
              canManage ? <CifradorPage /> : <Navigate to="/mais" replace />
            }
          />
          <Route
            path="/admin/cifrador/cifraclub"
            element={
              canManage ? (
                <AdminPlaceholderPage
                  title="Cifraclub para Cifras"
                  backTo="/admin/cifrador"
                />
              ) : (
                <Navigate to="/mais" replace />
              )
            }
          />
          <Route
            path="/admin/cifrador/letramus"
            element={
              canManage ? (
                <AdminPlaceholderPage
                  title="Letramus para Cifras"
                  backTo="/admin/cifrador"
                />
              ) : (
                <Navigate to="/mais" replace />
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
              <Navigate to="/mais" replace />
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
                <Navigate to="/mais" replace />
              )
            }
          />
          <Route
            path="/admin/importers"
            element={canManage ? <ImportersPage /> : <Navigate to="/mais" replace />}
          />
          <Route
            path="/admin/importers/main"
            element={canManage ? <AdminPlaceholderPage title="Main importer" backTo="/admin/importers" /> : <Navigate to="/mais" replace />}
          />
          <Route
            path="/admin/importers/cifraclub"
            element={canManage ? <AdminPlaceholderPage title="Cifraclub importer" backTo="/admin/importers" /> : <Navigate to="/mais" replace />}
          />
          <Route
            path="/admin/importers/letramus"
            element={canManage ? <AdminPlaceholderPage title="Letramus importer" backTo="/admin/importers" /> : <Navigate to="/mais" replace />}
          />
          {ADMIN_PLACEHOLDER_FEATURES.map((feature) => (
            <Route
              key={feature.id}
              path={`/admin/${feature.id}`}
              element={canManage ? <AdminPlaceholderPage title={feature.label} /> : <Navigate to="/mais" replace />}
            />
          ))}
          <Route path="/instalar" element={<Navigate to="/admin/geral" replace />} />
          <Route path="/sobre" element={<AppInfoPage />} />
          <Route path="/configuracoes" element={<SettingsPage />} />
          <Route path="/configuracoes/geral" element={<Navigate to="/admin/geral" replace />} />
          <Route path="/configuracoes/:section" element={<Navigate to="/configuracoes" replace />} />
          <Route path="/categorias-temas" element={<CategoriesThemesPage />} />
          <Route path="/temas" element={<Navigate to="/categorias-temas" replace />} />
          <Route
            path="/temas/:themeId/adicionar"
            element={canManage ? <SongThemeAddPage /> : <Navigate to="/categorias-temas" replace />}
          />
          <Route path="/temas/:themeId" element={<SongThemePage />} />
          <Route path="/temas-padrao" element={<Navigate to="/categorias-temas" replace />} />
          <Route path="/temas-padrao/:themeId" element={<Navigate to="/categorias-temas" replace />} />
          <Route path="/temas-padrao/:themeId/adicionar" element={<Navigate to="/categorias-temas" replace />} />
          <Route path="*" element={<CatalogPage />} />
        </Route>
        <Route
          path="/musicas/nova"
          element={canManage ? <PhoneSongForm /> : <Navigate to="/" replace />}
        />
        <Route
          path="/musicas/:id/editar"
          element={canManage ? <PhoneSongForm /> : <Navigate to="/" replace />}
        />
        <Route path="/musicas/:id/info" element={<SongInfoPage />} />
        <Route path="/musicas/:id" element={<SongPage />} />
      </Routes>
    </AppFrame>
  );
}

function ProjectionRoute() {
  const web = useWebApp();
  if (!web || !isLocalhost()) return <Navigate to="/mais" replace />;
  return <ProjectionPage />;
}

function PhoneSongForm() {
  const preview = useMobileChrome();
  const { id } = useParams();
  if (preview) return <Navigate to={id ? `/musicas/${id}` : "/"} replace />;
  return <SongFormPage />;
}

function AdminHome() {
  const { visible, error } = useExperimentalHome();
  return visible ? <ExperimentalHomePage /> : <CatalogPage preferenceError={error} />;
}

function ExperimentalCatalog() {
  const { visible, error } = useExperimentalHome();
  const { mode } = useParams();
  if (!visible || !["letras", "vozes"].includes(mode)) return <Navigate to="/" replace />;
  return <CatalogPage mode={mode} preferenceError={error} />;
}

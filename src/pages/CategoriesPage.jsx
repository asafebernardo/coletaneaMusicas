import { Link } from "react-router-dom";
import AdminUiViewMenuRow from "@/components/AdminUiViewMenuRow.jsx";
import { MoreMenuColoredIcon } from "@/components/MoreMenuIcon.jsx";
import PageHeader from "@/components/PageHeader.jsx";
import { useI18n } from "@/lib/i18n.js";
import { groupedMoreMenuItems, moreMenuDescription } from "@/lib/appMenu.js";
import { useShowsAdminUi } from "@/lib/adminUiPreview.js";
import { useCanAdministerCommunity } from "@/lib/communityAccess.js";
import { useWebApp } from "@/lib/webLayout.js";
import { useVersionsPreference } from "@/lib/versionsPreference.js";
import { useCustomerPlan } from "@/lib/customerPlan.js";

export default function CategoriesPage() {
  const { t } = useI18n();
  const canAdministerPlatform = useCanAdministerCommunity();
  const showAdminMenu = useShowsAdminUi();
  const readOnlyCommunity = !canAdministerPlatform;
  const { visible: showVersions, error: versionsError } = useVersionsPreference();
  const web = useWebApp();
  const { canUseProjection } = useCustomerPlan();
  const sections = groupedMoreMenuItems({
    showVersions,
    showProjection: web && canUseProjection,
    showAdmin: showAdminMenu,
  });

  return (
    <>
      <PageHeader title="Mais+" subtitle="Categorias e outras opções" />

      {versionsError ? <p role="alert" className="px-4 py-2 text-sm text-danger">{versionsError}</p> : null}
      {canAdministerPlatform ? <AdminUiViewMenuRow /> : null}
      <div className="pb-2">
        {sections.map((section) => (
          <section key={section.id} className="border-b border-line/80 last:border-b-0">
            <h2 className="px-4 pb-1.5 pt-4 text-[0.6875rem] font-semibold uppercase tracking-wide text-ink-soft">
              {t(section.title)}
            </h2>
            <ul>
              {section.items.map((option) => (
                <li key={option.id} className="border-b border-line/80 last:border-b-0">
                  <Link
                    to={option.to}
                    className="flex min-h-14 w-full min-w-0 items-stretch gap-3 px-4 py-3 text-left hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-pine"
                  >
                    <MoreMenuColoredIcon id={option.id} />
                    <span aria-hidden className="w-px shrink-0 bg-ink-soft/35" />
                    <span className="flex min-w-0 flex-1 items-center justify-between gap-3">
                      <span className="min-w-0 flex-1">
                        <span className="flex min-w-0 items-center gap-2 text-[0.9375rem] font-medium text-ink">
                          <span className="truncate">{t(option.label)}</span>
                        </span>
                        <span className="mt-0.5 block truncate text-xs leading-snug text-ink-soft">
                          {t(moreMenuDescription(option, { readOnlyCommunity }))}
                        </span>
                      </span>
                      <span aria-hidden className="text-lg leading-none text-ink-soft">
                        ›
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}

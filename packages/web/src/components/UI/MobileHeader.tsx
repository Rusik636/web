import { useIsMobile } from "@meshtastic/ui";
import { MenuIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { cn } from "@core/utils/cn.ts";
import { useSidebar } from "@core/stores";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@meshtastic/ui";
import { DeviceInfoPanel } from "@components/DeviceInfoPanel.tsx";
import { useDevice, useNodeDB, useActiveConnection, useDefaultConnection } from "@core/stores";
import { useFirstSavedConnection } from "@app/core/stores/deviceStore/selectors.ts";
import {
  type LucideIcon,
  MapIcon,
  MessageSquareIcon,
  SettingsIcon,
  UsersIcon,
} from "lucide-react";
import { useLocation, useNavigate } from "@tanstack/react-router";
import { SidebarButton } from "@components/UI/Sidebar/SidebarButton.tsx";
import { SidebarSection } from "@components/UI/Sidebar/SidebarSection.tsx";
import { Spinner } from "@components/UI/Spinner.tsx";
import { Subtle } from "@components/UI/Typography/Subtle.tsx";
import { useAppStore } from "@core/stores";
import type React from "react";

interface NavLink {
  name: string;
  icon: LucideIcon;
  page: string;
  count?: number;
}

export const MobileHeader = () => {
  // Все хуки должны вызываться до любого условного возврата
  const isMobile = useIsMobile();
  const { t } = useTranslation("ui");
  const { openMobile, setOpenMobile } = useSidebar();
  const { hardware, metadata, unreadCounts } = useDevice();
  const nodeDB = useNodeDB();
  const { setCommandPaletteOpen } = useAppStore();
  const navigate = useNavigate({ from: "/" });
  const location = useLocation();
  const pathname = location.pathname.replace(/^\//, "");

  const activeConnection =
    useActiveConnection() ||
    useDefaultConnection() ||
    useFirstSavedConnection();

  // Вычисляем значения после всех хуков
  const myNode = hardware?.myNodeNum !== undefined && nodeDB?.getNode
    ? nodeDB.getNode(hardware.myNodeNum)
    : undefined;
  const numUnread = unreadCounts ? [...unreadCounts.values()].reduce((sum, v) => sum + v, 0) : 0;
  const nodeCount = nodeDB?.getNodesLength ? Math.max(nodeDB.getNodesLength() - 1, 0) : 0;
  const myMetadata = metadata.get(0);

  const pages: NavLink[] = [
    {
      name: t("navigation.messages"),
      icon: MessageSquareIcon,
      page: "messages",
      count: numUnread > 0 ? numUnread : undefined,
    },
    { name: t("navigation.map"), icon: MapIcon, page: "map" },
    {
      name: t("navigation.settings"),
      icon: SettingsIcon,
      page: "settings",
    },
    {
      name: t("navigation.nodes"),
      icon: UsersIcon,
      page: "nodes",
      count: nodeCount > 0 ? nodeCount : undefined,
    },
  ];

  // Условный возврат только после всех хуков
  if (!isMobile) {
    return null;
  }

  const handleNavClick = (page: string) => {
    if (myNode !== undefined) {
      navigate({ to: `/${page}` });
      setOpenMobile(false);
    }
  };

  return (
    <header
      className={cn(
        "sticky top-0 z-50 flex h-14 items-center gap-3 border-b shrink-0",
        "bg-background-primary/95 backdrop-blur supports-[backdrop-filter]:bg-background-primary/60",
        "border-slate-200 dark:border-slate-800",
        "safe-area-inset-top",
        "px-4",
      )}
    >
      <button
        type="button"
        onClick={() => setOpenMobile(true)}
        className={cn(
          "flex h-10 w-10 items-center justify-center rounded-lg",
          "text-foreground hover:bg-slate-100 dark:hover:bg-slate-800",
          "active:bg-slate-200 dark:active:bg-slate-700",
          "transition-colors touch-manipulation",
        )}
        aria-label={t("sidebar.collapseToggle.button.open")}
      >
        <MenuIcon size={22} />
      </button>

      <div className="flex flex-1 items-center gap-2.5 min-w-0">
        <img
          src="/logo.svg"
          alt={t("app.logo")}
          className="h-7 w-7 flex-shrink-0 rounded-lg"
        />
        <h1 className="text-base font-semibold text-foreground truncate">
          {t("app.title")}
        </h1>
      </div>

      <Sheet open={openMobile} onOpenChange={setOpenMobile}>
        <SheetContent
          side="left"
          className="w-[280px] p-0 sm:w-[320px] flex flex-col bg-background-primary"
        >
          <SheetHeader className="sr-only">
            <SheetTitle>{t("navigation.title")}</SheetTitle>
          </SheetHeader>
          <div className="flex h-full flex-col">
            <div className="flex h-14 items-center gap-2.5 border-b border-slate-200 dark:border-slate-800 px-4 shrink-0">
              <img
                src="/logo.svg"
                alt={t("app.logo")}
                className="h-7 w-7 flex-shrink-0 rounded-lg"
              />
              <h2 className="text-lg font-semibold text-foreground">
                {t("app.title")}
              </h2>
            </div>

            <div className="flex-1 overflow-y-auto">
              <SidebarSection label={t("navigation.title")} className="px-0 mt-2">
                {pages.map((link) => {
                  const isActive =
                    pathname === link.page || pathname.startsWith(`${link.page}/`);
                  return (
                    <SidebarButton
                      key={link.page}
                      count={link.count}
                      label={link.name}
                      Icon={link.icon}
                      onClick={() => handleNavClick(link.page)}
                      active={isActive}
                      disabled={myNode === undefined}
                    />
                  );
                })}
              </SidebarSection>

              <div className="border-t border-slate-200 dark:border-slate-800 mt-auto pt-4 px-4 pb-4">
                {myNode === undefined ? (
                  <div className="flex flex-col items-center justify-center py-6">
                    <Spinner />
                    <Subtle className="mt-4">{t("loading")}</Subtle>
                  </div>
                ) : (
                  <DeviceInfoPanel
                    isCollapsed={false}
                    setCommandPaletteOpen={() => setCommandPaletteOpen(true)}
                    setDialogOpen={() => {}}
                    user={myNode.user}
                    firmwareVersion={
                      myMetadata?.firmwareVersion ?? t("unknown.notAvailable")
                    }
                    deviceMetrics={{
                      batteryLevel: myNode.deviceMetrics?.batteryLevel,
                      voltage:
                        typeof myNode.deviceMetrics?.voltage === "number"
                          ? Math.abs(myNode.deviceMetrics?.voltage)
                          : undefined,
                    }}
                    connectionStatus={activeConnection?.status}
                    connectionName={activeConnection?.name}
                  />
                )}
              </div>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </header>
  );
};


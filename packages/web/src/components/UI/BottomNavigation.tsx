import { useIsMobile } from "@meshtastic/ui";
import { useTranslation } from "react-i18next";
import { cn } from "@core/utils/cn.ts";
import {
  MessageSquareIcon,
  UsersIcon,
  MapIcon,
  SettingsIcon,
  PlugIcon,
} from "lucide-react";
import { useLocation, useNavigate } from "@tanstack/react-router";
import { useDevice, useNodeDB } from "@core/stores";
import useLocalStorage from "@core/hooks/useLocalStorage.ts";
import type React from "react";

interface NavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  path: string;
  count?: number;
}

export const BottomNavigation = () => {
  const isMobile = useIsMobile();
  const { t } = useTranslation("ui");
  const navigate = useNavigate({ from: "/" });
  const location = useLocation();
  const { unreadCounts } = useDevice();
  const nodeDB = useNodeDB();

  const numUnread = unreadCounts ? [...unreadCounts.values()].reduce((sum, v) => sum + v, 0) : 0;
  const nodeCount = Math.max((nodeDB?.getNodesLength?.() ?? 0) - 1, 0);

  // Получаем последний выбранный чат для восстановления состояния
  // ВАЖНО: вызываем до условного возврата, чтобы соблюдать правила хуков
  const [lastChat] = useLocalStorage<{ type: "direct" | "broadcast"; chatId: number } | null>("meshtastic_last_chat", null);

  const navItems: NavItem[] = [
    {
      id: "messages",
      label: t("navigation.messages"),
      icon: MessageSquareIcon,
      path: "/messages",
      count: numUnread > 0 ? numUnread : undefined,
    },
    {
      id: "nodes",
      label: t("navigation.nodes"),
      icon: UsersIcon,
      path: "/nodes",
      count: nodeCount > 0 ? nodeCount : undefined,
    },
    {
      id: "map",
      label: t("navigation.map"),
      icon: MapIcon,
      path: "/map",
    },
    {
      id: "settings",
      label: t("navigation.settings"),
      icon: SettingsIcon,
      path: "/settings",
    },
    {
      id: "connections",
      label: t("navigation.connections"),
      icon: PlugIcon,
      path: "/connections",
    },
  ];

  if (!isMobile) {
    return null;
  }

  const currentPath = location.pathname;
  const isActive = (path: string) => {
    if (path === "/messages") {
      return currentPath.startsWith("/messages");
    }
    if (path === "/nodes") {
      return currentPath.startsWith("/nodes");
    }
    if (path === "/map") {
      return currentPath.startsWith("/map");
    }
    if (path === "/settings") {
      return currentPath.startsWith("/settings");
    }
    if (path === "/connections") {
      return currentPath === "/" || currentPath.startsWith("/connections");
    }
    return currentPath === path;
  };

  const handleNavClick = (path: string) => {
    // Если нажимаем на "Сообщения" и есть сохраненный чат, переходим на него
    if (path === "/messages" && lastChat) {
      navigate({ to: `/messages/${lastChat.type}/${lastChat.chatId}` });
    } else {
      navigate({ to: path });
    }
  };

  return (
    <nav
      className={cn(
        "fixed bottom-0 left-0 right-0 z-50",
        "bg-background-primary/95 backdrop-blur supports-[backdrop-filter]:bg-background-primary/60",
        "border-t border-slate-200 dark:border-slate-800",
        "safe-area-inset-bottom",
        "shadow-lg",
      )}
    >
      <div className="flex items-center justify-center gap-0.5 max-w-screen-lg mx-auto px-1 py-1.5">
        {navItems.map((item) => {
          const active = isActive(item.path);
          const Icon = item.icon;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.path)}
              className={cn(
                "flex flex-col items-center justify-center",
                "flex-1 min-w-0 py-2 px-1.5 rounded-lg",
                "transition-all duration-200",
                "touch-manipulation",
                "active:scale-95",
                active
                  ? "text-primary bg-primary/10 dark:bg-primary/20"
                  : "text-slate-600 dark:text-slate-400 active:bg-slate-100 dark:active:bg-slate-800",
              )}
              aria-label={item.label}
              aria-current={active ? "page" : undefined}
            >
              <div className="relative mb-0.5">
                <Icon
                  size={20}
                  className={cn(
                    "transition-all duration-200",
                    active && "scale-110",
                    active ? "stroke-[2.5]" : "stroke-2"
                  )}
                />
                {item.count !== undefined && item.count > 0 && (
                  <span
                    className={cn(
                      "absolute -top-1.5 -right-1.5",
                      "flex items-center justify-center",
                      "min-w-[18px] h-[18px] px-1",
                      "text-[10px] font-bold text-white",
                      "rounded-full",
                      "shadow-sm",
                      active
                        ? "bg-primary"
                        : "bg-blue-500 dark:bg-blue-600",
                    )}
                  >
                    {item.count > 99 ? "99+" : item.count}
                  </span>
                )}
              </div>
              <span
                className={cn(
                  "text-[11px] font-medium truncate w-full text-center leading-tight",
                  active && "font-semibold text-primary",
                )}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};


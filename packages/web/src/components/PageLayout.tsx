import { ErrorPage } from "@components/UI/ErrorPage.tsx";
import Footer from "@components/UI/Footer.tsx";
import { Spinner } from "@components/UI/Spinner.tsx";
import { MobileHeader } from "@components/UI/MobileHeader.tsx";
import { cn } from "@core/utils/cn.ts";
import { useIsMobile } from "@meshtastic/ui";
import type { LucideIcon } from "lucide-react";
import type React from "react";
import { ErrorBoundary } from "react-error-boundary";

export interface ActionItem {
  key: string;
  icon?: LucideIcon;
  iconClasses?: string;
  onClick: () => void;
  disabled?: boolean;
  isLoading?: boolean;
  ariaLabel?: string;
  label?: string;
  className?: string;
}

export interface PageLayoutProps {
  label: string;
  actions?: ActionItem[];
  children: React.ReactNode;
  leftBar?: React.ReactNode;
  rightBar?: React.ReactNode;
  noPadding?: boolean;
  leftBarClassName?: string;
  rightBarClassName?: string;
  topBarClassName?: string;
  contentClassName?: string;
}

export const PageLayout = ({
  label,
  actions,
  children,
  leftBar,
  rightBar,
  noPadding,
  leftBarClassName,
  rightBarClassName,
  topBarClassName,
  contentClassName,
}: PageLayoutProps) => {
  const isMobile = useIsMobile();

  return (
    <div style={isMobile ? { width: "100%", maxWidth: "100vw", minWidth: 0, margin: 0, padding: 0, boxSizing: "border-box", display: "flex", flexDirection: "column", position: "relative", left: 0, right: 0 } : { width: "100%", boxSizing: "border-box" }}>
      <ErrorBoundary FallbackComponent={ErrorPage}>
        {/* Mobile Header - только на мобильных */}
        {isMobile && <MobileHeader />}

        <div className={cn(
          "flex flex-1 bg-background text-foreground min-h-0",
          isMobile ? "flex-col w-full" : "overflow-hidden w-full"
        )} style={isMobile ? { width: "100%", maxWidth: "100vw", minWidth: 0, margin: 0, padding: 0, position: "relative", left: 0, right: 0, boxSizing: "border-box", transform: "none", display: "flex", flexDirection: "column" } : { width: "100%", boxSizing: "border-box" }}>
        {/* Left Sidebar - только для десктопа */}
        {!isMobile && leftBar && (
          <aside
            className={cn(
              "px-2 pr-0 shrink-0 border-r border-slate-200 dark:border-slate-800",
              leftBarClassName,
            )}
          >
            {leftBar}
          </aside>
        )}

        <div className="flex flex-1 flex-col min-w-0 min-h-0" style={isMobile ? { width: "100%", maxWidth: "100vw", flex: "1 1 100%", minWidth: 0, margin: 0, padding: 0, position: "relative", left: 0, right: 0, boxSizing: "border-box", transform: "none" } : { width: "100%", boxSizing: "border-box" }}>
          {/* Desktop Header */}
          {!isMobile && (
            <header
              className={cn(
                "flex h-14 shrink-0 items-center border-b border-slate-200 dark:border-slate-800 bg-background-primary",
                "px-4",
                topBarClassName,
              )}
            >
              <div className="flex flex-1 items-center justify-between min-w-0">
                <h1 className="text-lg font-semibold text-foreground truncate">
                  {label}
                </h1>
                {actions && actions.length > 0 && (
                  <div className="flex items-center gap-2 shrink-0 ml-4">
                    {actions.map((action) => (
                      <button
                        key={action.key}
                        type="button"
                        disabled={action.disabled || action.isLoading}
                        className={cn(
                          "flex items-center gap-2 px-3 py-1.5 rounded-md",
                          "text-sm font-medium text-foreground",
                          "transition-colors duration-150",
                          "hover:bg-slate-100 dark:hover:bg-slate-800",
                          "disabled:opacity-50 disabled:cursor-not-allowed",
                          action.className,
                        )}
                        onClick={action.onClick}
                        aria-label={action.ariaLabel || action.label || `Action ${action.key}`}
                        aria-disabled={action.disabled}
                        aria-busy={action.isLoading}
                      >
                        {action.icon &&
                          (action.isLoading ? (
                            <Spinner size="sm" />
                          ) : (
                            <action.icon
                              className={cn("h-4 w-4", action.iconClasses)}
                            />
                          ))}
                        {action.label && <span>{action.label}</span>}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </header>
          )}

          {/* Mobile Page Title Bar */}
          {isMobile && (
            <div className="flex h-12 items-center gap-2 border-b border-slate-200 dark:border-slate-800 bg-background-primary px-4 shrink-0">
              {actions && actions.length > 0 && actions[0]?.key === "back" && (() => {
                const backAction = actions[0];
                const BackIcon = backAction.icon;
                return (
                  <button
                    type="button"
                    onClick={backAction.onClick}
                    className={cn(
                      "flex h-9 w-9 items-center justify-center rounded-md shrink-0",
                      "text-foreground transition-colors",
                      "hover:bg-slate-100 dark:hover:bg-slate-800",
                      "active:bg-slate-200 dark:active:bg-slate-700",
                      "touch-manipulation"
                    )}
                    aria-label={backAction.ariaLabel || "Назад"}
                  >
                    {BackIcon && (
                      <BackIcon className="h-5 w-5" />
                    )}
                  </button>
                );
              })()}
              <h2 className="text-base font-semibold text-foreground truncate flex-1">
                {label}
              </h2>
              {actions && actions.length > 0 && (
                <div className="flex items-center gap-1 shrink-0">
                  {actions
                    .filter((action) => action.key !== "back")
                    .map((action) => {
                      const ActionIcon = action.icon;
                      return (
                        <button
                          key={action.key}
                          type="button"
                          disabled={action.disabled || action.isLoading}
                          className={cn(
                            "flex h-9 w-9 items-center justify-center rounded-md",
                            "text-foreground transition-colors",
                            "hover:bg-slate-100 dark:hover:bg-slate-800",
                            "active:bg-slate-200 dark:active:bg-slate-700",
                            "disabled:opacity-50 disabled:cursor-not-allowed",
                            "touch-manipulation",
                            action.className,
                          )}
                          onClick={action.onClick}
                          aria-label={action.ariaLabel || action.label || `Action ${action.key}`}
                        >
                          {ActionIcon &&
                            (action.isLoading ? (
                              <Spinner size="sm" />
                            ) : (
                              <ActionIcon
                                className={cn("h-5 w-5", action.iconClasses)}
                              />
                            ))}
                        </button>
                      );
                    })}
                </div>
              )}
            </div>
          )}

          {/* Main Content */}
          <main
            className={cn(
              "flex-1 flex flex-col min-h-0",
              isMobile ? "pb-20 safe-area-inset-bottom w-full" : "overflow-hidden w-full",
              !noPadding && (isMobile ? "px-0" : "p-4"),
              contentClassName,
            )}
            style={isMobile ? { width: "100%", maxWidth: "100vw", minWidth: 0, margin: 0, paddingLeft: 0, paddingRight: 0, position: "relative", left: 0, right: 0, boxSizing: "border-box", transform: "none" } : { width: "100%", boxSizing: "border-box" }}
          >
            {children}
          </main>

          {/* Desktop Footer */}
          {!isMobile && <Footer />}
        </div>

        {/* Right Sidebar - только для десктопа */}
        {!isMobile && rightBar && (
          <aside
            className={cn(
              "w-64 shrink-0 border-l border-slate-200 dark:border-slate-800 bg-background-primary",
              "overflow-hidden flex flex-col",
              rightBarClassName,
            )}
          >
            {rightBar}
          </aside>
        )}
      </div>
      </ErrorBoundary>
    </div>
  );
};

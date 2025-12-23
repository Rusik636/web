import { DeviceWrapper } from "@app/DeviceWrapper.tsx";
import { CommandPalette } from "@components/CommandPalette/index.tsx";
import { DialogManager } from "@components/Dialog/DialogManager.tsx";
import { KeyBackupReminder } from "@components/KeyBackupReminder.tsx";
import { Toaster } from "@components/Toaster.tsx";
import { ErrorPage } from "@components/UI/ErrorPage.tsx";
import Footer from "@components/UI/Footer.tsx";
import { BottomNavigation } from "@components/UI/BottomNavigation.tsx";
import { useTheme } from "@core/hooks/useTheme.ts";
import { SidebarProvider, useAppStore, useDeviceStore } from "@core/stores";
import { Connections } from "@pages/Connections/index.tsx";
import { Outlet } from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";
import { ErrorBoundary } from "react-error-boundary";
import { MapProvider } from "react-map-gl/maplibre";

export function App() {
  useTheme();

  const { getDevice } = useDeviceStore();
  const { selectedDeviceId } = useAppStore();

  const device = getDevice(selectedDeviceId);

  return (
    // <ThemeProvider defaultTheme="system" storageKey="theme">
    <ErrorBoundary FallbackComponent={ErrorPage}>
      {/* <NewDeviceDialog
        open={connectDialogOpen}
        onOpenChange={(open) => {
          setConnectDialogOpen(open);
        }}
      /> */}
      <Toaster />
      {import.meta.env.DEV && (
        <div className="hidden md:block">
          <TanStackRouterDevtools position="bottom-right" />
        </div>
      )}
      <DeviceWrapper deviceId={selectedDeviceId}>
        <div
          className="flex h-screen flex-col bg-background-primary text-text-primary overflow-hidden w-full"
          style={{ scrollbarWidth: "thin", width: "100%", maxWidth: "100vw", boxSizing: "border-box" }}
        >
          <SidebarProvider>
            <div className="h-full flex flex-1 flex-col min-h-0 w-full" style={{ width: "100%", maxWidth: "100vw", minWidth: 0, boxSizing: "border-box" }}>
              {device ? (
                <div className="h-full flex flex-1 min-w-0 min-h-0 w-full" style={{ width: "100%", maxWidth: "100vw", minWidth: 0, boxSizing: "border-box" }}>
                  <DialogManager />
                  <KeyBackupReminder />
                  <CommandPalette />
                  <MapProvider>
                    <Outlet />
                  </MapProvider>
                </div>
              ) : (
                <>
                  <Connections />
                  <Footer />
                </>
              )}
            </div>
          </SidebarProvider>
          <BottomNavigation />
        </div>
      </DeviceWrapper>
    </ErrorBoundary>
    // </ThemeProvider>
  );
}

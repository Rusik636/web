import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@meshtastic/ui";
import { useIsMobile } from "@meshtastic/ui";
import { cn } from "@core/utils/cn.ts";
import type React from "react";

interface MobileSidebarProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  side?: "left" | "right";
  title?: string;
  children: React.ReactNode;
  className?: string;
}

export const MobileSidebar = ({
  open,
  onOpenChange,
  side = "left",
  title,
  children,
  className,
}: MobileSidebarProps) => {
  const isMobile = useIsMobile();

  if (!isMobile) {
    return null;
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side={side}
        className={cn(
          "w-[280px] p-0 sm:w-[320px]",
          "flex flex-col",
          className,
        )}
      >
        {title && (
          <SheetHeader className="border-b border-slate-200 dark:border-slate-800 px-4 py-3 shrink-0">
            <SheetTitle className="text-base font-semibold">{title}</SheetTitle>
          </SheetHeader>
        )}
        <div className="flex-1 overflow-y-auto -webkit-overflow-scrolling-touch overscroll-behavior-contain">
          {children}
        </div>
      </SheetContent>
    </Sheet>
  );
};


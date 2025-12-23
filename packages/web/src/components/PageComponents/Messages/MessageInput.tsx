import { Button } from "@components/UI/Button.tsx";
import { Input } from "@components/UI/Input.tsx";
import { useMessages } from "@core/stores";
import { useIsMobile } from "@meshtastic/ui";
import type { Types } from "@meshtastic/core";
import { SendIcon, Plus, Mic } from "lucide-react";
import { startTransition, useState } from "react";
import { useTranslation } from "react-i18next";
import { cn } from "@core/utils/cn.ts";

export interface MessageInputProps {
  onSend: (message: string) => void;
  to: Types.Destination;
  maxBytes: number;
  floating?: boolean; // Если true, input будет floating как у ChatGPT
}

export const MessageInput = ({ onSend, to, maxBytes, floating = false }: MessageInputProps) => {
  const messageStore = useMessages();
  const { t } = useTranslation("messages");
  const isMobile = useIsMobile();

  const calculateBytes = (text: string) => new Blob([text]).size;

  // Безопасно получаем draft, если store готов
  const getDraftSafe = (key: Types.Destination): string => {
    if (!messageStore?.getDraft) {
      return "";
    }
    try {
      return messageStore.getDraft(key);
    } catch {
      return "";
    }
  };

  const setDraftSafe = (key: Types.Destination, message: string): void => {
    if (!messageStore?.setDraft) {
      return;
    }
    try {
      messageStore.setDraft(key, message);
    } catch {
      // Игнорируем ошибки, если store еще не готов
    }
  };

  const clearDraftSafe = (key: Types.Destination): void => {
    if (!messageStore?.clearDraft) {
      return;
    }
    try {
      messageStore.clearDraft(key);
    } catch {
      // Игнорируем ошибки, если store еще не готов
    }
  };

  const initialDraft = getDraftSafe(to);
  const [localDraft, setLocalDraft] = useState(initialDraft);
  const [messageBytes, setMessageBytes] = useState(() =>
    calculateBytes(initialDraft),
  );

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    const byteLength = calculateBytes(newValue);

    if (byteLength <= maxBytes) {
      setLocalDraft(newValue);
      setMessageBytes(byteLength);
      setDraftSafe(to, newValue);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!localDraft.trim()) {
      return;
    }
    setMessageBytes(0);

    startTransition(() => {
      onSend(localDraft.trim());
      setLocalDraft("");
      clearDraftSafe(to);
    });
  };

  return (
    <div className={cn(
      floating
        ? "fixed left-0 right-0 z-[60]"
        : "w-full shrink-0",
      floating && isMobile
        ? "bottom-4 safe-area-inset-bottom"
        : floating
          ? "bottom-0"
          : "",
      floating
        ? "bg-transparent"
        : "bg-gradient-to-t from-background-primary via-background-primary/98 to-background-primary/95",
      floating
        ? ""
        : "backdrop-blur-xl supports-[backdrop-filter]:bg-background-primary/80",
      floating
        ? ""
        : "border-t border-slate-200/60 dark:border-slate-800/60 shadow-[0_-4px_20px_-2px_rgba(0,0,0,0.05)] dark:shadow-[0_-4px_20px_-2px_rgba(0,0,0,0.3)]",
      isMobile && floating && "px-4 sm:px-6",
      isMobile && !floating && "pb-28 safe-area-inset-bottom relative z-[60]"
    )}>
      {floating ? (
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className={cn(
            "rounded-full",
            "bg-slate-100 dark:bg-slate-800",
            "border border-slate-200/50 dark:border-slate-700/50",
            "shadow-[0_8px_32px_-4px_rgba(0,0,0,0.1)] dark:shadow-[0_8px_32px_-4px_rgba(0,0,0,0.4)]",
            "transition-all duration-200"
          )}>
            <form
              className="flex items-center gap-2 px-3 py-2.5"
              name="messageInput"
              onSubmit={handleSubmit}
            >
              {/* Plus icon слева */}
              <button
                type="button"
                className={cn(
                  "flex h-9 w-9 items-center justify-center rounded-full shrink-0",
                  "text-slate-600 dark:text-slate-300",
                  "hover:bg-slate-200 dark:hover:bg-slate-700",
                  "active:bg-slate-300 dark:active:bg-slate-600",
                  "transition-colors duration-150",
                  "touch-manipulation"
                )}
                aria-label="Добавить"
              >
                <Plus size={18} className="stroke-[2.5]" />
              </button>

              {/* Input поле */}
              <div className="flex-1 min-w-0">
                <Input
                  minLength={1}
                  name="messageInput"
                  placeholder={t("sendMessage.placeholder")}
                  autoComplete="off"
                  value={localDraft}
                  onChange={handleInputChange}
                  className={cn(
                    "w-full",
                    "h-10 text-base",
                    "rounded-full border-0",
                    "bg-transparent",
                    "focus:ring-0 focus:outline-none",
                    "shadow-none",
                    "placeholder:text-slate-500 dark:placeholder:text-slate-400",
                    "text-slate-900 dark:text-slate-100",
                    "touch-manipulation",
                    "px-0"
                  )}
                />
              </div>

              {/* Микрофон и кнопка отправки */}
              <div className="flex items-center gap-1.5 shrink-0">
                {!localDraft.trim() && (
                  <button
                    type="button"
                    className={cn(
                      "flex h-9 w-9 items-center justify-center rounded-full shrink-0",
                      "text-slate-600 dark:text-slate-300",
                      "hover:bg-slate-200 dark:hover:bg-slate-700",
                      "active:bg-slate-300 dark:active:bg-slate-600",
                      "transition-colors duration-150",
                      "touch-manipulation"
                    )}
                    aria-label="Голосовой ввод"
                  >
                    <Mic size={18} className="stroke-2" />
                  </button>
                )}
                <Button
                  type="submit"
                  variant="default"
                  className={cn(
                    "shrink-0",
                    "h-9 w-9 rounded-full p-0",
                    "bg-slate-900 dark:bg-slate-700",
                    "hover:bg-slate-800 dark:hover:bg-slate-600",
                    "text-white",
                    "shadow-md hover:shadow-lg",
                    "transition-all duration-200 ease-out",
                    "active:scale-95",
                    "touch-manipulation",
                    !localDraft.trim() && "opacity-50 cursor-not-allowed"
                  )}
                  aria-label={t("sendMessage.sendButton")}
                  disabled={!localDraft.trim()}
                >
                  {localDraft.trim() ? (
                    <SendIcon size={16} className="stroke-[2.5]" />
                  ) : (
                    <div className="h-3 w-3 rounded-sm bg-white" />
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      ) : (
        <form
          className={cn(
            "flex items-end gap-3 p-4",
            isMobile && "px-5 pb-3"
          )}
          name="messageInput"
          onSubmit={handleSubmit}
        >
          <div className="flex-1 min-w-0">
            <div className="relative">
              <Input
                minLength={1}
                name="messageInput"
                placeholder={t("sendMessage.placeholder")}
                autoComplete="off"
                value={localDraft}
                onChange={handleInputChange}
                className={cn(
                  "w-full",
                  isMobile ? "h-12 text-base" : "h-11",
                  "rounded-2xl border-2",
                  "bg-white/90 dark:bg-slate-800/90",
                  "border-slate-200/80 dark:border-slate-700/80",
                  "focus:border-primary/50 dark:focus:border-primary/50",
                  "focus:ring-2 focus:ring-primary/20 dark:focus:ring-primary/30",
                  "shadow-sm hover:shadow-md",
                  "transition-all duration-200 ease-out",
                  "placeholder:text-slate-400/70 dark:placeholder:text-slate-500/70",
                  "touch-manipulation",
                  "backdrop-blur-sm"
                )}
              />
            </div>
            {isMobile && (
              <div className="flex justify-end mt-2 px-1">
                <span className={cn(
                  "text-xs font-medium transition-colors duration-200",
                  messageBytes > maxBytes * 0.9
                    ? "text-amber-600 dark:text-amber-400"
                    : messageBytes > maxBytes * 0.75
                      ? "text-slate-600 dark:text-slate-400"
                      : "text-slate-500/70 dark:text-slate-500/70"
                )}>
                  {messageBytes}/{maxBytes}
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {!isMobile && (
              <span className={cn(
                "text-xs font-medium whitespace-nowrap transition-colors duration-200",
                messageBytes > maxBytes * 0.9
                  ? "text-amber-600 dark:text-amber-400"
                  : messageBytes > maxBytes * 0.75
                    ? "text-slate-600 dark:text-slate-400"
                    : "text-slate-500/70 dark:text-slate-500/70"
              )}>
                {messageBytes}/{maxBytes}
              </span>
            )}
            <Button
              type="submit"
              variant="default"
              className={cn(
                "shrink-0",
                isMobile ? "h-12 w-12 rounded-2xl" : "h-11 w-11 rounded-xl",
                "bg-gradient-to-br from-primary to-primary/90",
                "hover:from-primary/90 hover:to-primary/80",
                "dark:from-primary dark:to-primary/90",
                "dark:hover:from-primary/90 dark:hover:to-primary/80",
                "shadow-lg hover:shadow-xl",
                "transition-all duration-200 ease-out",
                "active:scale-95",
                "touch-manipulation",
                !localDraft.trim() && "opacity-40 cursor-not-allowed grayscale"
              )}
              aria-label={t("sendMessage.sendButton")}
              disabled={!localDraft.trim()}
            >
              <SendIcon
                size={isMobile ? 22 : 20}
                className={cn(
                  "transition-transform duration-200",
                  localDraft.trim() && "group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                )}
              />
            </Button>
          </div>
        </form>
      )}
    </div>
  );
};

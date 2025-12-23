import { messagesWithParamsRoute } from "@app/routes.tsx";
import { ChannelChat } from "@components/PageComponents/Messages/ChannelChat.tsx";
import { MessageInput } from "@components/PageComponents/Messages/MessageInput.tsx";
import { PageLayout } from "@components/PageLayout.tsx";
import { Sidebar } from "@components/Sidebar.tsx";
import { Avatar } from "@components/UI/Avatar.tsx";
import { Input } from "@components/UI/Input.tsx";
import { MobileSidebar } from "@components/UI/MobileSidebar.tsx";
import { SidebarButton } from "@components/UI/Sidebar/SidebarButton.tsx";
import { SidebarSection } from "@components/UI/Sidebar/SidebarSection.tsx";
import { useToast } from "@core/hooks/useToast.ts";
import {
  MessageState,
  MessageType,
  useDevice,
  useMessages,
  useNodeDB,
  useSidebar,
} from "@core/stores";
import { cn } from "@core/utils/cn.ts";
import { randId } from "@core/utils/randId.ts";
import { useIsMobile } from "@meshtastic/ui";
import { Protobuf, Types } from "@meshtastic/core";
import { useNavigate, useLocation } from "@tanstack/react-router";
import { HashIcon, LockIcon, LockOpenIcon, ArrowLeft } from "lucide-react";
import {
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useTranslation } from "react-i18next";
import { getChannelName } from "../components/PageComponents/Channels/Channels.tsx";
import useLocalStorage from "@core/hooks/useLocalStorage.ts";

type NodeInfoWithUnread = Protobuf.Mesh.NodeInfo & { unreadCount: number };

function SelectMessageChat() {
  const { t } = useTranslation("messages");
  return (
    <div className="flex-1 flex items-center justify-center text-slate-500 p-4">
      {t("selectChatPrompt.text", { ns: "messages" })}
    </div>
  );
}

// Компонент списка чатов для мобильных устройств
function ChatList({
  channels,
  nodes,
  onChannelClick,
  onNodeClick,
  getUnreadCount,
  getChannelName,
  hasNodeError,
  getMessages,
  getMyNode,
  config,
  t
}: {
  channels: Array<{ index: number; settings?: { name?: string } }>;
  nodes: NodeInfoWithUnread[];
  onChannelClick: (index: number) => void;
  onNodeClick: (nodeNum: number) => void;
  getUnreadCount: (id: number) => number;
  getChannelName: (channel: any) => string;
  hasNodeError: (nodeNum: number) => boolean;
  getMessages: (params: { type: MessageType.Broadcast; channelId: Types.ChannelNumber } | { type: MessageType.Direct; nodeA: number; nodeB: number }) => Array<{ message: string; date: number }>;
  getMyNode: () => Protobuf.Mesh.NodeInfo | undefined;
  config?: { display?: { use12hClock?: boolean } };
  t: any;
}) {
  // Все хуки должны вызываться до условного возврата
  const isMobile = useIsMobile();
  const { i18n } = useTranslation();

  // Функция для форматирования времени
  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    const locale = i18n.language || (typeof navigator !== "undefined" ? navigator.language : "en-US");
    return date.toLocaleTimeString(locale, {
      hour: "numeric",
      minute: "2-digit",
      hour12: config?.display?.use12hClock ?? true,
    });
  };

  // Фильтруем каналы с сообщениями
  const channelsWithMessages = useMemo(() => {
    return channels
      .map((channel) => {
        try {
          const messages = getMessages({
            type: MessageType.Broadcast,
            channelId: channel.index as Types.ChannelNumber,
          });
          if (messages.length === 0) return null;

          const sortedMessages = [...messages].sort((a, b) => b.date - a.date);
          const lastMessage = sortedMessages[0];

          if (!lastMessage) return null;

          return {
            channel,
            lastMessage: lastMessage.message,
            lastMessageTime: lastMessage.date,
          };
        } catch {
          return null;
        }
      })
      .filter((item): item is NonNullable<typeof item> => item !== null)
      .sort((a, b) => b.lastMessageTime - a.lastMessageTime);
  }, [channels, getMessages]);

  // Фильтруем узлы с сообщениями
  const nodesWithMessages = useMemo(() => {
    const myNode = getMyNode?.();
    if (!myNode) return [];

    return nodes
      .map((node) => {
        try {
          const messages = getMessages({
            type: MessageType.Direct,
            nodeA: myNode.num,
            nodeB: node.num,
          });
          if (messages.length === 0) return null;

          const sortedMessages = [...messages].sort((a, b) => b.date - a.date);
          const lastMessage = sortedMessages[0];

          if (!lastMessage) return null;

          return {
            node,
            lastMessage: lastMessage.message,
            lastMessageTime: lastMessage.date,
          };
        } catch {
          return null;
        }
      })
      .filter((item): item is NonNullable<typeof item> => item !== null)
      .sort((a, b) => b.lastMessageTime - a.lastMessageTime);
  }, [nodes, getMessages, getMyNode]);

  // Условный возврат только после всех хуков
  if (!isMobile) {
    return null;
  }

  return (
    <div className="flex-1 overflow-y-auto w-full pb-20 safe-area-inset-bottom">
      <div className="p-4 space-y-4">
        {/* Каналы */}
        {channelsWithMessages.length > 0 && (
          <div>
            <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3 px-2">
              {t("navigation.channels", { ns: "ui" })}
            </h2>
            <div className="space-y-2">
              {channelsWithMessages.map(({ channel, lastMessage, lastMessageTime }) => (
                <button
                  key={channel.index}
                  type="button"
                  onClick={() => {
                    // #region agent log
                    fetch('http://127.0.0.1:7243/ingest/f358fba0-7947-4ba5-9597-3cda2698144c',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'Messages.tsx:169',message:'ChatList channel button clicked',data:{channelIndex:channel.index,channelIndexType:typeof channel.index},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
                    // #endregion
                    onChannelClick(channel.index);
                  }}
                  className={cn(
                    "w-full flex items-start gap-3 p-3 rounded-xl",
                    "bg-white dark:bg-slate-800",
                    "border border-slate-200 dark:border-slate-700",
                    "hover:bg-slate-50 dark:hover:bg-slate-700",
                    "active:bg-slate-100 dark:active:bg-slate-600",
                    "transition-colors duration-150",
                    "touch-manipulation",
                    "text-left"
                  )}
                >
                  <div className="flex-shrink-0 mt-0.5">
                    <HashIcon size={20} className="text-slate-500 dark:text-slate-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <div className="font-medium text-slate-900 dark:text-slate-100 truncate">
                        {getChannelName(channel)}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 shrink-0">
                        {formatTime(lastMessageTime)}
                      </div>
                    </div>
                    <div className="text-sm text-slate-600 dark:text-slate-400 truncate">
                      {lastMessage}
                    </div>
                  </div>
                  {getUnreadCount(channel.index) > 0 && (
                    <div className="flex-shrink-0 mt-0.5">
                      <span className="flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-primary text-white text-xs font-semibold">
                        {getUnreadCount(channel.index)}
                      </span>
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Узлы */}
        {nodesWithMessages.length > 0 && (
          <div>
            <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3 px-2">
              {t("navigation.nodes", { ns: "ui" })}
            </h2>
            <div className="space-y-2">
              {nodesWithMessages.map(({ node, lastMessage, lastMessageTime }) => (
                <button
                  key={node.num}
                  type="button"
                  onClick={() => onNodeClick(node.num)}
                  className={cn(
                    "w-full flex items-start gap-3 p-3 rounded-xl",
                    "bg-white dark:bg-slate-800",
                    "border border-slate-200 dark:border-slate-700",
                    "hover:bg-slate-50 dark:hover:bg-slate-700",
                    "active:bg-slate-100 dark:active:bg-slate-600",
                    "transition-colors duration-150",
                    "touch-manipulation",
                    "text-left"
                  )}
                >
                  <div className="flex-shrink-0">
                    <Avatar
                      nodeNum={node.num}
                      size="sm"
                      showError={hasNodeError?.(node.num) ?? false}
                      showFavorite={node.isFavorite}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <div className="font-medium text-slate-900 dark:text-slate-100 truncate">
                        {node.user?.longName ?? t("unknown.longName")}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 shrink-0">
                        {formatTime(lastMessageTime)}
                      </div>
                    </div>
                    <div className="text-sm text-slate-600 dark:text-slate-400 truncate">
                      {lastMessage}
                    </div>
                  </div>
                  {node.unreadCount > 0 && (
                    <div className="flex-shrink-0 mt-0.5">
                      <span className="flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-primary text-white text-xs font-semibold">
                        {node.unreadCount}
                      </span>
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Пустое состояние */}
        {channelsWithMessages.length === 0 && nodesWithMessages.length === 0 && (
          <div className="flex-1 flex items-center justify-center text-slate-500 dark:text-slate-400 p-8">
            <div className="text-center">
              <p className="text-sm">{t("selectChatPrompt.text", { ns: "messages" })}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export const MessagesPage = () => {
  const { channels, getUnreadCount, resetUnread, connection, config } = useDevice();
  const nodeDB = useNodeDB();
  const getNodes = nodeDB?.getNodes;
  const getNode = nodeDB?.getNode;
  const getMyNode = nodeDB?.getMyNode;
  const hasNodeError = nodeDB?.hasNodeError;

  const { getMessages, setMessageState } = useMessages();

  // Получаем параметры из URL вручную, чтобы избежать ошибки при отсутствии параметров
  const location = useLocation();
  const pathMatch = location.pathname.match(/^\/messages\/(direct|broadcast)\/(\d+)$/);
  const type = pathMatch?.[1] as "direct" | "broadcast" | undefined;
  const chatId = pathMatch?.[2] ? Number(pathMatch[2]) : undefined;
  // #region agent log
  useEffect(() => {
    fetch('http://127.0.0.1:7243/ingest/f358fba0-7947-4ba5-9597-3cda2698144c',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'Messages.tsx:297',message:'Route params parsed from URL',data:{type,chatId,typeType:typeof type,chatIdType:typeof chatId,pathname:location.pathname,hasMatch:!!pathMatch},timestamp:Date.now(),sessionId:'debug-session',runId:'run2',hypothesisId:'F'})}).catch(()=>{});
  }, [type, chatId, location.pathname, pathMatch]);
  // #endregion

  const navigate = useNavigate();
  const { toast } = useToast();
  const { isCollapsed } = useSidebar();
  const isMobile = useIsMobile();
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [leftSidebarOpen, setLeftSidebarOpen] = useState(false);
  const [rightSidebarOpen, setRightSidebarOpen] = useState(false);
  const { t } = useTranslation(["messages", "channels", "ui"]);
  const deferredSearch = useDeferredValue(searchTerm);

  // Сохраняем последний выбранный чат для восстановления состояния
  const [lastChat, setLastChat] = useLocalStorage<{ type: "direct" | "broadcast"; chatId: number } | null>("meshtastic_last_chat", null);

  const navigateToChat = useCallback(
    (type: MessageType, id: string) => {
      // #region agent log
      fetch('http://127.0.0.1:7243/ingest/f358fba0-7947-4ba5-9597-3cda2698144c',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'Messages.tsx:302',message:'navigateToChat called',data:{type,id},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
      // #endregion
      const typeParam = type === MessageType.Direct ? "direct" : "broadcast";
      const targetPath = `/messages/${typeParam}/${id}`;
      // Сохраняем последний выбранный чат
      setLastChat({ type: typeParam, chatId: Number(id) });
      // #region agent log
      fetch('http://127.0.0.1:7243/ingest/f358fba0-7947-4ba5-9597-3cda2698144c',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'Messages.tsx:306',message:'navigateToChat navigating',data:{typeParam,targetPath},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
      // #endregion
      navigate({ to: targetPath });
    },
    [navigate, setLastChat],
  );

  const chatType =
    type === "direct" ? MessageType.Direct : MessageType.Broadcast;
  const numericChatId = chatId !== undefined && chatId !== null && chatId !== "" 
    ? Number(chatId) 
    : NaN;
  // #region agent log
  fetch('http://127.0.0.1:7243/ingest/f358fba0-7947-4ba5-9597-3cda2698144c',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'Messages.tsx:314',message:'Route params parsed',data:{type,chatId,numericChatId,chatType,isNaN:isNaN(numericChatId)},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
  // #endregion

  const allChannels = channels ? Array.from(channels.values()) : [];
  const filteredChannels = allChannels.filter(
    (ch) => ch.role !== Protobuf.Channel.Channel_Role.DISABLED,
  );

  // Сохраняем текущий чат в localStorage при изменении параметров маршрута
  useEffect(() => {
    if (type && chatId !== undefined) {
      const currentChat = { type: type as "direct" | "broadcast", chatId: Number(chatId) };
      // Обновляем только если изменился чат
      if (!lastChat || lastChat.type !== currentChat.type || lastChat.chatId !== currentChat.chatId) {
        setLastChat(currentChat);
      }
    }
  }, [type, chatId, setLastChat, lastChat]);

  // На мобильных не переходим автоматически в чат, показываем список
  // На десктопе переходим автоматически в первый канал, если не выбран чат
  useEffect(() => {
    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/f358fba0-7947-4ba5-9597-3cda2698144c',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'Messages.tsx:355',message:'useEffect auto-navigate check',data:{isMobile,type,chatId,filteredChannelsLength:filteredChannels.length,hasLastChat:!!lastChat,willNavigate:!isMobile && (type === undefined || chatId === undefined) && filteredChannels.length > 0},timestamp:Date.now(),sessionId:'debug-session',runId:'run2',hypothesisId:'F'})}).catch(()=>{});
    // #endregion
    // Если нет параметров маршрута, пытаемся восстановить последний чат или перейти в первый канал
    if (type === undefined || chatId === undefined) {
      // Если есть сохраненный последний чат, восстанавливаем его
      if (lastChat) {
        // #region agent log
        fetch('http://127.0.0.1:7243/ingest/f358fba0-7947-4ba5-9597-3cda2698144c',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'Messages.tsx:363',message:'useEffect restoring last chat',data:{lastChat},timestamp:Date.now(),sessionId:'debug-session',runId:'run2',hypothesisId:'F'})}).catch(()=>{});
        // #endregion
        const messageType = lastChat.type === "direct" ? MessageType.Direct : MessageType.Broadcast;
        navigateToChat(messageType, lastChat.chatId.toString());
        return;
      }
      // На десктопе автоматически переходим в первый канал, если нет сохраненного чата
      if (!isMobile && filteredChannels.length > 0) {
        const defaultChannel = filteredChannels[0];
        // #region agent log
        fetch('http://127.0.0.1:7243/ingest/f358fba0-7947-4ba5-9597-3cda2698144c',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'Messages.tsx:373',message:'useEffect auto-navigating to default channel',data:{defaultChannelIndex:defaultChannel?.index},timestamp:Date.now(),sessionId:'debug-session',runId:'run2',hypothesisId:'F'})}).catch(()=>{});
        // #endregion
        navigateToChat(
          MessageType.Broadcast,
          defaultChannel?.index.toString() ?? "0",
        );
      }
    }
  }, [type, chatId, filteredChannels, navigateToChat, isMobile, lastChat]);

  const currentChannel = channels?.get(numericChatId);
  const otherNode = getNode && !isNaN(numericChatId) ? getNode(numericChatId) : undefined;
  // #region agent log
  fetch('http://127.0.0.1:7243/ingest/f358fba0-7947-4ba5-9597-3cda2698144c',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'Messages.tsx:333',message:'Channel and node lookup',data:{numericChatId,hasChannels:!!channels,currentChannel:!!currentChannel,otherNode:!!otherNode,channelsSize:channels?.size},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'})}).catch(()=>{});
  // #endregion

  const isDirect = chatType === MessageType.Direct;
  const isBroadcast = chatType === MessageType.Broadcast;

  const filteredNodes = useCallback((): NodeInfoWithUnread[] => {
    if (!getNodes) {
      return [];
    }
    
    const lowerCaseSearchTerm = deferredSearch.toLowerCase();

    return getNodes((node: Protobuf.Mesh.NodeInfo) => {
      const longName = node.user?.longName?.toLowerCase() ?? "";
      const shortName = node.user?.shortName?.toLowerCase() ?? "";
      return (
        longName.includes(lowerCaseSearchTerm) ||
        shortName.includes(lowerCaseSearchTerm)
      );
    }, true)
      .map((node: Protobuf.Mesh.NodeInfo) => ({
        ...node,
        unreadCount: getUnreadCount(node.num) ?? 0,
      }))
      .sort((a: NodeInfoWithUnread, b: NodeInfoWithUnread) => {
        const diff = b.unreadCount - a.unreadCount;
        if (diff !== 0) {
          return diff;
        }
        return Number(b.isFavorite) - Number(a.isFavorite);
      });
  }, [deferredSearch, getNodes, getUnreadCount]);

  const sendText = useCallback(
    async (message: string) => {
      const toValue = isDirect ? numericChatId : MessageType.Broadcast;
      const channelValue = isDirect
        ? Types.ChannelNumber.Primary
        : numericChatId;

      let messageId: number | undefined;

      try {
        messageId = await connection?.sendText(
          message,
          toValue,
          true,
          channelValue,
        );
        if (messageId !== undefined) {
          if (chatType === MessageType.Broadcast) {
            setMessageState({
              type: MessageType.Broadcast,
              channelId: channelValue,
              messageId,
              newState: MessageState.Ack,
            });
          } else {
            const myNode = getMyNode?.();
            if (myNode) {
            setMessageState({
              type: MessageType.Direct,
                nodeA: myNode.num,
              nodeB: numericChatId,
              messageId,
              newState: MessageState.Ack,
            });
            }
          }
        } else {
          console.warn("sendText completed but messageId is undefined");
        }
      } catch (e: unknown) {
        console.error("Failed to send message:", e);
        const failedId = messageId ?? randId();
        if (chatType === MessageType.Broadcast) {
          setMessageState({
            type: MessageType.Broadcast,
            channelId: channelValue,
            messageId: failedId,
            newState: MessageState.Failed,
          });
        } else {
          const myNode = getMyNode?.();
          if (myNode) {
          setMessageState({
            type: MessageType.Direct,
            nodeA: myNode.num,
            nodeB: numericChatId,
            messageId: failedId,
            newState: MessageState.Failed,
          });
          }
        }
      }
    },
    [numericChatId, chatType, connection, getMyNode, setMessageState, isDirect],
  );

  const renderChatContent = () => {
    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/f358fba0-7947-4ba5-9597-3cda2698144c',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'Messages.tsx:435',message:'renderChatContent entry',data:{numericChatId,isNaN:isNaN(numericChatId),chatType,getMessagesType:typeof getMessages,isGetMessagesFunction:typeof getMessages === 'function'},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'D'})}).catch(()=>{});
    // #endregion
    if (isNaN(numericChatId)) {
      // #region agent log
      fetch('http://127.0.0.1:7243/ingest/f358fba0-7947-4ba5-9597-3cda2698144c',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'Messages.tsx:438',message:'renderChatContent NaN check',data:{numericChatId},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
      // #endregion
      return <SelectMessageChat />;
    }
    
    // Проверяем, что getMessages является функцией
    if (typeof getMessages !== 'function') {
      // #region agent log
      fetch('http://127.0.0.1:7243/ingest/f358fba0-7947-4ba5-9597-3cda2698144c',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'Messages.tsx:443',message:'renderChatContent getMessages not a function',data:{getMessagesType:typeof getMessages},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'D'})}).catch(()=>{});
      // #endregion
      return <SelectMessageChat />;
    }
    
    try {
    switch (chatType) {
      case MessageType.Broadcast:
        // #region agent log
        fetch('http://127.0.0.1:7243/ingest/f358fba0-7947-4ba5-9597-3cda2698144c',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'Messages.tsx:451',message:'renderChatContent Broadcast branch',data:{numericChatId},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'D'})}).catch(()=>{});
        // #endregion
        const broadcastMessages = getMessages({
          type: MessageType.Broadcast,
          channelId: numericChatId,
        });
        // #region agent log
        fetch('http://127.0.0.1:7243/ingest/f358fba0-7947-4ba5-9597-3cda2698144c',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'Messages.tsx:457',message:'renderChatContent Broadcast messages retrieved',data:{numericChatId,messagesCount:broadcastMessages.length},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'D'})}).catch(()=>{});
        // #endregion
        return (
          <ChannelChat
            messages={broadcastMessages.reverse()}
          />
        );
        case MessageType.Direct: {
          const myNode = getMyNode?.();
          if (!myNode) {
            // #region agent log
            fetch('http://127.0.0.1:7243/ingest/f358fba0-7947-4ba5-9597-3cda2698144c',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'Messages.tsx:470',message:'renderChatContent Direct no myNode',data:{numericChatId},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'D'})}).catch(()=>{});
            // #endregion
            return <SelectMessageChat />;
          }
        return (
          <ChannelChat
            messages={getMessages({
              type: MessageType.Direct,
                nodeA: myNode.num,
              nodeB: numericChatId,
            }).reverse()}
          />
        );
        }
      default:
          return <SelectMessageChat />;
      }
    } catch (error) {
      // Если MessageStore еще не создан, показываем пустой чат
      // #region agent log
      fetch('http://127.0.0.1:7243/ingest/f358fba0-7947-4ba5-9597-3cda2698144c',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'Messages.tsx:495',message:'renderChatContent error caught',data:{error:String(error),numericChatId,chatType},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'D'})}).catch(()=>{});
      // #endregion
      console.warn("MessageStore not ready yet:", error);
        return <SelectMessageChat />;
    }
  };

  const leftSidebar = useMemo(
    () => (
      <Sidebar>
        <SidebarSection label={t("navigation.channels")} className="py-2 px-0">
          {filteredChannels?.map((channel) => (
            <SidebarButton
              key={channel.index}
              count={getUnreadCount(channel.index)}
              label={
                channel.settings?.name ||
                (channel.index === 0
                  ? t("page.broadcastLabel", { ns: "channels" })
                  : t("page.channelLabel", {
                      index: channel.index,
                      ns: "channels",
                    }))
              }
              active={
                numericChatId === channel.index &&
                chatType === MessageType.Broadcast
              }
              onClick={() => {
                navigateToChat(MessageType.Broadcast, channel.index.toString());
                resetUnread(channel.index);
              }}
            >
              <HashIcon
                size={16}
                className={cn(isCollapsed ? "mr-0 mt-2" : "mr-2")}
              />
            </SidebarButton>
          ))}
        </SidebarSection>
      </Sidebar>
    ),
    [
      filteredChannels,
      numericChatId,
      chatType,
      isCollapsed,
      getUnreadCount,
      navigateToChat,
      resetUnread,
      t,
    ],
  );

  const rightSidebar = (
    <SidebarSection
      label=""
      className="px-0 flex flex-col h-full overflow-y-auto"
    >
      <label className="p-2 block" htmlFor="nodeSearch">
        <Input
          type="text"
          name="nodeSearch"
          placeholder={t("search.nodes")}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          showClearButton={!!searchTerm}
        />
      </label>
      <div
        className={cn(
          "flex flex-col h-full flex-1 overflow-y-auto gap-2.5 pt-1 ",
        )}
        style={{ contentVisibility: "auto", containIntrinsicSize: "100px" }}
      >
        {filteredNodes()?.map((node) => (
          <SidebarButton
            key={node.num}
            preventCollapse
            label={node.user?.longName ?? t("unknown.shortName")}
            count={node.unreadCount > 0 ? node.unreadCount : undefined}
            active={
              numericChatId === node.num && chatType === MessageType.Direct
            }
            onClick={() => {
              navigateToChat(MessageType.Direct, node.num.toString());
              resetUnread(node.num);
            }}
          >
            <Avatar
              nodeNum={node.num}
              className={cn(hasNodeError?.(node.num) && "text-red-500")}
              showError={hasNodeError?.(node.num) ?? false}
              showFavorite={node.isFavorite}
              size="sm"
            />
          </SidebarButton>
        ))}
      </div>
    </SidebarSection>
  );

  // Определяем, показываем ли список чатов или переписку
  // Важно: chatId может быть 0, поэтому проверяем на undefined/null, а не truthy
  const hasValidChat = type && (chatId !== undefined && chatId !== null && chatId !== "") && !isNaN(numericChatId) && (isBroadcast || isDirect);
  const showChatList = isMobile && !hasValidChat;
  const showChat = !showChatList && hasValidChat;
  // #region agent log
  fetch('http://127.0.0.1:7243/ingest/f358fba0-7947-4ba5-9597-3cda2698144c',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'Messages.tsx:610',message:'Chat display logic',data:{hasValidChat,showChatList,showChat,isMobile,type,chatId,chatIdType:typeof chatId,isNaN:isNaN(numericChatId),isBroadcast,isDirect},timestamp:Date.now(),sessionId:'debug-session',runId:'post-fix',hypothesisId:'E'})}).catch(()=>{});
  // #endregion

  return (
    <>
    <PageLayout
        label={
          showChatList
            ? t("page.title", { ns: "messages" })
            : `${t("page.title", {
        interpolation: { escapeValue: false },
        chatName:
          isBroadcast && currentChannel
            ? getChannelName(currentChannel)
            : isDirect && otherNode
              ? (otherNode.user?.longName ?? t("unknown.longName"))
              : t("emptyState.title"),
            })}`
        }
        rightBar={!isMobile ? rightSidebar : undefined}
        leftBar={!isMobile ? leftSidebar : undefined}
      actions={
          isMobile && showChat
            ? [
              {
                key: "back",
                icon: ArrowLeft,
                onClick: () => navigate({ to: "/messages" }),
                ariaLabel: t("navigation.back", { ns: "ui" }) || "Назад",
              },
              ...(isDirect && otherNode
                ? [
                  {
                    key: "encryption",
                    icon: otherNode.user?.publicKey?.length
                      ? LockIcon
                      : LockOpenIcon,
                    iconClasses: otherNode.user?.publicKey?.length
                      ? "text-green-600"
                      : "text-yellow-300",
                    onClick() {
                      toast({
                        title: otherNode.user?.publicKey?.length
                          ? t("toast.messages.pkiEncryption.title")
                          : t("toast.messages.pskEncryption.title"),
                      });
                    },
                  },
                ]
                : []),
            ]
            : !isMobile && isDirect && otherNode
          ? [
              {
                key: "encryption",
                icon: otherNode.user?.publicKey?.length
                  ? LockIcon
                  : LockOpenIcon,
                iconClasses: otherNode.user?.publicKey?.length
                  ? "text-green-600"
                  : "text-yellow-300",
                onClick() {
                  toast({
                    title: otherNode.user?.publicKey?.length
                      ? t("toast.messages.pkiEncryption.title")
                      : t("toast.messages.pskEncryption.title"),
                  });
                },
              },
            ]
          : []
      }
    >
        {showChatList ? (
          // Показываем список чатов на мобильных
          <ChatList
            channels={filteredChannels}
            nodes={filteredNodes()}
            onChannelClick={(index) => {
              // #region agent log
              fetch('http://127.0.0.1:7243/ingest/f358fba0-7947-4ba5-9597-3cda2698144c',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'Messages.tsx:683',message:'ChatList onChannelClick',data:{index,indexType:typeof index,indexString:index.toString()},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
              // #endregion
              navigateToChat(MessageType.Broadcast, index.toString());
              resetUnread(index);
            }}
            onNodeClick={(nodeNum) => {
              navigateToChat(MessageType.Direct, nodeNum.toString());
              resetUnread(nodeNum);
            }}
            getUnreadCount={getUnreadCount}
            getChannelName={(channel) =>
              channel.settings?.name ||
              (channel.index === 0
                ? t("page.broadcastLabel", { ns: "channels" })
                : t("page.channelLabel", {
                  index: channel.index,
                  ns: "channels",
                }))
            }
            hasNodeError={hasNodeError || (() => false)}
            getMessages={getMessages}
            getMyNode={getMyNode || (() => undefined)}
            config={config}
            t={t}
          />
        ) : (
          // Показываем переписку
          <div className="flex flex-1 flex-col min-h-0 overflow-hidden w-full" style={isMobile ? { width: "100%", maxWidth: "100vw", minWidth: 0, margin: 0, padding: 0, boxSizing: "border-box", transform: "none" } : undefined}>
            <div className="flex-1 min-h-0 overflow-hidden flex flex-col w-full pb-20" style={isMobile ? { width: "100%", maxWidth: "100vw", minWidth: 0, margin: 0, padding: 0, boxSizing: "border-box", transform: "none" } : undefined}>
        {renderChatContent()}
            </div>
          </div>
        )}
      </PageLayout>

      {/* Floating input для открытого чата на мобильных */}
      {isMobile && showChat && (isBroadcast || isDirect) && (
        <MessageInput
          to={isDirect ? numericChatId : MessageType.Broadcast}
          onSend={sendText}
          maxBytes={200}
          floating={true}
        />
      )}

      {/* Обычный input для десктопа */}
      {!isMobile && showChat && (isBroadcast || isDirect) && (
        <div className="shrink-0">
            <MessageInput
              to={isDirect ? numericChatId : MessageType.Broadcast}
              onSend={sendText}
              maxBytes={200}
            floating={false}
            />
            </div>
          )}

      {/* Mobile Sidebars */}
      {isMobile && (
        <>
          <MobileSidebar
            open={leftSidebarOpen}
            onOpenChange={setLeftSidebarOpen}
            side="left"
            title={t("navigation.channels")}
          >
            <SidebarSection label="" className="px-0 py-2">
              {filteredChannels?.map((channel) => (
                <SidebarButton
                  key={channel.index}
                  count={getUnreadCount(channel.index)}
                  label={
                    channel.settings?.name ||
                    (channel.index === 0
                      ? t("page.broadcastLabel", { ns: "channels" })
                      : t("page.channelLabel", {
                        index: channel.index,
                        ns: "channels",
                      }))
                  }
                  active={
                    numericChatId === channel.index &&
                    chatType === MessageType.Broadcast
                  }
                  onClick={() => {
                    navigateToChat(MessageType.Broadcast, channel.index.toString());
                    resetUnread(channel.index);
                    setLeftSidebarOpen(false);
                  }}
                >
                  <HashIcon size={16} className="mr-2" />
                </SidebarButton>
              ))}
            </SidebarSection>
          </MobileSidebar>

          <MobileSidebar
            open={rightSidebarOpen}
            onOpenChange={setRightSidebarOpen}
            side="right"
            title={t("navigation.nodes")}
          >
            <div className="p-3 border-b border-slate-300 dark:border-slate-700">
              <Input
                type="text"
                name="nodeSearch"
                placeholder={t("search.nodes")}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                showClearButton={!!searchTerm}
              />
        </div>
            <SidebarSection label="" className="px-0 py-2">
              {filteredNodes()?.map((node) => (
                <SidebarButton
                  key={node.num}
                  preventCollapse
                  label={node.user?.longName ?? t("unknown.shortName")}
                  count={node.unreadCount > 0 ? node.unreadCount : undefined}
                  active={
                    numericChatId === node.num && chatType === MessageType.Direct
                  }
                  onClick={() => {
                    navigateToChat(MessageType.Direct, node.num.toString());
                    resetUnread(node.num);
                    setRightSidebarOpen(false);
                  }}
                >
                  <Avatar
                    nodeNum={node.num}
                    className={cn(hasNodeError?.(node.num) && "text-red-500")}
                    showError={hasNodeError?.(node.num) ?? false}
                    showFavorite={node.isFavorite}
                    size="sm"
                  />
                </SidebarButton>
              ))}
            </SidebarSection>
          </MobileSidebar>
        </>
      )}
    </>
  );
};

export default MessagesPage;

import { useEffect, startTransition, useState } from "react";
import { useDeviceContext } from "@core/hooks/useDeviceContext.ts";
import { type Device, useDeviceStore } from "@core/stores/deviceStore/index.ts";
import {
  type MessageStore,
  useMessageStore,
} from "@core/stores/messageStore/index.ts";
import { type NodeDB, useNodeDBStore } from "@core/stores/nodeDBStore/index.ts";
import { bindStoreToDevice } from "@core/stores/utils/bindStoreToDevice.ts";

export {
  CurrentDeviceContext,
  type DeviceContext,
  useDeviceContext,
} from "@core/hooks/useDeviceContext";
export { useAppStore } from "@core/stores/appStore/index.ts";
export { type Device, useDeviceStore } from "@core/stores/deviceStore/index.ts";
export {
  useActiveConnection,
  useActiveConnectionId,
  useAddSavedConnection,
  useConnectionError,
  useConnectionForDevice,
  useConnectionStatus,
  useDefaultConnection,
  useDeviceForConnection,
  useFirstSavedConnection,
  useIsConnected,
  useIsConnecting,
  useRemoveSavedConnection,
  useSavedConnections,
  useUpdateSavedConnection,
} from "@core/stores/deviceStore/selectors.ts";
export type {
  Page,
  ValidConfigType,
  ValidModuleConfigType,
  WaypointWithMetadata,
} from "@core/stores/deviceStore/types.ts";
export {
  MessageState,
  type MessageStore,
  MessageType,
  useMessageStore,
} from "@core/stores/messageStore";
export { type NodeDB, useNodeDBStore } from "@core/stores/nodeDBStore/index.ts";
export type { NodeErrorType } from "@core/stores/nodeDBStore/types.ts";
export {
  SidebarProvider,
  useSidebar, // TODO: Bring hook into this file
} from "@core/stores/sidebarStore/index.tsx";

// Re-export idb-keyval functions for clearing all stores, expand this if we add more local storage types
export { clear as clearAllStores } from "idb-keyval";

// Define hooks to access the stores
export const useNodeDB = bindStoreToDevice(
  useNodeDBStore,
  (s, deviceId): NodeDB => s.getNodeDB(deviceId) ?? s.addNodeDB(deviceId),
);

export const useDevice = (): Device => {
  const { deviceId } = useDeviceContext();

  const device = useDeviceStore(
    (s) => s.getDevice(deviceId) ?? s.addDevice(deviceId),
  );
  return device;
};

export const useMessages = (): MessageStore => {
  const { deviceId } = useDeviceContext();

  // Сначала проверяем, существует ли store, без создания нового
  const existingStore = useMessageStore((s) => s.getMessageStore(deviceId));
  
  // Получаем функцию addMessageStore отдельно
  const addMessageStore = useMessageStore((s) => s.addMessageStore);
  
  // Используем useState для хранения store, инициализируем существующим store
  // Если store не существует, создаем его в инициализаторе useState (это безопасно, так как происходит только один раз)
  const [store, setStore] = useState<MessageStore | null>(() => {
    if (existingStore) {
      return existingStore;
    }
    if (deviceId !== undefined) {
      // Создаем store только один раз при инициализации компонента
      return addMessageStore(deviceId);
    }
    return null;
  });
  
  // Используем useEffect для синхронизации с существующим store
  useEffect(() => {
    if (existingStore && store !== existingStore) {
      setStore(existingStore);
    } else if (!existingStore && deviceId !== undefined && !store) {
      // Если store был удален, создаем его снова асинхронно
      startTransition(() => {
        const newStore = addMessageStore(deviceId);
        setStore(newStore);
      });
    }
  }, [existingStore, deviceId, addMessageStore, store]);
  
  // Возвращаем существующий store, если он есть, иначе возвращаем store из state
  return existingStore ?? store ?? (null as unknown as MessageStore);
};

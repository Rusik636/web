import { Label } from "@components/UI/Label.tsx";
import { useAppStore, useDevice, useNodeDB } from "@core/stores";
import { useTranslation } from "react-i18next";
import { DialogWrapper } from "./DialogWrapper.tsx";

export interface RemoveNodeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const RemoveNodeDialog = ({
  open,
  onOpenChange,
}: RemoveNodeDialogProps) => {
  const { t } = useTranslation("dialog");
  const { connection } = useDevice();
  const nodeDB = useNodeDB();
  const { nodeNumToBeRemoved } = useAppStore();

  const handleConfirm = () => {
    if (!nodeDB) {
      return;
    }
    connection?.removeNodeByNum(nodeNumToBeRemoved);
    nodeDB.removeNode(nodeNumToBeRemoved);
  };

  const node = nodeDB?.getNode?.(nodeNumToBeRemoved);

  return (
    <DialogWrapper
      open={open}
      onOpenChange={onOpenChange}
      type="confirm"
      title={t("removeNode.title")}
      description={t("removeNode.description")}
      variant="destructive"
      confirmText={t("button.remove")}
      onConfirm={handleConfirm}
    >
      <div className="gap-4">
        <Label>{node?.user?.longName ?? t("unknown.longName")}</Label>
      </div>
    </DialogWrapper>
  );
};

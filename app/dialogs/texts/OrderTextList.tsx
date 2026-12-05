"use client";

import { FiEdit2 } from "react-icons/fi";
import { useState } from "react";
import type { EaOrdersText } from "@/app/data_types/orders/ea_orders_texts";
import ConfirmDialog from "@/components/app/confirm-dialog";
import Trash from "@/components/app/trash";
import { Button } from "@/components/ui/button";

import EditOrderTextDialog from "./EditOrderTextDialog";

type Props = {
  texts: EaOrdersText[];
  emptyText: string;
  onEdit?: (uidOrdersText: number, content: string) => Promise<void>;
  onDelete: (uidOrdersText: number) => Promise<void>;
};

export default function OrderTextList({
  texts,
  emptyText,
  onEdit,
  onDelete,
}: Props) {
  const [editingText, setEditingText] = useState<EaOrdersText | null>(null);
  const [pendingDelete, setPendingDelete] = useState<EaOrdersText | null>(null);

  const confirmDelete = () => {
    if (!pendingDelete) return;
    const uidOrdersText = pendingDelete.uid_orders_texts;
    setPendingDelete(null);
    void onDelete(uidOrdersText);
  };

  return (
    <>
      {texts.length ? (
        texts.map((text) => (
          <div
            key={text.uid_orders_texts}
            className="flex items-start justify-between gap-3 rounded-md border bg-slate-50 px-3 py-2 text-sm"
          >
            <span className="min-w-0 whitespace-pre-wrap [overflow-wrap:anywhere]">{text.text || "--"}</span>
            <div className="flex shrink-0 gap-1">
              {onEdit && (
                <Button
                  type="button"
                  size="icon-sm"
                  variant="ghost"
                  aria-label="Edit text"
                  title="Edit text"
                  onClick={() => setEditingText(text)}
                >
                  <FiEdit2 />
                </Button>
              )}
              <Button
                type="button"
                size="icon-sm"
                variant="ghost"
                aria-label="Delete text"
                title="Delete text"
                onClick={() => setPendingDelete(text)}
              >
                <Trash />
              </Button>
            </div>
          </div>
        ))
      ) : (
        <p className="text-sm text-muted-foreground">{emptyText}</p>
      )}
      {editingText && onEdit && (
        <EditOrderTextDialog
          text={editingText}
          onClose={() => setEditingText(null)}
          onSave={onEdit}
        />
      )}
      <ConfirmDialog
        open={pendingDelete !== null}
        onOpenChange={(open) => {
          if (!open) setPendingDelete(null);
        }}
        title="Delete text"
        description="Are you sure you want to delete this text?"
        confirmText="Delete"
        onConfirm={confirmDelete}
      />
    </>
  );
}

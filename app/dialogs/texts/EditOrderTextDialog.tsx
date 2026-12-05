"use client";

import { useState, type FormEvent } from "react";
import type { EaOrdersText } from "@/app/data_types/orders/ea_orders_texts";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

type Props = {
  text: EaOrdersText;
  onClose: () => void;
  onSave: (uidOrdersText: number, content: string) => Promise<void>;
};

export default function EditOrderTextDialog({ text, onClose, onSave }: Props) {
  const [content, setContent] = useState(text.text ?? "");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    event.stopPropagation();
    if (isSaving || !content.trim()) return;

    setIsSaving(true);
    setError("");
    try {
      await onSave(text.uid_orders_texts, content);
      onClose();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Failed to save text");
      setIsSaving(false);
    }
  }

  return (
    <Dialog open onOpenChange={(open) => {
      if (!open && !isSaving) onClose();
    }}>
      <DialogContent
        className="sm:max-w-[min(794px,calc(100%-2rem))]"
        showCloseButton={false}
      >
        <DialogHeader>
          <DialogTitle>Edit text</DialogTitle>
        </DialogHeader>
        <form className="grid gap-3" onSubmit={save}>
          <label htmlFor="order-text-content" className="text-sm font-medium">
            Text
          </label>
          <Textarea
            id="order-text-content"
            className="max-h-[50vh] field-sizing-fixed"
            rows={6}
            value={content}
            disabled={isSaving}
            onChange={(event) => setContent(event.target.value)}
          />
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <DialogFooter className="m-0 rounded-none bg-transparent px-0 pb-0">
            <Button type="button" variant="outline" disabled={isSaving} onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSaving || !content.trim()}>
              {isSaving ? "Saving…" : "Save"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

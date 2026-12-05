"use client";

import { _getForksHistoryByForkId } from "@/app/api/forks/forks_crud";
import ForkHistCol from "@/app/columns/forks/fork_history_columns";
import { EaForkHistory } from "@/app/data_types/forks/ea_fork_history";
import { useOrderStore } from "@/app/stores/order/order_store";
import MovableDialog from "@/components/app/movable_dialog";
import { DataTable } from "@/components/app/tanstack_table/data_table";
import { PageColumns } from "@/components/app/TwoPageColumns";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { useDocumentRefreshStore } from "@/app/stores/documents/document_store";
import { openPdfPreview, showPdfDocuments } from "@/lib/document-pdf-preview";
import { toast } from "sonner";

import { useEffect, useRef, useState } from "react";

type Props = {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
};

export default function ForkHistoryDialog({ isOpen, setIsOpen }: Props) {
  const columns = ForkHistCol();
  const { order } = useOrderStore();
  const refreshDocuments = useDocumentRefreshStore((state) => state.refreshDocuments);
  const [history, setHistory] = useState<EaForkHistory[]>([]);
  const printPending = useRef(false);

  useEffect(() => {
    const getHistory = async () => {
      if (order) {
        const result = await _getForksHistoryByForkId(order.uid_fork);
        setHistory(result);
      }
    };

    getHistory();
  }, [order]);

  const printWorksheet = async (entry: EaForkHistory) => {
    if (printPending.current) return;
    const preview = openPdfPreview("Worksheet PDF");
    if (!preview) {
      toast.error("Bitte Pop-ups für die PDF-Anzeige erlauben.");
      return;
    }
    printPending.current = true;
    const language = entry.user_print_language?.trim();
    try {
      const response = await fetch("/orders/worksheet_document", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: entry.uid_order,
          action: "print",
          language: language && /^[A-Za-z_-]{1,40}$/.test(language) ? language : "de",
          version: "original",
          documents: "document",
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Worksheet konnte nicht erstellt werden.");
      refreshDocuments();
      showPdfDocuments(preview, result.documents);
      if (result.documentWarning) toast.warning(result.documentWarning, { duration: 15000 });
    } catch (error) {
      preview.close();
      toast.error(error instanceof Error ? error.message : "Worksheet konnte nicht erstellt werden.");
    } finally {
      printPending.current = false;
    }
  };

  return (
    <>
      <MovableDialog
        className="min-w-3/5"
        open={isOpen}
        setOpen={setIsOpen}
        title={"Fork History"}
      >
        <form>
          <div className="dialog-main bg-white">
            <PageColumns className="grid-cols-1">
              <div className="flex flex-col gap-3">
                <DataTable
                  columns={columns}
                  data={history}
                  onDoubleClick={({ original }) => void printWorksheet(original)}
                />
              </div>
            </PageColumns>
          </div>
          <DialogFooter className="h-12 py-2 px-4 bg-gray-200">
            <div className="flex gap-12 justify-end mr-4">
              <Button aria-keyshortcuts="Control+C" type="button"
                size="sm"
                onClick={() => {
                  setIsOpen(false);
                }}
              >
                Close
              </Button>
              <Button aria-keyshortcuts="Control+S" disabled={true} type="submit" size="sm">
                Save
              </Button>
            </div>
          </DialogFooter>
        </form>
      </MovableDialog>
    </>
  );
}

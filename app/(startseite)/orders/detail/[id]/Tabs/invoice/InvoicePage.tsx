"use client";

import { FaFileInvoiceDollar } from "react-icons/fa";
import { useState } from "react";
import { FiPlus } from "react-icons/fi";
import SubSection from "@/components/app/SubSection";
import HLine from "@/components/app/hline";
import { InputDate } from "@/components/app/inputdate";
import { WorksheetInput } from "../worksheet/WorksheetFields";
import { DataTable } from "@/components/app/tanstack_table/data_table";
import { Button } from "@/components/ui/button";
import OrderDocumentActions from "@/app/dialogs/orders/OrderDocumentActions";
import InvoiceController from "./InvoiceController";
import InvoicePositionsColumns from "./InvoicePositionsColumns";
import AddTextDialog from "@/app/dialogs/texts/AddTextDialog";
import { useCostestimateStore } from "@/app/stores/costestimate/costestimate_store";
import OrderTextList from "@/app/dialogs/texts/OrderTextList";

export default function InvoicePage() {
  const [showAddText, setShowAddText] = useState(false);
  const { addText, updateText, deleteText } = useCostestimateStore();
  const {
    control,
    register,
    errors,
    handleSubmit,
    isDirty,
    invoiceNo,
    positions,
    texts,
    isConfirmed,
    savePosition,
    submitHandler,
  } = InvoiceController();

  const columns = InvoicePositionsColumns((position, checked) => {
    void savePosition({ ...position, article_creditnote_int: checked ? 1 : 0 });
  });
  const invoiceTexts = texts.filter((text) => text.type === 1);
  const title = invoiceNo ? `Invoice #${invoiceNo}` : "Invoice";
  const headerClassName = invoiceNo ? "border-blue-300 bg-blue-50 text-blue-800" : undefined;

  if (!isConfirmed) {
    return (
      <SubSection icon={FaFileInvoiceDollar} title={title} headerClassName={headerClassName}>
        <div className="p-12 text-xl text-primary-700">Confirm Costestimate!</div>
      </SubSection>
    );
  }

  const actions = (
    <div className="flex gap-3">
      <Button disabled={!isDirty} type="submit" size="sm">Save</Button>
      <OrderDocumentActions documentType="Invoice" documentNo={invoiceNo} />
    </div>
  );

  return (
    <form onSubmit={handleSubmit(submitHandler)}>
      <SubSection icon={FaFileInvoiceDollar} title={title} actions={actions} headerClassName={headerClassName}>
        <div className="flex flex-row justify-between">
          <div className="ml-auto flex flex-row gap-3">
            <WorksheetInput register={register("worker_invoice")} label="Worker" error={errors.worker_invoice?.message} />
            <InputDate name="invoice_date" control={control} label="Invoice date" className="w-1/2" />
          </div>
        </div>
        <HLine />
        <div className="max-h-60 overflow-auto">
          <DataTable
            fixedColumnLayout
            tableClassName="min-w-[640px]"
            columns={columns}
            data={positions}
            columnVisibility={{ customer_category_no: false }}
          />
        </div>
        <div className="mt-6 flex flex-col gap-3">
          <h3 className="text-sm font-medium text-secondary">Invoice texts</h3>
          <Button type="button" className="w-25" size="sm" onClick={() => setShowAddText(true)}>
            <FiPlus /> Add Text
          </Button>
          <OrderTextList
            texts={invoiceTexts}
            emptyText="No invoice texts available."
            onEdit={updateText}
            onDelete={deleteText}
          />
        </div>
      </SubSection>
      <AddTextDialog
        open={showAddText}
        onOpenChange={setShowAddText}
        onAdd={(text) => addText(text, 1)}
      />
    </form>
  );
}

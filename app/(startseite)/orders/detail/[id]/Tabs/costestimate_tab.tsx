"use client";

import { useSessionUsername } from "@/components/app/auth-session-provider";

import { useCostestimateStore } from "@/app/stores/costestimate/costestimate_store";
import HLine from "@/components/app/hline";
import { InputDate } from "@/components/app/inputdate";
import { LabeledInput } from "@/components/app/LabeledInput";
import SelectValues from "@/components/app/select_values";
import { Button } from "@/components/ui/button";
import React, { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { FaEuroSign, FaThumbsDown, FaThumbsUp } from "react-icons/fa";
import { FiCalendar, FiPlus } from "react-icons/fi";
import OrderPositions from "./costestimate/order_positions";
import ConfirmCostDialog from "@/app/dialogs/costestimate/ConfirmCostDialog";
import AddCostDialog from "@/app/dialogs/costestimate/add_costestimate";
import { useOrderStore } from "@/app/stores/order/order_store";
import type { EaCostestimate } from "@/app/data_types/costestimate/ea_costestimate";
import AddTextDialog from "@/app/dialogs/texts/AddTextDialog";
import OrderTextList from "@/app/dialogs/texts/OrderTextList";
import OrderDocumentActions from "@/app/dialogs/orders/OrderDocumentActions";

export default function CostestimateTab() {
  const username = useSessionUsername();
  const formRef = useRef<HTMLFormElement>(null);
  const [controlPressed, setControlPressed] = useState(false);

  useEffect(() => {
    const clearControl = () => setControlPressed(false);
    const onKeyDown = (event: KeyboardEvent) => {
      setControlPressed(event.ctrlKey);
      if (!event.ctrlKey || event.altKey || event.metaKey || event.shiftKey || event.isComposing) return;
      const key = event.key.toLowerCase();
      if (key !== "a" && key !== "t") return;
      const form = formRef.current;
      if (!form || !form.getClientRects().length || document.querySelector('[role="dialog"][aria-modal="true"], [role="alertdialog"][aria-modal="true"]')) return;
      const button = form.querySelector<HTMLButtonElement>(`button[data-costestimate-shortcut="${key}"]`);
      if (!button || button.disabled) return;
      event.preventDefault();
      if (!event.repeat) button.click();
    };
    const onKeyUp = (event: KeyboardEvent) => setControlPressed(event.ctrlKey);
    const onVisibilityChange = () => {
      if (document.hidden) clearControl();
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", clearControl);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", clearControl);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [showAddText, setShowAddText] = useState(false);
  const { order } = useOrderStore();
  const {
    costestimate,
    costestimates,
    costestimatesOrderId,
    isConfirmed,
    getCostestimate,
    getCostestimatesNumbers,
    saveCostestimate,
    texts,
    addText,
    updateText,
    deleteText,
  } = useCostestimateStore();
  const activeCostestimate = costestimate?.uid_order === order?.uid_order ? costestimate : null;
  const costestimateNo = activeCostestimate?.costestimate_no;
  const costestimateTexts = texts.filter((text) => text.type === 0);
  const firstCostestimateUid = costestimatesOrderId === order?.uid_order ? costestimates[0]?.value : undefined;
  const {
    handleSubmit,
    reset,
    control,
    formState: { isDirty },
  } = useForm<EaCostestimate>();

  useEffect(() => {
    if (costestimate) reset({ ...costestimate, worker_costestimate: username || costestimate.worker_costestimate || "" });
  }, [costestimate, reset, username]);

  useEffect(() => {
    if (order) void getCostestimatesNumbers(order.uid_order);
  }, [getCostestimatesNumbers, order]);

  useEffect(() => {
    if (firstCostestimateUid) {
      void getCostestimate(Number(firstCostestimateUid));
    }
  }, [firstCostestimateUid, getCostestimate]);

  const submitData = async (data: EaCostestimate) => {
    await saveCostestimate(data);
  };
  const copyToCal = () => {
    // Logic to copy diagnosis data to calendar
  };

  return (
    <>
      <div className={"mb-8 mt-4"}>
        <form ref={formRef} onSubmit={handleSubmit(submitData)}>
          <div className="flex gap-2 text-md text-blue-800  mb-4 font-medium">
            <div className="w-full bg-blue-50 border-solid border border-blue-300 rounded-md flex flex-row justify-between p-2 ">
              <div className="flex flex-row gap-1 items-center">
                <FaEuroSign />
                <div>Costestimate{costestimateNo ? ` #${costestimateNo}` : ""}</div>
              </div>
              <div className="flex flex-row gap-3">
                <Button disabled={!isDirty} type="submit" size="sm">
                  Save
                </Button>

                <OrderDocumentActions documentType="Costestimate" documentId={activeCostestimate?.uid_costestimates} documentNo={costestimateNo} />

                <Button type="button" onClick={copyToCal} size="sm">
                  <FiCalendar /> Cal
                </Button>
              </div>
            </div>
          </div>

          <div className="flex flex-row justify-between">
            <div className="flex flex-row gap-3 items-center">
              <SelectValues
                className="text-sm"
                label="Costestimates"
                disabled={isConfirmed}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                  getCostestimate(Number(e.target.value))
                }
                options={costestimates}
                defaultValue={firstCostestimateUid}
                id={"costestimates"}
              />

              <Button
                type="button"
                disabled={isConfirmed}
                onClick={() => {
                  setShowAddDialog(true);
                }}
                className="mt-8"
                size="sm"
              >
                <FiPlus /> Add Costestimate
              </Button>
              <Button
                type="button"
                onClick={() => {
                  setShowConfirmDialog(true);
                }}
                className="mt-8"
                size="sm"
              >
                {isConfirmed ? <FaThumbsUp /> : <FaThumbsDown />}
                {isConfirmed ? "Confirmed" : "Confirm"}
              </Button>
            </div>
            <div className="flex flex-row gap-3">
              <LabeledInput
                className="text-xs"
                name={"worker_costestimate"}
                label={"Worker"}
                control={control}
              />
              <InputDate
                name="costestimate_date"
                control={control}
                label={"Workdate"}
                className={"w-1/2"}
                classLabel="text-xs"
              />
            </div>
          </div>
          <HLine />
          <OrderPositions controlPressed={controlPressed} />
          <HLine />
          <div className="flex flex-col gap-3">
            <h3 className="text-sm font-medium text-secondary">
              Costestimate texts
            </h3>
            <Button
              type="button"
              className="w-fit min-w-25"
              size="sm"
              data-costestimate-shortcut="t"
              aria-keyshortcuts="Control+t"
              disabled={!costestimate}
              onClick={() => setShowAddText(true)}
            >
              <FiPlus /> Add Text{controlPressed && " (Ctrl+T)"}
            </Button>
            <OrderTextList
              texts={costestimateTexts}
              emptyText="No costestimate texts available."
              onEdit={updateText}
              onDelete={deleteText}
            />
          </div>
        </form>
      </div>
      {showConfirmDialog && (
        <ConfirmCostDialog
          isOpen={showConfirmDialog}
          setIsOpen={setShowConfirmDialog}
        />
      )}
      {showAddDialog && (
        <AddCostDialog isOpen={showAddDialog} setIsOpen={setShowAddDialog} />
      )}
      <AddTextDialog
        open={showAddText}
        onOpenChange={setShowAddText}
        onAdd={(text) => addText(text, 0)}
      />
    </>
  );
}

import {
  _createCostestimate,
  _createCostestimatePosition,
  _deleteCostestimatePosition,
  _getConfirmedCostestimate,
  _getCostestimate,
  _getCostestimatesNumbers,
  _updateCostestimate,
  _updateCostestimatePosition,
} from "@/app/api/costestimates/costestimate_crud";
import { DropdownItem } from "@/app/data_types/general/dropdown";
import { create } from "zustand/react";
import { EaCostestimate } from "@/app/data_types/costestimate/ea_costestimate";
import { EaConfirmCost } from "@/app/data_types/costestimate/ea_cofirm_cost";
import { EaOrdersPosition } from "@/app/data_types/orders/ea_orders_position";
import { EaOrdersText } from "@/app/data_types/orders/ea_orders_texts";
import { EaText } from "@/app/data_types/text/ea_text";
import Order from "@/app/data_types/orders/order";
import { toast } from "sonner";
import { EaOrdersPositions } from "@/app/data_types/positions/ea_orders_positions";
import { useDocumentRefreshStore } from "@/app/stores/documents/document_store";
import {
  createPaginatedSlice,
  PaginatedSlice,
  PaginatedSliceDelegate,
} from "../common/paginated_slice";

interface CostestimateStore {
  costestimate: EaCostestimate | null;
  positions: EaOrdersPosition[];
  texts: EaOrdersText[];
  costestimates: DropdownItem[];
  costestimatesOrderId: number | null;
  selectedNumber: number | null;
  isConfirmed: boolean;
  position: EaOrdersPositions | null;

  getCostestimatesNumbers: (uid_order: number) => Promise<void>;
  getCostestimate: (uid_costestimates: number) => Promise<void>;
  getConfirmedCostestimate: (uid_order: number) => Promise<void>;
  updateCostestimate: (confirm: EaConfirmCost) => Promise<void>;
  saveCostestimate: (costestimate: EaCostestimate) => Promise<void>;
  addCostestimate: (order: Order, username: string) => Promise<void>;
  addPosition: (position: EaOrdersPositions) => Promise<void>;
  savePosition: (position: EaOrdersPositions) => Promise<void>;
  deletePosition: (uidPosition: number) => Promise<void>;
  addText: (text: EaText, type: number) => Promise<void>;
  updateText: (uidOrdersText: number, content: string) => Promise<void>;
  deleteText: (uidOrdersText: number) => Promise<void>;
  getPosition: (selectedRow: number) => void;
}

export const createCostestimateStore = create<
  CostestimateStore & PaginatedSlice<EaOrdersPosition>
>((set, get, ...a) => {
  let listRequest = 0;
  const delegate: PaginatedSliceDelegate<EaOrdersPosition> = {
    getItems: () => get().positions,
    onSelect: (_row, item) => {
      // optional: Render sparen
      if (get().position === item) return;
      set({ position: item });
    },
  };
  return {
    ...createPaginatedSlice<EaOrdersPosition>()(set, get, ...a),

    costestimates: [],
    costestimatesOrderId: null,
    selectedNumber: null,
    isConfirmed: false,
    costestimate: null,
    positions: [],
    texts: [],
    position: null,

    updateCostestimate: async (confirm: EaConfirmCost) => {
      const costestimate = get().costestimate;
      if (costestimate) {
        const changed = {
          ...costestimate,
          confirmed_how: confirm.confirmed_how
            ? Number(confirm.confirmed_how)
            : null,
          confirmed_by: confirm.confirmed_by,
          confirmed_when: confirm.confirmed_when,
          costestimate_confirm_check: Number(
            confirm.costestimate_confirm_check,
          ),
        };
        const result = await _updateCostestimate(changed);


        if (result) {
          set({
            isConfirmed: result.costestimate_confirm_check === 1,
            costestimate: result,
          });
          useDocumentRefreshStore.getState().refreshDocuments();
        }
      }
    },

    saveCostestimate: async (costestimate: EaCostestimate) => {
      const result = await _updateCostestimate(costestimate);
      set({ costestimate: result });
      toast.success("Costestimate updated");
    },

    getCostestimatesNumbers: async (uid_order: number) => {
      const request = ++listRequest;
      set({ costestimates: [], costestimatesOrderId: null, selectedNumber: null });
      let costestimates: DropdownItem[];
      try { costestimates = await _getCostestimatesNumbers(uid_order); }
      catch (error) {
        if (request === listRequest) toast.error(error instanceof Error ? error.message : "Costestimates konnten nicht geladen werden.");
        return;
      }
      if (request !== listRequest) return;

      set({
        costestimates,
        costestimatesOrderId: uid_order,
        selectedNumber: costestimates.length
          ? Number(costestimates[0].value)
          : null,
      });
    },

    getCostestimate: async (uid_costestimate: number) => {
      get().setDelegate(delegate);
      const request = listRequest;
      let costestimateDetail;
      try { costestimateDetail = await _getCostestimate(uid_costestimate); }
      catch (error) {
        if (request === listRequest) toast.error(error instanceof Error ? error.message : "Costestimate konnte nicht geladen werden.");
        return;
      }
      if (request !== listRequest || costestimateDetail.costestimate.uid_order !== get().costestimatesOrderId) return;

      set({
        costestimate: costestimateDetail.costestimate,
        positions: costestimateDetail.positions,
        texts: costestimateDetail.texts,
        isConfirmed:
          costestimateDetail.costestimate.costestimate_confirm_check === 1,
      });
    },

    addCostestimate: async (order: Order, username: string) => {
      if (order) {
        const costestimate = await _createCostestimate(
          username,
          order.customer_category_no!,
          order.uid_order,
          order.user_group!,
        );
        toast.success("Costestimate created");
        if (costestimate) {
          await get().getCostestimatesNumbers(order.uid_order);
          await get().getCostestimate(costestimate.uid_costestimates);
        }
      }
    },

    getConfirmedCostestimate: async (uid_order: number) => {
      const confirmedCostestimate = await _getConfirmedCostestimate(uid_order);

      set({
        costestimate: confirmedCostestimate,
        positions: confirmedCostestimate ? confirmedCostestimate.positions : [],
        texts: confirmedCostestimate ? confirmedCostestimate.texts : [],
        isConfirmed: confirmedCostestimate !== null,
      });
    },

    addPosition: async (position: EaOrdersPositions) => {
      const saved = await _createCostestimatePosition(position);
      const positions = [...get().positions, saved];
      const nextRow = positions.length - 1;

      set({
        positions,
        selectedRow: nextRow,
        itemOf: `${nextRow + 1}/${positions.length}`,
      });
    },

    savePosition: async (position: EaOrdersPositions) => {
      const saved = await _updateCostestimatePosition(position);
      set((state) => {
        const positions = state.positions.map((pos) =>
          pos.uid_orders_position === saved.uid_orders_position ? saved : pos,
        );
        return { positions, position: null };
      });
    },

    deletePosition: async (uidPosition: number) => {
      await _deleteCostestimatePosition(uidPosition);
      set((state) => ({
        positions: state.positions.filter(
          (position) => position.uid_orders_position !== uidPosition,
        ),
        position:
          state.position?.uid_orders_position === uidPosition
            ? null
            : state.position,
      }));
      toast.success("Position deleted");
    },

    addText: async (text: EaText, type: number) => {
      const costestimate = get().costestimate;
      if (!costestimate) throw new Error("No costestimate is loaded");
      const response = await fetch("/orders/create_order_text", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          text_no: text.text_no ?? 0,
          text: text.text_value,
          uid_order: costestimate.uid_order,
          uid_costestimates: costestimate.uid_costestimates,
        }),
      });
      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(body?.error ?? "Failed to add text");
      }
      const saved = (await response.json()) as EaOrdersText;
      set((state) => ({ texts: [...state.texts, saved] }));
      toast.success("Text added");
    },

    updateText: async (uidOrdersText, content) => {
      const response = await fetch(`/orders/update_order_text/${uidOrdersText}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: content }),
      });
      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(body?.error ?? "Failed to save text");
      }
      set((state) => ({
        texts: state.texts.map((text) =>
          text.uid_orders_texts === uidOrdersText ? { ...text, text: content } : text,
        ),
      }));
      toast.success("Text saved");
    },

    deleteText: async (uidOrdersText: number) => {
      const response = await fetch(
        `/orders/delete_order_text/${uidOrdersText}`,
        {
          method: "DELETE",
        },
      );
      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        toast.error(body?.error ?? "Failed to delete text");
        return;
      }
      set((state) => ({
        texts: state.texts.filter(
          (text) => text.uid_orders_texts !== uidOrdersText,
        ),
      }));
      toast.success("Text deleted");
    },

    getPosition: (row: number) => {
      const positions = get().positions;
      if (!positions.length) {
        set({ position: null, selectedRow: 0, itemOf: "0/0" });
        return;
      }
      const selectedRow = Math.max(0, Math.min(row, positions.length - 1));
      set({ position: positions[selectedRow], selectedRow, itemOf: `${selectedRow + 1}/${positions.length}` });
    },
  };
});

export const useCostestimateStore = () => {
  const {
    costestimate,
    getCostestimatesNumbers,
    getConfirmedCostestimate,
    getCostestimate,
    costestimates,
    costestimatesOrderId,
    isConfirmed,
    updateCostestimate,
    saveCostestimate,
    addCostestimate,
    positions,
    position,
    texts,
    selectedNumber,
    itemOf,
    selectedRow,
    actions,
    addPosition,
    savePosition,
    deletePosition,
    addText,
    updateText,
    deleteText,
    getPosition,
  } = createCostestimateStore();

  return {
    costestimate,
    costestimates,
    costestimatesOrderId,
    isConfirmed,
    getCostestimate,
    getCostestimatesNumbers,
    getConfirmedCostestimate,
    updateCostestimate,
    saveCostestimate,
    addCostestimate,
    positions,
    texts,
    position,
    selectedNumber,
    itemOf,
    selectedRow,
    actions,
    addPosition,
    savePosition,
    deletePosition,
    addText,
    updateText,
    deleteText,
    getPosition,
  };
};

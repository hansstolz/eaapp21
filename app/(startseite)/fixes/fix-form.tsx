"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { DialogClose } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

import { saveFix, type FixFormState } from "./actions";

export function FixForm({
  id = null,
  onSaved,
  initialValues = { title: "", description: "", comment: null, resolved: false },
}: {
  id?: number | null;
  onSaved: (message: string) => void;
  initialValues?: FixFormState["values"];
}) {
  const [state, action, pending] = useActionState(
    async (previousState: FixFormState, formData: FormData) => {
      const result = await saveFix(id, previousState, formData);
      if (result.status === "success" && result.message) onSaved(result.message);
      return result;
    },
    { values: initialValues },
  );

  return (
    <form action={action} aria-busy={pending}>
      <fieldset disabled={pending} className="space-y-4">
        <label className="block space-y-1.5">
          <span className="text-sm font-medium">Title</span>
          <Input name="title" defaultValue={state.values.title} required maxLength={160} />
        </label>
        <label className="block space-y-1.5">
          <span className="text-sm font-medium">Description</span>
          <Textarea
            name="description"
            defaultValue={state.values.description}
            required
            maxLength={5000}
            rows={4}
          />
        </label>
        <label className="block space-y-1.5">
          <span className="text-sm font-medium">Comment (optional)</span>
          <Textarea
            name="comment"
            defaultValue={state.values.comment ?? ""}
            maxLength={5000}
            rows={3}
          />
        </label>
        {id !== null && (
          <label className="flex items-center gap-2 text-sm font-medium">
            <input type="checkbox" name="resolved" defaultChecked={state.values.resolved} />
            Resolved
          </label>
        )}
        {state.status === "error" && (
          <p role="alert" className="text-sm text-destructive">{state.message}</p>
        )}
        <div className="flex justify-end gap-2">
          <DialogClose render={<Button type="button" variant="outline" />}>
            Cancel
          </DialogClose>
          <Button type="submit">
            {pending ? "Saving…" : id === null ? "Add Issue" : "Save Changes"}
          </Button>
        </div>
      </fieldset>
    </form>
  );
}

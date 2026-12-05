"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { getAuthSession } from "@/lib/auth-session";
import { prisma } from "@/lib/prisma";

export type FixFormState = {
  status?: "success" | "error";
  message?: string;
  values: {
    title: string;
    description: string;
    comment: string | null;
    resolved: boolean;
  };
};

export async function saveFix(
  id: number | null,
  _previousState: FixFormState,
  formData: FormData,
): Promise<FixFormState> {
  if (!(await getAuthSession())) {
    redirect("/login?next=/fixes");
  }

  const title = formData.get("title");
  const description = formData.get("description");
  const comment = formData.get("comment");
  const values = {
    title: typeof title === "string" ? title.trim() : "",
    description: typeof description === "string" ? description.trim() : "",
    comment: typeof comment === "string" ? comment.trim() || null : null,
    resolved: id !== null && formData.get("resolved") === "on",
  };

  if (!values.title || values.title.length > 160) {
    return { status: "error", message: "Enter a title of 1–160 characters.", values };
  }
  if (!values.description || values.description.length > 5000) {
    return { status: "error", message: "Enter a description of 1–5,000 characters.", values };
  }

  if (values.comment && values.comment.length > 5000) {
    return { status: "error", message: "Comments can have up to 5,000 characters.", values };
  }

  try {
    if (id === null) {
      await prisma.ea_fixes.create({ data: values });
    } else {
      const result = await prisma.ea_fixes.updateMany({
        where: { uid_fix: id },
        data: values,
      });
      if (result.count === 0) {
        return { status: "error", message: "This issue is no longer available.", values };
      }
    }
  } catch (error) {
    console.error("Could not save software issue", error);
    return { status: "error", message: "The issue could not be saved. Try again.", values };
  }

  revalidatePath("/fixes");
  return id === null
    ? {
        status: "success",
        message: "Issue added.",
        values: { title: "", description: "", comment: null, resolved: false },
      }
    : { status: "success", message: "Changes saved.", values };
}

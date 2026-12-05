"use client";

import { useState } from "react";
import { Bug, Check, Plus } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { ea_fixes } from "@/generated/prisma/client";

import { FixForm } from "./fix-form";

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeZone: "Europe/Berlin",
});

export function FixesTable({ issues }: { issues: ea_fixes[] }) {
  const [editor, setEditor] = useState<{ issue: ea_fixes | null } | null>(null);
  const issueToEdit = editor?.issue;

  return (
    <div className="max-w-6xl space-y-4">
      <div className="flex justify-end">
        <Button onClick={() => setEditor({ issue: null })}>
          <Plus aria-hidden="true" />
          Add Issue
        </Button>
      </div>
      <div className="rounded-lg border">
        <Table aria-label="Software issues">
          <TableHeader>
            <TableRow>
              <TableHead scope="col" className="w-16 text-center">Status</TableHead>
              <TableHead scope="col" className="w-32" aria-sort="descending">Reported</TableHead>
              <TableHead scope="col" className="w-1/4">Title</TableHead>
              <TableHead scope="col">Description</TableHead>
              <TableHead scope="col">Comment</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {issues.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="py-8 text-center text-muted-foreground">
                  No issues reported.
                </TableCell>
              </TableRow>
            )}
            {issues.map((issue) => {
              const StatusIcon = issue.resolved ? Check : Bug;
              return (
                <TableRow
                  key={issue.uid_fix}
                  className="cursor-pointer"
                  onDoubleClick={() => setEditor({ issue })}
                >
                  <TableCell className="text-center">
                    <span
                      className="inline-flex align-middle"
                      title={issue.resolved ? "Resolved" : "Open"}
                    >
                      <StatusIcon
                        className={issue.resolved ? "size-5 text-green-700" : "size-5 text-red-600"}
                        aria-hidden="true"
                      />
                      <span className="sr-only">{issue.resolved ? "Resolved" : "Open"}</span>
                    </span>
                  </TableCell>
                  <TableCell>
                    <time dateTime={issue.created_at.toISOString()}>
                      {dateFormat.format(issue.created_at)}
                    </time>
                  </TableCell>
                  <TableCell>
                    <button
                      type="button"
                      className="text-left font-medium whitespace-normal wrap-anywhere hover:underline"
                      aria-label={`Edit issue: ${issue.title}`}
                      onClick={() => setEditor({ issue })}
                    >
                      {issue.title}
                    </button>
                  </TableCell>
                  <TableCell className="min-w-48 whitespace-pre-wrap wrap-anywhere">
                    {issue.description}
                  </TableCell>
                  <TableCell className="min-w-40 whitespace-pre-wrap wrap-anywhere">
                    {issue.comment ?? "—"}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
      <Dialog open={editor !== null} onOpenChange={(open) => {
        if (!open) setEditor(null);
      }}>
        <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{issueToEdit ? "Edit Issue" : "Add Issue"}</DialogTitle>
          </DialogHeader>
          {editor && (
            <FixForm
              key={issueToEdit?.uid_fix ?? "new"}
              id={issueToEdit?.uid_fix}
              initialValues={issueToEdit ? {
                title: issueToEdit.title,
                description: issueToEdit.description,
                comment: issueToEdit.comment,
                resolved: issueToEdit.resolved,
              } : undefined}
              onSaved={(message) => {
                toast.success(message);
                setEditor((current) => current === editor ? null : current);
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

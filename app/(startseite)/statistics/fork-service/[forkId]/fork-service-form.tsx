"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { FiList, FiSave } from "react-icons/fi";
import LineLR from "@/components/app/LineLR";
import LineRow from "@/components/app/LineRow";
import { Card, CardContent } from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ForkServiceStatus } from "@/generated/prisma/enums";
import { saveForkServiceStatus } from "./actions";

const statuses = [
  { value: "", label: "–" },
  { value: ForkServiceStatus.SERVICE, label: "Service" },
  { value: ForkServiceStatus.NO_SERVICE, label: "No Service" },
  { value: ForkServiceStatus.MAIL_SEND, label: "Mail send" },
  { value: ForkServiceStatus.SERVICED, label: "Serviced" },
];

export default function ForkServiceForm({
  forkId,
  forkLabel,
  billingAddress,
  customerClient,
  emails,
  serviceStatus,
  initialMessage,
}: {
  forkId: number;
  forkLabel: string;
  billingAddress: string | null;
  customerClient: string | null;
  emails: string[];
  serviceStatus: ForkServiceStatus | null;
  initialMessage: string;
}) {
  const [result, action, pending] = useActionState(saveForkServiceStatus.bind(null, forkId), {});
  const [status, setStatus] = useState(serviceStatus ?? "");
  const [message, setMessage] = useState(initialMessage);

  return (
    <form action={action}>
      <LineLR>
        <LineRow>
          <Link href="/statistics/fork-service" className={buttonVariants({ size: "sm" })} title="List">
            <FiList aria-hidden="true" /> List
          </Link>
          <Button type="submit" size="sm" disabled={pending || status === (serviceStatus ?? "")}>
            <FiSave aria-hidden="true" /> Save
          </Button>
        </LineRow>
      </LineLR>
      <Card>
        <CardContent className="space-y-4">
          <h1 className="text-lg font-semibold">Fork-Service-Details</h1>
          <p>{forkLabel}</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <h2 className="text-sm font-medium">Rechnungsanschrift</h2>
              <p className="whitespace-pre-line text-sm">{billingAddress ?? "–"}</p>
              {customerClient && <p className="text-sm"><span className="font-medium">For your customer</span>{" "}{customerClient}</p>}
              {emails.length > 0 && (
                <div className="text-sm">
                  <p className="font-medium">E-Mail</p>
                  {emails.map((email) => <p key={email} className="break-all">{email}</p>)}
                </div>
              )}
            </div>
            <label className="grid content-start gap-1 text-sm font-medium">
              Servicestatus
              <select
                name="serviceStatus"
                value={status}
                disabled={pending}
                onChange={(event) => setStatus(event.currentTarget.value)}
                className="h-9 w-full max-w-56 rounded-md border bg-background px-3 font-normal"
              >
                {statuses.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
          </div>
          {result.error && <p role="alert" className="text-sm text-destructive">{result.error}</p>}
          {result.saved && status === (serviceStatus ?? "") && <p role="status" className="text-sm">Servicestatus gespeichert.</p>}
          <label className="grid gap-1 text-sm font-medium">
            Servicetext
            <Textarea value={message} onChange={(event) => setMessage(event.currentTarget.value)} className="font-normal" />
          </label>
        </CardContent>
      </Card>
    </form>
  );
}

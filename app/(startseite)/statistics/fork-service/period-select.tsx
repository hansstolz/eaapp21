"use client";

import type { ForkServiceCustomerType, ForkServiceItem, ForkServiceMonths } from "@/lib/statistics-data";

export default function PeriodSelect({ months, status, customerType }: {
  months: ForkServiceMonths;
  status: ForkServiceItem["serviceStatus"];
  customerType: ForkServiceCustomerType;
}) {
  return (
    <form method="get" className="flex flex-wrap items-center gap-3">
      <label htmlFor="fork-service-months" className="text-sm font-medium">Zeitraum</label>
      <select
        key={months}
        id="fork-service-months"
        name="months"
        defaultValue={months}
        onChange={(event) => event.currentTarget.form?.requestSubmit()}
        className="h-9 rounded-md border bg-background px-3 text-sm"
      >
        <option value="24">24 bis unter 30 Monate</option>
        <option value="30">30 bis unter 36 Monate</option>
        <option value="36">36 bis unter 42 Monate</option>
      </select>
      <label htmlFor="fork-service-status" className="text-sm font-medium">Servicestatus</label>
      <select
        key={status}
        id="fork-service-status"
        name="status"
        defaultValue={status}
        onChange={(event) => event.currentTarget.form?.requestSubmit()}
        className="h-9 rounded-md border bg-background px-3 text-sm"
      >
        <option value="Service">Service</option>
        <option value="No Service">No Service</option>
        <option value="Mail send">Mail send</option>
        <option value="Serviced">Serviced</option>
      </select>
      <label htmlFor="fork-service-customer-type" className="text-sm font-medium">Kundentyp</label>
      <select
        key={customerType}
        id="fork-service-customer-type"
        name="customerType"
        defaultValue={customerType}
        onChange={(event) => event.currentTarget.form?.requestSubmit()}
        className="h-9 rounded-md border bg-background px-3 text-sm"
      >
        <option value="all">Alle</option>
        <option value="dealer">Dealer</option>
        <option value="private">Private</option>
        <option value="dealer-customer">Dealer+Customer</option>
      </select>
    </form>
  );
}

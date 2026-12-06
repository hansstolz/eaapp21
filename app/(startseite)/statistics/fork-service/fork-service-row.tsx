import Link from "next/link";
import { ClipboardList, Info } from "lucide-react";
import type { ForkServiceItem } from "@/lib/statistics-data";
import { buttonVariants } from "@/components/ui/button";

const statusColors: Record<ForkServiceItem["serviceStatus"], string> = {
  Service: "bg-[#F0DEB4]",
  "No Service": "bg-gray-300",
  "Mail send": "bg-[#3498DB]",
  Serviced: "bg-[#00c000]",
};

export default function ForkServiceRow({ item }: { item: ForkServiceItem }) {
  const fork = [item.forkNo ? `#${item.forkNo}` : null, item.forkModel].filter(Boolean).join(" · ");
  const actionClass = buttonVariants({ variant: "outline", size: "icon-sm" });

  return (
    <tr className="border-t hover:bg-muted/50">
      <td className="px-3 py-2">{fork || "–"}</td>
      <td className="px-3 py-2">{item.customer ?? "–"}</td>
      <td className="px-3 py-2 tabular-nums">{item.invoiceDate}</td>
      <td className="px-3 py-2">
        <span className={`inline-block whitespace-nowrap rounded-md px-2 text-black ${statusColors[item.serviceStatus]}`}>
          {item.serviceStatus}
        </span>
      </td>
      <td className="px-3 py-2 tabular-nums">{item.serviceRequest ?? "–"}</td>
      <td className="px-3 py-2">
        <div className="flex justify-end gap-2">
          <Link href={`/orders/detail/${item.orderId}`} className={actionClass} aria-label="Auftrag öffnen" title="Auftrag öffnen" prefetch={false}>
            <ClipboardList aria-hidden="true" />
          </Link>
          <Link href={`/statistics/fork-service/${item.forkId}`} className={actionClass} aria-label="Fork-Service-Details öffnen" title="Fork-Service-Details öffnen" prefetch={false}>
            <Info aria-hidden="true" />
          </Link>
        </div>
      </td>
    </tr>
  );
}

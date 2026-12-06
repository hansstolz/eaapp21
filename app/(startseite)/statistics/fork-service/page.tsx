import { redirect } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { getAuthSession } from "@/lib/auth-session";
import { getForkServiceItems } from "@/lib/statistics-data";
import PeriodSelect from "./period-select";
import ForkServiceRow from "./fork-service-row";
import ForkServicePagination from "./fork-service-pagination";

const pageSize = 25;

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{
    months?: string | string[];
    page?: string | string[];
    status?: string | string[];
    customerType?: string | string[];
  }>;
}) {
  const session = await getAuthSession();
  if (!session) redirect("/login");

  const { months: selectedMonths, page, status: selectedStatus, customerType: selectedCustomerType } = await searchParams;
  const months = selectedMonths === "30" ? 30 : selectedMonths === "36" ? 36 : 24;
  const status = selectedStatus === "No Service" || selectedStatus === "Mail send" || selectedStatus === "Serviced"
    ? selectedStatus
    : "Service";
  const customerType = selectedCustomerType === "dealer" || selectedCustomerType === "private" || selectedCustomerType === "dealer-customer"
    ? selectedCustomerType
    : "all";
  const items = await getForkServiceItems(session.userGroup, months, status, customerType);
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
  const requestedPage = typeof page === "string" ? Number(page) : 1;
  const currentPage = Number.isSafeInteger(requestedPage)
    ? Math.min(pageCount, Math.max(1, requestedPage))
    : 1;
  const offset = (currentPage - 1) * pageSize;

  return (
    <Card>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-lg font-semibold">Fork Service</h1>
          <PeriodSelect months={months} status={status} customerType={customerType} />
        </div>
        <div className="overflow-auto rounded-lg border">
          <table className="w-full text-sm">
            <thead className="bg-muted">
              <tr>
                <th scope="col" className="px-3 py-2 text-left">Gabel</th>
                <th scope="col" className="px-3 py-2 text-left">Kunde</th>
                <th scope="col" className="px-3 py-2 text-left">Rechnungsdatum</th>
                <th scope="col" className="px-3 py-2 text-left">Servicestatus</th>
                <th scope="col" className="px-3 py-2 text-left">Serviceanfrage</th>
                <th scope="col" className="px-3 py-2"><span className="sr-only">Aktionen</span></th>
              </tr>
            </thead>
            <tbody>
              {items.slice(offset, offset + pageSize).map((item) => (
                <ForkServiceRow key={item.forkId} item={item} />
              ))}
              {items.length === 0 && (
                <tr>
                  <td colSpan={6} className="border-t px-3 py-4 text-muted-foreground">
                    Keine Gabeln für die gewählten Filter gefunden.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <ForkServicePagination
          months={months}
          status={status}
          customerType={customerType}
          paginated={{ page: currentPage, per_page: pageSize, total_pages: pageCount, total_items: items.length }}
        />
      </CardContent>
    </Card>
  );
}

"use client";

import { useRouter } from "next/navigation";
import PaginatedContainer from "@/components/app/paging/PaginatedContainer";
import type { ForkServiceCustomerType, ForkServiceItem, ForkServiceMonths } from "@/lib/statistics-data";

export default function ForkServicePagination({
  months,
  status,
  customerType,
  paginated,
}: {
  months: ForkServiceMonths;
  status: ForkServiceItem["serviceStatus"];
  customerType: ForkServiceCustomerType;
  paginated: TPaginated;
}) {
  const router = useRouter();
  const goToPage = (page: number) => {
    const params = new URLSearchParams({ months: String(months), status, customerType, page: String(page) });
    router.push(`?${params}`, { scroll: false });
  };

  return (
    <nav aria-label="Fork-Service-Seiten">
      <PaginatedContainer
        paginated={paginated}
        actions={{
          start: () => goToPage(1),
          prev: () => goToPage(paginated.page - 1),
          next: () => goToPage(paginated.page + 1),
          end: () => goToPage(paginated.total_pages),
        }}
      />
    </nav>
  );
}

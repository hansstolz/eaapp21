import { notFound, redirect } from "next/navigation";
import { getAuthSession } from "@/lib/auth-session";
import { prisma } from "@/lib/prisma";
import { parsePositiveId } from "@/lib/route-utils";
import ForkServiceForm from "./fork-service-form";

const invoiceDateFormat = new Intl.DateTimeFormat("de-DE", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: "UTC",
});

function serviceMessage(forkName: string, invoiceDate: string | null) {
  const serviceHistory = invoiceDate
    ? `seit ${invoiceDate} nicht mehr bei uns zum Service war`
    : "schon länger nicht mehr bei uns zum Service war";

  return `Ihre Gabel ${forkName}

Guten Tag,

ich hoffe, Sie sind gut unterwegs und haben viel Freude an Ihrem Rad!

beim Blick in unsere Unterlagen ist uns aufgefallen, dass Ihre Gabel ${serviceHistory}. Damit sie dauerhaft sauber anspricht, zuverlässig arbeitet und Ihnen weiterhin Sicherheit und Fahrspaß bietet, empfiehlt es sich, sie regelmäßig warten zu lassen. Öl, Dichtungen und Buchsen nutzen sich mit der Zeit ab, und ein rechtzeitiger Service verlängert die Lebensdauer der Gabel spürbar.

Den Service führen wir bei uns in der Werkstatt durch. Dafür senden Sie uns die Gabel einfach per Post oder Paketdienst zu:

EIGHTY-AID Germany
Markus Dellinger
Leistenstrasse 3
D-97082 Würzburg

In diesem Video sehen Sie wie die Gabel ausgebaut wird:
https://www.youtube.com/watch?v=JYdH94EecK8

Bitte legen Sie einen kurzen Zettel mit Ihrem Namen, Ihrer Telefonnummer und Ihrer E-Mail-Adresse bei und verpacken Sie die Gabel gut gepolstert, damit sie unbeschadet bei uns ankommt. Nach Fertigstellung schicken wir sie Ihnen selbstverständlich zurück.

Bei Fragen zu Versand, Verpackung oder Kosten melden Sie sich gerne jederzeit per Mail oder unter 09 31.78 32 50.

Wir freuen uns, von Ihnen zu hören!

Freundliche Grüße

Markus Dellinger


EIGHTY-AID Germany
Markus Dellinger
Leistenstrasse 3
D-97082 Würzburg
help@eighty-aid.com [E-mail bevorzugt]
09 31.78 32 50 [Telefon]
www.eighty-aid.com [Internet]
ACHTUNG: ab dem 15.1. gilt die neue Adresse
Sartorusstr. 6A
97072 Würzburg`;
}

export default async function Page({ params }: { params: Promise<{ forkId: string }> }) {
  const session = await getAuthSession();
  if (!session) redirect("/login");

  const forkId = parsePositiveId((await params).forkId);
  if (!forkId) notFound();

  const [fork, invoice] = await Promise.all([
    prisma.ea_forks.findFirst({
      where: { uid_fork: forkId, user_group: session.userGroup },
      select: {
        fork_no: true, fork_model: true, service_status: true,
        client_name: true, uid_client: true, uid_customer: true,
      },
    }),
    prisma.ea_orders.findFirst({
      where: { uid_fork: forkId, user_group: session.userGroup, invoice_no: { gt: 0 }, invoice_date: { not: null } },
      orderBy: [{ invoice_date: "desc" }, { uid_order: "desc" }],
      select: {
        customer_address: true, customer_address_alt: true, invoice_date: true, fork_model: true,
        customer_client_name: true, customer_email: true, uid_client: true, uid_customer: true,
      },
    }),
  ]);
  if (!fork) notFound();

  const customerId = invoice?.uid_customer || fork.uid_customer;
  const clientId = invoice?.uid_client || fork.uid_client;
  const [customer, client] = await Promise.all([
    customerId ? prisma.ea_customer.findFirst({
      where: { uid_customer: customerId, user_group: session.userGroup },
      select: { email: true },
    }) : null,
    clientId ? prisma.ea_clients.findFirst({
      where: { uid_client: clientId, user_group: session.userGroup },
      select: { email: true },
    }) : null,
  ]);
  const emails = [...new Set([invoice?.customer_email, customer?.email, client?.email]
    .flatMap((value) => value?.split(";") ?? [])
    .map((value) => value.trim())
    .filter(Boolean))];

  const forkLabel = [fork.fork_no ? `#${fork.fork_no}` : null, fork.fork_model].filter(Boolean).join(" · ");
  const forkName = fork.fork_model?.trim() || invoice?.fork_model?.trim() || `#${fork.fork_no || forkId}`;
  const invoiceDate = invoice?.invoice_date ? invoiceDateFormat.format(invoice.invoice_date) : null;

  return (
    <ForkServiceForm
      key={forkId}
      forkId={forkId}
      forkLabel={forkLabel || `Gabel #${forkId}`}
      billingAddress={invoice?.customer_address_alt?.trim() || invoice?.customer_address?.trim() || null}
      customerClient={invoice?.customer_client_name?.trim() || fork.client_name?.trim() || null}
      emails={emails}
      serviceStatus={fork.service_status}
      initialMessage={serviceMessage(forkName, invoiceDate)}
    />
  );
}

import type { Metadata } from "next";
import { ActionForm, Field } from "@/components/workspace/form";
import { Add, Card, Pair, Section, Table, Title } from "@/components/workspace/ui";
import { formatDate } from "@/lib/publications";
import { directions, formatMoney, natures, paymentStatuses } from "@/lib/workspace";
import { requireViewer } from "@/server/viewer";
import { getFinance, projectOptions } from "@/server/workspace";
import { addMoney, removeMoney, setPayment } from "../actions";

export const metadata: Metadata = { title: "Finance" };

export default async function Finance() {
  const v = await requireViewer((x) => x.can("finance.read"));
  const write = v.can("finance.write");
  const [{ totals, records }, projects] = await Promise.all([getFinance(v.id), write ? projectOptions(v.id) : {}]);
  const sum = (nature: string, direction: string, currency: string) => totals.find((t) => t.nature === nature && t.direction === direction && t.currency === currency)?.amount ?? 0;
  const currencies = [...new Set(totals.map((t) => t.currency))].sort();
  return (
    <>
      <Title text="Actual money, budgets and forecasts are added up separately. This is a working record, not a set of accounts.">Finance</Title>
      {currencies.map((currency) => (
        <section key={currency} aria-label={`Totals in ${currency}`} className="grid gap-3 md:grid-cols-3">{Object.entries(natures).map(([nature, label]) => {
          const income = sum(nature, "revenue", currency), spend = sum(nature, "expense", currency);
          return <Card key={nature} className={nature === "actual" ? "surface-blue !bg-blue" : ""}><h2 className="heading text-xl">{label}</h2><dl className="mt-5 grid gap-2 tabular-nums">{([["In", income], ["Out", spend], ["Difference", income - spend]] as const).map(([k, n]) => <div key={k} className="flex justify-between gap-4 last:border-t-2 last:pt-2 last:font-bold"><dt>{k}</dt><dd>{formatMoney(n, currency)}</dd></div>)}</dl></Card>;
        })}</section>
      ))}
      {write && <Add title="Add a record"><ActionForm clear action={addMoney} submit="Add record">
        <Pair>
          <Field label="Kind" name="nature" options={natures} value="actual" /><Field label="Direction" name="direction" options={directions} value="revenue" />
          <Field label="Amount in rupees" name="amount" required hint="For example 12500 or 12500.50" /><Field label="Date" name="occurred_on" type="date" required />
          <Field label="Category" name="category" required hint="For example consulting fees, software, travel" /><Field label="Project" name="project_id" options={projects} empty="Not linked to a project" />
          <Field label="Invoice reference" name="invoice_ref" /><Field label="Payment status" name="payment_status" options={paymentStatuses} empty="None" />
        </Pair><Field label="Description" name="description" rows={2} />
      </ActionForm></Add>}
      <Section title="Records">
        <Table label="Financial records" empty="No records yet." head={["Date", "What", "Kind", "Amount", "Project", "Payment", ...(write ? ["Delete"] : [])]} rows={records.map((r) => ({ id: r.id, cells: [
          <span key="d" className="whitespace-nowrap">{formatDate(r.occurred_on)}</span>,
          <div key="w" className="max-w-[36ch]"><b>{r.category}</b>{r.description && <p>{r.description}</p>}{r.invoice_ref && <p className="text-[0.95rem]">{r.invoice_ref}</p>}</div>,
          natures[r.nature as keyof typeof natures],
          <span key="a" className="whitespace-nowrap tabular-nums"><b>{formatMoney(r.amount, r.currency)}</b><span className="block">{directions[r.direction as keyof typeof directions]}</span></span>,
          r.project,
          r.nature !== "actual" ? null : write ? <ActionForm key={r.payment_status} inline action={setPayment} submit="Save" label={`Save payment status for ${r.category}`} hidden={{ id: r.id }}><Field hideLabel label={`Payment status for ${r.category}`} name="payment_status" options={paymentStatuses} empty="None" value={r.payment_status} /></ActionForm> : r.payment_status && paymentStatuses[r.payment_status as keyof typeof paymentStatuses],
          ...(write ? [<ActionForm key="x" inline quiet action={removeMoney} submit="Delete" label={`Delete ${r.category}`} confirm={`Delete “${r.category}”, ${formatMoney(r.amount, r.currency)}? This can’t be undone.`} hidden={{ id: r.id }} />] : []),
        ] }))} />
        {records.length === 300 && <p>Showing the latest 300 records. Totals cover all of them.</p>}
      </Section>
    </>
  );
}

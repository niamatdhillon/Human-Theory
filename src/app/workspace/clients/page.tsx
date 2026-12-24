import type { Metadata } from "next";
import Link from "next/link";
import { ActionForm } from "@/components/workspace/form";
import { Add, Badge, Table, Title } from "@/components/workspace/ui";
import { clientStatuses } from "@/lib/workspace";
import { requireViewer } from "@/server/viewer";
import { listClients, staffOptions } from "@/server/workspace";
import { createClientRecord } from "../actions";
import { ClientFields } from "./fields";

export const metadata: Metadata = { title: "Clients" };

export default async function Clients() {
  const v = await requireViewer((x) => x.can("clients.read"));
  const [clients, staff] = await Promise.all([listClients(v.id), staffOptions(v.id)]);
  return (
    <>
      <Title>Clients</Title>
      {v.can("clients.write") && <Add title="Add a client"><ActionForm action={createClientRecord} submit="Add client"><ClientFields staff={staff} /></ActionForm></Add>}
      <Table label="Clients" empty="No clients yet." head={["Name", "Status", "Industry", "Owner", "Active projects"]} rows={clients.map((c) => ({ id: c.id, cells: [
        <Link key="n" href={`/workspace/clients/${c.id}`} className="link">{c.name}</Link>,
        <Badge key="s">{clientStatuses[c.status as keyof typeof clientStatuses]}</Badge>, c.industry, c.owner, c.projects,
      ] }))} />
    </>
  );
}

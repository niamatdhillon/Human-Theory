import { Field } from "@/components/workspace/form";
import { Pair } from "@/components/workspace/ui";
import { clientStatuses } from "@/lib/workspace";
import type { ClientRecord } from "@/server/workspace";

export const ClientFields = ({ staff, client: c }: { staff: Record<string, string>; client?: ClientRecord }) => (
  <>
    <Pair>
      <Field label="Name" name="name" required value={c?.name} /><Field label="Status" name="status" options={clientStatuses} value={c?.status ?? "prospect"} />
      <Field label="Website" name="website" type="url" value={c?.website} /><Field label="Industry" name="industry" value={c?.industry} />
      <Field label="Owner" name="owner_id" options={staff} empty="Nobody yet" value={c?.owner_id} />
    </Pair>
    <Field label="Notes" name="notes" rows={4} value={c?.notes} hint="Everyone with access to clients can read these." />
  </>
);

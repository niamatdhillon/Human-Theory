import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { currentUser } from "./auth";
import { asUser, databaseConfigured } from "./db";

export type Permission =
  | "roles.manage" | "team.manage" | "clients.read" | "clients.write" | "enquiries.manage" | "projects.read_all" | "projects.create"
  | "projects.write_all" | "finance.read" | "finance.write" | "partnerships.manage" | "publications.manage";
export type Viewer = { id: string; email: string; name: string; roles: string[]; isStaff: boolean; can: (p: Permission) => boolean };

/** Decides what to show. The database decides what is allowed. */
export const getViewer = cache(async (): Promise<Viewer | null> => {
  const user = await currentUser();
  if (!user) redirect("/login");
  if (!databaseConfigured()) return null;
  const me = await asUser(user.id, async (q) => (await q<{ name: string; staff: boolean; roles: string; permissions: string }>(
    `select full_name as name, app.is_staff() as staff,
       coalesce((select string_agg(r.name, ', ' order by r.name) from user_roles ur join roles r on r.key = ur.role_key where ur.profile_id = p.id), '') as roles,
       coalesce((select string_agg(key, ',') from permissions where app.has_permission(key)), '') as permissions
     from profiles p where id = auth.uid()`))[0]);
  const held = new Set(me?.permissions.split(","));
  return { ...user, name: me?.name ?? "", roles: me?.roles ? me.roles.split(", ") : [], isStaff: me?.staff ?? false, can: (p) => held.has(p) };
});

/** For pages: sends anyone without the permission back to the overview. */
export async function requireViewer(allowed: (v: Viewer) => boolean = () => true): Promise<Viewer> {
  const viewer = await getViewer();
  if (!viewer || !allowed(viewer)) redirect("/workspace");
  return viewer;
}

import { useEffect, useState } from "react";
import { apiRequest } from "./api";
import { useWorkspaceStore } from "../stores/workspace";

export interface MemberRow {
  id: string;
  userId: string;
  email: string | null;
  name: string | null;
  status: string;
  joinedAt: string | null;
  roles: string[];
}

/** Resolves the signed-in user's role keys in the active tenant (for gating admin UI). */
export function useMyRoles() {
  const organizationId = useWorkspaceStore((state) => state.organizationId);
  const [roleKeys, setRoleKeys] = useState<string[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!organizationId) {
      setLoading(false);
      return;
    }
    let active = true;
    void (async () => {
      const [me, members] = await Promise.all([
        apiRequest<{ userId: string; email?: string }>("/me", { organizationId }),
        apiRequest<MemberRow[]>("/organizations/members", { organizationId }),
      ]);
      if (!active) return;
      const myId = me.json?.data?.userId ?? null;
      setUserId(myId);
      setEmail(me.json?.data?.email ?? null);
      const mine = (members.json?.data ?? []).find((m) => m.userId === myId);
      setRoleKeys(mine?.roles ?? []);
      setLoading(false);
    })();
    return () => { active = false; };
  }, [organizationId]);

  const isAdmin = roleKeys.includes("ADMIN");
  const isPrivileged = isAdmin || roleKeys.includes("MANAGER");
  return { roleKeys, userId, email, loading, isAdmin, isPrivileged };
}

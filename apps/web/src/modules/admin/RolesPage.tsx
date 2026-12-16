import { FormEvent, useCallback, useEffect, useState } from "react";
import { Check, Copy, Mail, ShieldCheck, Users } from "lucide-react";
import { useWorkspaceStore } from "../../stores/workspace";
import { apiErrorMessage, apiRequest } from "../../lib/api";
import { useMyRoles, type MemberRow } from "../../lib/useRoles";
import { Badge, Button, Card, EmptyState, Input } from "@worksphere/ui";

interface Invitation { id: string; email: string; status: string; expires_at: string; created_at: string }

export default function RolesPage() {
  const organizationId = useWorkspaceStore((state) => state.organizationId);
  const { isAdmin, loading: rolesLoading } = useMyRoles();
  const [members, setMembers] = useState<MemberRow[]>([]);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [email, setEmail] = useState("");
  const [roleKey, setRoleKey] = useState<"ADMIN" | "MANAGER" | "EMPLOYEE">("EMPLOYEE");
  const [inviteLink, setInviteLink] = useState("");
  const [copied, setCopied] = useState(false);

  const load = useCallback(async () => {
    if (!organizationId) { setLoading(false); return; }
    setLoading(true);
    const [membersRes, invitesRes] = await Promise.all([
      apiRequest<MemberRow[]>("/organizations/members", { organizationId }),
      apiRequest<Invitation[]>("/organizations/invitations", { organizationId }),
    ]);
    setLoading(false);
    if (membersRes.status !== 200) { setError(apiErrorMessage(membersRes, "Could not load members")); return; }
    setMembers(membersRes.json?.data ?? []);
    // Invitations list is admin-only; non-admins simply don't see that card data.
    setInvitations(invitesRes.status === 200 ? invitesRes.json?.data ?? [] : []);
    setError("");
  }, [organizationId]);

  useEffect(() => { void load(); }, [load]);

  async function invite(event: FormEvent) {
    event.preventDefault();
    if (!organizationId) return;
    setError(""); setNotice(""); setCopied(false);
    const result = await apiRequest<{ token: string }>("/organizations/invitations", {
      method: "POST", organizationId, body: { email, roleKey },
    });
    if (result.status !== 201 || !result.json?.data?.token) {
      setError(apiErrorMessage(result, "Could not create invitation"));
      return;
    }
    const link = `${window.location.origin}/join?token=${result.json.data.token}`;
    setInviteLink(link);
    setNotice(`Invitation created for ${email}. Share the link below — it expires in 7 days and works only for that email.`);
    setEmail("");
    await load();
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(inviteLink);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-faint">Administration / Roles and Permissions</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink">Members &amp; invites</h1>
        <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-sub">
          People sign in with their own account, then bind to this workspace through an invite link. Admins manage roles from here.
        </p>
      </div>

      {error && <Card padding="p-4" className="border-red-200 bg-red-50 dark:border-red-500/30 dark:bg-red-500/10"><p className="text-sm font-medium text-red-700 dark:text-red-300">{error}</p></Card>}
      {notice && <Card padding="p-4" className="border-emerald-200 bg-emerald-50 dark:border-emerald-500/30 dark:bg-emerald-500/10"><p className="text-sm font-medium text-emerald-700 dark:text-emerald-300">{notice}</p></Card>}

      {isAdmin && (
        <Card>
          <div className="mb-4 flex items-center gap-2.5">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary-soft text-primary"><Mail size={16} /></span>
            <h2 className="text-base font-bold tracking-tight text-ink">Invite a member</h2>
          </div>
          <form onSubmit={invite} className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_180px_auto] sm:items-end">
            <div className="space-y-2">
              <label htmlFor="invite-email" className="text-sm font-medium text-ink">Work email</label>
              <Input id="invite-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="teammate@company.com" />
            </div>
            <div className="space-y-2">
              <label htmlFor="invite-role" className="text-sm font-medium text-ink">Role</label>
              <select id="invite-role" value={roleKey} onChange={(e) => setRoleKey(e.target.value as typeof roleKey)} className="flex h-10 w-full rounded-xl border border-line bg-surface px-3 text-sm text-ink shadow-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary">
                <option value="EMPLOYEE">Employee</option>
                <option value="MANAGER">Manager</option>
                <option value="ADMIN">Admin</option>
              </select>
            </div>
            <Button type="submit"><Mail size={15} /> Create invite</Button>
          </form>
          {inviteLink && (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-line bg-raised/60 p-2.5">
              <code className="min-w-0 flex-1 truncate px-2 font-mono text-xs text-sub">{inviteLink}</code>
              <Button type="button" size="sm" variant="outline" onClick={() => void copyLink()} className="shrink-0">
                {copied ? <><Check size={14} /> Copied</> : <><Copy size={14} /> Copy link</>}
              </Button>
            </div>
          )}
          <p className="mt-3 flex items-center gap-2 text-xs text-faint">
            <ShieldCheck size={14} className="shrink-0 text-primary" />
            Links are single-use, expire in 7 days, and only work for the invited email address.
          </p>
        </Card>
      )}

      <Card padding="p-0" className="overflow-hidden">
        <div className="flex items-center gap-2.5 border-b border-line px-5 py-4">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary-soft text-primary"><Users size={16} /></span>
          <h2 className="text-base font-bold tracking-tight text-ink">Members</h2>
          <Badge variant="secondary">{members.length}</Badge>
        </div>
        {loading || rolesLoading ? (
          <div className="flex h-40 items-center justify-center text-sm text-sub">Loading members…</div>
        ) : members.length === 0 ? (
          <EmptyState title="No members yet" description="The workspace owner appears here once they accept an invite." icon={Users} />
        ) : (
          <div className="nice-scroll overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="border-b border-line bg-raised/60 text-xs font-semibold text-sub">
                <tr><th className="px-5 py-3.5">Member</th><th className="px-5 py-3.5">Roles</th><th className="px-5 py-3.5">Status</th><th className="px-5 py-3.5">Joined</th></tr>
              </thead>
              <tbody>
                {members.map((member) => (
                  <tr key={member.id} className="border-b border-line/70 transition-colors last:border-0 hover:bg-raised/60">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary-soft text-xs font-bold text-primary">
                          {(member.name || member.email || "?").charAt(0).toUpperCase()}
                        </span>
                        <span className="min-w-0 leading-tight">
                          <span className="block truncate font-semibold text-ink">{member.name || "Member"}</span>
                          <span className="mt-0.5 block truncate text-xs text-sub">{member.email ?? "—"}</span>
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="flex flex-wrap gap-1.5">
                        {member.roles.map((role) => <Badge key={role} variant={role === "ADMIN" ? "success" : "secondary"}>{role}</Badge>)}
                        {member.roles.length === 0 && <span className="text-xs text-faint">No role</span>}
                      </span>
                    </td>
                    <td className="px-5 py-3.5"><Badge variant={member.status === "active" ? "success" : "secondary"} className="capitalize">{member.status}</Badge></td>
                    <td className="px-5 py-3.5 text-xs text-sub">{member.joinedAt ? new Date(member.joinedAt).toLocaleDateString() : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {isAdmin && invitations.length > 0 && (
        <Card padding="p-0" className="overflow-hidden">
          <div className="border-b border-line px-5 py-4">
            <h2 className="text-base font-bold tracking-tight text-ink">Recent invitations</h2>
          </div>
          <div className="nice-scroll overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead className="border-b border-line bg-raised/60 text-xs font-semibold text-sub">
                <tr><th className="px-5 py-3.5">Email</th><th className="px-5 py-3.5">Status</th><th className="px-5 py-3.5">Expires</th></tr>
              </thead>
              <tbody>
                {invitations.map((inv) => (
                  <tr key={inv.id} className="border-b border-line/70 last:border-0 hover:bg-raised/60">
                    <td className="px-5 py-3.5 font-medium text-ink">{inv.email}</td>
                    <td className="px-5 py-3.5"><Badge variant={inv.status === "accepted" ? "success" : inv.status === "pending" ? "warning" : "secondary"} className="capitalize">{inv.status}</Badge></td>
                    <td className="px-5 py-3.5 text-xs text-sub">{new Date(inv.expires_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}

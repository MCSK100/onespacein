import { useCallback, useEffect, useRef, useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import {
  Activity,
  AlertCircle,
  Award,
  BarChart3,
  BriefcaseBusiness,
  Building2,
  CalendarCheck,
  CalendarDays,
  ChevronsLeft,
  ChevronsRight,
  ClipboardList,
  FileText,
  FolderKanban,
  GraduationCap,
  LayoutDashboard,
  LayoutGrid,
  Link2,
  ListChecks,
  LogOut,
  Megaphone,
  Menu,
  Network,
  Route,
  Search,
  Settings2,
  SlidersHorizontal,
  Sparkles,
  Target,
  TicketCheck,
  Timer,
  TrendingUp,
  UserPlus,
  Users,
  UsersRound,
  Video,
  X,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { useWorkspaceStore } from "../stores/workspace";
import { defaultCompanySettings, parseCompanySettings, products } from "../lib/productCatalog";
import { ThemeToggle } from "../lib/theme";
import BrandMark from "../components/BrandMark";
import { apiRequest } from "../lib/api";
import { tenantThemeVars } from "../lib/branding";
import { Avatar, ChatWindow, ChatButton, type ChatMessage, type ChatRoom } from "@worksphere/ui";

const API_BASE = (import.meta.env.VITE_API_BASE_URL ?? "http://localhost:4000/api/v1").replace(/\/+$/, "");
const SIDEBAR_KEY = "worksphere-sidebar-collapsed";

const sections = [
  { title: "Workspace", items: [
    ["overview", "Overview", LayoutDashboard],
    ["activity", "Activity Feed", Activity],
    ["calendar", "Calendar", CalendarDays],
    ["announcements", "Announcements", Megaphone],
  ]},
  { title: "People", items: [
    ["employees", "Employees", Users],
    ["departments", "Departments", Building2],
    ["teams", "Teams", UsersRound],
    ["organization-chart", "Organization Chart", Network],
    ["employee-onboarding", "Onboarding", UserPlus],
  ]},
  { title: "Operations", items: [
    ["attendance", "Attendance", CalendarCheck],
    ["leave", "Leave Management", CalendarDays],
    ["timesheets", "Timesheets", Timer],
    ["projects", "Projects", FolderKanban],
    ["boards", "Kanban Boards", LayoutGrid],
    ["tasks", "Tasks", ListChecks],
    ["tickets", "Tickets", TicketCheck],
  ]},
  { title: "Learning", items: [
    ["courses", "Courses", GraduationCap],
    ["learning-paths", "Learning Paths", Route],
    ["assignments", "Assignments", ClipboardList],
    ["certificates", "Certificates", Award],
    ["lms-settings", "LMS Settings", SlidersHorizontal],
  ]},
  { title: "Collaboration", items: [
    ["meetings", "Meetings", Video],
    ["recordings", "Meeting Recordings", FileText],
    ["discussions", "Team Discussions", UsersRound],
  ]},
  { title: "Growth", items: [
    ["skills", "Skills", Sparkles],
    ["levels", "Employee Levels", TrendingUp],
    ["goals", "Goals", Target],
    ["reviews", "Performance Reviews", ClipboardList],
  ]},
  { title: "Intelligence", items: [
    ["assistant", "AI Assistant", Sparkles],
    ["automations", "Automations", Settings2],
    ["reports", "Reports", FileText],
    ["analytics", "Analytics", BarChart3],
  ]},
  { title: "Administration", items: [
    ["settings", "Products & Policies", Settings2],
    ["roles", "Roles and Permissions", Users],
    ["integrations", "Integrations", Link2],
    ["billing", "Subscription and Billing", BriefcaseBusiness],
  ]},
] as const;

export default function AppShell() {
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return window.localStorage.getItem(SIDEBAR_KEY) === "1";
    } catch {
      return false;
    }
  });
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [navQuery, setNavQuery] = useState("");
  const navSearchRef = useRef<HTMLInputElement>(null);
  const [workspaceName, setWorkspaceName] = useState("Personal workspace");
  const [organizations, setOrganizations] = useState<Array<{ id: string; name: string }>>([]);
  const [workspaceError, setWorkspaceError] = useState("");
  const [chatRooms, setChatRooms] = useState<ChatRoom[]>([]);
  const [activeChatRoomId, setActiveChatRoomId] = useState<string | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [currentUser, setCurrentUser] = useState({ id: "", name: "Member", avatar: "M" });
  const organizationId = useWorkspaceStore((state) => state.organizationId);
  const setOrganizationId = useWorkspaceStore((state) => state.setOrganizationId);
  const settings = useWorkspaceStore((state) => state.settings);
  const setSettings = useWorkspaceStore((state) => state.setSettings);
  const navigate = useNavigate();

  const branding = settings.branding;
  const brandName = branding?.name?.trim() ? branding.name : "Workspace";
  const brandTagline = branding?.tagline?.trim() ? branding.tagline : "Learning hub";
  const brandLogoSrc = branding?.logoUrl?.trim() ? branding.logoUrl : "/logo.svg";

  useEffect(() => {
    document.title = `${brandName} — LMS workspace`;
    let robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (!robots) {
      robots = document.createElement("meta");
      robots.name = "robots";
      document.head.append(robots);
    }
    robots.content = "noindex,nofollow";
  }, [brandName]);

  // Signed-in user (sidebar footer + chat identity).
  useEffect(() => {
    if (!supabase) return;
    let active = true;
    void supabase.auth.getUser().then(({ data }) => {
      if (!active) return;
      const user = data.user;
      if (!user) return;
      const name = (user.user_metadata?.full_name as string | undefined) || user.email?.split("@")[0] || "Member";
      const avatar = name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join("") || "M";
      setCurrentUser({ id: user.id, name, avatar });
    });
    return () => { active = false; };
  }, []);

  // Persisted chat: load rooms when the panel opens (or tenant changes).
  useEffect(() => {
    if (!isChatOpen || !organizationId) return;
    let active = true;
    void (async () => {
      const result = await apiRequest<ChatRoom[]>("/chat/rooms", { organizationId });
      if (!active || result.status !== 200 || !result.json?.data) return;
      const rooms = result.json.data;
      setChatRooms(rooms);
      setActiveChatRoomId((prev) => (prev && rooms.some((r) => r.id === prev) ? prev : rooms[0]?.id ?? null));
    })();
    return () => { active = false; };
  }, [isChatOpen, organizationId]);

  // Load messages for the active room, then refresh quietly every 15s while open.
  useEffect(() => {
    if (!isChatOpen || !organizationId || !activeChatRoomId) return;
    let active = true;
    async function loadMessages() {
      const result = await apiRequest<ChatMessage[]>(`/chat/rooms/${activeChatRoomId}/messages`, { organizationId });
      if (!active || result.status !== 200 || !result.json?.data) return;
      setChatMessages(result.json.data);
    }
    void loadMessages();
    const timer = window.setInterval(() => void loadMessages(), 15_000);
    return () => { active = false; window.clearInterval(timer); };
  }, [isChatOpen, organizationId, activeChatRoomId]);

  useEffect(() => {
    try {
      window.localStorage.setItem(SIDEBAR_KEY, collapsed ? "1" : "0");
    } catch {
      // Non-fatal: collapse simply will not persist.
    }
  }, [collapsed]);

  // Cmd/Ctrl + K focuses the sidebar nav search.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (window.innerWidth < 1024) setMobileOpen(true);
        setCollapsed(false);
        window.requestAnimationFrame(() => navSearchRef.current?.focus());
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const loadSettings = useCallback(async (id: string, token: string) => {
    const response = await fetch(`${API_BASE}/organizations/settings`, {
      headers: { Authorization: `Bearer ${token}`, "x-organization-id": id },
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error?.message ?? "Could not load company settings.");
    setSettings(parseCompanySettings(result.data.settings));
  }, [setSettings]);

  useEffect(() => {
    if (!supabase) return;
    let active = true;
    void (async () => {
      try {
        const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
        if (sessionError) throw sessionError;
        const token = sessionData.session?.access_token;
        if (!token) {
          navigate("/sign-in", { replace: true });
          return;
        }
        const response = await fetch(`${API_BASE}/organizations`, { headers: { Authorization: `Bearer ${token}` } });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error?.message ?? "Could not load your workspaces.");

        const available = (result.data ?? []).map((membership: { organization_id: string; organizations: { id: string; name: string } | { id: string; name: string }[] | null }) => {
          const organization = Array.isArray(membership.organizations) ? membership.organizations[0] : membership.organizations;
          return organization ? { id: organization.id, name: organization.name } : null;
        }).filter((organization: { id: string; name: string } | null): organization is { id: string; name: string } => Boolean(organization));

        if (!active) return;
        setOrganizations(available);

        if (available.length === 0) {
          setOrganizationId(null);
          setSettings(defaultCompanySettings);
          navigate("/onboarding", { replace: true });
          return;
        }

        const selected = available.find((o: { id: string; name: string }) => o.id === useWorkspaceStore.getState().organizationId) ?? available[0];
        setWorkspaceName(selected.name);
        if (selected.id !== useWorkspaceStore.getState().organizationId) setOrganizationId(selected.id);
        await loadSettings(selected.id, token);
        if (active) setWorkspaceError("");
      } catch (loadError) {
        if (active) setWorkspaceError(loadError instanceof Error ? loadError.message : "Could not load your workspace.");
      }
    })();
    return () => { active = false; };
  }, [loadSettings, navigate, setOrganizationId, setSettings]);

  async function switchWorkspace(id: string) {
    const selected = organizations.find((organization) => organization.id === id);
    if (!selected || !supabase) return;
    setOrganizationId(selected.id);
    setWorkspaceName(selected.name);
    setWorkspaceError("");
    try {
      const { data, error } = await supabase.auth.getSession();
      if (error) throw error;
      const token = data.session?.access_token;
      if (!token) throw new Error("Your session has expired. Sign in again.");
      await loadSettings(id, token);
    } catch (loadError) {
      setWorkspaceError(loadError instanceof Error ? loadError.message : "Could not load the selected workspace.");
    }
  }

  async function signOut() {
    const { error } = await supabase?.auth.signOut() ?? { error: null };
    if (error) {
      setWorkspaceError(error.message);
      return;
    }
    setOrganizationId(null);
    setSettings(defaultCompanySettings);
    navigate("/sign-in", { replace: true });
  }

  const query = navQuery.trim().toLowerCase();
  const visibleSections = sections.map((section) => ({
    ...section,
    items: section.items.filter(([path, label]) => {
      const product = products.find((entry) => entry.routes.some((route) => route === path));
      const enabled = !product || settings.products[product.id];
      return enabled && (!query || label.toLowerCase().includes(query));
    }),
  })).filter((section) => section.items.length > 0);

  async function handleSendMessage(text: string) {
    if (!text.trim() || !activeChatRoomId || !organizationId) return;
    const optimistic: ChatMessage = {
      id: `local-${Date.now()}`,
      roomId: activeChatRoomId,
      text,
      senderId: currentUser.id,
      senderName: currentUser.name,
      senderAvatar: currentUser.avatar,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      type: "text",
    };
    setChatMessages((prev) => [...prev, optimistic]);
    setChatRooms((prev) => prev.map((room) => (room.id === activeChatRoomId ? { ...room, lastMessage: text, unreadCount: 0 } : room)));
    const result = await apiRequest<ChatMessage>(`/chat/rooms/${activeChatRoomId}/messages`, {
      method: "POST",
      organizationId,
      body: { text },
    });
    if (result.status === 201 && result.json?.data) {
      const saved = result.json.data;
      setChatMessages((prev) => prev.map((m) => (m.id === optimistic.id ? saved : m)));
    }
    // On failure (e.g. chat tables not migrated yet) the local copy stays visible for this session.
  }

  return (
    <div className="app-shell min-h-screen bg-canvas font-sans text-ink" style={tenantThemeVars(branding)}>
      {mobileOpen && (
        <button aria-label="Close navigation" className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[2px] lg:hidden" onClick={() => setMobileOpen(false)} />
      )}

      {/* ── Left sidebar: brand, workspace, search, nav, theme, account ── */}
      <aside className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r border-line bg-surface transition-all duration-300 ${collapsed ? "w-[76px]" : "w-[264px]"} ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
        {/* Brand */}
        <div className={`flex h-16 items-center gap-2 px-3 ${collapsed ? "justify-center" : "justify-between"}`}>
          <div className="flex min-w-0 items-center gap-2.5 overflow-hidden">
            <BrandMark className="h-9 w-9" src={brandLogoSrc} />
            {!collapsed && (
              <span className="min-w-0 leading-tight">
                <span className="block truncate text-[15px] font-bold tracking-tight text-ink">{brandName}</span>
                <span className="block truncate text-[11px] text-faint">{brandTagline}</span>
              </span>
            )}
          </div>
          <button
            className="hidden h-8 w-8 shrink-0 place-items-center rounded-lg text-sub transition-colors hover:bg-raised hover:text-ink lg:grid"
            onClick={() => setCollapsed((v) => !v)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <ChevronsRight size={17} /> : <ChevronsLeft size={17} />}
          </button>
          <button className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-sub transition-colors hover:bg-raised hover:text-ink lg:hidden" onClick={() => setMobileOpen(false)} aria-label="Close sidebar">
            <X size={18} />
          </button>
        </div>

        {/* Workspace switcher */}
        <div className="px-3 pt-1">
          {collapsed ? (
            <div className="flex justify-center" title={workspaceName}>
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary-soft text-sm font-bold text-primary">
                {workspaceName.charAt(0).toUpperCase()}
              </span>
            </div>
          ) : organizations.length > 1 ? (
            <label className="relative flex cursor-pointer items-center gap-2.5 rounded-xl border border-line bg-raised/60 px-2.5 py-2 transition-colors hover:bg-raised">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-primary-soft text-sm font-bold text-primary">
                {workspaceName.charAt(0).toUpperCase()}
              </span>
              <span className="min-w-0 flex-1 leading-tight">
                <span className="block text-[10px] font-semibold uppercase tracking-wide text-faint">Workspace</span>
                <span className="block truncate text-sm font-semibold text-ink">{workspaceName}</span>
              </span>
              <ChevronsRight size={15} className="shrink-0 rotate-90 text-faint" />
              <span className="sr-only">Switch workspace</span>
              <select
                value={organizationId ?? ""}
                onChange={(e) => void switchWorkspace(e.target.value)}
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
              >
                <option value="" disabled>Choose workspace</option>
                {organizations.map((organization) => (
                  <option key={organization.id} value={organization.id}>{organization.name}</option>
                ))}
              </select>
            </label>
          ) : (
            <div className="flex items-center gap-2.5 rounded-xl border border-line bg-raised/60 px-2.5 py-2">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-primary-soft text-sm font-bold text-primary">
                {workspaceName.charAt(0).toUpperCase()}
              </span>
              <span className="min-w-0 flex-1 leading-tight">
                <span className="block text-[10px] font-semibold uppercase tracking-wide text-faint">Workspace</span>
                <span className="block truncate text-sm font-semibold text-ink">{workspaceName}</span>
              </span>
            </div>
          )}
        </div>

        {/* Nav search (was in the top header) */}
        {!collapsed && (
          <div className="px-3 pt-3">
            <div className="relative">
              <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
              <input
                ref={navSearchRef}
                value={navQuery}
                onChange={(e) => setNavQuery(e.target.value)}
                placeholder="Search pages"
                aria-label="Search pages"
                className="h-10 w-full rounded-xl border border-line bg-canvas py-2 pl-9 pr-11 text-sm text-ink shadow-sm transition-colors placeholder:text-faint focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
              {!navQuery && (
                <kbd className="pointer-events-none absolute right-2.5 top-1/2 flex -translate-y-1/2 items-center gap-0.5 rounded-md border border-line bg-surface px-1.5 py-0.5 font-mono text-[10px] font-medium text-faint">
                  ⌘K
                </kbd>
              )}
            </div>
          </div>
        )}

        {/* Navigation */}
        <nav className={`nice-scroll flex-1 overflow-y-auto pb-4 ${collapsed ? "px-3" : "px-3"} pt-4`} aria-label="Workspace">
          {visibleSections.length === 0 && query && (
            <p className="px-2 py-3 text-sm text-faint">No pages match “{navQuery.trim()}”.</p>
          )}
          {visibleSections.map((section) => (
            <div className="mb-4" key={section.title}>
              {!collapsed && <p className="mb-1.5 px-2 text-xs font-semibold text-faint">{section.title}</p>}
              {collapsed && <div className="mx-4 mb-3 h-px bg-line" aria-hidden="true" />}
              {section.items.map(([path, label, Icon]) => (
                <NavLink
                  key={path}
                  to={`/${path}`}
                  onClick={() => setMobileOpen(false)}
                  title={collapsed ? label : undefined}
                  className={({ isActive }) =>
                    `group mb-0.5 flex items-center rounded-xl py-1.5 text-sm transition-colors ${
                      collapsed ? "justify-center px-0" : "gap-2.5 px-2"
                    } ${
                      isActive
                        ? "bg-primary-soft font-semibold text-primary"
                        : "font-medium text-sub hover:bg-raised hover:text-ink"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg transition-colors ${
                        isActive
                          ? "bg-primary text-white shadow-sm dark:text-[#14121F]"
                          : "bg-raised2 text-sub group-hover:text-primary"
                      }`}>
                        <Icon size={16} />
                      </span>
                      {!collapsed && <span className="truncate">{label}</span>}
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        {/* Footer: theme, account, sign out (were in the top header / bottom of the old sidebar) */}
        <div className={`border-t border-line ${collapsed ? "px-3 py-3" : "px-3 py-4"}`}>
          {collapsed ? (
            <div className="flex flex-col items-center gap-2">
              <ThemeToggle collapsed />
              <Avatar src="" alt={currentUser.name} className="border-transparent bg-primary-soft font-bold text-primary" />
              <button
                onClick={() => void signOut()}
                className="grid h-10 w-10 place-items-center rounded-xl text-sub transition-colors hover:bg-red-500/10 hover:text-red-500"
                aria-label="Sign out"
                title="Sign out"
              >
                <LogOut size={18} className="shrink-0" />
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <ThemeToggle />
              <div className="flex items-center gap-2.5 px-1">
                <Avatar src="" alt={currentUser.name} className="border-transparent bg-primary-soft font-bold text-primary" />
                <div className="min-w-0 flex-1 leading-tight">
                  <p className="truncate text-sm font-semibold text-ink">{currentUser.name}</p>
                  <p className="flex items-center gap-1.5 text-[11px] text-faint">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                    Online
                  </p>
                </div>
                <button
                  onClick={() => void signOut()}
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-sub transition-colors hover:bg-red-500/10 hover:text-red-500"
                  aria-label="Sign out"
                  title="Sign out"
                >
                  <LogOut size={17} className="shrink-0" />
                </button>
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* ── Content. No top header on desktop; a slim bar only on mobile so the drawer can be opened. ── */}
      <main className={`min-h-screen transition-[padding] duration-300 ${collapsed ? "lg:pl-[76px]" : "lg:pl-[264px]"}`}>
        <div className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-canvas/85 px-4 py-2.5 backdrop-blur-md lg:hidden">
          <div className="flex items-center gap-2.5">
            <button className="grid h-10 w-10 place-items-center rounded-xl border border-line bg-surface text-sub shadow-sm" onClick={() => setMobileOpen(true)} aria-label="Open navigation">
              <Menu size={19} />
            </button>
            <span className="flex items-center gap-2">
              <BrandMark className="h-8 w-8" src={brandLogoSrc} />
              <span className="text-[15px] font-bold tracking-tight text-ink">{brandName}</span>
            </span>
          </div>
          <ThemeToggle collapsed />
        </div>

        <div className="mx-auto w-full max-w-[1180px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {workspaceError && (
            <p role="alert" className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
              <AlertCircle size={17} className="mt-0.5 shrink-0" />
              <span>{workspaceError}</span>
            </p>
          )}
          <Outlet />
        </div>
      </main>

      {/* Floating Chat Button */}
      <ChatButton onToggle={() => setIsChatOpen((v) => !v)} open={isChatOpen} />

      {/* Chat Window */}
      {isChatOpen && (
        <div className="fixed inset-0 z-50 flex flex-col lg:flex-row">
          <div className="fixed inset-0 z-40 bg-black/40 lg:hidden" onClick={() => setIsChatOpen(false)} />
          <div className="absolute inset-y-0 right-0 z-50 flex w-full flex-col bg-surface shadow-large lg:relative lg:static lg:w-[640px]">
            <div className="flex items-center justify-between border-b border-line bg-surface px-5 py-3">
              <h2 className="text-sm font-semibold text-ink">Workspace Chat</h2>
              <button onClick={() => setIsChatOpen(false)} aria-label="Close chat" className="grid h-8 w-8 place-items-center rounded-lg text-sub transition-colors hover:bg-raised hover:text-ink">
                <X size={18} />
              </button>
            </div>
            <ChatWindow
              rooms={chatRooms}
              activeRoomId={activeChatRoomId}
              messages={chatMessages}
              currentUser={currentUser}
              onSendMessage={handleSendMessage}
              onSelectRoom={(id: string) => {
                setActiveChatRoomId(id);
                setChatRooms((prev) => prev.map((r) => r.id === id ? { ...r, unreadCount: 0 } : r));
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

import { useCallback, useEffect, useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import {
  AlertCircle,
  BarChart3,
  BriefcaseBusiness,
  CalendarDays,
  CheckSquare2,
  CircleGauge,
  GraduationCap,
  LayoutGrid,
  Megaphone,
  Menu,
  Search,
  Settings2,
  TicketCheck,
  Users,
  Video,
  X,
  LogOut,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { useWorkspaceStore } from "../stores/workspace";
import { defaultCompanySettings, parseCompanySettings, products } from "../lib/productCatalog";
import { Badge, Avatar, ChatWindow, ChatButton, type ChatMessage, type ChatRoom } from "@worksphere/ui";

const API_BASE = (import.meta.env.VITE_API_BASE_URL ?? "http://localhost:4000/api/v1").replace(/\/+$/, "");

const sections = [
  { title: "WORKSPACE", items: [
    ["overview", "Overview", CircleGauge],
    ["activity", "Activity Feed", LayoutGrid],
    ["calendar", "Calendar", CalendarDays],
    ["announcements", "Announcements", Megaphone],
  ]},
  { title: "PEOPLE", items: [
    ["employees", "Employees", Users],
    ["departments", "Departments", BriefcaseBusiness],
    ["teams", "Teams", LayoutGrid],
    ["organization-chart", "Organization Chart", BarChart3],
    ["employee-onboarding", "Onboarding", CheckSquare2],
  ]},
  { title: "OPERATIONS", items: [
    ["attendance", "Attendance", CheckSquare2],
    ["leave", "Leave Management", CalendarDays],
    ["timesheets", "Timesheets", BarChart3],
    ["projects", "Projects", BriefcaseBusiness],
    ["boards", "Kanban Boards", LayoutGrid],
    ["tasks", "Tasks", CheckSquare2],
    ["tickets", "Tickets", TicketCheck],
  ]},
  { title: "LEARNING", items: [
    ["courses", "Courses", GraduationCap],
    ["learning-paths", "Learning Paths", BarChart3],
    ["assignments", "Assignments", CheckSquare2],
    ["certificates", "Certificates", BarChart3],
  ]},
  { title: "COLLABORATION", items: [
    ["meetings", "Meetings", Video],
    ["recordings", "Meeting Recordings", Video],
    ["discussions", "Team Discussions", Users],
  ]},
  { title: "GROWTH", items: [
    ["skills", "Skills", BarChart3],
    ["levels", "Employee Levels", BarChart3],
    ["goals", "Goals", CheckSquare2],
    ["reviews", "Performance Reviews", CheckSquare2],
  ]},
  { title: "INTELLIGENCE", items: [
    ["assistant", "AI Assistant", CircleGauge],
    ["automations", "Automations", Settings2],
    ["reports", "Reports", BarChart3],
    ["analytics", "Analytics", BarChart3],
  ]},
  { title: "ADMINISTRATION", items: [
    ["settings", "Products & Policies", Settings2],
    ["roles", "Roles and Permissions", Users],
    ["integrations", "Integrations", Settings2],
    ["billing", "Subscription and Billing", BriefcaseBusiness],
  ]},
] as const;

export default function AppShell() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [workspaceName, setWorkspaceName] = useState("Personal workspace");
  const [organizations, setOrganizations] = useState<Array<{ id: string; name: string }>>([]);
  const [workspaceError, setWorkspaceError] = useState("");
  const [chatRooms, setChatRooms] = useState<ChatRoom[]>([
    { id: "general", name: "General", type: "channel" as const, description: "Company-wide announcements", unreadCount: 0, lastMessage: "Welcome to WorkSphere Chat!", members: [{ id: "1", name: "Sarah Chen", avatar: "SC", online: true }, { id: "2", name: "Mike Ross", avatar: "MR", online: true }] },
    { id: "product", name: "Product Team", type: "channel" as const, description: "Product development discussions", unreadCount: 2, lastMessage: "New feature specs posted", members: [{ id: "1", name: "Sarah Chen", avatar: "SC", online: true }, { id: "3", name: "Emily Watson", avatar: "EW", online: false }] },
    { id: "engineering", name: "Engineering", type: "channel" as const, description: "Technical discussions", unreadCount: 0, lastMessage: "Deploy scheduled for Friday", members: [{ id: "1", name: "Sarah Chen", avatar: "SC", online: true }, { id: "4", name: "Alex Kim", avatar: "AK", online: true }] },
    { id: "design", name: "Design Crew", type: "channel" as const, description: "UI/UX and branding", unreadCount: 1, lastMessage: "New design system ready", members: [{ id: "1", name: "Sarah Chen", avatar: "SC", online: true }, { id: "5", name: "Jordan Lee", avatar: "JL", online: true }] },
    { id: "dm-sarah", name: "Sarah Chen", type: "direct" as const, description: "Direct message", unreadCount: 3, lastMessage: "Are you free for a quick call?", members: [{ id: "1", name: "Sarah Chen", avatar: "SC", online: true }] },
  ]);
  const [activeChatRoomId, setActiveChatRoomId] = useState<string>("general");
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    { id: "1", roomId: "general", text: "Welcome to WorkSphere Chat! 👋", senderId: "system", senderName: "System", timestamp: "9:00 AM", type: "system" as const },
    { id: "2", roomId: "general", text: "Hello team! This is our internal chat powered by WorkSphere.", senderId: "1", senderName: "Sarah Chen", senderAvatar: "SC", timestamp: "9:05 AM", type: "text" as const },
    { id: "3", roomId: "general", text: "Great to have this integrated directly in the workspace.", senderId: "2", senderName: "Mike Ross", senderAvatar: "MR", timestamp: "9:08 AM", type: "text" as const },
  ]);
  const currentUser = { id: "1", name: "Sarah Chen", avatar: "SC" };
  const organizationId = useWorkspaceStore((state) => state.organizationId);
  const setOrganizationId = useWorkspaceStore((state) => state.setOrganizationId);
  const settings = useWorkspaceStore((state) => state.settings);
  const setSettings = useWorkspaceStore((state) => state.setSettings);
  const navigate = useNavigate();

  useEffect(() => {
    document.title = "Your company workspace — WorkSphere";
    let robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (!robots) {
      robots = document.createElement("meta");
      robots.name = "robots";
      document.head.append(robots);
    }
    robots.content = "noindex,nofollow";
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

  const visibleSections = sections.map((section) => ({
    ...section,
    items: section.items.filter(([path]) => {
      const product = products.find((entry) => entry.routes.some((route) => route === path));
      return !product || settings.products[product.id];
    }),
  })).filter((section) => section.items.length > 0);

  function handleSendMessage(text: string) {
    if (!text.trim()) return;
    const newMessage: ChatMessage = {
      id: Date.now().toString(),
      roomId: activeChatRoomId,
      text,
      senderId: currentUser.id,
      senderName: currentUser.name,
      senderAvatar: currentUser.avatar,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      type: "text",
    };
    setChatMessages((prev) => [...prev, newMessage]);
    setChatRooms((prev) => prev.map((room) => {
      if (room.id === activeChatRoomId) {
        return { ...room, lastMessage: text, unreadCount: 0 };
      }
      return room;
    }));
  }

  return (
    <div className="min-h-screen bg-[#FAFAF9] text-[#111827]">
      {mobileOpen && (
        <button aria-label="Close navigation" className="fixed inset-0 z-40 bg-black/20 lg:hidden" onClick={() => setMobileOpen(false)} />
      )}
      <aside className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r border-[#E5E7EB] bg-white transition-all duration-300 ${collapsed ? "w-[76px]" : "w-[260px]"} ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
        <div className="flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[#0F766E] text-sm font-bold text-white">W</div>
            {!collapsed && <span className="font-semibold tracking-tight text-[#111827]">WorkSphere</span>}
          </div>
          <button className="hidden lg:block p-2 rounded-lg hover:bg-[#F3F4F6] text-[#6B7280] hover:text-[#0F766E] transition-colors" onClick={() => setCollapsed((v) => !v)} aria-label="Collapse sidebar">
            <Menu size={18} />
          </button>
          <button className="lg:hidden p-2 rounded-lg hover:bg-[#F3F4F6] text-[#6B7280]" onClick={() => setMobileOpen(false)} aria-label="Close sidebar">
            <X size={18} />
          </button>
        </div>
        <div className="mx-4 mb-5">
          {organizations.length > 1 && !collapsed ? (
            <label className="block">
              <span className="sr-only">Switch workspace</span>
              <select value={organizationId ?? ""} onChange={(e) => void switchWorkspace(e.target.value)} className="h-10 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 text-sm text-[#111827] focus:outline-none focus:ring-1 focus:ring-[#0F766E]">
                <option value="" disabled>Choose workspace</option>
                {organizations.map((organization) => (
                  <option key={organization.id} value={organization.id}>{organization.name}</option>
                ))}
              </select>
            </label>
          ) : (
            <div className={`flex h-10 items-center rounded-lg border border-[#E5E7EB] px-3 text-sm ${collapsed ? "justify-center" : "justify-between"}`}>
              {!collapsed && (
                <>
                  <span className="block text-[10px] font-medium text-[#6B7280] uppercase tracking-wider">Workspace</span>
                  <strong className="block max-w-[170px] truncate text-[#111827]">{workspaceName}</strong>
                </>
              )}
            </div>
          )}
        </div>
        <nav className="flex-1 overflow-y-auto px-4 pb-6">
          {visibleSections.map((section) => (
            <div className="mb-5" key={section.title}>
              {!collapsed && <p className="mb-2 px-1 text-[10px] font-bold tracking-wider text-[#9CA3AF] uppercase">{section.title}</p>}
              {section.items.map(([path, label, Icon]) => (
                <NavLink key={path} to={`/${path}`} onClick={() => setMobileOpen(false)} className={({ isActive }) => `mb-1 flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${isActive ? "bg-[#ECFDF5] font-medium text-[#0F766E]" : "text-[#6B7280] hover:bg-[#F3F4F6] hover:text-[#111827]"} ${collapsed ? "justify-center" : ""}`} title={collapsed ? label : undefined}>
                  <div className="h-8 w-8 flex-shrink-0 items-center justify-center rounded-md bg-[#0F766E]/10 text-[#0F766E]">
                    <Icon size={16} />
                  </div>
                  {!collapsed && <span>{label}</span>}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
        <div className="px-4 pb-8 border-t border-[#F3F4F6]">
          <button onClick={() => void signOut()} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-[#DC2626] hover:bg-[#FEF2F2] transition-colors">
            <LogOut size={16} className="shrink-0" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>
      <main className={`min-h-screen transition-all duration-300 ${collapsed ? "lg:pl-[76px]" : "lg:pl-[260px]"}`}>
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#E5E7EB] bg-white/80 px-4 backdrop-blur-md md:px-7">
          <div className="flex items-center gap-3">
            <button className="lg:hidden p-2 rounded-lg hover:bg-[#F3F4F6] text-[#6B7280]" onClick={() => setMobileOpen(true)} aria-label="Open navigation">
              <Menu size={20} />
            </button>
            <div className="hidden sm:flex items-center gap-2 rounded-lg border border-[#E5E7EB] bg-[#FAFAF9] px-3 py-2 text-sm text-[#6B7280]">
              <Search size={16} className="shrink-0" />
              <span className="shrink-0">Search workspace</span>
              <kbd className="ml-auto text-xs text-[#9CA3AF]">⌘ K</kbd>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Badge variant="secondary">Online</Badge>
            <Avatar src="" alt="User" />
          </div>
        </header>
        {workspaceError && (
          <p role="alert" className="mx-4 mt-4 flex items-center gap-3 rounded-lg border border-[#FCA5A5] bg-[#FEF2F2] px-4 py-3 text-sm text-[#991B1B] md:mx-7">
            <AlertCircle size={16} />
            {workspaceError}
          </p>
        )}
        <div className="p-4 md:p-7"><Outlet /></div>
      </main>

      {/* Floating Chat Button */}
      <ChatButton onToggle={() => setIsChatOpen((v) => !v)} open={isChatOpen} />

      {/* Chat Window */}
      {isChatOpen && (
        <div className="fixed inset-0 z-50 flex flex-col lg:flex-row">
          <div className="fixed inset-0 z-40 bg-black/30 lg:hidden" onClick={() => setIsChatOpen(false)} />
          <div className="absolute inset-y-0 right-0 z-50 w-full lg:w-[600px] lg:relative lg:static bg-white shadow-large flex flex-col transition-all duration-300">
            <div className="flex items-center justify-between px-5 py-3 border-b border-[#E5E7EB] bg-white">
              <h2 className="text-sm font-semibold text-[#111827]">WorkSphere Chat</h2>
              <button onClick={() => setIsChatOpen(false)} className="h-8 w-8 rounded-lg hover:bg-[#F3F4F6] text-[#6B7280] flex items-center justify-center">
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

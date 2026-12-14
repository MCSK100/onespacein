import type { ComponentProps, ComponentType, ReactNode } from "react";
import { Fragment, useState } from "react";

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// Design tokens — light "creator done" theme
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export const worksphereTokens = {
  // Backgrounds
  background: "#FAFAF9",
  surface: "#FFFFFF",
  surfaceSecondary: "#F4F5F5",

  // Text
  text: "#111827",
  textSecondary: "#4B5563",
  mutedText: "#9CA3AF",
  inverseText: "#FFFFFF",

  // Borders
  border: "#E5E7EB",
  borderLight: "#F3F4F6",

  // Brand — sophisticated green/slate
  primary: "#1A4BE0",      // deep teal-green
  primaryHover: "#143C9E",
  primaryLight: "#CCFBF1",
  secondary: "#374151",

  // Accents
  accentAmber: "#B45309",
  accentAmberLight: "#FEF3C7",
  accentGreen: "#16A34A",
  accentRed: "#DC2626",

  // Shadows
  shadowSm: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
  shadow: "0 4px 6px -1px rgb(0 0 0 / 0.06), 0 2px 4px -2px rgb(0 0 0 / 0.06)",
  shadowMd: "0 10px 15px -3px rgb(0 0 0 / 0.07), 0 4px 6px -4px rgb(0 0 0 / 0.07)",
  shadowLg: "0 20px 25px -5px rgb(0 0 0 / 0.07), 0 8px 10px -6px rgb(0 0 0 / 0.07)",

  // Radii
  radiusSm: "0.375rem",
  radius: "0.5rem",
  radiusMd: "0.75rem",
  radiusLg: "1rem",
  radiusFull: "9999px",

  // Transitions
  transitionFast: "150ms cubic-bezier(0.4, 0, 0.2, 1)",
  transitionBase: "200ms cubic-bezier(0.4, 0, 0.2, 1)",

  // Breakpoints (Tailwind-compatible)
  sm: "640px",
  md: "768px",
  lg: "1024px",
  xl: "1280px",
} as const;

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// Base UI components
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export function Button({
  children,
  className = "",
  variant = "primary",
  size = "md",
  disabled = false,
  loading = false,
  type = "button",
  asChild = false,
  ...props
}: ComponentProps<"button"> & {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  asChild?: boolean;
}) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all duration-200 disabled:opacity-50 disabled:pointer-events-none";
  const variants: Record<string, string> = {
    primary: `bg-[#1A4BE0] text-white hover:bg-[#143C9E] shadow-sm`,
    secondary: `bg-[#374151] text-white hover:bg-[#4B5563]`,
    outline: `border border-[#E5E7EB] bg-white text-[#111827] hover:bg-[#F9FAFB] hover:border-[#D1D5DB]`,
    ghost: `bg-transparent text-[#4B5563] hover:bg-[#F3F4F6]`,
    danger: `bg-[#DC2626] text-white hover:bg-[#B91C1C]`,
  };
  const sizes: Record<string, string> = {
    sm: "h-8 px-3 text-xs",
    md: "h-10 px-4 text-sm",
    lg: "h-12 px-6 text-base",
  };

  const buttonProps = {
    type,
    disabled: disabled || loading,
    className: `${base} ${variants[variant]} ${sizes[size]} ${className}`,
    ...props,
  };

  if (asChild) {
    return <span {...buttonProps}>{loading && <span className="flex h-3 w-3 items-center justify-center rounded-full border-2 border-current border-r-transparent animate-spin" />}{children}</span>;
  }

  return (
    <button {...buttonProps}>
      {loading && <span className="flex h-3 w-3 items-center justify-center rounded-full border-2 border-current border-r-transparent animate-spin" />}
      {children}
    </button>
  );
}

export function Card({
  children,
  className = "",
  padding = "p-6",
  hover = false,
}: { children?: ReactNode; className?: string; padding?: "p-4" | "p-5" | "p-6" | "p-8" | "p-10"; hover?: boolean }) {
  return (
    <div
      className={`rounded-xl border border-[#E5E7EB] bg-white shadow-sm transition-all duration-200 ${hover ? "hover:shadow-md hover:border-[#1A4BE0]" : ""} ${padding} ${className}`}
    >
      {children}
    </div>
  );
}

export function Badge({
  children,
  className = "",
  variant = "default",
}: { children?: ReactNode; className?: string; variant?: "default" | "secondary" | "success" | "warning" | "destructive" }) {
  const variants: Record<string, string> = {
    default: "bg-[#F3F4F6] text-[#4B5563]",
    secondary: "bg-[#E5E7EB] text-[#374151]",
    success: "bg-[#EEF2FE] text-[#16A34A]",
    warning: "bg-[#FEF3C7] text-[#B45309]",
    destructive: "bg-[#FEF2F2] text-[#DC2626]",
  };
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${variants[variant]} ${className}`}>
      {children}
    </span>
  );
}

export function Input({
  className = "",
  ...props
}: ComponentProps<"input">) {
  return (
    <input
      className={`flex w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-[#111827] shadow-sm transition-colors focus:outline-none focus:ring-1 focus:ring-[#1A4BE0] focus:border-[#1A4BE0] disabled:bg-[#F9FAFB] disabled:text-[#9CA3AF] ${className}`}
      {...props}
    />
  );
}

export function Textarea({
  className = "",
  ...props
}: ComponentProps<"textarea">) {
  return (
    <textarea
      className={`flex w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-[#111827] shadow-sm transition-colors focus:outline-none focus:ring-1 focus:ring-[#1A4BE0] focus:border-[#1A4BE0] disabled:bg-[#F9FAFB] disabled:text-[#9CA3AF] ${className}`}
      {...props}
    />
  );
}

export function Select({
  children,
  className = "",
  ...props
}: ComponentProps<"select">) {
  return (
    <select
      className={`flex w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-[#111827] shadow-sm transition-colors focus:outline-none focus:ring-1 focus:ring-[#1A4BE0] focus:border-[#1A4BE0] disabled:bg-[#F9FAFB] disabled:text-[#9CA3AF] appearance-none ${className}`}
      {...props}
    >
      {children}
    </select>
  );
}

export function Label({ children, className = "" }: { children?: ReactNode; className?: string }) {
  return (
    <label className={`flex items-center gap-1.5 text-sm font-medium text-[#111827] ${className}`}>{children}</label>
  );
}

export function Avatar({
  src,
  alt,
  size = "md",
  className = "",
}: { src?: string; alt?: string; size?: "sm" | "md" | "lg"; className?: string }) {
  const sizes: Record<string, string> = { sm: "h-7 w-7 text-xs", md: "h-9 w-9 text-sm", lg: "h-12 w-12 text-base" };
  return (
    <div className={`flex shrink-0 rounded-full border border-[#E5E7EB] bg-[#E5E7EB] text-[#4B5563] font-medium flex-shrink-0 items-center justify-center ${sizes[size]} ${className}`}>
      {src ? <img src={src} alt={alt ?? ""} className="object-cover h-full w-full rounded-full" /> : alt?.charAt(0).toUpperCase()}
    </div>
  );
}

export function Tabs({
  children,
  className = "",
  defaultValue,
  onValueChange,
  value,
}: { children?: ReactNode; className?: string; defaultValue?: string; onValueChange?: (value: string) => void; value?: string }) {
  return (
    <div className={`flex items-center justify-center rounded-lg border border-transparent p-1 text-sm font-medium ${className}`}>
      {children}
    </div>
  );
}

export function TabsTrigger({
  children,
  className = "",
  selected = false,
}: { children?: ReactNode; className?: string; selected?: boolean }) {
  return (
    <button className={`rounded-md px-3 py-1.5 text-sm transition-colors ${selected ? "bg-[#1A4BE0] text-white" : "text-[#6B7280] hover:bg-[#F3F4F6]" } ${className}`}>
      {children}
    </button>
  );
}

export function TabsContent({ children, className = "" }: { children?: ReactNode; className?: string }) {
  return <div className={`mt-2 text-sm text-[#4B5563] ${className}`}>{children}</div>;
}

export function Separator({ className = "" }: { className?: string }) {
  return <div className={`h-[1px] w-full bg-[#E5E7EB] ${className}`} />;
}

export function Kbd({ children, className = "" }: { children?: ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] px-1.5 py-[0.25ex] text-[0.75rem] font-medium font-mono shadow-[0_0_0_1px_rgb(0_0_0_/_5%)] ${className}`}>
      {children}
    </span>
  );
}

export function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div className={`animate-pulse rounded-md bg-[#F3F4F6] ${className}`} />
  );
}

export function Spinner({ className = "" }: { className?: string }) {
  return (
    <svg className={`animate-spin h-5 w-5 text-[#1A4BE0] ${className}`} viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
    </svg>
  );
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// Layout components
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export function Section({
  children,
  className = "",
  padding = "py-16 sm:py-24",
}: { children?: ReactNode; className?: string; padding?: string }) {
  return <section className={`relative ${padding} ${className}`}>{children}</section>;
}

export function SectionHeading({
  children,
  kicker,
  title,
  description,
  className = "",
}: { children?: ReactNode; kicker?: string; title?: string; description?: string; className?: string }) {
  return (
    <div className={`flex flex-col gap-1.5 text-center sm:text-left max-w-3xl mx-auto ${className}`}>
      {kicker && <span className="text-xs font-semibold tracking-wider text-[#1A4BE0] uppercase">{kicker}</span>}
      {title && <h2 className="text-3xl sm:text-4xl font-serif text-[#111827] tracking-tight">{title}</h2>}
      {description && <p className="text-[#4B5563] leading-relaxed">{description}</p>}
      {children}
    </div>
  );
}

export function Container({ children, className = "" }: { children?: ReactNode; className?: string }) {
  return <div className={`mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 ${className}`}>{children}</div>;
}

export function Grid({
  children,
  cols = "1",
  gap = "gap-6",
  className = "",
}: { children?: ReactNode; cols?: "1" | "2" | "3" | "4"; gap?: string; className?: string }) {
  const colMap: Record<string, string> = {
    1: "grid-cols-1",
    2: "sm:grid-cols-2",
    3: "sm:grid-cols-3 lg:grid-cols-3",
    4: "sm:grid-cols-2 lg:grid-cols-4",
  };
  return (
    <div className={`grid ${gap} ${colMap[cols]} ${className}`}>{children}</div>
  );
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// Data display
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export function StatCard({
  value,
  label,
  delta,
  icon: Icon,
  trend = "up",
}: { value: string | number; label: string; delta?: string; icon?: React.ComponentType<any>; trend?: "up" | "down" | "neutral" }) {
  const trendColors: Record<string, string> = {
    up: "text-[#16A34A]",
    down: "text-[#DC2626]",
    neutral: "text-[#6B7280]",
  };
  return (
    <Card padding="p-5" hover>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-[#6B7280]">{label}</p>
          <p className="mt-1 text-2xl font-bold text-[#111827]">{value}</p>
          {delta && <p className={`mt-1 text-xs font-medium flex items-center gap-1 ${trendColors[trend]}`}>
            {trend === "up" ? "▲" : trend === "down" ? "▼" : "—"} {delta}
          </p>}
        </div>
        {Icon && <Icon className="h-8 w-8 text-[#1A4BE0]/20" />}
      </div>
    </Card>
  );
}

export function EmptyState({
  title,
  description,
  action,
  icon: Icon,
}: { title: string; description?: string; action?: ReactNode; icon?: React.ComponentType<any> }) {
  return (
    <Card padding="p-10">
      <div className="flex flex-col items-center justify-center text-center">
        {Icon && <Icon className="mb-4 h-12 w-12 text-[#9CA3AF]" />}
        <h3 className="text-lg font-semibold text-[#111827]">{title}</h3>
        {description && <p className="mt-2 text-[#6B7280]">{description}</p>}
        {action && <div className="mt-6">{action}</div>}
      </div>
    </Card>
  );
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// Navigation
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export function Breadcrumb({
  items,
  className = "",
}: { items: Array<{ label: string; href?: string }>; className?: string }) {
  return (
    <nav className={`flex items-center gap-2 text-xs text-[#6B7280] ${className}`} aria-label="Breadcrumb">
      {items.map((item, index) => (
        <Fragment key={item.label}>
          {item.href ? (
            <a href={item.href} className="hover:text-[#1A4BE0] transition-colors">
              {item.label}
            </a>
          ) : (
            <span>{item.label}</span>
          )}
          {index < items.length - 1 && <span className="mx-1">/</span>}
        </Fragment>
      ))}
    </nav>
  );
}

export function SearchInput({
  placeholder = "Search",
  className = "",
  ...props
}: { placeholder?: string; className?: string } & ComponentProps<"input">) {
  return (
    <div className={`relative ${className}`}>
      <input
        type="search"
        placeholder={placeholder}
        className="w-full rounded-lg border border-[#E5E7EB] bg-white pl-10 pr-3 py-2 text-sm text-[#111827] shadow-sm transition-colors focus:outline-none focus:ring-1 focus:ring-[#1A4BE0] focus:border-[#1A4BE0]"
        {...props}
      />
    </div>
  );
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// Internal Chat (Zoho Cliq style)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export interface ChatMessage {
  id: string;
  roomId?: string;
  text: string;
  senderId: string;
  senderName: string;
  senderAvatar?: string;
  timestamp: string;
  type: "text" | "system" | "file";
}

export interface ChatRoom {
  id: string;
  name: string;
  type: "channel" | "direct";
  description?: string;
  unreadCount: number;
  lastMessage?: string;
  members?: Array<{ id: string; name: string; avatar?: string; online: boolean }>;
}

export function ChatWindow({
  rooms,
  activeRoomId,
  messages,
  currentUser,
  onSendMessage,
  onSelectRoom,
}: {
  rooms: ChatRoom[];
  activeRoomId: string | null;
  messages: ChatMessage[];
  currentUser: { id: string; name: string; avatar?: string };
  onSendMessage: (text: string) => void;
  onSelectRoom: (roomId: string) => void;
}) {
  const [draft, setDraft] = useState("");
  const activeRoom = rooms.find((r) => r.id === activeRoomId);
  const roomMessages = messages.filter((m) => !m.roomId || m.roomId === activeRoomId);

  function sendDraft() {
    const text = draft.trim();
    if (!text || !activeRoomId) return;
    onSendMessage(text);
    setDraft("");
  }

  return (
    <div className="flex h-full w-full bg-white border-l border-[#E5E7EB]">
      {/* Rooms list */}
      <div className="w-80 border-r border-[#E5E7EB] bg-[#FAFAF9] flex flex-col">
        <div className="flex items-center gap-3 px-4 py-4 border-b border-[#E5E7EB]">
          <div className="h-8 w-8 rounded-full bg-[#1A4BE0] flex items-center justify-center text-white text-xs font-bold">
            C
          </div>
          <div>
            <p className="text-xs font-semibold text-[#111827]">WorkSphere Chat</p>
            <p className="text-[10px] text-[#6B7280]">Team collaboration</p>
          </div>
        </div>
        <div className="flex items-center gap-2 px-3 py-2 border-b border-[#E5E7EB]">
          <div className="relative w-full">
            <input
              type="text"
              placeholder="Search conversations"
              className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs text-[#111827] pl-8 focus:outline-none focus:ring-1 focus:ring-[#1A4BE0]"
            />
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9CA3AF]">
              <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-2">
          {rooms.map((room) => (
            <button
              key={room.id}
              onClick={() => onSelectRoom(room.id)}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                activeRoomId === room.id
                  ? "bg-[#EEF2FE] text-[#1A4BE0] font-medium"
                  : "text-[#6B7280] hover:bg-[#F3F4F6] hover:text-[#111827]"
              }`}
            >
              <div className={`h-7 w-7 rounded-full flex-shrink-0 flex items-center justify-center text-[10px] font-bold ${
                room.type === "direct" ? "bg-[#F3F4F6] text-[#6B7280]" : "bg-[#1A4BE0]/10 text-[#1A4BE0]"
              }`}>
                {room.members?.[0]?.avatar?.charAt(0).toUpperCase() || room.name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-[#111827] truncate">{room.name}</p>
                {room.lastMessage && (
                  <p className="text-[10px] text-[#6B7280] truncate line-clamp-1">{room.lastMessage}</p>
                )}
              </div>
              {room.unreadCount > 0 && (
                <div className="h-5 w-5 rounded-full bg-[#1A4BE0] flex items-center justify-center text-[10px] text-white font-bold">
                  {room.unreadCount}
                </div>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Chat area */}
      <div className="flex-1 flex flex-col bg-[#FAFAF9]">
        {/* Header */}
        <div className="flex items-center gap-3 px-5 py-3 border-b border-[#E5E7EB] bg-white">
          <div className="flex items-center gap-2">
            <div className={`h-7 w-7 rounded-full flex-shrink-0 flex items-center justify-center text-[10px] font-bold ${
              activeRoom?.type === "direct" ? "bg-[#F3F4F6] text-[#6B7280]" : "bg-[#1A4BE0]/10 text-[#1A4BE0]"
            }`}>
              {activeRoom?.name.charAt(0).toUpperCase() || "?"}
            </div>
            <div>
              <p className="text-sm font-semibold text-[#111827]">{activeRoom?.name || "Select a conversation"}</p>
              <p className="text-[10px] text-[#6B7280]">
                {activeRoom ? (
                  activeRoom.type === "direct"
                    ? activeRoom.members?.filter((m) => m.online).length === activeRoom.members?.length
                      ? "All online"
                      : `${activeRoom.members?.filter((m) => m.online).length} online`
                    : `${activeRoom.members?.length ?? 0} members`
                ) : ""}
              </p>
            </div>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-[#16A34A]" />
            <span className="text-[10px] text-[#6B7280]">Online</span>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {roomMessages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <div className="h-12 w-12 rounded-full bg-[#E5E7EB] flex items-center justify-center text-[#9CA3AF] mb-3">
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <p className="text-sm text-[#6B7280]">No messages yet. Start the conversation.</p>
            </div>
          ) : (
            roomMessages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${
                  msg.senderId === currentUser.id ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm ${
                    msg.senderId === currentUser.id
                      ? "bg-[#1A4BE0] text-white rounded-tr-none"
                      : "bg-[#E5E7EB] text-[#111827] rounded-tl-none"
                  }`}
                >
                  <div className="flex items-center gap-2 mb-0.5">
                    {msg.senderId !== currentUser.id && (
                      <span className="text-[10px] font-semibold text-[#6B7280]">
                        {msg.senderName}
                      </span>
                    )}
                    <span className={`text-[10px] ${msg.senderId === currentUser.id ? "text-white/60" : "text-[#9CA3AF]"}`}>
                      {msg.timestamp}
                    </span>
                  </div>
                  <p>{msg.text}</p>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Composer */}
        <div className="border-t border-[#E5E7EB] bg-white p-3">
          <div className="flex items-center gap-2">
            <button className="h-9 w-9 rounded-lg bg-[#F3F4F6] text-[#6B7280] hover:bg-[#E5E7EB] transition-colors flex items-center justify-center">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </button>
            <input
              type="text"
              placeholder="Type a message…"
              aria-label="Type a message"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  sendDraft();
                }
              }}
              className="flex-1 h-9 rounded-lg border border-[#E5E7EB] bg-white px-4 py-2 text-sm text-[#111827] focus:outline-none focus:ring-1 focus:ring-[#1A4BE0] disabled:bg-[#F3F4F6] disabled:text-[#9CA3AF]"
              disabled={!activeRoomId}
            />
            <button
              type="button"
              aria-label="Send message"
              onClick={sendDraft}
              disabled={!activeRoomId || !draft.trim()}
              className="h-9 w-9 rounded-lg bg-[#1A4BE0] text-white hover:bg-[#143C9E] disabled:bg-[#E5E7EB] disabled:text-[#9CA3AF] disabled:cursor-not-allowed transition-colors flex items-center justify-center"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ChatButton({ onToggle, open }: { onToggle: () => void; open: boolean }) {
  return (
    <button
      onClick={onToggle}
      className={`fixed bottom-6 right-6 z-50 h-12 w-12 rounded-full shadow-large transition-all duration-200 flex items-center justify-center ${
        open ? "bg-[#143C9E]" : "bg-[#1A4BE0]"
      } text-white`}
    >
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M8 12h.01M12 12h.01M16 12h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
      {open && (
        <span className="absolute -top-2 -right-2 h-4 w-4 rounded-full bg-[#DC2626] border-2 border-white"></span>
      )}
    </button>
  );
}

import type { ComponentProps, ComponentType, ReactNode } from "react";
import { Fragment, useState } from "react";

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// Design tokens
// Colors are semantic utilities backed by CSS variables in the web app
// (see apps/web/src/styles.css), so light/dark comes from the `.dark` class.
// Utilities used here: bg-canvas, bg-surface, bg-raised, bg-raised2, text-ink,
// text-sub, text-faint, border-line, bg-primary, bg-primary-soft, text-primary.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export const worksphereTokens = {
  // Backgrounds
  background: "#F6F7FB",
  surface: "#FFFFFF",
  surfaceSecondary: "#F1F2F8",

  // Text
  text: "#171A26",
  textSecondary: "#5B6274",
  mutedText: "#8A91A6",
  inverseText: "#FFFFFF",

  // Borders
  border: "#E3E6EF",

  // Brand — LMS indigo
  primary: "#5B5CE2",
  primaryHover: "#4A4BC4",
  primaryLight: "#EEEEFF",
  secondary: "#374151",

  // Accents
  accentAmber: "#B45309",
  accentAmberLight: "#FEF3C7",
  accentGreen: "#16A34A",
  accentRed: "#DC2626",

  radiusSm: "0.375rem",
  radius: "0.5rem",
  radiusMd: "0.75rem",
  radiusLg: "1rem",
  radiusFull: "9999px",

  transitionFast: "150ms cubic-bezier(0.4, 0, 0.2, 1)",
  transitionBase: "200ms cubic-bezier(0.4, 0, 0.2, 1)",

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
    "inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all duration-200 disabled:opacity-50 disabled:pointer-events-none active:scale-[0.98]";
  const variants: Record<string, string> = {
    primary: `bg-primary text-white shadow-sm hover:bg-primary-hover dark:text-[#14121F] dark:font-bold`,
    secondary: `bg-raised2 text-ink hover:bg-raised`,
    outline: `border border-line bg-surface text-ink shadow-sm hover:bg-raised`,
    ghost: `bg-transparent text-sub hover:bg-raised hover:text-ink`,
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
}: { children?: ReactNode; className?: string; padding?: "p-0" | "p-3" | "p-4" | "p-5" | "p-6" | "p-8" | "p-10"; hover?: boolean }) {
  return (
    <div
      className={`rounded-2xl border border-line bg-surface shadow-soft transition-all duration-200 ${hover ? "hover:shadow-medium hover:-translate-y-px" : ""} ${padding} ${className}`}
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
    default: "bg-raised2 text-sub",
    secondary: "bg-raised text-sub",
    success: "bg-[#EEF2FE] text-[#15803D] dark:bg-emerald-500/15 dark:text-emerald-300",
    warning: "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300",
    destructive: "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300",
  };
  return (
    <span className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${variants[variant]} ${className}`}>
      {children}
    </span>
  );
}

const fieldClass =
  "flex w-full rounded-xl border border-line bg-surface px-3 py-2 text-ink shadow-sm transition-colors placeholder:text-faint focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary disabled:bg-raised disabled:text-faint";

export function Input({
  className = "",
  ...props
}: ComponentProps<"input">) {
  return <input className={`${fieldClass} ${className}`} {...props} />;
}

export function Textarea({
  className = "",
  ...props
}: ComponentProps<"textarea">) {
  return <textarea className={`${fieldClass} ${className}`} {...props} />;
}

export function Select({
  children,
  className = "",
  ...props
}: ComponentProps<"select">) {
  return (
    <select
      className={`flex w-full appearance-none rounded-xl border border-line bg-surface px-3 py-2 text-ink shadow-sm transition-colors focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary ${className}`}
      {...props}
    >
      {children}
    </select>
  );
}

export function Label({ children, className = "" }: { children?: ReactNode; className?: string }) {
  return (
    <label className={`flex items-center gap-1.5 text-sm font-medium text-ink ${className}`}>{children}</label>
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
    <div className={`grid shrink-0 place-items-center overflow-hidden rounded-full border border-line bg-raised2 font-semibold text-sub ${sizes[size]} ${className}`}>
      {src ? <img src={src} alt={alt ?? ""} className="h-full w-full object-cover" /> : alt?.charAt(0).toUpperCase()}
    </div>
  );
}

export function Tabs({
  children,
  className = "",
}: { children?: ReactNode; className?: string; defaultValue?: string; onValueChange?: (value: string) => void; value?: string }) {
  return (
    <div className={`inline-flex items-center gap-1 rounded-xl border border-line bg-raised2 p-1 text-sm font-medium ${className}`}>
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
    <button className={`rounded-lg px-3 py-1.5 text-sm transition-colors ${selected ? "bg-surface text-ink shadow-sm" : "text-sub hover:text-ink"} ${className}`}>
      {children}
    </button>
  );
}

export function TabsContent({ children, className = "" }: { children?: ReactNode; className?: string }) {
  return <div className={`mt-2 text-sm text-sub ${className}`}>{children}</div>;
}

export function Separator({ className = "" }: { className?: string }) {
  return <div className={`h-px w-full bg-line ${className}`} />;
}

export function Kbd({ children, className = "" }: { children?: ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center rounded-md border border-line bg-raised px-1.5 py-[0.25ex] font-mono text-[0.75rem] font-medium text-sub shadow-sm ${className}`}>
      {children}
    </span>
  );
}

export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-md bg-raised2 ${className}`} />;
}

export function Spinner({ className = "" }: { className?: string }) {
  return (
    <svg className={`animate-spin h-5 w-5 text-primary ${className}`} viewBox="0 0 24 24">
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
    <div className={`flex flex-col gap-1 text-left ${className}`}>
      {kicker && <span className="text-sm font-semibold text-primary">{kicker}</span>}
      {title && <h2 className="text-xl font-bold tracking-tight text-ink">{title}</h2>}
      {description && <p className="text-sm leading-relaxed text-sub">{description}</p>}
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
  hint,
  accentClassName = "bg-primary-soft text-primary",
  className = "",
  icon: Icon,
  trend = "up",
}: { value: string | number; label: string; delta?: string; hint?: string; accentClassName?: string; className?: string; icon?: ComponentType<{ size?: number; className?: string }>; trend?: "up" | "down" | "neutral" }) {
  const trendColors: Record<string, string> = {
    up: "text-emerald-600 dark:text-emerald-400",
    down: "text-red-600 dark:text-red-400",
    neutral: "text-faint",
  };
  return (
    <Card padding="p-5" hover className={className}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium leading-tight text-sub">{label}</p>
          <p className="mt-2 text-[1.7rem] font-bold leading-none tabular-nums tracking-tight text-ink">{value}</p>
          {(delta || hint) && (
            <p className={`mt-2 text-xs font-medium leading-snug ${delta ? trendColors[trend] : "text-faint"}`}>
              {delta ? <>{trend === "up" ? "▲" : trend === "down" ? "▼" : "—"} {delta}</> : hint}
            </p>
          )}
        </div>
        {Icon && (
          <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${accentClassName}`}>
            <Icon size={20} />
          </span>
        )}
      </div>
    </Card>
  );
}

export function EmptyState({
  title,
  description,
  action,
  icon: Icon,
}: { title: string; description?: string; action?: ReactNode; icon?: ComponentType<{ size?: number; className?: string }> }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-10 text-center">
      {Icon && (
        <span className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-raised2 text-faint">
          <Icon size={22} />
        </span>
      )}
      <h3 className="text-base font-semibold text-ink">{title}</h3>
      {description && <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-sub">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// Navigation
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export function Breadcrumb({
  items,
  className = "",
}: { items: Array<{ label: string; href?: string }>; className?: string }) {
  return (
    <nav className={`flex items-center gap-2 text-xs text-faint ${className}`} aria-label="Breadcrumb">
      {items.map((item, index) => (
        <Fragment key={item.label}>
          {item.href ? (
            <a href={item.href} className="transition-colors hover:text-primary">
              {item.label}
            </a>
          ) : (
            <span className="font-medium text-sub">{item.label}</span>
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
      <svg className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-faint" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
      </svg>
      <input
        type="search"
        placeholder={placeholder}
        className="w-full rounded-xl border border-line bg-surface py-2 pl-10 pr-3 text-sm text-ink shadow-sm transition-colors placeholder:text-faint focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"
        {...props}
      />
    </div>
  );
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// Internal Chat
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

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
    <div className="flex h-full w-full border-l border-line bg-surface">
      {/* Rooms list */}
      <div className="flex w-72 shrink-0 flex-col border-r border-line bg-canvas sm:w-80">
        <div className="flex items-center gap-3 border-b border-line px-4 py-4">
          <div className="grid h-8 w-8 place-items-center rounded-full bg-primary text-xs font-bold text-white dark:text-[#14121F]">
            C
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-ink">Workspace Chat</p>
            <p className="text-[11px] text-sub">Team collaboration</p>
          </div>
        </div>
        <div className="border-b border-line px-3 py-2">
          <input
            type="text"
            placeholder="Search conversations"
            className="w-full rounded-lg border border-line bg-surface px-3 py-1.5 text-xs text-ink placeholder:text-faint focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
        <div className="nice-scroll flex-1 overflow-y-auto p-2">
          {rooms.map((room) => (
            <button
              key={room.id}
              onClick={() => onSelectRoom(room.id)}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors ${
                activeRoomId === room.id
                  ? "bg-primary-soft font-medium text-primary"
                  : "text-sub hover:bg-raised hover:text-ink"
              }`}
            >
              <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-[11px] font-bold ${
                room.type === "direct" ? "bg-raised2 text-sub" : "bg-primary-soft text-primary"
              }`}>
                {room.members?.[0]?.avatar?.charAt(0).toUpperCase() || room.name.charAt(0).toUpperCase()}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs font-medium text-ink">{room.name}</span>
                {room.lastMessage && (
                  <span className="block truncate text-[11px] text-sub">{room.lastMessage}</span>
                )}
              </span>
              {room.unreadCount > 0 && (
                <span className="grid h-5 min-w-5 shrink-0 place-items-center rounded-full bg-primary px-1 text-[10px] font-bold text-white dark:text-[#14121F]">
                  {room.unreadCount}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Chat area */}
      <div className="flex min-w-0 flex-1 flex-col bg-surface">
        <div className="flex items-center gap-3 border-b border-line bg-surface px-5 py-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-[11px] font-bold ${
              activeRoom?.type === "direct" ? "bg-raised2 text-sub" : "bg-primary-soft text-primary"
            }`}>
              {activeRoom?.name.charAt(0).toUpperCase() || "?"}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-ink">{activeRoom?.name || "Select a conversation"}</p>
              <p className="text-[11px] text-sub">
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
          <div className="ml-auto flex shrink-0 items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span className="text-[11px] text-sub">Online</span>
          </div>
        </div>

        <div className="nice-scroll flex-1 space-y-4 overflow-y-auto p-4">
          {roomMessages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <span className="mb-3 grid h-12 w-12 place-items-center rounded-full bg-raised2 text-faint">
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8-1.152 0-2.243-.192-3.256-.538L3 21l1.538-3.744C3.65 16.243 3 14.177 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </span>
              <p className="text-sm text-sub">No messages yet. Start the conversation.</p>
            </div>
          ) : (
            roomMessages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.senderId === currentUser.id ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${
                    msg.senderId === currentUser.id
                      ? "rounded-tr-md bg-primary text-white dark:text-[#14121F]"
                      : "rounded-tl-md bg-raised text-ink"
                  }`}
                >
                  <div className="mb-0.5 flex items-center gap-2">
                    {msg.senderId !== currentUser.id && (
                      <span className="text-[11px] font-semibold text-sub">{msg.senderName}</span>
                    )}
                    <span className={`text-[10px] ${msg.senderId === currentUser.id ? "text-white/60 dark:text-black/50" : "text-faint"}`}>
                      {msg.timestamp}
                    </span>
                  </div>
                  <p className="break-words">{msg.text}</p>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="border-t border-line bg-surface p-3">
          <div className="flex items-center gap-2">
            <button className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-raised text-sub transition-colors hover:text-ink" aria-label="Attach a file">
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
              className="h-9 min-w-0 flex-1 rounded-lg border border-line bg-surface px-4 py-2 text-sm text-ink placeholder:text-faint focus:outline-none focus:ring-1 focus:ring-primary disabled:bg-raised disabled:text-faint"
              disabled={!activeRoomId}
            />
            <button
              type="button"
              aria-label="Send message"
              onClick={sendDraft}
              disabled={!activeRoomId || !draft.trim()}
              className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-primary text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:bg-raised2 disabled:text-faint dark:text-[#14121F]"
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
      aria-label={open ? "Close chat" : "Open chat"}
      aria-expanded={open}
      className={`fixed bottom-6 right-6 z-50 grid h-12 w-12 place-items-center rounded-full text-white shadow-large transition-all duration-200 hover:-translate-y-0.5 ${
        open ? "bg-primary-hover dark:text-[#14121F]" : "bg-primary dark:text-[#14121F]"
      }`}
    >
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8-1.152 0-2.243-.192-3.256-.538L3 21l1.538-3.744C3.65 16.243 3 14.177 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
        />
      </svg>
      {open && (
        <span className="absolute -right-0.5 -top-0.5 h-3.5 w-3.5 rounded-full border-2 border-surface bg-red-500"></span>
      )}
    </button>
  );
}

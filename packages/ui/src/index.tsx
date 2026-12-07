import type { ComponentProps, ComponentType, ReactNode } from "react";
import { Fragment } from "react";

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
  primary: "#0F766E",      // deep teal-green
  primaryHover: "#115E59",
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
    primary: `bg-[#0F766E] text-white hover:bg-[#115E59] shadow-sm`,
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
      className={`rounded-xl border border-[#E5E7EB] bg-white shadow-sm transition-all duration-200 ${hover ? "hover:shadow-md hover:border-[#0F766E]" : ""} ${padding} ${className}`}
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
    success: "bg-[#ECFDF5] text-[#16A34A]",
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
      className={`flex w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-[#111827] shadow-sm transition-colors focus:outline-none focus:ring-1 focus:ring-[#0F766E] focus:border-[#0F766E] disabled:bg-[#F9FAFB] disabled:text-[#9CA3AF] ${className}`}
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
      className={`flex w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-[#111827] shadow-sm transition-colors focus:outline-none focus:ring-1 focus:ring-[#0F766E] focus:border-[#0F766E] disabled:bg-[#F9FAFB] disabled:text-[#9CA3AF] ${className}`}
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
      className={`flex w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-[#111827] shadow-sm transition-colors focus:outline-none focus:ring-1 focus:ring-[#0F766E] focus:border-[#0F766E] disabled:bg-[#F9FAFB] disabled:text-[#9CA3AF] appearance-none ${className}`}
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
    <button className={`rounded-md px-3 py-1.5 text-sm transition-colors ${selected ? "bg-[#0F766E] text-white" : "text-[#6B7280] hover:bg-[#F3F4F6]" } ${className}`}>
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
    <svg className={`animate-spin h-5 w-5 text-[#0F766E] ${className}`} viewBox="0 0 24 24">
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
      {kicker && <span className="text-xs font-semibold tracking-wider text-[#0F766E] uppercase">{kicker}</span>}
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
        {Icon && <Icon className="h-8 w-8 text-[#0F766E]/20" />}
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
            <a href={item.href} className="hover:text-[#0F766E] transition-colors">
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
        className="w-full rounded-lg border border-[#E5E7EB] bg-white pl-10 pr-3 py-2 text-sm text-[#111827] shadow-sm transition-colors focus:outline-none focus:ring-1 focus:ring-[#0F766E] focus:border-[#0F766E]"
        {...props}
      />
    </div>
  );
}

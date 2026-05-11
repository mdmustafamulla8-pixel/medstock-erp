import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Menu,
  PackageSearch,
  Settings,
  Upload,
  X,
} from "lucide-react";
import { useState } from "react";

const navItems = [
  {
    label: "Dashboard",
    to: "/",
    icon: LayoutDashboard,
    ocid: "nav.dashboard_link",
  },
  { label: "Upload", to: "/upload", icon: Upload, ocid: "nav.upload_link" },
  {
    label: "Settings",
    to: "/settings",
    icon: Settings,
    ocid: "nav.settings_link",
  },
];

function NavItem({
  label,
  to,
  icon: Icon,
  ocid,
  onClick,
}: {
  label: string;
  to: string;
  icon: React.ElementType;
  ocid: string;
  onClick?: () => void;
}) {
  const routerState = useRouterState();
  const isActive =
    to === "/"
      ? routerState.location.pathname === "/"
      : routerState.location.pathname.startsWith(to);

  return (
    <Link
      to={to}
      data-ocid={ocid}
      onClick={onClick}
      className={cn(
        "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-smooth",
        isActive
          ? "bg-primary text-primary-foreground shadow-subtle"
          : "text-muted-foreground hover:bg-muted hover:text-foreground",
      )}
    >
      <Icon className="h-4 w-4 shrink-0" />
      <span>{label}</span>
    </Link>
  );
}

function BottomNavItem({
  label,
  to,
  icon: Icon,
  ocid,
}: {
  label: string;
  to: string;
  icon: React.ElementType;
  ocid: string;
}) {
  const routerState = useRouterState();
  const isActive =
    to === "/"
      ? routerState.location.pathname === "/"
      : routerState.location.pathname.startsWith(to);
  return (
    <Link
      to={to}
      data-ocid={`${ocid}.mobile`}
      className={cn(
        "flex flex-col items-center gap-0.5 rounded-lg px-3 py-1.5 text-xs transition-smooth",
        isActive ? "text-primary" : "text-muted-foreground",
      )}
    >
      <Icon className="h-5 w-5" />
      <span>{label}</span>
    </Link>
  );
}

export function NavBar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex lg:w-56 lg:flex-col">
        <nav className="flex flex-1 flex-col gap-1 px-3 py-4">
          {navItems.map((item) => (
            <NavItem key={item.to} {...item} />
          ))}
        </nav>
      </aside>

      {/* Mobile hamburger + drawer */}
      <div className="lg:hidden">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Toggle navigation"
          data-ocid="nav.menu_toggle"
          onClick={() => setMobileOpen((o) => !o)}
          className="h-9 w-9"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
        </Button>

        {mobileOpen && (
          <button
            type="button"
            aria-label="Close navigation"
            className="fixed inset-0 z-40 cursor-default border-0 bg-background/80 p-0 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
            onKeyDown={(e) => e.key === "Escape" && setMobileOpen(false)}
          />
        )}
        <nav
          className={cn(
            "fixed left-0 top-0 z-50 flex h-full w-64 flex-col gap-1 border-r border-border bg-card px-3 py-4 shadow-elevated transition-transform duration-300",
            mobileOpen ? "translate-x-0" : "-translate-x-full",
          )}
        >
          {/* logo in mobile drawer */}
          <div className="mb-4 flex items-center gap-2.5 border-b border-border px-2 pb-2">
            <img
              src="/assets/generated/medstock-logo-transparent.dim_64x64.png"
              alt="MedStock"
              className="h-7 w-7 object-contain"
            />
            <span className="font-display text-base font-bold tracking-tight text-foreground">
              MedStock ERP
            </span>
          </div>
          {navItems.map((item) => (
            <NavItem
              key={item.to}
              {...item}
              onClick={() => setMobileOpen(false)}
            />
          ))}
        </nav>
      </div>

      {/* Bottom icon bar for very small screens */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 flex justify-around border-t border-border bg-card px-2 py-2 sm:hidden">
        {navItems.map((item) => (
          <BottomNavItem key={item.to} {...item} />
        ))}
      </nav>
    </>
  );
}

export { PackageSearch };

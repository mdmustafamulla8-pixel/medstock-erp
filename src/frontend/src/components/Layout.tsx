import { NavBar } from "@/components/NavBar";
import { Outlet } from "@tanstack/react-router";
import { PackageSearch } from "lucide-react";

export function Layout() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Top header */}
      <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-border bg-card px-4 shadow-subtle lg:px-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 border border-primary/20">
            <img
              src="/assets/generated/medstock-logo-transparent.dim_64x64.png"
              alt="MedStock Logo"
              className="h-5 w-5 object-contain"
              onError={(e) => {
                const target = e.currentTarget;
                target.style.display = "none";
                const icon = document.createElement("span");
                icon.innerHTML = `<svg xmlns='http://www.w3.org/2000/svg' class='h-5 w-5 text-primary' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2'><path d='M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v18m0 0h10a2 2 0 0 0 2-2V9M9 21H5a2 2 0 0 1-2-2V9m0 0h18'/></svg>`;
                target.parentElement?.appendChild(icon);
              }}
            />
          </div>
          <div className="flex flex-col">
            <span className="font-display text-sm font-bold tracking-tight text-foreground leading-none">
              MedStock ERP
            </span>
            <span className="text-[10px] text-muted-foreground leading-none mt-0.5">
              Inventory Management
            </span>
          </div>
        </div>

        {/* Spacer for desktop — nav is in sidebar */}
        <div className="flex-1" />

        {/* Mobile hamburger lives inside NavBar */}
        <div className="lg:hidden">
          <NavBar />
        </div>

        {/* Right header badges */}
        <div className="hidden lg:flex items-center gap-2">
          <span className="rounded-full border border-accent/30 bg-accent/10 px-2.5 py-0.5 text-xs font-medium text-accent-foreground">
            v1.0
          </span>
          <span className="rounded-full border border-border bg-muted px-2.5 py-0.5 text-xs text-muted-foreground">
            Distributor ERP
          </span>
        </div>
      </header>

      {/* Body: sidebar + main */}
      <div className="flex flex-1 overflow-hidden">
        {/* Desktop sidebar */}
        <aside className="hidden lg:flex lg:w-56 lg:shrink-0 lg:flex-col border-r border-border bg-card">
          <NavBar />
        </aside>

        {/* Main content area */}
        <main className="flex-1 overflow-y-auto bg-background pb-16 sm:pb-0">
          <Outlet />
        </main>
      </div>

      {/* Footer */}
      <footer className="hidden border-t border-border bg-muted/40 px-6 py-3 sm:flex items-center justify-between">
        <span className="text-xs text-muted-foreground">
          &copy; {new Date().getFullYear()} MedStock ERP. Built with love using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            caffeine.ai
          </a>
        </span>
        <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <PackageSearch className="h-3.5 w-3.5" />
          Pharmaceutical Supply Chain
        </span>
      </footer>
    </div>
  );
}

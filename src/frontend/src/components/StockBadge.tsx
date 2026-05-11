import { Badge } from "@/components/ui/badge";
import type { Medicine } from "@/types/inventory";

export type StockStatus = "in-stock" | "low" | "out-of-stock";

export function getStockStatus(medicine: Medicine): StockStatus {
  const qty = Number(medicine.quantity);
  if (qty === 0) return "out-of-stock";
  if (qty <= 10) return "low";
  return "in-stock";
}

const statusConfig: Record<StockStatus, { label: string; className: string }> =
  {
    "in-stock": {
      label: "In Stock",
      className:
        "bg-accent/15 text-accent-foreground border-accent/30 hover:bg-accent/20",
    },
    low: {
      label: "Low Stock",
      className:
        "bg-[oklch(0.65_0.18_50/0.15)] text-[oklch(0.85_0.12_50)] border-[oklch(0.65_0.18_50/0.3)] hover:bg-[oklch(0.65_0.18_50/0.25)]",
    },
    "out-of-stock": {
      label: "Out of Stock",
      className:
        "bg-destructive/15 text-destructive-foreground border-destructive/30 hover:bg-destructive/20",
    },
  };

interface StockBadgeProps {
  medicine: Medicine;
  className?: string;
}

export function StockBadge({ medicine, className }: StockBadgeProps) {
  const status = getStockStatus(medicine);
  const config = statusConfig[status];
  return (
    <Badge
      variant="outline"
      className={`font-medium text-[11px] ${config.className} ${className ?? ""}`}
    >
      {config.label}
    </Badge>
  );
}

interface StockFilterChipProps {
  status: StockStatus | "all";
  active: boolean;
  count?: number;
  onClick: () => void;
}

export function StockFilterChip({
  status,
  active,
  count,
  onClick,
}: StockFilterChipProps) {
  const labels: Record<StockStatus | "all", string> = {
    all: "All",
    "in-stock": "In Stock",
    low: "Low Stock",
    "out-of-stock": "Out of Stock",
  };

  const activeStyles: Record<StockStatus | "all", string> = {
    all: "bg-primary text-primary-foreground border-primary",
    "in-stock": "bg-accent/20 text-accent-foreground border-accent/50",
    low: "bg-[oklch(0.65_0.18_50/0.2)] text-[oklch(0.85_0.12_50)] border-[oklch(0.65_0.18_50/0.5)]",
    "out-of-stock":
      "bg-destructive/20 text-destructive-foreground border-destructive/50",
  };

  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
        active
          ? activeStyles[status]
          : "border-border bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground"
      }`}
    >
      {labels[status]}
      {count !== undefined && (
        <span
          className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold leading-none ${
            active ? "bg-background/20" : "bg-muted text-muted-foreground"
          }`}
        >
          {count}
        </span>
      )}
    </button>
  );
}

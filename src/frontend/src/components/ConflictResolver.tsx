import { ConflictResolution } from "@/backend";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { ConflictItem } from "@/types/inventory";
import {
  AlertTriangle,
  ChevronRight,
  GitMerge,
  Layers,
  Minus,
} from "lucide-react";

interface ConflictResolverProps {
  conflicts: ConflictItem[];
  onResolutionsChange: (conflicts: ConflictItem[]) => void;
  onConfirm: () => void;
  onBack: () => void;
  isLoading?: boolean;
}

const RESOLUTION_OPTIONS: {
  value: ConflictResolution;
  label: string;
  icon: React.ReactNode;
  description: string;
}[] = [
  {
    value: ConflictResolution.skip,
    label: "Skip",
    icon: <Minus className="h-3.5 w-3.5" />,
    description: "Keep existing record unchanged",
  },
  {
    value: ConflictResolution.replace,
    label: "Replace",
    icon: <GitMerge className="h-3.5 w-3.5" />,
    description: "Overwrite with uploaded quantity",
  },
  {
    value: ConflictResolution.addQuantity,
    label: "Add Qty",
    icon: <Layers className="h-3.5 w-3.5" />,
    description: "Add uploaded qty to existing stock",
  },
];

function ResolutionBadge({ resolution }: { resolution: ConflictResolution }) {
  if (resolution === ConflictResolution.skip)
    return (
      <Badge variant="secondary" className="text-[10px]">
        Skip
      </Badge>
    );
  if (resolution === ConflictResolution.replace)
    return (
      <Badge variant="destructive" className="text-[10px]">
        Replace
      </Badge>
    );
  return (
    <Badge
      variant="outline"
      className="border-accent/30 text-accent text-[10px]"
    >
      Add Qty
    </Badge>
  );
}

export function ConflictResolver({
  conflicts,
  onResolutionsChange,
  onConfirm,
  onBack,
  isLoading,
}: ConflictResolverProps) {
  const setResolution = (index: number, resolution: ConflictResolution) => {
    const next = conflicts.map((c, i) =>
      i === index ? { ...c, resolution } : c,
    );
    onResolutionsChange(next);
  };

  const setBulkResolution = (resolution: ConflictResolution) => {
    onResolutionsChange(conflicts.map((c) => ({ ...c, resolution })));
  };

  return (
    <div className="space-y-5">
      {/* Header banner */}
      <div className="flex items-start gap-3 rounded-lg border border-chart-1/30 bg-chart-1/10 p-4">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-chart-1" />
        <div>
          <p className="text-sm font-semibold text-foreground">
            {conflicts.length} duplicate{conflicts.length !== 1 ? "s" : ""}{" "}
            detected
          </p>
          <p className="text-xs text-muted-foreground">
            These medicines already exist in the database. Choose how to handle
            each conflict.
          </p>
        </div>
      </div>

      {/* Bulk action */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-muted-foreground">
          Apply to all:
        </span>
        {RESOLUTION_OPTIONS.map((opt) => (
          <Button
            key={opt.value}
            type="button"
            variant="outline"
            size="sm"
            data-ocid={`conflict_resolver.bulk_${opt.value}_button`}
            onClick={() => setBulkResolution(opt.value)}
            className="h-7 gap-1.5 text-xs"
          >
            {opt.icon}
            {opt.label} All
          </Button>
        ))}
      </div>

      {/* Conflict rows */}
      <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
        {conflicts.map((conflict, i) => (
          <div
            key={`${conflict.existing.id}-${i}`}
            data-ocid={`conflict_resolver.item.${i + 1}`}
            className="rounded-lg border border-border bg-card p-4"
          >
            <div className="mb-3 flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate font-display text-sm font-semibold text-foreground">
                  {conflict.existing.name}
                </p>
                <p className="font-mono text-xs text-muted-foreground">
                  {conflict.existing.sku}
                </p>
              </div>
              <ResolutionBadge resolution={conflict.resolution} />
            </div>

            <div className="mb-3 grid grid-cols-2 gap-3">
              <div className="rounded-md border border-border bg-secondary/40 p-2.5">
                <p className="mb-1 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                  Current Stock
                </p>
                <p className="font-mono text-xl font-bold text-foreground">
                  {conflict.existing.quantity.toString()}
                </p>
                <p className="text-[10px] text-muted-foreground">units in DB</p>
              </div>
              <div className="rounded-md border border-primary/20 bg-primary/5 p-2.5">
                <p className="mb-1 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                  Uploaded
                </p>
                <p className="font-mono text-xl font-bold text-primary">
                  {conflict.incoming.quantity.toString()}
                </p>
                <p className="text-[10px] text-muted-foreground">
                  units in file
                </p>
              </div>
            </div>

            <Select
              value={conflict.resolution}
              onValueChange={(v) => setResolution(i, v as ConflictResolution)}
            >
              <SelectTrigger
                data-ocid={`conflict_resolver.resolution_select.${i + 1}`}
                className="h-9 text-xs"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {RESOLUTION_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    <div className="flex items-center gap-2">
                      {opt.icon}
                      <span className="font-medium">{opt.label}</span>
                      <span className="text-muted-foreground">
                        — {opt.description}
                      </span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        ))}
      </div>

      <div className="flex justify-between">
        <Button
          type="button"
          variant="outline"
          data-ocid="conflict_resolver.back_button"
          onClick={onBack}
        >
          Back
        </Button>
        <Button
          type="button"
          data-ocid="conflict_resolver.confirm_button"
          onClick={onConfirm}
          disabled={isLoading}
          className="gap-2"
        >
          Upload Batch
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

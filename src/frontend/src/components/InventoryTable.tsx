import { StockBadge } from "@/components/StockBadge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import type { Medicine, MedicineId } from "@/types/inventory";
import {
  ArrowUpDown,
  ChevronDown,
  ChevronUp,
  Package,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { useState } from "react";

type SortKey =
  | "name"
  | "sku"
  | "quantity"
  | "unitPrice"
  | "expiryDate"
  | "updatedAt";
type SortDir = "asc" | "desc";

function sortMedicines(
  medicines: Medicine[],
  key: SortKey,
  dir: SortDir,
): Medicine[] {
  return [...medicines].sort((a, b) => {
    let cmp = 0;
    switch (key) {
      case "name":
        cmp = a.name.localeCompare(b.name);
        break;
      case "sku":
        cmp = a.sku.localeCompare(b.sku);
        break;
      case "quantity":
        cmp = Number(a.quantity) - Number(b.quantity);
        break;
      case "unitPrice":
        cmp = a.unitPrice - b.unitPrice;
        break;
      case "expiryDate":
        cmp = a.expiryDate.localeCompare(b.expiryDate);
        break;
      case "updatedAt":
        cmp = Number(a.updatedAt - b.updatedAt);
        break;
    }
    return dir === "asc" ? cmp : -cmp;
  });
}

function formatDate(ts: bigint): string {
  const ms = Number(ts / 1_000_000n);
  if (ms === 0) return "—";
  return new Date(ms).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

interface SortIconProps {
  col: SortKey;
  activeKey: SortKey;
  dir: SortDir;
}

function SortIcon({ col, activeKey, dir }: SortIconProps) {
  if (col !== activeKey)
    return <ArrowUpDown className="ml-1 h-3 w-3 text-muted-foreground/50" />;
  return dir === "asc" ? (
    <ChevronUp className="ml-1 h-3 w-3" />
  ) : (
    <ChevronDown className="ml-1 h-3 w-3" />
  );
}

interface ColumnHeaderProps {
  col: SortKey;
  label: string;
  activeKey: SortKey;
  dir: SortDir;
  align?: "left" | "right";
  onSort: (col: SortKey) => void;
}

function ColumnHeader({
  col,
  label,
  activeKey,
  dir,
  align = "left",
  onSort,
}: ColumnHeaderProps) {
  return (
    <th
      scope="col"
      className={`px-3 py-2 ${align === "right" ? "text-right" : "text-left"}`}
    >
      <button
        type="button"
        onClick={() => onSort(col)}
        className={`inline-flex items-center gap-0.5 text-[11px] font-semibold uppercase tracking-wider hover:text-foreground transition-colors ${
          activeKey === col ? "text-foreground" : "text-muted-foreground"
        } ${align === "right" ? "flex-row-reverse" : ""}`}
      >
        {label}
        <SortIcon col={col} activeKey={activeKey} dir={dir} />
      </button>
    </th>
  );
}

interface RowActionsProps {
  medicine: Medicine;
  onDelete: (id: MedicineId) => void;
  isDeleting: boolean;
}

function RowActions({ medicine, onDelete, isDeleting }: RowActionsProps) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      disabled={isDeleting}
      onClick={(e) => {
        e.stopPropagation();
        onDelete(medicine.id);
      }}
      data-ocid={`inventory.delete_button.${Number(medicine.id)}`}
      className="h-7 w-7 text-muted-foreground hover:text-destructive-foreground hover:bg-destructive/10 transition-colors"
      aria-label={`Delete ${medicine.name}`}
    >
      <Trash2 className="h-3.5 w-3.5" />
    </Button>
  );
}

interface InventoryTableProps {
  medicines: Medicine[];
  isLoading: boolean;
  onRowClick: (id: MedicineId) => void;
  onDeleteOne: (id: MedicineId) => void;
  onDeleteMany: (ids: MedicineId[]) => void;
  isDeletingId?: MedicineId | null;
  isBulkDeleting?: boolean;
}

export function InventoryTable({
  medicines,
  isLoading,
  onRowClick,
  onDeleteOne,
  onDeleteMany,
  isDeletingId = null,
  isBulkDeleting = false,
}: InventoryTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>("updatedAt");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [confirmBulk, setConfirmBulk] = useState(false);

  function handleSort(col: SortKey) {
    if (col === sortKey) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(col);
      setSortDir("asc");
    }
  }

  const sorted = sortMedicines(medicines, sortKey, sortDir);

  const allIds = sorted.map((m) => String(m.id));
  const allSelected =
    allIds.length > 0 && allIds.every((id) => selected.has(id));
  const someSelected = selected.size > 0;

  function toggleAll() {
    if (allSelected) {
      setSelected(new Set());
    } else {
      setSelected(new Set(allIds));
    }
  }

  function toggleRow(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function handleBulkDelete() {
    const ids = sorted
      .filter((m) => selected.has(String(m.id)))
      .map((m) => m.id);
    onDeleteMany(ids);
    setSelected(new Set());
    setConfirmBulk(false);
  }

  if (isLoading) {
    return (
      <div data-ocid="inventory.loading_state" className="space-y-2 p-4">
        {Array.from({ length: 8 }).map((_, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: skeleton list is stable
          <Skeleton key={i} className="h-10 w-full rounded-lg" />
        ))}
      </div>
    );
  }

  if (medicines.length === 0) {
    return (
      <div
        data-ocid="inventory.empty_state"
        className="flex flex-col items-center justify-center gap-4 py-20 text-center"
      >
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-muted/50 border border-border">
          <Package className="h-8 w-8 text-muted-foreground/50" />
        </div>
        <div>
          <p className="font-display text-base font-semibold text-foreground">
            No medicines found
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Upload an inventory file to get started.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      {/* Bulk action bar */}
      {someSelected && (
        <div
          data-ocid="inventory.bulk_action_bar"
          className="flex items-center justify-between gap-3 border-b border-border bg-primary/5 px-4 py-2"
        >
          <span className="text-sm font-medium text-foreground">
            {selected.size} row{selected.size !== 1 ? "s" : ""} selected
          </span>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setSelected(new Set())}
              className="h-7 text-muted-foreground hover:text-foreground"
            >
              Clear
            </Button>
            {confirmBulk ? (
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-muted-foreground">
                  Delete {selected.size}?
                </span>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  disabled={isBulkDeleting}
                  onClick={handleBulkDelete}
                  data-ocid="inventory.confirm_button"
                  className="h-7 text-xs"
                >
                  {isBulkDeleting ? "Deleting..." : "Confirm"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setConfirmBulk(false)}
                  data-ocid="inventory.cancel_button"
                  className="h-7 text-xs"
                >
                  Cancel
                </Button>
              </div>
            ) : (
              <Button
                type="button"
                variant="destructive"
                size="sm"
                onClick={() => setConfirmBulk(true)}
                data-ocid="inventory.delete_button"
                className="h-7 gap-1.5 text-xs"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete selected
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead className="sticky top-0 z-10 bg-card border-b border-border">
            <tr>
              <th scope="col" className="w-10 px-3 py-2">
                <Checkbox
                  checked={allSelected}
                  onCheckedChange={toggleAll}
                  aria-label="Select all rows"
                  data-ocid="inventory.checkbox.all"
                />
              </th>
              <ColumnHeader
                col="name"
                label="Medicine"
                activeKey={sortKey}
                dir={sortDir}
                onSort={handleSort}
              />
              <ColumnHeader
                col="sku"
                label="SKU"
                activeKey={sortKey}
                dir={sortDir}
                onSort={handleSort}
              />
              <ColumnHeader
                col="quantity"
                label="Qty"
                activeKey={sortKey}
                dir={sortDir}
                align="right"
                onSort={handleSort}
              />
              <th
                scope="col"
                className="px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground"
              >
                Status
              </th>
              <ColumnHeader
                col="expiryDate"
                label="Expiry"
                activeKey={sortKey}
                dir={sortDir}
                onSort={handleSort}
              />
              <ColumnHeader
                col="unitPrice"
                label="Price"
                activeKey={sortKey}
                dir={sortDir}
                align="right"
                onSort={handleSort}
              />
              <ColumnHeader
                col="updatedAt"
                label="Updated"
                activeKey={sortKey}
                dir={sortDir}
                onSort={handleSort}
              />
              <th scope="col" className="w-10 px-3 py-2" />
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {sorted.map((medicine, idx) => {
              const idStr = String(medicine.id);
              const isSelected = selected.has(idStr);
              const isDeleting =
                isDeletingId !== null && medicine.id === isDeletingId;

              return (
                <tr
                  key={idStr}
                  data-ocid={`inventory.item.${idx + 1}`}
                  onClick={() => onRowClick(medicine.id)}
                  onKeyDown={(e) =>
                    (e.key === "Enter" || e.key === " ") &&
                    onRowClick(medicine.id)
                  }
                  tabIndex={0}
                  className={`cursor-pointer transition-colors ${
                    isSelected
                      ? "bg-primary/5 hover:bg-primary/8"
                      : "hover:bg-muted/40"
                  } ${isDeleting ? "opacity-50" : ""}`}
                >
                  <td className="px-3 py-2.5">
                    <Checkbox
                      checked={isSelected}
                      onCheckedChange={() => toggleRow(idStr)}
                      onClick={(e) => e.stopPropagation()}
                      aria-label={`Select ${medicine.name}`}
                      data-ocid={`inventory.checkbox.${idx + 1}`}
                    />
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="min-w-0">
                      <p className="font-medium text-foreground truncate max-w-[180px]">
                        {medicine.name}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {medicine.batchNumber}
                      </p>
                    </div>
                  </td>
                  <td className="px-3 py-2.5">
                    <span className="font-mono text-xs text-muted-foreground">
                      {medicine.sku}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    <span
                      className={`font-mono font-semibold text-sm ${
                        Number(medicine.quantity) === 0
                          ? "text-destructive-foreground"
                          : Number(medicine.quantity) <= 10
                            ? "text-[oklch(0.85_0.12_50)]"
                            : "text-foreground"
                      }`}
                    >
                      {Number(medicine.quantity).toLocaleString()}
                    </span>
                  </td>
                  <td className="px-3 py-2.5">
                    <StockBadge medicine={medicine} />
                  </td>
                  <td className="px-3 py-2.5">
                    <span className="text-xs text-muted-foreground">
                      {medicine.expiryDate}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    <span className="font-mono text-sm text-foreground">
                      ${medicine.unitPrice.toFixed(2)}
                    </span>
                  </td>
                  <td className="px-3 py-2.5">
                    <span className="text-xs text-muted-foreground">
                      {formatDate(medicine.updatedAt)}
                    </span>
                  </td>
                  <td
                    className="px-3 py-2.5"
                    onClick={(e) => e.stopPropagation()}
                    onKeyDown={(e) => e.stopPropagation()}
                  >
                    <RowActions
                      medicine={medicine}
                      onDelete={onDeleteOne}
                      isDeleting={isDeleting}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

import { InventoryTable } from "@/components/InventoryTable";
import { MedicineDetail } from "@/components/MedicineDetail";
import { SearchBar } from "@/components/SearchBar";
import { StockFilterChip, getStockStatus } from "@/components/StockBadge";
import type { StockStatus } from "@/components/StockBadge";
import { Button } from "@/components/ui/button";
import {
  useDeleteMedicine,
  useDeleteMedicines,
  useListMedicines,
  useSearchMedicines,
} from "@/hooks/use-backend";
import type { Medicine, MedicineId } from "@/types/inventory";
import { Link } from "@tanstack/react-router";
import { RefreshCw, Upload } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

type FilterStatus = StockStatus | "all";

function useInventoryData(search: string) {
  const listQuery = useListMedicines();
  const searchQuery = useSearchMedicines(search);
  const isSearching = search.trim().length > 0;
  const data = isSearching ? searchQuery.data : listQuery.data;
  const isLoading = isSearching
    ? searchQuery.isLoading || listQuery.isLoading
    : listQuery.isLoading;
  return {
    medicines: data ?? [],
    isLoading,
    refetch: () => {
      listQuery.refetch();
      if (isSearching) searchQuery.refetch();
    },
  };
}

function computeCounts(medicines: Medicine[]): Record<FilterStatus, number> {
  const counts: Record<FilterStatus, number> = {
    all: medicines.length,
    "in-stock": 0,
    low: 0,
    "out-of-stock": 0,
  };
  for (const m of medicines) {
    counts[getStockStatus(m)]++;
  }
  return counts;
}

export function DashboardPage() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterStatus>("all");
  const [selectedId, setSelectedId] = useState<MedicineId | null>(null);
  const [deletingId, setDeletingId] = useState<MedicineId | null>(null);

  const { medicines, isLoading, refetch } = useInventoryData(search);
  const deleteMutation = useDeleteMedicine();
  const deleteManyMutation = useDeleteMedicines();

  const counts = useMemo(() => computeCounts(medicines), [medicines]);

  const filtered = useMemo(() => {
    if (filter === "all") return medicines;
    return medicines.filter((m) => getStockStatus(m) === filter);
  }, [medicines, filter]);

  async function handleDeleteOne(id: MedicineId) {
    setDeletingId(id);
    try {
      await deleteMutation.mutateAsync(id);
      toast.success("Medicine deleted");
      if (selectedId === id) setSelectedId(null);
    } catch {
      toast.error("Failed to delete medicine");
    } finally {
      setDeletingId(null);
    }
  }

  async function handleDeleteMany(ids: MedicineId[]) {
    try {
      const count = await deleteManyMutation.mutateAsync(ids);
      toast.success(
        `Deleted ${Number(count)} medicine${Number(count) !== 1 ? "s" : ""}`,
      );
      if (selectedId !== null && ids.includes(selectedId)) setSelectedId(null);
    } catch {
      toast.error("Bulk delete failed");
    }
  }

  const showDetail = selectedId !== null;

  return (
    <div className="flex h-full flex-col">
      {/* Page header */}
      <div className="border-b border-border bg-card px-5 py-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-xl font-bold text-foreground">
              Inventory Dashboard
            </h1>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {isLoading
                ? "Loading…"
                : `${counts.all.toLocaleString()} medicines total`}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={refetch}
              data-ocid="dashboard.refresh_button"
              className="h-8 gap-1.5"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh
            </Button>
            <Button
              type="button"
              size="sm"
              asChild
              data-ocid="dashboard.upload_button"
              className="h-8 gap-1.5"
            >
              <Link to="/upload">
                <Upload className="h-3.5 w-3.5" />
                Upload
              </Link>
            </Button>
          </div>
        </div>

        {/* Search + filters */}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <SearchBar
            value={search}
            onChange={setSearch}
            className="w-full sm:w-72"
          />
          <div className="flex flex-wrap items-center gap-1.5">
            {(["all", "in-stock", "low", "out-of-stock"] as FilterStatus[]).map(
              (s) => (
                <StockFilterChip
                  key={s}
                  status={s}
                  active={filter === s}
                  count={counts[s]}
                  onClick={() => setFilter(s)}
                />
              ),
            )}
          </div>
        </div>
      </div>

      {/* Content: table + optional detail panel */}
      <div
        className={`flex flex-1 overflow-hidden ${
          showDetail ? "flex-col lg:flex-row" : ""
        }`}
      >
        {/* Table pane */}
        <div
          className={`flex-1 overflow-y-auto ${
            showDetail ? "lg:border-r lg:border-border" : ""
          }`}
        >
          <InventoryTable
            medicines={filtered}
            isLoading={isLoading}
            onRowClick={(id) =>
              setSelectedId((prev) => (prev === id ? null : id))
            }
            onDeleteOne={handleDeleteOne}
            onDeleteMany={handleDeleteMany}
            isDeletingId={deletingId}
            isBulkDeleting={deleteManyMutation.isPending}
          />
        </div>

        {/* Detail panel */}
        {showDetail && (
          <div
            className="w-full shrink-0 overflow-hidden border-t border-border bg-card lg:w-[420px] lg:border-t-0"
            data-ocid="medicine-detail.panel"
          >
            <MedicineDetail
              medicineId={selectedId}
              onClose={() => setSelectedId(null)}
            />
          </div>
        )}
      </div>
    </div>
  );
}

import { StockBadge } from "@/components/StockBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetMedicine } from "@/hooks/use-backend";
import type { Medicine, MedicineId, UploadSession } from "@/types/inventory";
import { ArrowLeft, Clock, Package, Pill, RefreshCw, X } from "lucide-react";

function formatDate(ts: bigint): string {
  const ms = Number(ts / 1_000_000n);
  if (ms === 0) return "—";
  return new Date(ms).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatShortDate(ts: bigint): string {
  const ms = Number(ts / 1_000_000n);
  if (ms === 0) return "—";
  return new Date(ms).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

interface DetailFieldProps {
  label: string;
  value: React.ReactNode;
}

function DetailField({ label, value }: DetailFieldProps) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
        {label}
      </span>
      <span className="text-sm font-medium text-foreground">{value}</span>
    </div>
  );
}

interface SessionRowProps {
  session: UploadSession;
  index: number;
}

function SessionRow({ session, index }: SessionRowProps) {
  const { result } = session;
  const total = Number(result.total);
  const created = Number(result.created);
  const updated = Number(result.updated);
  const skipped = Number(result.skipped);
  const errCount = result.errors.length;

  return (
    <div
      data-ocid={`medicine-detail.session.${index + 1}`}
      className="rounded-lg border border-border bg-muted/30 p-3 transition-colors hover:bg-muted/50"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
          <span className="text-xs text-muted-foreground">
            {formatShortDate(session.uploadedAt)}
          </span>
        </div>
        <span className="font-mono text-[10px] text-muted-foreground">
          #{Number(session.sessionId)}
        </span>
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5">
        <span className="rounded-full bg-card border border-border px-2 py-0.5 text-[10px] text-muted-foreground">
          {total} rows
        </span>
        {created > 0 && (
          <span className="rounded-full bg-accent/15 border border-accent/30 px-2 py-0.5 text-[10px] text-accent-foreground">
            +{created} created
          </span>
        )}
        {updated > 0 && (
          <span className="rounded-full bg-primary/15 border border-primary/30 px-2 py-0.5 text-[10px] text-primary-foreground">
            ~{updated} updated
          </span>
        )}
        {skipped > 0 && (
          <span className="rounded-full bg-muted border border-border px-2 py-0.5 text-[10px] text-muted-foreground">
            {skipped} skipped
          </span>
        )}
        {errCount > 0 && (
          <span className="rounded-full bg-destructive/15 border border-destructive/30 px-2 py-0.5 text-[10px] text-destructive-foreground">
            {errCount} errors
          </span>
        )}
      </div>
      {errCount > 0 && (
        <div className="mt-2 space-y-1">
          {result.errors.map((err, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: error list is stable
            <p key={i} className="text-[10px] text-destructive-foreground/80">
              Row {Number(err.row)}: {err.reason}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}

interface MedicineDetailProps {
  medicineId: MedicineId;
  onClose: () => void;
}

export function MedicineDetail({ medicineId, onClose }: MedicineDetailProps) {
  const { data, isLoading, isError, refetch } = useGetMedicine(medicineId);

  if (isLoading) {
    return (
      <div
        data-ocid="medicine-detail.loading_state"
        className="flex h-full flex-col gap-4 p-6"
      >
        <div className="flex items-center gap-2">
          <Skeleton className="h-8 w-8 rounded-lg" />
          <div className="space-y-1">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-3 w-24" />
          </div>
        </div>
        <Separator />
        <div className="grid grid-cols-2 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: skeleton list is stable
            <div key={i} className="space-y-1">
              <Skeleton className="h-3 w-16" />
              <Skeleton className="h-4 w-28" />
            </div>
          ))}
        </div>
        <Skeleton className="h-24 w-full rounded-lg" />
        <Skeleton className="h-24 w-full rounded-lg" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div
        data-ocid="medicine-detail.error_state"
        className="flex h-full flex-col items-center justify-center gap-4 p-6 text-center"
      >
        <Package className="h-12 w-12 text-muted-foreground/40" />
        <div>
          <p className="font-display text-base font-semibold text-foreground">
            Medicine not found
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            This record may have been deleted.
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => refetch()}
          >
            <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
            Retry
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            <ArrowLeft className="mr-1.5 h-3.5 w-3.5" />
            Go back
          </Button>
        </div>
      </div>
    );
  }

  const { medicine, sessions } = data;

  return (
    <div
      data-ocid="medicine-detail.panel"
      className="flex h-full flex-col overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 border-b border-border bg-card px-5 py-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 border border-primary/20">
            <Pill className="h-4.5 w-4.5 text-primary" />
          </div>
          <div className="min-w-0">
            <h2 className="font-display text-base font-bold text-foreground truncate">
              {medicine.name}
            </h2>
            <p className="font-mono text-xs text-muted-foreground">
              {medicine.sku}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <StockBadge medicine={medicine} />
          <button
            type="button"
            onClick={onClose}
            data-ocid="medicine-detail.close_button"
            className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            aria-label="Close detail panel"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto">
        {/* Fields grid */}
        <div className="px-5 py-4">
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Medicine Details
          </h3>
          <div className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
            <DetailField
              label="Quantity"
              value={
                <span
                  className={`font-mono font-semibold ${
                    Number(medicine.quantity) === 0
                      ? "text-destructive-foreground"
                      : Number(medicine.quantity) <= 10
                        ? "text-[oklch(0.85_0.12_50)]"
                        : "text-accent-foreground"
                  }`}
                >
                  {Number(medicine.quantity).toLocaleString()}
                </span>
              }
            />
            <DetailField
              label="Unit Price"
              value={`$${medicine.unitPrice.toFixed(2)}`}
            />
            <DetailField label="Batch #" value={medicine.batchNumber} />
            <DetailField label="Expiry Date" value={medicine.expiryDate} />
            <DetailField
              label="Uploaded At"
              value={formatDate(medicine.uploadedAt)}
            />
            <DetailField
              label="Last Updated"
              value={formatDate(medicine.updatedAt)}
            />
          </div>
        </div>

        <Separator />

        {/* Upload history */}
        <div className="px-5 py-4">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Upload History
            </h3>
            <Badge variant="outline" className="font-mono text-[10px]">
              {sessions.length} session{sessions.length !== 1 ? "s" : ""}
            </Badge>
          </div>
          {sessions.length === 0 ? (
            <p
              data-ocid="medicine-detail.sessions.empty_state"
              className="py-4 text-center text-sm text-muted-foreground"
            >
              No upload sessions recorded.
            </p>
          ) : (
            <div className="space-y-2">
              {[...sessions]
                .sort((a, b) => Number(b.uploadedAt - a.uploadedAt))
                .map((session, i) => (
                  <SessionRow
                    key={Number(session.sessionId)}
                    session={session}
                    index={i}
                  />
                ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

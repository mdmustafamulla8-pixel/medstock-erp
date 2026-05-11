import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { ParsedRow } from "@/types/inventory";
import { AlertCircle, CheckCircle2, ChevronRight } from "lucide-react";

interface UploadPreviewProps {
  rows: ParsedRow[];
  fileName: string;
  onConfirm: () => void;
  onBack: () => void;
  isLoading?: boolean;
}

export function UploadPreview({
  rows,
  fileName,
  onConfirm,
  onBack,
  isLoading,
}: UploadPreviewProps) {
  const validRows = rows.filter((r) => !r.error);
  const errorRows = rows.filter((r) => r.error);
  const previewRows = rows.slice(0, 5);

  return (
    <div className="space-y-5">
      {/* Summary badges */}
      <div className="flex flex-wrap gap-3">
        <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2.5">
          <span className="font-mono text-lg font-bold text-foreground">
            {rows.length}
          </span>
          <span className="text-xs text-muted-foreground">Total rows</span>
        </div>
        <div className="flex items-center gap-2 rounded-lg border border-accent/30 bg-accent/10 px-4 py-2.5">
          <CheckCircle2 className="h-4 w-4 text-accent" />
          <span className="font-mono text-lg font-bold text-accent">
            {validRows.length}
          </span>
          <span className="text-xs text-muted-foreground">Valid</span>
        </div>
        {errorRows.length > 0 && (
          <div className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-2.5">
            <AlertCircle className="h-4 w-4 text-destructive" />
            <span className="font-mono text-lg font-bold text-destructive">
              {errorRows.length}
            </span>
            <span className="text-xs text-muted-foreground">Errors</span>
          </div>
        )}
        <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2.5">
          <span className="text-xs text-muted-foreground">File:</span>
          <span className="max-w-[180px] truncate text-xs font-medium text-foreground">
            {fileName}
          </span>
        </div>
      </div>

      {/* Preview table */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-foreground">
            Preview — first {Math.min(5, rows.length)} rows
          </h3>
          {rows.length > 5 && (
            <Badge variant="secondary" className="text-xs">
              +{rows.length - 5} more rows
            </Badge>
          )}
        </div>
        <div className="overflow-hidden rounded-lg border border-border">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40">
                <TableHead className="w-12 text-xs">#</TableHead>
                <TableHead className="text-xs">Name</TableHead>
                <TableHead className="text-xs">SKU</TableHead>
                <TableHead className="text-right text-xs">Qty</TableHead>
                <TableHead className="text-xs">Batch</TableHead>
                <TableHead className="text-xs">Expiry</TableHead>
                <TableHead className="text-right text-xs">Price</TableHead>
                <TableHead className="w-24 text-xs">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {previewRows.map((row) => (
                <TableRow
                  key={row.rowIndex}
                  data-ocid={`upload_preview.item.${row.rowIndex + 1}`}
                  className={row.error ? "bg-destructive/5" : ""}
                >
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    {row.rowIndex + 1}
                  </TableCell>
                  <TableCell className="max-w-[140px] truncate text-xs font-medium">
                    {row.medicine.name || (
                      <span className="text-destructive">—</span>
                    )}
                  </TableCell>
                  <TableCell className="font-mono text-xs">
                    {row.medicine.sku || (
                      <span className="text-destructive">—</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right font-mono text-xs">
                    {row.medicine.quantity?.toString() ?? "—"}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {row.medicine.batchNumber || "—"}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {row.medicine.expiryDate || "—"}
                  </TableCell>
                  <TableCell className="text-right font-mono text-xs">
                    {row.medicine.unitPrice
                      ? `$${row.medicine.unitPrice.toFixed(2)}`
                      : "—"}
                  </TableCell>
                  <TableCell>
                    {row.error ? (
                      <Badge variant="destructive" className="text-[10px]">
                        Error
                      </Badge>
                    ) : (
                      <Badge
                        variant="outline"
                        className="border-accent/30 text-accent text-[10px]"
                      >
                        OK
                      </Badge>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {errorRows.length > 0 && (
          <div
            data-ocid="upload_preview.error_state"
            className="mt-3 rounded-lg border border-destructive/30 bg-destructive/5 p-3"
          >
            <p className="mb-2 text-xs font-semibold text-destructive">
              Parse errors found:
            </p>
            <ul className="space-y-1">
              {errorRows.slice(0, 5).map((r) => (
                <li key={r.rowIndex} className="text-xs text-muted-foreground">
                  <span className="font-mono text-destructive">
                    Row {r.rowIndex + 1}:
                  </span>{" "}
                  {r.error}
                </li>
              ))}
              {errorRows.length > 5 && (
                <li className="text-xs text-muted-foreground">
                  … and {errorRows.length - 5} more
                </li>
              )}
            </ul>
          </div>
        )}
      </div>

      <div className="flex justify-between">
        <Button
          type="button"
          variant="outline"
          data-ocid="upload_preview.back_button"
          onClick={onBack}
        >
          Back
        </Button>
        <Button
          type="button"
          data-ocid="upload_preview.confirm_button"
          onClick={onConfirm}
          disabled={validRows.length === 0 || isLoading}
          className="gap-2"
        >
          Detect Conflicts
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

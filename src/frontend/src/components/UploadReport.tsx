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
import type { UploadSummary } from "@/types/inventory";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  LayoutDashboard,
  RefreshCw,
  SkipForward,
  Sparkles,
  TrendingUp,
} from "lucide-react";

interface UploadReportProps {
  summary: UploadSummary;
  onStartOver: () => void;
  onGoToDashboard: () => void;
}

function StatCard({
  label,
  value,
  icon,
  variant,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  variant: "default" | "success" | "warning" | "danger";
}) {
  const styles = {
    default: "border-border bg-card",
    success: "border-accent/30 bg-accent/10",
    warning: "border-chart-1/30 bg-chart-1/10",
    danger: "border-destructive/30 bg-destructive/10",
  };
  const textStyles = {
    default: "text-foreground",
    success: "text-accent",
    warning: "text-chart-1",
    danger: "text-destructive",
  };
  return (
    <div
      className={`flex items-center gap-3 rounded-xl border p-4 ${styles[variant]}`}
    >
      <div className={`shrink-0 ${textStyles[variant]}`}>{icon}</div>
      <div>
        <p className={`font-mono text-2xl font-bold ${textStyles[variant]}`}>
          {value}
        </p>
        <p className="text-xs text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}

export function UploadReport({
  summary,
  onStartOver,
  onGoToDashboard,
}: UploadReportProps) {
  const isSuccess = summary.errors.length === 0;

  const downloadErrorCSV = () => {
    const header = "Row,Reason\n";
    const rows = summary.errors
      .map((e) => `${e.row},"${e.reason.replace(/"/g, '""')}"`)
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `upload-errors-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Overall status banner */}
      <div
        data-ocid="upload_report.success_state"
        className={`flex items-center gap-4 rounded-xl border p-5 ${
          isSuccess
            ? "border-accent/30 bg-accent/10"
            : "border-chart-1/30 bg-chart-1/10"
        }`}
      >
        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${
            isSuccess ? "bg-accent/20" : "bg-chart-1/20"
          }`}
        >
          {isSuccess ? (
            <Sparkles className="h-6 w-6 text-accent" />
          ) : (
            <AlertCircle className="h-6 w-6 text-chart-1" />
          )}
        </div>
        <div>
          <p className="font-display text-base font-bold text-foreground">
            {isSuccess
              ? "Upload Completed Successfully"
              : "Upload Completed with Errors"}
          </p>
          <p className="text-sm text-muted-foreground">
            {isSuccess
              ? `All ${summary.total} rows were processed without errors.`
              : `${summary.errors.length} row(s) encountered errors during processing.`}
          </p>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard
          label="Total Rows"
          value={summary.total}
          icon={<TrendingUp className="h-5 w-5" />}
          variant="default"
        />
        <StatCard
          label="Created"
          value={summary.created}
          icon={<CheckCircle2 className="h-5 w-5" />}
          variant="success"
        />
        <StatCard
          label="Updated"
          value={summary.updated}
          icon={<RefreshCw className="h-5 w-5" />}
          variant="warning"
        />
        <StatCard
          label="Skipped"
          value={summary.skipped}
          icon={<SkipForward className="h-5 w-5" />}
          variant="default"
        />
      </div>

      {/* Error details */}
      {summary.errors.length > 0 && (
        <div data-ocid="upload_report.error_state">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-foreground">
              Error Details
              <Badge variant="destructive" className="ml-2 text-[10px]">
                {summary.errors.length}
              </Badge>
            </h3>
            <Button
              type="button"
              variant="outline"
              size="sm"
              data-ocid="upload_report.download_errors_button"
              onClick={downloadErrorCSV}
              className="h-7 gap-1.5 text-xs"
            >
              <Download className="h-3.5 w-3.5" />
              Download CSV
            </Button>
          </div>
          <div className="overflow-hidden rounded-lg border border-destructive/20">
            <Table>
              <TableHeader>
                <TableRow className="bg-destructive/5">
                  <TableHead className="w-20 text-xs">Row</TableHead>
                  <TableHead className="text-xs">Reason</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {summary.errors.map((err, i) => (
                  <TableRow
                    key={`${err.row}-${i}`}
                    data-ocid={`upload_report.error.${i + 1}`}
                  >
                    <TableCell className="font-mono text-xs text-destructive">
                      {err.row}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {err.reason}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-wrap justify-between gap-3">
        <Button
          type="button"
          variant="outline"
          data-ocid="upload_report.start_over_button"
          onClick={onStartOver}
          className="gap-2"
        >
          <RefreshCw className="h-4 w-4" />
          Upload Another File
        </Button>
        <Button
          type="button"
          data-ocid="upload_report.go_to_dashboard_button"
          onClick={onGoToDashboard}
          className="gap-2"
        >
          <LayoutDashboard className="h-4 w-4" />
          View Dashboard
        </Button>
      </div>
    </div>
  );
}

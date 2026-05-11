import { ConflictResolution } from "@/backend";
import { ColumnMapper, autoMapColumns } from "@/components/ColumnMapper";
import type { FieldKey } from "@/components/ColumnMapper";
import { ConflictResolver } from "@/components/ConflictResolver";
import { FileDropzone } from "@/components/FileDropzone";
import { UploadPreview } from "@/components/UploadPreview";
import { UploadReport } from "@/components/UploadReport";
import { Badge } from "@/components/ui/badge";
import { useDetectDuplicates, useUploadBatch } from "@/hooks/use-backend";
import type {
  ConflictItem,
  MedicineInput,
  ParsedRow,
  UploadRow,
  UploadSummary,
} from "@/types/inventory";
import { useNavigate } from "@tanstack/react-router";
import { CheckCircle2, FileSearch, GitMerge, UploadCloud } from "lucide-react";
import { useState } from "react";
import * as XLSX from "xlsx";

type Step = 1 | 2 | 3 | 4;

const STEPS: { id: Step; label: string; icon: React.ReactNode }[] = [
  { id: 1, label: "Select File", icon: <UploadCloud className="h-4 w-4" /> },
  { id: 2, label: "Preview & Map", icon: <FileSearch className="h-4 w-4" /> },
  { id: 3, label: "Resolve Conflicts", icon: <GitMerge className="h-4 w-4" /> },
  { id: 4, label: "Upload Report", icon: <CheckCircle2 className="h-4 w-4" /> },
];

const DEFAULT_COLUMN_MAPPING: Partial<Record<FieldKey, string>> = {};

function parseCellValue(cell: XLSX.CellObject | undefined): string {
  if (cell === undefined || cell === null) return "";
  if (cell.t === "n") return String(cell.v ?? "");
  if (cell.t === "d" && cell.v instanceof Date)
    return cell.v.toISOString().split("T")[0];
  return String(cell.v ?? cell.w ?? "").trim();
}

function parseSheetToRows(
  sheet: XLSX.WorkSheet,
  mapping: Partial<Record<FieldKey, string>>,
): ParsedRow[] {
  const range = XLSX.utils.decode_range(sheet["!ref"] ?? "A1");
  const headers: string[] = [];
  for (let c = range.s.c; c <= range.e.c; c++) {
    const cell = sheet[XLSX.utils.encode_cell({ r: range.s.r, c })] as
      | XLSX.CellObject
      | undefined;
    headers.push(parseCellValue(cell));
  }

  const rows: ParsedRow[] = [];
  for (let r = range.s.r + 1; r <= range.e.r; r++) {
    const getCol = (field: FieldKey): string => {
      const col = mapping[field];
      if (!col) return "";
      const ci = headers.indexOf(col);
      if (ci === -1) return "";
      const cell = sheet[XLSX.utils.encode_cell({ r, c: ci })] as
        | XLSX.CellObject
        | undefined;
      return parseCellValue(cell);
    };

    const name = getCol("name");
    const sku = getCol("sku");
    const qtyStr = getCol("quantity");
    const qty = Number.parseFloat(qtyStr);

    let error: string | undefined;
    if (!name) error = "Missing medicine name";
    else if (!sku) error = "Missing SKU";
    else if (!qtyStr || Number.isNaN(qty) || qty < 0)
      error = "Invalid or missing quantity";

    rows.push({
      rowIndex: r - range.s.r - 1,
      medicine: {
        name,
        sku,
        quantity: BigInt(Math.round(Math.max(0, qty))),
        batchNumber: getCol("batchNumber"),
        expiryDate: getCol("expiryDate"),
        unitPrice: Number.parseFloat(getCol("unitPrice")) || 0,
      },
      error,
    });
  }
  return rows;
}
export function UploadPage() {
  const navigate = useNavigate();
  const detectDuplicates = useDetectDuplicates();
  const uploadBatch = useUploadBatch();

  const [currentStep, setCurrentStep] = useState<Step>(1);
  const [file, setFile] = useState<File | null>(null);
  const [parsedRows, setParsedRows] = useState<ParsedRow[]>([]);
  const [sheetHeaders, setSheetHeaders] = useState<string[]>([]);
  const [columnMapping, setColumnMapping] = useState<
    Partial<Record<FieldKey, string>>
  >(DEFAULT_COLUMN_MAPPING);
  const [needsMapping, setNeedsMapping] = useState(false);
  const [conflicts, setConflicts] = useState<ConflictItem[]>([]);
  const [nonConflictRows, setNonConflictRows] = useState<UploadRow[]>([]);
  const [uploadSummary, setUploadSummary] = useState<UploadSummary | null>(
    null,
  );
  const [parseError, setParseError] = useState<string | null>(null);

  const parseFile = async (selectedFile: File) => {
    setParseError(null);
    try {
      const buffer = await selectedFile.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: "array", cellDates: true });
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
      const range = XLSX.utils.decode_range(firstSheet["!ref"] ?? "A1");
      const headers: string[] = [];
      for (let c = range.s.c; c <= range.e.c; c++) {
        const cell = firstSheet[XLSX.utils.encode_cell({ r: range.s.r, c })] as
          | XLSX.CellObject
          | undefined;
        headers.push(parseCellValue(cell));
      }
      setSheetHeaders(headers);

      const autoMapping = autoMapColumns(headers);
      setColumnMapping(autoMapping);

      const requiredMapped =
        autoMapping.name && autoMapping.sku && autoMapping.quantity;

      if (!requiredMapped) {
        setNeedsMapping(true);
        setFile(selectedFile);
        setCurrentStep(2);
        return;
      }

      const rows = parseSheetToRows(firstSheet, autoMapping);
      setParsedRows(rows);
      setNeedsMapping(false);
      setFile(selectedFile);
      setCurrentStep(2);
    } catch (err) {
      setParseError(
        err instanceof Error
          ? err.message
          : "Failed to parse file. Please check the format.",
      );
    }
  };

  const applyMapping = () => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (e) => {
      const buffer = e.target?.result;
      if (!buffer) return;
      const workbook = XLSX.read(buffer as ArrayBuffer, {
        type: "array",
        cellDates: true,
      });
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
      const rows = parseSheetToRows(firstSheet, columnMapping);
      setParsedRows(rows);
      setNeedsMapping(false);
    };
    reader.readAsArrayBuffer(file);
  };

  const handleDetectConflicts = async () => {
    const validRows = parsedRows.filter((r) => !r.error);
    const uploadRows: UploadRow[] = validRows.map((r) => ({
      medicine: r.medicine as MedicineInput,
      resolution: ConflictResolution.skip,
    }));

    try {
      const [dupes, nonDupes] = await detectDuplicates.mutateAsync(uploadRows);
      setNonConflictRows(nonDupes);
      if (dupes.length === 0) {
        await performUpload(nonDupes);
        return;
      }
      const conflictItems: ConflictItem[] = dupes.map((d) => ({
        existing: d.existing,
        incoming: d.incoming,
        resolution: ConflictResolution.skip,
      }));
      setConflicts(conflictItems);
      setCurrentStep(3);
    } catch (err) {
      setParseError(
        err instanceof Error
          ? err.message
          : "Failed to detect conflicts. Please try again.",
      );
    }
  };

  const performUpload = async (resolvedRows: UploadRow[]) => {
    try {
      const result = await uploadBatch.mutateAsync(resolvedRows);
      setUploadSummary({
        total: Number(result.total),
        created: Number(result.created),
        updated: Number(result.updated),
        skipped: Number(result.skipped),
        errors: result.errors.map((e) => ({
          row: Number(e.row),
          reason: e.reason,
        })),
      });
      setCurrentStep(4);
    } catch (err) {
      setParseError(
        err instanceof Error ? err.message : "Upload failed. Please try again.",
      );
    }
  };

  const handleUploadFromConflicts = async () => {
    const conflictRows: UploadRow[] = conflicts.map((c) => ({
      medicine: c.incoming,
      resolution: c.resolution,
    }));
    await performUpload([...nonConflictRows, ...conflictRows]);
  };

  const handleStartOver = () => {
    setCurrentStep(1);
    setFile(null);
    setParsedRows([]);
    setSheetHeaders([]);
    setColumnMapping(DEFAULT_COLUMN_MAPPING);
    setNeedsMapping(false);
    setConflicts([]);
    setNonConflictRows([]);
    setUploadSummary(null);
    setParseError(null);
    detectDuplicates.reset();
    uploadBatch.reset();
  };

  const isProcessing = detectDuplicates.isPending || uploadBatch.isPending;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      {/* Page header */}
      <div className="mb-8">
        <h1 className="font-display text-2xl font-bold text-foreground">
          Inventory Upload
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Import medicine stock from XLSX or CSV files into your ERP database.
        </p>
      </div>

      {/* Step indicator */}
      <nav
        aria-label="Upload steps"
        className="mb-8 flex items-center gap-0"
        data-ocid="upload.step_indicator"
      >
        {STEPS.map((step, idx) => {
          const isCompleted = currentStep > step.id;
          const isActive = currentStep === step.id;
          return (
            <div key={step.id} className="flex flex-1 items-center">
              <div className="flex flex-col items-center gap-1">
                <div
                  data-ocid={`upload.step.${step.id}`}
                  className={[
                    "flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-bold transition-smooth",
                    isCompleted
                      ? "border-accent bg-accent/20 text-accent"
                      : isActive
                        ? "border-primary bg-primary/20 text-primary"
                        : "border-border bg-card text-muted-foreground",
                  ].join(" ")}
                >
                  {isCompleted ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : (
                    step.icon
                  )}
                </div>
                <span
                  className={`hidden text-[10px] font-medium sm:block ${
                    isActive ? "text-foreground" : "text-muted-foreground"
                  }`}
                >
                  {step.label}
                </span>
              </div>
              {idx < STEPS.length - 1 && (
                <div
                  className={`mx-1 h-0.5 flex-1 rounded-full transition-smooth ${
                    currentStep > step.id ? "bg-accent" : "bg-border"
                  }`}
                />
              )}
            </div>
          );
        })}
      </nav>

      {/* Step content */}
      <div className="rounded-xl border border-border bg-card p-6 shadow-elevated">
        {/* Step 1 — Select File */}
        {currentStep === 1 && (
          <div>
            <div className="mb-5">
              <h2 className="font-display text-lg font-semibold text-foreground">
                Select File
              </h2>
              <p className="mt-0.5 text-sm text-muted-foreground">
                Upload an XLSX or CSV file containing your medicine inventory
                data.
              </p>
            </div>
            {parseError && (
              <div
                data-ocid="upload.parse_error_state"
                className="mb-4 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
              >
                {parseError}
              </div>
            )}
            <FileDropzone onFileSelected={parseFile} isLoading={isProcessing} />
            <div className="mt-5 rounded-lg border border-border bg-muted/30 p-4">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Expected columns
              </p>
              <div className="flex flex-wrap gap-1.5">
                {(["Name", "SKU", "Quantity"] as const).map((f) => (
                  <Badge key={f} variant="destructive" className="text-[10px]">
                    {f} *required
                  </Badge>
                ))}
                {(["Batch Number", "Expiry Date", "Unit Price"] as const).map(
                  (f) => (
                    <Badge key={f} variant="secondary" className="text-[10px]">
                      {f}
                    </Badge>
                  ),
                )}
              </div>
            </div>
          </div>
        )}

        {/* Step 2 — Preview & Map */}
        {currentStep === 2 && (
          <div>
            <div className="mb-5">
              <h2 className="font-display text-lg font-semibold text-foreground">
                {needsMapping ? "Map Columns" : "Preview Data"}
              </h2>
              <p className="mt-0.5 text-sm text-muted-foreground">
                {needsMapping
                  ? "Match your file columns to the required inventory fields."
                  : "Review the parsed data before checking for duplicates."}
              </p>
            </div>
            {needsMapping ? (
              <ColumnMapper
                headers={sheetHeaders}
                mapping={columnMapping}
                onMappingChange={setColumnMapping}
                onConfirm={applyMapping}
              />
            ) : (
              <UploadPreview
                rows={parsedRows}
                fileName={file?.name ?? ""}
                onConfirm={handleDetectConflicts}
                onBack={() => setCurrentStep(1)}
                isLoading={isProcessing}
              />
            )}
          </div>
        )}

        {/* Step 3 — Resolve Conflicts */}
        {currentStep === 3 && (
          <div>
            <div className="mb-5">
              <h2 className="font-display text-lg font-semibold text-foreground">
                Review Conflicts
              </h2>
              <p className="mt-0.5 text-sm text-muted-foreground">
                Choose how to handle duplicate medicines found in the database.
              </p>
            </div>
            <ConflictResolver
              conflicts={conflicts}
              onResolutionsChange={setConflicts}
              onConfirm={handleUploadFromConflicts}
              onBack={() => setCurrentStep(2)}
              isLoading={isProcessing}
            />
          </div>
        )}

        {/* Step 4 — Upload Report */}
        {currentStep === 4 && uploadSummary && (
          <div>
            <div className="mb-5">
              <h2 className="font-display text-lg font-semibold text-foreground">
                Upload Report
              </h2>
              <p className="mt-0.5 text-sm text-muted-foreground">
                Summary of your inventory import operation.
              </p>
            </div>
            <UploadReport
              summary={uploadSummary}
              onStartOver={handleStartOver}
              onGoToDashboard={() => navigate({ to: "/" })}
            />
          </div>
        )}

        {/* Loading overlay */}
        {isProcessing && (
          <div
            data-ocid="upload.loading_state"
            className="mt-4 flex items-center justify-center gap-3 rounded-lg border border-primary/20 bg-primary/5 py-4"
          >
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            <span className="text-sm font-medium text-foreground">
              {detectDuplicates.isPending
                ? "Checking for duplicates…"
                : "Uploading inventory…"}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

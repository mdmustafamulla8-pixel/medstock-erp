import type { Medicine, MedicineInput } from "@/backend";
import type { ConflictResolution } from "@/backend";

// Re-export backend types with frontend-friendly aliases
export type {
  Medicine,
  MedicineInput,
  MedicineId,
  UploadRow,
  DuplicateInfo,
  UploadResult,
  RowError,
  UploadSession,
  MedicineWithHistory,
  PagedMedicines,
} from "@/backend";
export { ConflictResolution } from "@/backend";

// Frontend-only types for UI state
export interface ParsedRow {
  rowIndex: number;
  medicine: {
    name: string;
    sku: string;
    quantity: bigint;
    batchNumber: string;
    expiryDate: string;
    unitPrice: number;
  };
  error?: string;
}

export type UploadStage =
  | "idle"
  | "parsing"
  | "detecting"
  | "conflicts"
  | "uploading"
  | "done";

export interface ConflictItem {
  incoming: MedicineInput;
  existing: Medicine;
  resolution: ConflictResolution;
}

export interface UploadSummary {
  total: number;
  created: number;
  updated: number;
  skipped: number;
  errors: Array<{ row: number; reason: string }>;
}

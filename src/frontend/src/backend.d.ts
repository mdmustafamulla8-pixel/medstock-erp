import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface PagedMedicines {
    total: bigint;
    offset: bigint;
    limit: bigint;
    items: Array<Medicine>;
}
export interface UploadResult {
    created: bigint;
    total: bigint;
    skipped: bigint;
    errors: Array<RowError>;
    updated: bigint;
}
export type Timestamp = bigint;
export interface DuplicateInfo {
    incoming: MedicineInput;
    existing: Medicine;
}
export interface MedicineWithHistory {
    medicine: Medicine;
    sessions: Array<UploadSession>;
}
export interface UploadSession {
    result: UploadResult;
    medicineIds: Array<MedicineId>;
    sessionId: bigint;
    uploadedAt: Timestamp;
}
export interface MedicineInput {
    sku: string;
    expiryDate: string;
    name: string;
    batchNumber: string;
    quantity: bigint;
    unitPrice: number;
}
export type MedicineId = bigint;
export interface Medicine {
    id: MedicineId;
    sku: string;
    expiryDate: string;
    name: string;
    updatedAt: Timestamp;
    batchNumber: string;
    quantity: bigint;
    unitPrice: number;
    uploadedAt: Timestamp;
}
export interface UploadRow {
    resolution: ConflictResolution;
    medicine: MedicineInput;
}
export interface RowError {
    row: bigint;
    reason: string;
}
export enum ConflictResolution {
    skip = "skip",
    replace = "replace",
    addQuantity = "addQuantity"
}
export interface backendInterface {
    deleteMedicine(id: MedicineId): Promise<boolean>;
    deleteMedicines(ids: Array<MedicineId>): Promise<bigint>;
    detectDuplicates(rows: Array<UploadRow>): Promise<[Array<DuplicateInfo>, Array<UploadRow>]>;
    getMedicine(id: MedicineId): Promise<MedicineWithHistory | null>;
    listMedicines(): Promise<Array<Medicine>>;
    listMedicinesPaged(offset: bigint, limit: bigint): Promise<PagedMedicines>;
    searchMedicines(searchTerm: string): Promise<Array<Medicine>>;
    uploadBatch(rows: Array<UploadRow>): Promise<UploadResult>;
}

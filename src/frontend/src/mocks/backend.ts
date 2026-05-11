import type { backendInterface, Medicine, UploadResult, DuplicateInfo, UploadRow, MedicineWithHistory, PagedMedicines } from "../backend";

const now = BigInt(Date.now()) * BigInt(1_000_000);

const sampleMedicines: Medicine[] = [
  {
    id: BigInt(1),
    sku: "MED-001",
    name: "Amoxicillin 500mg Capsules",
    batchNumber: "BT-2024-001",
    quantity: BigInt(2450),
    unitPrice: 12.5,
    expiryDate: "2026-06-30",
    uploadedAt: now,
    updatedAt: now,
  },
  {
    id: BigInt(2),
    sku: "MED-002",
    name: "Ibuprofen 400mg Tablets",
    batchNumber: "BT-2024-002",
    quantity: BigInt(85),
    unitPrice: 8.75,
    expiryDate: "2025-12-31",
    uploadedAt: now,
    updatedAt: now,
  },
  {
    id: BigInt(3),
    sku: "MED-003",
    name: "Paracetamol 500mg Tablets",
    batchNumber: "BT-2024-003",
    quantity: BigInt(0),
    unitPrice: 5.25,
    expiryDate: "2026-03-15",
    uploadedAt: now,
    updatedAt: now,
  },
  {
    id: BigInt(4),
    sku: "MED-004",
    name: "Metformin 850mg Tablets",
    batchNumber: "BT-2024-004",
    quantity: BigInt(1200),
    unitPrice: 22.0,
    expiryDate: "2027-01-20",
    uploadedAt: now,
    updatedAt: now,
  },
  {
    id: BigInt(5),
    sku: "MED-005",
    name: "Atorvastatin 20mg Tablets",
    batchNumber: "BT-2024-005",
    quantity: BigInt(340),
    unitPrice: 35.5,
    expiryDate: "2026-09-10",
    uploadedAt: now,
    updatedAt: now,
  },
  {
    id: BigInt(6),
    sku: "MED-006",
    name: "Omeprazole 20mg Capsules",
    batchNumber: "BT-2024-006",
    quantity: BigInt(60),
    unitPrice: 18.0,
    expiryDate: "2025-11-30",
    uploadedAt: now,
    updatedAt: now,
  },
];

const sampleUploadResult: UploadResult = {
  total: BigInt(6),
  created: BigInt(4),
  updated: BigInt(1),
  skipped: BigInt(1),
  errors: [],
};

export const mockBackend: backendInterface = {
  listMedicines: async () => sampleMedicines,

  listMedicinesPaged: async (offset: bigint, limit: bigint): Promise<PagedMedicines> => ({
    total: BigInt(sampleMedicines.length),
    offset,
    limit,
    items: sampleMedicines.slice(Number(offset), Number(offset) + Number(limit)),
  }),

  searchMedicines: async (searchTerm: string) =>
    sampleMedicines.filter(
      (m) =>
        m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.sku.toLowerCase().includes(searchTerm.toLowerCase())
    ),

  getMedicine: async (id): Promise<MedicineWithHistory | null> => {
    const medicine = sampleMedicines.find((m) => m.id === id);
    if (!medicine) return null;
    return {
      medicine,
      sessions: [
        {
          sessionId: BigInt(1),
          uploadedAt: now,
          medicineIds: [medicine.id],
          result: sampleUploadResult,
        },
      ],
    };
  },

  deleteMedicine: async () => true,

  deleteMedicines: async (ids) => BigInt(ids.length),

  detectDuplicates: async (_rows: UploadRow[]): Promise<[Array<DuplicateInfo>, Array<UploadRow>]> => [
    [],
    _rows,
  ],

  uploadBatch: async (_rows: UploadRow[]): Promise<UploadResult> => ({
    total: BigInt(_rows.length),
    created: BigInt(_rows.length),
    updated: BigInt(0),
    skipped: BigInt(0),
    errors: [],
  }),
};

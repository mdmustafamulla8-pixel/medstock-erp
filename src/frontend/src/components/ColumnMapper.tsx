import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { useEffect, useState } from "react";

export type FieldKey =
  | "name"
  | "sku"
  | "quantity"
  | "batchNumber"
  | "expiryDate"
  | "unitPrice";

export const REQUIRED_FIELDS: FieldKey[] = ["name", "sku", "quantity"];
export const OPTIONAL_FIELDS: FieldKey[] = [
  "batchNumber",
  "expiryDate",
  "unitPrice",
];

const FIELD_LABELS: Record<FieldKey, string> = {
  name: "Medicine Name",
  sku: "SKU",
  quantity: "Quantity",
  batchNumber: "Batch Number",
  expiryDate: "Expiry Date",
  unitPrice: "Unit Price",
};

const CANONICAL_NAMES: Record<FieldKey, string[]> = {
  name: [
    "name",
    "medicine",
    "product",
    "drug",
    "medicine name",
    "product name",
  ],
  sku: ["sku", "code", "product code", "item code", "barcode", "article"],
  quantity: ["quantity", "qty", "stock", "units", "amount", "count"],
  batchNumber: [
    "batch",
    "batch no",
    "batchno",
    "batch number",
    "lot",
    "lot no",
  ],
  expiryDate: [
    "expiry",
    "expiry date",
    "exp date",
    "exp",
    "expiration",
    "expires",
  ],
  unitPrice: ["price", "unit price", "cost", "rate", "mrp"],
};

export function autoMapColumns(
  headers: string[],
): Partial<Record<FieldKey, string>> {
  const mapping: Partial<Record<FieldKey, string>> = {};
  const allFields = [...REQUIRED_FIELDS, ...OPTIONAL_FIELDS];
  for (const field of allFields) {
    const canonical = CANONICAL_NAMES[field];
    const matched = headers.find((h) =>
      canonical.some((c) => h.toLowerCase().trim() === c),
    );
    if (matched) mapping[field] = matched;
  }
  return mapping;
}

interface ColumnMapperProps {
  headers: string[];
  mapping: Partial<Record<FieldKey, string>>;
  onMappingChange: (mapping: Partial<Record<FieldKey, string>>) => void;
  onConfirm: () => void;
}

export function ColumnMapper({
  headers,
  mapping,
  onMappingChange,
  onConfirm,
}: ColumnMapperProps) {
  const [localMapping, setLocalMapping] =
    useState<Partial<Record<FieldKey, string>>>(mapping);

  useEffect(() => {
    setLocalMapping(mapping);
  }, [mapping]);

  const allFields: FieldKey[] = [...REQUIRED_FIELDS, ...OPTIONAL_FIELDS];
  const requiredMapped = REQUIRED_FIELDS.every((f) => localMapping[f]);

  const handleChange = (field: FieldKey, value: string) => {
    const next = {
      ...localMapping,
      [field]: value === "__none__" ? undefined : value,
    };
    if (value === "__none__") delete next[field];
    setLocalMapping(next);
    onMappingChange(next);
  };

  return (
    <div className="space-y-5">
      <div className="rounded-lg border border-border bg-card p-4">
        <div className="mb-4 flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-chart-1" />
          <p className="text-sm font-medium text-foreground">
            We couldn&apos;t automatically map all required columns. Please
            confirm the mapping below.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {allFields.map((field) => {
            const isRequired = REQUIRED_FIELDS.includes(field);
            const isMapped = !!localMapping[field];
            return (
              <div
                key={field}
                className={`rounded-lg border p-3 transition-smooth ${
                  isRequired && !isMapped
                    ? "border-destructive/40 bg-destructive/5"
                    : isMapped
                      ? "border-accent/30 bg-accent/5"
                      : "border-border bg-secondary/40"
                }`}
              >
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-xs font-semibold text-foreground">
                    {FIELD_LABELS[field]}
                  </span>
                  <div className="flex items-center gap-1">
                    {isRequired && (
                      <Badge
                        variant="destructive"
                        className="h-4 px-1 text-[10px]"
                      >
                        Required
                      </Badge>
                    )}
                    {isMapped && (
                      <CheckCircle2 className="h-3.5 w-3.5 text-accent" />
                    )}
                  </div>
                </div>
                <Select
                  value={localMapping[field] ?? "__none__"}
                  onValueChange={(v) => handleChange(field, v)}
                >
                  <SelectTrigger
                    data-ocid={`column_mapper.${field}.select`}
                    className="h-8 text-xs"
                  >
                    <SelectValue placeholder="Select column…" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__none__">
                      <span className="text-muted-foreground">
                        — Not mapped —
                      </span>
                    </SelectItem>
                    {headers.map((h) => (
                      <SelectItem key={h} value={h}>
                        {h}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex justify-end">
        <Button
          type="button"
          data-ocid="column_mapper.confirm_button"
          onClick={onConfirm}
          disabled={!requiredMapped}
        >
          Apply Mapping
        </Button>
      </div>
    </div>
  );
}

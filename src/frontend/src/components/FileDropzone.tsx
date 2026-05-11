import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CloudUpload, File, X } from "lucide-react";
import { useCallback, useRef, useState } from "react";

interface FileDropzoneProps {
  onFileSelected: (file: File) => void;
  isLoading?: boolean;
}

const ACCEPTED_TYPES = [".xlsx", ".xls", ".csv"];
const ACCEPTED_MIME = [
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.ms-excel",
  "text/csv",
  "text/plain",
];

export function FileDropzone({ onFileSelected, isLoading }: FileDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dragError, setDragError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const validateFile = useCallback((file: File): string | null => {
    const ext = `.${file.name.split(".").pop()?.toLowerCase() ?? ""}`;
    if (!ACCEPTED_TYPES.includes(ext) && !ACCEPTED_MIME.includes(file.type)) {
      return `Unsupported file type. Please upload ${ACCEPTED_TYPES.join(", ")} files.`;
    }
    if (file.size > 20 * 1024 * 1024) {
      return "File too large. Maximum size is 20 MB.";
    }
    return null;
  }, []);

  const handleFile = useCallback(
    (file: File) => {
      const error = validateFile(file);
      if (error) {
        setDragError(error);
        return;
      }
      setDragError(null);
      setSelectedFile(file);
      onFileSelected(file);
    },
    [validateFile, onFileSelected],
  );

  const onDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile],
  );

  const onDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = () => setIsDragging(false);

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    e.target.value = "";
  };

  const clearFile = () => {
    setSelectedFile(null);
    setDragError(null);
  };

  return (
    <div className="space-y-3">
      <div
        data-ocid="upload.dropzone"
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        className={[
          "relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-8 py-14 text-center transition-smooth cursor-pointer",
          isDragging
            ? "border-primary bg-primary/10 scale-[1.01]"
            : dragError
              ? "border-destructive bg-destructive/5"
              : selectedFile
                ? "border-accent bg-accent/5"
                : "border-border bg-card hover:border-primary/60 hover:bg-primary/5",
        ].join(" ")}
        onClick={() => !isLoading && inputRef.current?.click()}
        onKeyDown={(e) =>
          e.key === "Enter" && !isLoading && inputRef.current?.click()
        }
        aria-label="Upload inventory file"
      >
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_TYPES.join(",")}
          onChange={onInputChange}
          className="hidden"
          disabled={isLoading}
        />

        {selectedFile ? (
          <>
            <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-accent/20">
              <File className="h-7 w-7 text-accent" />
            </div>
            <p className="font-display font-semibold text-foreground">
              {selectedFile.name}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {(selectedFile.size / 1024).toFixed(1)} KB
            </p>
            <Badge
              variant="outline"
              className="mt-2 border-accent/30 text-accent"
            >
              Ready to parse
            </Badge>
          </>
        ) : (
          <>
            <div
              className={`mb-4 flex h-16 w-16 items-center justify-center rounded-full border-2 transition-smooth ${
                isDragging
                  ? "border-primary bg-primary/20"
                  : "border-border bg-secondary"
              }`}
            >
              <CloudUpload
                className={`h-8 w-8 transition-smooth ${
                  isDragging ? "text-primary" : "text-muted-foreground"
                }`}
              />
            </div>
            <p className="font-display text-base font-semibold text-foreground">
              {isDragging
                ? "Drop your file here"
                : "Drag & drop your inventory file"}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              or{" "}
              <span className="text-primary hover:underline">browse files</span>
            </p>
            <div className="mt-3 flex flex-wrap justify-center gap-1.5">
              {ACCEPTED_TYPES.map((ext) => (
                <Badge key={ext} variant="secondary" className="text-xs">
                  {ext.toUpperCase()}
                </Badge>
              ))}
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              Maximum file size: 20 MB
            </p>
          </>
        )}
      </div>

      {dragError && (
        <div
          data-ocid="upload.error_state"
          className="flex items-center justify-between rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-2.5 text-sm text-destructive"
        >
          <span>{dragError}</span>
          <button type="button" onClick={clearFile} aria-label="Dismiss error">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {selectedFile && !dragError && (
        <div className="flex items-center justify-between">
          <p className="text-xs text-muted-foreground">
            File selected. Click Next to proceed.
          </p>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={clearFile}
            className="h-7 gap-1.5 text-xs text-muted-foreground"
          >
            <X className="h-3 w-3" /> Clear
          </Button>
        </div>
      )}
    </div>
  );
}

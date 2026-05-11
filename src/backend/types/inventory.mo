import CommonTypes "common";

module {
  // ---- Core entity ----
  public type Medicine = {
    id          : CommonTypes.MedicineId;
    name        : Text;
    sku         : Text;
    quantity    : Nat;
    batchNumber : Text;
    expiryDate  : Text;
    unitPrice   : Float;
    uploadedAt  : CommonTypes.Timestamp;
    updatedAt   : CommonTypes.Timestamp;
  };

  // ---- Upload input ----
  public type MedicineInput = {
    name        : Text;
    sku         : Text;
    quantity    : Nat;
    batchNumber : Text;
    expiryDate  : Text;
    unitPrice   : Float;
  };

  public type UploadRow = {
    medicine   : MedicineInput;
    resolution : CommonTypes.ConflictResolution;
  };

  // ---- Duplicate detection ----
  public type DuplicateInfo = {
    existing : Medicine;
    incoming : MedicineInput;
  };

  // ---- Upload result ----
  public type RowError = {
    row    : Nat;
    reason : Text;
  };

  public type UploadResult = {
    total   : Nat;
    created : Nat;
    updated : Nat;
    skipped : Nat;
    errors  : [RowError];
  };

  // ---- Upload session history ----
  public type UploadSession = {
    sessionId  : Nat;
    uploadedAt : CommonTypes.Timestamp;
    result     : UploadResult;
    medicineIds : [CommonTypes.MedicineId]; // medicines touched in this session
  };

  // ---- Dashboard / query ----
  public type MedicineWithHistory = {
    medicine : Medicine;
    sessions : [UploadSession];
  };

  public type PagedMedicines = {
    items  : [Medicine];
    total  : Nat;
    offset : Nat;
    limit  : Nat;
  };
};

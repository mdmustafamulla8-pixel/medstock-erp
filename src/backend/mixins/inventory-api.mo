import CommonTypes "../types/common";
import Types "../types/inventory";
import InventoryLib "../lib/inventory";

mixin (state : InventoryLib.State) {

  // ---- Duplicate Detection ----

  /// Detect which rows in the incoming batch collide with existing records.
  public query func detectDuplicates(
    rows : [Types.UploadRow],
  ) : async ([Types.DuplicateInfo], [Types.UploadRow]) {
    InventoryLib.detectDuplicates(state, rows)
  };

  // ---- Batch Upload ----

  /// Process an upload batch; each row carries its own conflict resolution.
  public func uploadBatch(
    rows : [Types.UploadRow],
  ) : async Types.UploadResult {
    InventoryLib.processBatch(state, rows)
  };

  // ---- Dashboard Queries ----

  /// List all medicines (full list, no pagination).
  public query func listMedicines() : async [Types.Medicine] {
    InventoryLib.listAll(state)
  };

  /// List medicines with pagination.
  public query func listMedicinesPaged(
    offset : Nat,
    limit  : Nat,
  ) : async Types.PagedMedicines {
    InventoryLib.listPaged(state, offset, limit)
  };

  /// Get a single medicine with full upload session history.
  public query func getMedicine(
    id : CommonTypes.MedicineId,
  ) : async ?Types.MedicineWithHistory {
    InventoryLib.getWithHistory(state, id)
  };

  /// Search medicines by name or SKU substring.
  public query func searchMedicines(
    searchTerm : Text,
  ) : async [Types.Medicine] {
    InventoryLib.search(state, searchTerm)
  };

  /// Delete a single medicine by ID.
  public func deleteMedicine(
    id : CommonTypes.MedicineId,
  ) : async Bool {
    InventoryLib.deleteMedicine(state, id)
  };

  /// Delete multiple medicines by ID. Returns count of deleted records.
  public func deleteMedicines(
    ids : [CommonTypes.MedicineId],
  ) : async Nat {
    InventoryLib.deleteMany(state, ids)
  };
};

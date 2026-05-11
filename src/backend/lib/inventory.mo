import Map "mo:core/Map";
import List "mo:core/List";
import Time "mo:core/Time";
import CommonTypes "../types/common";
import Types "../types/inventory";

module {
  // State bundle passed in from main.mo
  public type State = {
    medicines    : Map.Map<CommonTypes.MedicineId, Types.Medicine>;
    sessions     : Map.Map<Nat, Types.UploadSession>;
    // Maps MedicineId -> [SessionId]
    medicineSessionIndex : Map.Map<CommonTypes.MedicineId, List.List<Nat>>;
    counters     : { var nextMedicineId : Nat; var nextSessionId : Nat };
  };

  /// Detect duplicates in a batch of incoming rows against stored medicines.
  /// Returns (duplicates, cleanRows) where duplicates carry the existing record.
  public func detectDuplicates(
    state   : State,
    rows    : [Types.UploadRow],
  ) : ([Types.DuplicateInfo], [Types.UploadRow]) {
    let dups   = List.empty<Types.DuplicateInfo>();
    let clean  = List.empty<Types.UploadRow>();
    for (row in rows.values()) {
      let nameLower = row.medicine.name.toLower();
      let skuLower  = row.medicine.sku.toLower();
      let found = state.medicines.entries().find(
        func((_, m)) {
          m.name.toLower() == nameLower or m.sku.toLower() == skuLower
        }
      );
      switch (found) {
        case (?(_, existing)) {
          dups.add({ existing; incoming = row.medicine });
        };
        case null { clean.add(row) };
      };
    };
    (dups.toArray(), clean.toArray())
  };

  /// Process a batch of upload rows applying per-row conflict resolutions.
  /// Creates a new UploadSession and returns the aggregate UploadResult.
  public func processBatch(
    state : State,
    rows  : [Types.UploadRow],
  ) : Types.UploadResult {
    var created : Nat = 0;
    var updated : Nat = 0;
    var skipped : Nat = 0;
    let errors  = List.empty<Types.RowError>();
    let touchedIds = List.empty<CommonTypes.MedicineId>();
    let now = Time.now();

    for ((rowIdx, row) in rows.enumerate()) {
      let nameLower = row.medicine.name.toLower();
      let skuLower  = row.medicine.sku.toLower();
      let existing  = state.medicines.entries().find(
        func((_, m)) {
          m.name.toLower() == nameLower or m.sku.toLower() == skuLower
        }
      );
      switch (existing) {
        case null {
          // New medicine
          let newId = state.counters.nextMedicineId;
          state.counters.nextMedicineId += 1;
          let medicine : Types.Medicine = {
            id          = newId;
            name        = row.medicine.name;
            sku         = row.medicine.sku;
            quantity    = row.medicine.quantity;
            batchNumber = row.medicine.batchNumber;
            expiryDate  = row.medicine.expiryDate;
            unitPrice   = row.medicine.unitPrice;
            uploadedAt  = now;
            updatedAt   = now;
          };
          state.medicines.add(newId, medicine);
          touchedIds.add(newId);
          created += 1;
        };
        case (?(existingId, existingMed)) {
          switch (row.resolution) {
            case (#skip) {
              skipped += 1;
            };
            case (#replace) {
              let updated_ : Types.Medicine = {
                existingMed with
                name        = row.medicine.name;
                sku         = row.medicine.sku;
                quantity    = row.medicine.quantity;
                batchNumber = row.medicine.batchNumber;
                expiryDate  = row.medicine.expiryDate;
                unitPrice   = row.medicine.unitPrice;
                updatedAt   = now;
              };
              state.medicines.add(existingId, updated_);
              touchedIds.add(existingId);
              updated += 1;
            };
            case (#addQuantity) {
              let updated_ : Types.Medicine = {
                existingMed with
                quantity  = existingMed.quantity + row.medicine.quantity;
                updatedAt = now;
              };
              state.medicines.add(existingId, updated_);
              touchedIds.add(existingId);
              updated += 1;
            };
          };
        };
      };
    };

    // Record upload session
    let result : Types.UploadResult = {
      total   = rows.size();
      created;
      updated;
      skipped;
      errors  = errors.toArray();
    };
    let sessionId = state.counters.nextSessionId;
    state.counters.nextSessionId += 1;
    let session : Types.UploadSession = {
      sessionId;
      uploadedAt  = now;
      result;
      medicineIds = touchedIds.toArray();
    };
    state.sessions.add(sessionId, session);

    // Update reverse index: medicine -> sessions
    for (medId in touchedIds.values()) {
      switch (state.medicineSessionIndex.get(medId)) {
        case (?existingList) {
          existingList.add(sessionId);
        };
        case null {
          let newList = List.empty<Nat>();
          newList.add(sessionId);
          state.medicineSessionIndex.add(medId, newList);
        };
      };
    };

    result
  };

  /// Return all medicines (no pagination).
  public func listAll(state : State) : [Types.Medicine] {
    state.medicines.values().toArray()
  };

  /// Return medicines with pagination.
  public func listPaged(
    state  : State,
    offset : Nat,
    limit  : Nat,
  ) : Types.PagedMedicines {
    let all   = state.medicines.values().toArray();
    let total = all.size();
    let items = all.values().drop(offset).take(limit).toArray();
    { items; total; offset; limit }
  };

  /// Get a single medicine by ID together with its upload session history.
  public func getWithHistory(
    state : State,
    id    : CommonTypes.MedicineId,
  ) : ?Types.MedicineWithHistory {
    switch (state.medicines.get(id)) {
      case null { null };
      case (?medicine) {
        let sessionIds = switch (state.medicineSessionIndex.get(id)) {
          case (?list) { list.toArray() };
          case null    { [] };
        };
        let sessions = sessionIds.filterMap(
          func(sid) { state.sessions.get(sid) }
        );
        ?{ medicine; sessions }
      };
    }
  };

  /// Delete one medicine by ID. Returns true if it existed.
  public func deleteMedicine(
    state : State,
    id    : CommonTypes.MedicineId,
  ) : Bool {
    switch (state.medicines.get(id)) {
      case null  { false };
      case (?_)  {
        state.medicines.remove(id);
        state.medicineSessionIndex.remove(id);
        true
      };
    }
  };

  /// Delete multiple medicines by ID. Returns how many were actually deleted.
  public func deleteMany(
    state : State,
    ids   : [CommonTypes.MedicineId],
  ) : Nat {
    var count : Nat = 0;
    for (id in ids.values()) {
      if (deleteMedicine(state, id)) { count += 1 };
    };
    count
  };

  /// Search medicines by name or SKU substring (case-insensitive).
  public func search(
    state      : State,
    searchTerm : Text,
  ) : [Types.Medicine] {
    let term = searchTerm.toLower();
    state.medicines.values().filter(
      func(m) {
        m.name.toLower().contains(#text term) or m.sku.toLower().contains(#text term)
      }
    ).toArray()
  };
};

import Time "mo:core/Time";

module {
  public type MedicineId = Nat;
  public type Timestamp = Time.Time;

  public type ConflictResolution = {
    #skip;
    #replace;
    #addQuantity;
  };
};

import Map "mo:core/Map";
import List "mo:core/List";
import InventoryLib "lib/inventory";
import InventoryApi "mixins/inventory-api";

actor {
  let inventoryState : InventoryLib.State = {
    medicines            = Map.empty();
    sessions             = Map.empty();
    medicineSessionIndex = Map.empty();
    counters             = { var nextMedicineId = 0; var nextSessionId = 0 };
  };

  include InventoryApi(inventoryState);
};


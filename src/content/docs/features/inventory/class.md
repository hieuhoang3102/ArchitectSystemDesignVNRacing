---
title: "Inventory & Wallet · Class Diagram"
description: "Class / struct bên trong SnapshotAdapterSubsystem, InventorySyncSubsystem, UInventoryManager và Go runtime inventory/wallet/snapshot."
---

> Nguồn: code hiện tại — `SnapshotAdapterSubsystem.h`, `InventorySyncSubsystem.h`, `InventoryManager.h`, `ItemDatabase.h`, `Server/Nakama/go-runtime/{inventory,wallet,catalog,snapshot,shop_grant}.go`. Sơ đồ bấm vào để phóng to.

```mermaid
---
config:
  layout: elk
  elk:
    nodePlacementStrategy: BRANDES_KOEPF
    mergeEdges: true
---
classDiagram
    direction LR
    class USnapshotAdapterSubsystem {
        -FSnapshotResponse CachedSnapshot
        -bool bHasValidSnapshot
        +LoadSnapshot()
        +OnSnapshotLoaded
        +OnSnapshotLoadFailed
    }
    class UInventorySyncSubsystem {
        -EInventorySyncState SyncState
        +FetchInventory()
        +PushEquipChange(ItemId, bEquipped)
        +SyncPendingChanges()
    }
    class UInventoryManager {
        +int32 Max_Items
        +int32 Max_Unique_Items
        +bool bUseBackendAuthority
        +ApplyFromSnapshot(Inventory)
        +AddItem(ItemId, Qty, Source)
        +RemoveItem(ItemId, Qty)
        +SetItemEquipped(ItemId, bEquipped)
        +SetItemFavorite(ItemId, bFavorite)
        +SaveInventoryItemsToSaveGame()
        +OnInventoryUpdated
        +OnItemAdded
        +OnItemRemoved
    }
    class UItemDatabase {
        +TMap~FName, FItemDefinition~ Items
    }
    class inventory_go {
        <<inventory.go / shop_grant.go>>
        +loadPlayerInventory(userID)
        +savePlayerInventory(userID, inv, ver)
        +grantItems(userID, grants, source)
        +consumeItems(userID, itemId, qty)
        +rpcInventoryGet()
        +rpcInventorySetEquipped()
        +rpcInventorySetFavorite()
        +rpcInventoryConsume()
    }
    class snapshot_go {
        <<snapshot.go>>
        +rpcLoadSnapshot()
    }
    class wallet_go {
        <<wallet.go>>
        +GetWallet(userID) cash, coin
        +UpdateWallet(userID, cashDelta, coinDelta, meta)
    }
    class catalog_go {
        <<catalog.go>>
        +LoadCatalogs(dir)
        +GetItemDef(itemId)
        +GetShopItemDef(shopItemId)
    }

    USnapshotAdapterSubsystem --> UInventoryManager : ApplyFromSnapshot
    UInventorySyncSubsystem --> UInventoryManager : ApplyInventoryToManager
    UInventoryManager --> UItemDatabase : FItemDefinition
    USnapshotAdapterSubsystem --> snapshot_go : RPC load_snapshot
    UInventorySyncSubsystem --> inventory_go : RPC inventory_get / set_equipped
    snapshot_go ..> inventory_go : loadPlayerInventory
    snapshot_go ..> wallet_go : GetWallet
    inventory_go ..> catalog_go : GetItemDef / MaxStack
```

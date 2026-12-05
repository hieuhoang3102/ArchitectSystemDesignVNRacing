---
title: "Inventory & Wallet · Sequence Diagram"
description: "Luồng nạp snapshot sau đăng nhập, đồng bộ kho đồ và các RPC cập nhật trang bị / tiêu hao vật phẩm."
---

> Nguồn: code hiện tại — `SnapshotAdapterSubsystem.cpp`, `InventorySyncSubsystem.cpp`, `InventoryManager.cpp`, `snapshot.go`, `inventory.go`, `wallet.go`. Sơ đồ bấm vào để phóng to.

```mermaid
sequenceDiagram
    autonumber
    participant NK as UNakamaServiceSubsystem
    participant SNAP as USnapshotAdapterSubsystem
    participant INVSYNC as UInventorySyncSubsystem
    participant INVMGR as UInventoryManager
    participant PM as UProfileManagerSubsystem
    participant SRV as snapshot.go / inventory.go
    participant DB as Storage + users.wallet

    NK-->>SNAP: AuthLoginSuccess
    SNAP->>SRV: RPC load_snapshot
    SRV->>DB: GetWallet(cash, coin) + loadPlayerInventory(inventory/items)
    SRV-->>SNAP: SnapshotResponseData (cash, coin, inventory[])
    SNAP->>PM: ApplyFromSnapshot (cập nhật Cash, Coin, Profile)
    SNAP->>INVMGR: ApplyFromSnapshot + bật bUseBackendAuthority=true

    Note over INVSYNC,DB: Đồng bộ và thao tác kho đồ (trạng thái equipped / favorite / consume)
    NK-->>INVSYNC: AuthLoginSuccess
    INVSYNC->>SRV: RPC inventory_get
    SRV->>DB: Đọc inventory/items + users.wallet
    SRV-->>INVSYNC: items[], ownedShopItemIds[], cash, coin
    INVSYNC->>SRV: RPC inventory_set_equipped / inventory_set_favorite / inventory_consume
    SRV->>DB: CAS inventory/items (tối đa 3 lần retry version)
```

:::note[Lệch hợp đồng đã phát hiện trong code]
- `UInventorySyncSubsystem::PushEquipChange` đang gửi JSON key `"item_id"` trong khi struct Go `rpcInventorySetEquipped` đọc `"itemId"`.
- `UInventorySyncSubsystem::FetchInventory` parse `"items"` dạng object còn `rpcInventoryGet` (`shop_grant.go`) trả về `"items"` dạng mảng — luồng đồng bộ chuẩn hiện tại đi qua `USnapshotAdapterSubsystem::LoadSnapshot()` (`load_snapshot`) và `UShopSubsystem::RefreshServerInventory()`.
:::

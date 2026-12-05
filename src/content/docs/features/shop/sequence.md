---
title: "Shop & IAP · Sequence Diagram"
description: "Luồng mua vật phẩm bằng Cash/Clicks, xác thực IAP Google Play / App Store và dynamic shop overrides."
---

> Nguồn: code hiện tại — `ShopSubsystem.cpp`, `ClickStudioIAPSubsystem.cpp`, `shop.go`, `shop_grant.go`, `shop_overrides.go`, `iap_google.go`. Sơ đồ bấm vào để phóng to.

## 1. Mua vật phẩm bằng Cash / Clicks

```mermaid
sequenceDiagram
    autonumber
    actor Player as Người chơi
    participant SHOP as UShopSubsystem
    participant SRV as shop.go / shop_grant.go
    participant DB as PostgreSQL (Storage + Wallet)
    participant SNAP as USnapshotAdapterSubsystem

    Player->>SHOP: RequestPurchase(ShopItemID)
    SHOP->>SRV: RPC shop_purchase_cash / shop_purchase_clicks
    SRV->>SRV: Kiểm tra Active, tính shopFinalPrice (discount / override)
    SRV->>SRV: applyShopGrantWithCurrency (retry tối đa 3 lần)
    SRV->>DB: MultiUpdate [trừ wallet + cộng inventory/items + đánh dấu one-time]
    SRV->>DB: Ghi PurchaseRecord vào collection purchases
    SRV-->>SHOP: ShopPurchaseResponse
    SHOP-->>Player: OnPurchaseSucceeded
    SHOP->>SHOP: RefreshServerInventory (RPC inventory_get)
    SHOP->>SNAP: LoadSnapshot()
```

## 2. Mua IAP tiền thật (Google Play / App Store)

```mermaid
sequenceDiagram
    autonumber
    actor Player as Người chơi
    participant SHOP as UShopSubsystem
    participant IAP as UClickStudioIAPSubsystem
    participant STORE as Google Play / App Store
    participant SRV as shop.go / iap_google.go
    participant DB as PostgreSQL

    Player->>SHOP: RequestPurchase(RealMoney ShopItemID)
    SHOP->>IAP: Purchase(StoreProductId)
    IAP->>STORE: StartCheckout (Android Billing / StoreKit)
    STORE-->>IAP: OnPurchaseResult(Completed, TransactionId, PurchaseToken)
    IAP-->>SHOP: Trigger ConfirmStorePurchase
    SHOP->>SRV: RPC shop_validate_iap (store, receipt, shopItemId, transactionId)
    alt store = "google" (nếu PR_IAP_SKIP_VALIDATION = false)
        SRV->>STORE: nk.PurchaseValidateGoogle(serviceAccountJson)
    else store = "apple"
        Note over SRV: Hiện tại shop.go mới ghi TODO xác thực App Store
    end
    SRV->>DB: Kiểm tra replay trên purchases/{transactionId}
    alt Có recipientId (IAP Gift)
        SRV->>DB: sendGiftMailAtomic (key idempotent iap_gift_<txId>)
    else Mua cho bản thân
        SRV->>DB: applyShopGrantTo (source="IAP", cost=0)
    end
    SRV->>DB: Ghi PurchaseRecord vào purchases
    SRV-->>SHOP: ShopPurchaseResponse
    SHOP->>IAP: FinishTransaction(TransactionId)
```

*(Ngoài ra lúc mở Shop, `UShopSubsystem::FetchDynamicShopOverrides()` gọi `shop_get_active_overrides` đọc `configuration/shop_overrides` lọc theo thời gian UTC để cập nhật giảm giá/hiển thị trên `UShopCatalog`.)*

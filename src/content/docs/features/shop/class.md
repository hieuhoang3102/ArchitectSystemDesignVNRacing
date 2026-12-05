---
title: "Shop & IAP · Class Diagram"
description: "Class / interface bên trong UShopSubsystem, UShopCatalog, ClickStudioIAP và Go runtime shop/grant/iap_google."
---

> Nguồn: code hiện tại — `Source/PrototypeRacing/Public/ShopSystem/`, `IAPSystem/`, `Plugins/ClickStudioIAP/`, `Server/Nakama/go-runtime/{shop,shop_gift,shop_grant,shop_overrides,iap_google,catalog}.go`. Sơ đồ bấm vào để phóng to.

## Client (ShopSystem & ClickStudioIAP)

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
    class UShopSubsystem {
        +RequestPurchase(ShopItemID)
        +ConfirmStorePurchase(ProductId, TxId, Token)
        +CheckGift(ShopItemID, RecipientId, Msg)
        +RequestGift(ShopItemID, RecipientId, Msg)
        +RefreshServerInventory()
        +FetchDynamicShopOverrides()
        +IsShopItemOwned(ShopItemID) bool
        +OnPurchaseSucceeded
        +OnPurchaseFailed
        +OnCatalogChanged
        +OnGiftConfirmRequired
        +OnGiftStorePurchaseRequired
        +OnGiftSucceeded
    }
    class UShopCatalog {
        +Initialize()
        +BuildTabTree()
        +GetItemsForTab(TabTag)
        +GetFeaturedSections()
        +ApplyDynamicOverrides(Overrides)
        +GetEffectiveItemDefinition(ShopItemID)
    }
    class IShopPaymentProcessor {
        <<interface>>
        +GetPaymentTag() FGameplayTag
        +CanPay() bool
        +Pay()
        +Cancel()
    }
    class FCashPaymentProcessor
    class FRealMoneyPaymentProcessor
    class IShopGrantHandler {
        <<interface>>
        +GetHandledRoot() FGameplayTag
        +Grant()
        +IsOwned() bool
    }
    class FCurrencyGrantHandler
    class FInventoryGrantHandler
    class UClickStudioIAPSubsystem {
        +InitializeIAP()
        +FetchProducts()
        +Purchase(ProductId)
        +RestorePurchases()
        +FinishTransaction(TxId)
        +OnPurchaseResult
    }
    class FCSIAPApplicationFacade {
        +Boot()
        +Purchase()
        +FinalizeTransaction()
    }
    class ICSIAPPlatformStorePort {
        <<interface>>
    }
    class FCSIAPAndroidStoreAdapter
    class FCSIAPIOSStoreAdapter
    class UCommerceSubsystem {
        -TSharedPtr~ICommerceProvider~ ActiveProvider
    }

    UShopSubsystem --> UShopCatalog
    UShopSubsystem "1" o-- "0..*" IShopPaymentProcessor
    UShopSubsystem "1" o-- "0..*" IShopGrantHandler
    IShopPaymentProcessor <|.. FCashPaymentProcessor
    IShopPaymentProcessor <|.. FRealMoneyPaymentProcessor
    IShopGrantHandler <|.. FCurrencyGrantHandler
    IShopGrantHandler <|.. FInventoryGrantHandler
    FRealMoneyPaymentProcessor ..> UCommerceSubsystem : FMockCommerceProvider fallback
    UShopSubsystem ..> UClickStudioIAPSubsystem : Purchase / FinishTransaction
    UClickStudioIAPSubsystem --> FCSIAPApplicationFacade
    FCSIAPApplicationFacade --> ICSIAPPlatformStorePort
    ICSIAPPlatformStorePort <|.. FCSIAPAndroidStoreAdapter : CSPlayBilling.java
    ICSIAPPlatformStorePort <|.. FCSIAPIOSStoreAdapter : StoreKit
```

## Server (Nakama Go runtime · Shop, Grant & IAP)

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
    class shop_go {
        <<shop.go>>
        +rpcShopPurchaseCash()
        +rpcShopPurchaseClicks()
        +rpcShopValidateIAP()
        +shopFinalPrice(shopItemID, def) int64
        +writePurchaseRecord(userID, record)
    }
    class shop_gift_go {
        <<shop_gift.go>>
        +rpcShopGiftCheck()
        +rpcShopGift()
        +resolveGiftRecipient()
    }
    class shop_grant_go {
        <<shop_grant.go>>
        +applyShopGrantWithCurrency(payer, recipient, shopItemID, source, currency, cost)
        +applyShopGrantTo()
        +resolveShopContents()
        +rpcInventoryGet()
    }
    class shop_overrides_go {
        <<shop_overrides.go>>
        +InitShopOverrides()
        +rpcGetShopOverrides()
        +rpcSetShopOverrides()
    }
    class iap_google_go {
        <<iap_google.go>>
        +validateGooglePurchase(storeProductID, token)
    }
    class catalog_go {
        <<catalog.go>>
        +LoadCatalogs(dir)
        +GetItemDef(itemId)
        +GetShopItemDef(shopItemId)
    }

    shop_go ..> shop_grant_go : applyShopGrantWithCurrency
    shop_go ..> iap_google_go : nk.PurchaseValidateGoogle
    shop_go ..> catalog_go : GetShopItemDef
    shop_gift_go ..> shop_go : shopFinalPrice / writePurchaseRecord
    shop_gift_go ..> catalog_go
    shop_overrides_go ..> shop_go : active overrides discount
```

## Blueprint & UI Blueprint chính

| Asset | Lớp cha C++ | Vai trò |
|---|---|---|
| `WBP_Shop` | `UUserWidget` | Màn hình Shop chính hiển thị tab, featured items và giá ưu đãi |
| `WBP_ItemShop1` .. `WBP_ItemShop4` | `UShopItemCardWidget` / `UUserWidget` | Thẻ hiển thị vật phẩm/gói theo layout và định giá |
| `WBP_ShowItemToBuyorGift` | `UUserWidget` | Popup xem chi tiết trước khi chọn Mua hoặc Tặng quà |
| `WBP_PopUpGiftSendToFriend` · `WBP_FriendItemShop` | `UUserWidget` | Chọn bạn bè nhận quà & gửi giao dịch `shop_gift` |
| `WBP_PlayerHasItemPopup` · `WBP_BuyFailPopUp` | `UUserWidget` | Thông báo đã sở hữu vật phẩm hoặc lỗi giao dịch |

---
title: "Inbox · Class Diagram"
description: "Class / struct / hàm bên trong các component của tính năng Inbox."
---

> Mức 4 của C4 (https://c4model.com/diagrams/code): phóng to **một component** của C3 thành class/struct/hàm.
> Ở đây vẽ 3 component quan trọng nhất. Class diagram đầy đủ của toàn tính năng nằm ở cuối trang.
> Nguồn: code hiện tại (2026-12-01).

## 4a. Component "UInboxServiceSubsystem" (client)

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
    class UInboxServiceSubsystem {
        -TObjectPtr~UNakamaServiceSubsystem~ NakamaService
        -TArray~FInboxMail~ Mails
        -FInboxSummary Summary
        -TSet~FString~ ClaimsInFlight
        -bool bClaimAllInFlight
        -TSet~FString~ ToastedMailIds
        -int32 PendingRefreshCount
        -int64 ServerTimeOffsetSeconds
        -int64 ExpiringSoonSeconds
        +GetMails() TArray~FInboxMail~
        +FindMail(MailId, OutMail) bool
        +GetUnreadCount() int32
        +GetServerNowUnix() int64
        +GetSecondsUntilExpiry(Mail) int64
        +FormatReceivedAgo(Mail) FText
        +FormatTimeLeft(Mail) FText
        +RefreshInbox()
        +RefreshSummary()
        +MarkRead(MailId)
        +Claim(MailId)
        +ClaimAll()
        +DeleteMails(MailIds)
        +DeleteReadMails()
        -CallRpc(RpcId, Payload, OnSuccess, OnFailure) bool
        -ApplyMailList(Root)
        -ApplySummaryFromResponse(Root)
        -ApplyServerTime(Root)
        -RecomputeLocalFlags(Mail)
        -HandleNotificationList(List)
        -IsChangeAlreadyApplied(Action, MailIds) bool
        -HandleClaimResponse(Root)
        -HandleDeleteResponse(Root)
        -SyncInventoryAfterClaim()
        -MapServerError(Message) EInboxError
        -ParseMail(Object, OutMail) bool
    }
    class InboxNotifyCodes {
        <<constants>>
        GiftReceived = 401
        NewMail = 402
        Changed = 403
    }
    class FInboxMail
    class FInboxSummary
    class FInboxClaimLine
    class EInboxError {
        <<enumeration>>
    }
    class UNakamaServiceSubsystem {
        +RealtimeClientConnectionSuccess
        +OnLoggedOut
    }
    class UShopSubsystem {
        +RefreshServerInventory()
    }
    class USnapshotAdapterSubsystem {
        +LoadSnapshot()
    }

    UInboxServiceSubsystem "1" *-- "0..*" FInboxMail
    UInboxServiceSubsystem *-- FInboxSummary
    UInboxServiceSubsystem ..> FInboxClaimLine
    UInboxServiceSubsystem ..> EInboxError
    UInboxServiceSubsystem ..> InboxNotifyCodes
    UInboxServiceSubsystem --> UNakamaServiceSubsystem
    UInboxServiceSubsystem ..> UShopSubsystem : SyncInventoryAfterClaim
    UInboxServiceSubsystem ..> USnapshotAdapterSubsystem : SyncInventoryAfterClaim
```

## 4b. Component "Claim Engine" (server, `inbox_claim.go`)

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
    class inbox_claim {
        <<module>>
        +claimMails(ctx, nk, userID, mailIDs) InboxClaimResult
        +validateClaimable(mail, now) string
        +reasonToCode(reason) int
        +inventoryStorageWrite(userID, inv, version) StorageWrite
    }
    class claimPlanner {
        -PlayerInventory inv
        -map wallet
        -ClaimLine[] lines
        -bool invChanged
        -string source
        -int64 now
        +apply(mailID, MailAttachment)
        +applyItem(mailID, itemID, qty)
        +addDuplicateCash(mailID, itemID, qty)
    }
    class InboxClaimResult {
        string[] Claimed
        InboxClaimFailure[] Failed
        ClaimLine[] Lines
        map Wallet
    }
    class ClaimLine {
        string MailID
        string ItemID
        int Qty
        string Currency
        bool IsPack
        bool ConvertedToCash
        int64 CashAmount
    }
    class InboxMail {
        +IsClaimable(now) bool
    }
    class PlayerInventory {
        map Items
    }
    class inventory_shop_grant {
        <<module ngoài>>
        +loadPlayerInventory()
        +addItemToInventory()
        +currencyForItem()
    }
    class catalog {
        <<module ngoài>>
        +GetItemDef()
        +GetShopItemDef()
    }
    class inbox_compensation {
        <<module>>
        +duplicateCashFor(itemID) int64
        +isPackItem(itemID) bool
    }
    class NakamaModule {
        <<Nakama>>
        +MultiUpdate(storageWrites, walletUpdates)
        +NotificationsSend()
    }

    inbox_claim ..> InboxMail : đọc + set ClaimedAt
    inbox_claim ..> claimPlanner : tạo
    inbox_claim ..> InboxClaimResult : trả về
    inbox_claim ..> NakamaModule : MultiUpdate, retry 3
    claimPlanner --> PlayerInventory
    claimPlanner "1" *-- "0..*" ClaimLine
    claimPlanner ..> inventory_shop_grant
    claimPlanner ..> catalog : bundle -> contents
    claimPlanner ..> inbox_compensation : đồ trùng -> Cash
    InboxClaimResult *-- ClaimLine
```

## 4c. Component "Mail Sender" + "Broadcast" (server, `inbox_send.go`, `inbox_global.go`)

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
    class inbox_send {
        <<module>>
        +buildMail(draft, cfg, now) InboxMail
        +SendMail(recipientID, draft) mailID, created
        +sendGiftMailAtomic(payer, recipient, draft, cost)
        +sendGiftMailAtomicWithCurrency(payer, recipient, draft, currency, cost, opts)
        +idempotentMailID(key) string
        +sanitizeGiftMessage(raw) string
        +notifyInboxNew()
        +notifyInboxChanged()
        +notifyInboxGiftReceived()
    }
    class inbox_global {
        <<module>>
        +syncGlobalMails(userID)
        +createGlobalMail(draft, startAt, endAt, target, createdBy)
        +revokeGlobalMail(gid)
        +listGlobalMails() cache 30s
    }
    class MailDraft {
        string Type
        MailSender Sender
        MailAttachment[] Attachments
        int64 ExpiresAt
        int64 ExpiresInSec
        string IdempotencyKey
        string GlobalID
    }
    class GiftSendOptions {
        bool EnforceCap
    }
    class InboxMail
    class InboxConfig {
        +expirySecFor(type) int64
        int MaxMails
    }
    class GlobalMail {
        +isLive(now) bool
        +matches(userID, createdAt) bool
    }
    class inboxMeta {
        map Delivered
    }
    class shop_gift {
        <<module ngoài>>
        +rpcShopGift()
        +rpcShopValidateIAP()
    }

    inbox_send ..> MailDraft : nhận
    inbox_send ..> InboxMail : buildMail
    inbox_send ..> InboxConfig : expiry, MaxMails
    inbox_send ..> GiftSendOptions
    inbox_global --> GlobalMail
    inbox_global --> inboxMeta
    inbox_global ..> inbox_send : SendMail key global_gid_userId
    GlobalMail *-- MailDraft
    shop_gift ..> inbox_send : sendGiftMailAtomic
```

## Toàn bộ class diagram

> Nguồn: code hiện tại (2026-12-01) — `Server/Nakama/go-runtime/inbox_*.go`, `shop*.go`; client `Source/PrototypeRacing/.../Online/Inbox/`. Sơ đồ bấm vào để phóng to.

### Client (Unreal)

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
    class UGameInstanceSubsystem
    class UInboxServiceSubsystem {
        -TArray~FInboxMail~ Mails
        -FInboxSummary Summary
        -TSet~FString~ ClaimsInFlight
        -bool bClaimAllInFlight
        +GetMails() TArray~FInboxMail~
        +GetUnreadCount() int32
        +RefreshInbox()
        +RefreshSummary()
        +MarkRead(MailId)
        +Claim(MailId)
        +ClaimAll()
        +DeleteMails(MailIds)
        +DeleteReadMails()
        -HandleNotificationList(List)
        -SyncInventoryAfterClaim()
        +OnInboxUpdated
        +OnSummaryChanged
        +OnClaimSucceeded
        +OnActionFailed
        +OnDeleteBlocked
        +OnGiftReceived
    }
    class FInboxMail {
        FString MailId
        EInboxMailType Type
        EInboxSenderKind SenderKind
        FString SenderId
        FText Title
        FText Body
        FString GiftMessage
        TArray~FInboxAttachment~ Attachments
        int64 ExpiresAt
        int64 ReadAt
        int64 ClaimedAt
        bool bUnread
        bool bClaimable
    }
    class FInboxAttachment {
        FString ItemID
        int32 Quantity
    }
    class FInboxSummary {
        int32 Total
        int32 Unread
        int32 Claimable
        int32 ExpiringSoon
    }
    class FInboxClaimLine {
        FString MailId
        FString ItemID
        int32 Quantity
        FString Currency
        bool bConvertedToCash
        int64 CashAmount
    }
    class EInboxMailType {
        <<enumeration>>
        System
        Gift
        Reward
        Compensation
        Promotion
    }
    class EInboxError {
        <<enumeration>>
    }
    class UNakamaServiceSubsystem {
        +RealtimeClientConnectionSuccess
        +OnLoggedOut
    }
    class USocialCenterSubsystem {
        -UInboxServiceSubsystem InboxService
        -HandleInboxSummaryChanged(Summary)
        -HandleInboxGiftReceived(MailId, SenderName, GiftMessage)
    }
    class UShopSubsystem {
        +RefreshServerInventory()
        shop_gift_check / shop_gift RPC
    }
    class USnapshotAdapterSubsystem {
        +LoadSnapshot()
    }
    class UDebugModule_Inbox

    UGameInstanceSubsystem <|-- UInboxServiceSubsystem
    UGameInstanceSubsystem <|-- USocialCenterSubsystem
    UInboxServiceSubsystem "1" *-- "0..*" FInboxMail
    UInboxServiceSubsystem *-- FInboxSummary
    FInboxMail "1" *-- "0..*" FInboxAttachment
    FInboxMail --> EInboxMailType
    UInboxServiceSubsystem ..> FInboxClaimLine : OnClaimSucceeded
    UInboxServiceSubsystem ..> EInboxError : OnActionFailed
    UInboxServiceSubsystem --> UNakamaServiceSubsystem : RPC + realtime 401/402/403
    UInboxServiceSubsystem ..> UShopSubsystem : sau claim
    UInboxServiceSubsystem ..> USnapshotAdapterSubsystem : sau claim
    USocialCenterSubsystem --> UInboxServiceSubsystem : badge + toast
    UDebugModule_Inbox --> UInboxServiceSubsystem
```

### Server (Nakama Go runtime)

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
    class InboxMail {
        string MailID
        string Type
        MailSender Sender
        MailText Title
        MailText Body
        string Message
        MailAttachment[] Attachments
        MailSource Source
        int64 CreatedAt
        int64 ExpiresAt
        int64 ReadAt
        int64 ClaimedAt
        string GlobalID
        +HasReward() bool
        +IsExpired(now) bool
        +IsClaimable(now) bool
    }
    class MailDraft {
        string Type
        MailSender Sender
        MailAttachment[] Attachments
        int64 ExpiresAt
        int64 ExpiresInSec
        string IdempotencyKey
        string GlobalID
    }
    class MailSender {
        string Kind
        string UserID
        string Name
    }
    class MailText {
        string Key
        map Params
        string Text
    }
    class MailAttachment {
        string ItemID
        int Qty
    }
    class MailSource {
        string Feature
        string RefID
    }
    class GlobalMail {
        string GID
        MailDraft Draft
        int64 StartAt
        int64 EndAt
        GlobalMailTarget Target
        bool Revoked
        +isLive(now) bool
        +matches(userID, createdAt) bool
    }
    class GlobalMailTarget {
        int64 CreatedBefore
        int64 CreatedAfter
        string[] UserIDs
    }
    class inboxMeta {
        map Delivered
    }
    class InboxConfig {
        map ExpirySecByType
        int MaxMails
        int64 ExpiringSoonSec
        +expirySecFor(type) int64
    }
    class claimPlanner {
        PlayerInventory inv
        map wallet
        ClaimLine[] lines
        +apply(mailID, attachment)
        +applyItem(mailID, itemID, qty)
        +addDuplicateCash(mailID, itemID, qty)
    }
    class InboxClaimResult {
        string[] Claimed
        ClaimLine[] Lines
        map Wallet
    }
    class ClaimLine
    class PlayerInventory {
        map Items
    }
    class InboxSendAPI {
        <<inbox_send.go>>
        +SendMail(recipientID, draft)
        +sendGiftMailAtomicWithCurrency(payer, recipient, draft, currency, cost)
        +notifyInboxNew / notifyInboxChanged / notifyInboxGiftReceived
    }
    class InboxRPC {
        <<inbox_rpc.go>>
        inbox_list
        inbox_summary
        inbox_read
        inbox_claim
        inbox_claim_all
        inbox_delete
        inbox_delete_read
    }
    class ShopGift {
        <<shop_gift.go / shop.go>>
        rpcShopGift
        rpcShopGiftCheck
        rpcShopValidateIAP
        resolveGiftRecipient
    }
    class InboxConsole {
        <<inbox_console + inbox_admin>>
        sendMailBulk
        createGlobalMail
        revokeGlobalMail
        writeInboxAudit
    }
    class InboxDebug {
        <<inbox_debug.go>>
    }
    class Catalog {
        <<catalog.go / inbox_compensation.go>>
        GetItemDef
        GetShopItemDef
        duplicateCashFor
    }

    InboxMail *-- MailSender
    InboxMail *-- MailText
    InboxMail "1" *-- "0..*" MailAttachment
    InboxMail *-- MailSource
    MailDraft ..> InboxMail : buildMail
    GlobalMail *-- MailDraft
    GlobalMail *-- GlobalMailTarget
    inboxMeta ..> GlobalMail : Delivered[gid]
    InboxSendAPI ..> MailDraft
    InboxSendAPI ..> InboxConfig : expiry, MaxMails
    InboxRPC ..> InboxSendAPI
    InboxRPC ..> GlobalMail : syncGlobalMails
    InboxRPC ..> claimPlanner : claimMails
    claimPlanner --> PlayerInventory
    claimPlanner ..> Catalog
    claimPlanner ..> ClaimLine
    InboxClaimResult *-- ClaimLine
    ShopGift ..> InboxSendAPI : gift mail + trừ ví
    InboxConsole ..> InboxSendAPI
    InboxConsole ..> GlobalMail
    InboxDebug ..> InboxSendAPI
```

## Blueprint & UI Blueprint chính

| Asset | Lớp cha C++ | Vai trò |
|---|---|---|
| `WBP_Social_Inbox` | `UUserWidget` | Tab hộp thư Inbox trong màn hình Social, kích hoạt đồng bộ và Claim All |
| `WBP_Inbox_Item` | `UUserWidget` | Thẻ hiển thị từng thư (người gửi, hạn nhận, badge chưa đọc/đã nhận) |
| `WBP_ItemShow_Inbox` | `UUserWidget` | Ô hiển thị vật phẩm đính kèm và số lượng/đền bù trùng |
| `WBP_ShowItemInBox` | `UUserWidget` | Popup mở xem chi tiết & xác nhận nhận quà đính kèm (`Login/`) |

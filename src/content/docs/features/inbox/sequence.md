---
title: "Inbox · Sequence Diagram"
description: "Các luồng chính của Inbox: mở Inbox, tặng quà, claim, admin broadcast."
---

> Nguồn: code hiện tại (2026-12-01) — `Server/Nakama/go-runtime/inbox_*.go`, `shop*.go`; client `Source/PrototypeRacing/.../Online/Inbox/`. Sơ đồ bấm vào để phóng to.

## 2a. Đăng nhập / mở Inbox (đồng bộ broadcast lazy)

```mermaid
sequenceDiagram
    autonumber
    participant UI as UI (Social/Gift tab)
    participant SC as USocialCenterSubsystem
    participant IS as UInboxServiceSubsystem
    participant NK as UNakamaServiceSubsystem
    participant RPC as inbox_rpc.go
    participant GL as inbox_global.go
    participant ST as Nakama Storage

    NK-->>IS: RealtimeClientConnectionSuccess
    IS->>NK: Bind NotificationReceived (401/402/403)
    IS->>RPC: inbox_summary
    RPC->>GL: syncGlobalMails(userId)
    GL->>ST: list inbox_global (cache 30s) + read inbox_meta
    loop mỗi broadcast live, chưa delivered, khớp target
        GL->>ST: SendMail (key global_gid_userId, idempotent)
    end
    GL->>ST: write inbox_meta.delivered
    RPC->>ST: loadActiveMails (xoá mail hết hạn)
    RPC-->>IS: summary {total, unread, claimable, expiringSoon}
    IS-->>SC: OnSummaryChanged
    SC-->>UI: RecomputeBadge ("!" trên tab Gift)

    UI->>IS: RefreshInbox()
    IS->>RPC: inbox_list
    RPC->>GL: syncGlobalMails
    RPC-->>IS: mails[] + summary + serverTime
    IS-->>UI: OnInboxUpdated
    UI->>IS: MarkRead(mailId)
    IS->>RPC: inbox_read
```

## 2b. Tặng quà từ Shop (Cash/Clicks) → Inbox người nhận

```mermaid
sequenceDiagram
    autonumber
    participant Sender as Client người gửi (UShopSubsystem)
    participant SG as shop_gift.go
    participant SD as inbox_send.go
    participant NKR as Nakama (MultiUpdate / Notification)
    participant RIS as Client người nhận (UInboxServiceSubsystem)
    participant RSC as USocialCenterSubsystem (người nhận)

    Sender->>SG: shop_gift_check
    SG->>SG: resolveGiftRecipient (friend state 0, không bị block)
    SG->>SG: isGiftAlreadyOwned / hasPendingGiftFor
    SG->>SD: isRecipientInboxFull (countInboxMails)
    SG-->>Sender: ok / lý do
    Sender->>SG: shop_gift
    SG->>SG: shopFinalPrice
    SG->>SD: sendGiftMailAtomicWithCurrency(EnforceCap)
    SD->>SD: buildMail (inbox_config expiry, sanitize message)
    SD->>NKR: MultiUpdate [write inbox mail + wallet payer -price]
    SD->>NKR: notify 401 (toast) + 402 (inbox_new) cho người nhận
    SG-->>Sender: mailId
    NKR-->>RIS: notification 401/402
    RIS->>RIS: RefreshSummary
    RIS-->>RSC: OnGiftReceived(mailId, senderName, message)
    RSC-->>RSC: Toast MailReceived + badge
```

> IAP gift (`shop_validate_iap` với `recipientId`) đi cùng đường `sendGiftMailAtomic` nhưng cost = 0,
> không cap, idempotencyKey = `iap_gift_<transactionId>`.

## 2c. Claim quà (Inventory + Wallet)

```mermaid
sequenceDiagram
    autonumber
    participant UI as UI
    participant IS as UInboxServiceSubsystem
    participant RPC as inbox_rpc.go
    participant CL as inbox_claim.go
    participant CAT as Catalog / Compensation
    participant ST as Nakama Storage + Wallet
    participant SHOP as UShopSubsystem
    participant SNAP as USnapshotAdapterSubsystem

    UI->>IS: Claim(mailId) / ClaimAll()
    IS->>RPC: inbox_claim / inbox_claim_all
    RPC->>CL: claimMails
    loop tối đa 3 lần (conflict version)
        CL->>ST: readMails / loadActiveMails (batch 50)
        CL->>CL: validateClaimable (expired, claimed, no_attachment)
        CL->>ST: loadPlayerInventory
        CL->>CAT: claimPlanner.apply (bundle -> contents, currency, trùng -> duplicateCashFor)
        CL->>ST: MultiUpdate [mail.claimedAt + inventory + wallet changeset]
    end
    CL->>ST: notify 403 (inbox_changed, claimed)
    RPC-->>IS: claimed[], lines[], wallet, summary
    IS-->>UI: OnClaimSucceeded(mailIds, lines)
    IS->>SHOP: RefreshServerInventory()
    IS->>SNAP: LoadSnapshot()
```

## 2d. Admin Console gửi / broadcast / revoke

```mermaid
sequenceDiagram
    autonumber
    actor Admin as Console Admin
    participant CON as inbox_console_api.go - port 7351
    participant CS as inbox_console_store.go
    participant GL as inbox_global.go
    participant SD as inbox_send.go
    participant ST as Nakama Storage

    Admin->>CON: login console + POST send
    CON->>CON: requireConsoleAdmin (ACL)
    CON->>CS: resolveConsoleTargets (id / username / player code)
    CS->>SD: sendMailBulk -> SendMail x N (+ notify 402)
    CON->>CS: writeInboxAudit
    Admin->>CON: POST broadcast
    CON->>GL: createGlobalMail -> write inbox_global
    Note over GL,ST: Không gửi ngay - người chơi nhận khi gọi inbox_summary/list (2a)
    Admin->>CON: POST revoke / end
    CON->>GL: revokeGlobalMail (revoked = true)
    Note over GL,ST: Lần sync sau xoá bản copy chưa claim
```

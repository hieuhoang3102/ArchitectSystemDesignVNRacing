---
title: "Inbox · ERD"
description: "Dữ liệu của tính năng Inbox trong Nakama Storage và quan hệ với các bảng dùng chung."
---

> Nguồn: code hiện tại (2026-12-01) — `Server/Nakama/go-runtime/inbox_*.go`, `shop*.go`; client `Source/PrototypeRacing/.../Online/Inbox/`. Sơ đồ bấm vào để phóng to. Xem thêm [ERD — Dữ liệu tổng thể](/erd/).

Inbox không có bảng SQL riêng: mọi thứ là **Nakama Storage object** (`collection / key / owner`).
Wallet nằm trong `users.wallet`, quan hệ bạn bè/chặn nằm trong bảng `user_edge` của Nakama.

```mermaid
---
config:
  layout: elk
  elk:
    nodePlacementStrategy: BRANDES_KOEPF
    mergeEdges: true
---
erDiagram
    USERS {
        uuid id PK
        string username
        string display_name
        timestamp create_time "dùng cho target CreatedBefore/After"
        json wallet "cash, coin"
    }
    USER_EDGE {
        uuid source_id FK
        uuid destination_id FK
        int state "0 = friend, 3 = blocked"
    }
    INBOX_MAIL {
        string collection "inbox"
        string key PK "mailId (random | hash idempotencyKey | global_gid_userId)"
        uuid owner FK "recipient"
        string type "system|gift|reward|compensation|promotion"
        json sender "kind, userId, name, avatar"
        json title "key+params | text"
        json body "key+params | text"
        string message "lời nhắn gift <=100"
        json attachments "itemId, qty"
        json source "feature, refId"
        string globalId FK "chỉ có ở bản copy broadcast"
        int64 createdAt
        int64 expiresAt
        int64 readAt
        int64 claimedAt
        int priority
    }
    INBOX_META {
        string collection "inbox_meta"
        string key "state"
        uuid owner FK
        json delivered "gid -> deliveredAt (0 = không khớp target)"
    }
    INBOX_GLOBAL {
        string collection "inbox_global"
        string key PK "gid"
        uuid owner "system 0000..."
        json draft "MailDraft"
        int64 startAt
        int64 endAt
        json target "createdBefore, createdAfter, userIds"
        bool revoked
        string createdBy "console admin"
    }
    INBOX_CONFIG {
        string collection "inbox_config"
        string key "config"
        json expirySecByType
        int maxMails "chỉ chặn Gift"
        int64 expiringSoonSec
    }
    INBOX_ADMIN_TEMPLATES {
        string collection "inbox_admin_templates"
        string key PK "template id"
        json draft
    }
    INBOX_ADMIN_AUDIT {
        string collection "inbox_admin_audit"
        string key PK "entry id"
        string admin
        string action
        json details
    }
    INVENTORY {
        string collection "inventory"
        uuid owner FK
        json items "itemId -> qty, acquiredAt, source"
    }
    PURCHASES {
        string collection "purchases"
        string key PK "transactionId"
        uuid owner FK
    }
    ITEM_CATALOG {
        string itemId PK "item_catalog (static)"
        bool stackable
        json tags "rarity -> duplicate cash"
    }
    SHOP_ITEM_DEF {
        string shopItemId PK "shop catalog (static)"
        json contents "bundle -> items"
        int64 price
    }

    USERS ||--o{ INBOX_MAIL : "nhận (owner)"
    USERS |o--o{ INBOX_MAIL : "gửi gift (sender.userId)"
    USERS ||--o| INBOX_META : "theo dõi broadcast đã nhận"
    USERS ||--o{ USER_EDGE : "bạn bè / chặn (điều kiện gift)"
    USERS ||--o| INVENTORY : "sở hữu"
    USERS ||--o{ PURCHASES : "mua IAP"
    INBOX_GLOBAL ||--o{ INBOX_MAIL : "sinh bản copy (globalId)"
    INBOX_GLOBAL }o--o{ INBOX_META : "delivered[gid]"
    INBOX_CONFIG ||--o{ INBOX_MAIL : "expiry mặc định / maxMails"
    INBOX_MAIL }o--o{ ITEM_CATALOG : "attachment itemId"
    INBOX_MAIL }o--o{ SHOP_ITEM_DEF : "attachment shopItemId (bundle/gift)"
    PURCHASES ||--o| INBOX_MAIL : "IAP gift (iap_gift_txId)"
    INBOX_MAIL }o--|| INVENTORY : "claim -> cộng item"
    INBOX_ADMIN_TEMPLATES ||--o{ INBOX_GLOBAL : "dùng để soạn"
    INBOX_ADMIN_AUDIT }o--o{ INBOX_GLOBAL : "ghi log send/broadcast/revoke"
```

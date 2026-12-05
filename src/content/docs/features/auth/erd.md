---
title: "Auth & Session · ERD"
description: "Dữ liệu tài khoản trong bảng users và collection khoá phiên pr_session_lock."
---

> Nguồn: code hiện tại — `auth_hooks.go`, `account_management.go`, `session_lock.go`. Sơ đồ bấm vào để phóng to. Xem thêm [ERD — Dữ liệu tổng thể](/erd/).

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
        string email
        string google_id
        string apple_id
        string facebook_id
        timestamp disable_time "ban -> notify -8"
    }
    PR_SESSION_LOCK {
        string collection "pr_session_lock"
        string key "active"
        uuid owner FK
        string deviceId "vars.pr_device"
        string sessionId "socket hien tai"
        int64 updatedAt "moc grace 60s"
    }

    USERS ||--o| PR_SESSION_LOCK : "khoa phien thiet bi don"
```

- **`pr_session_lock/active`** có `PermissionRead = 0`, `PermissionWrite = 0` (chỉ server đọc/ghi qua CAS tối đa 3 lần thử).
- **`prototype_account_unlink`** cập nhật trực tiếp cột `google_id`, `apple_id`, `facebook_id` trên bảng `users` với điều kiện vẫn còn ít nhất một liên kết mạng xã hội khác khác `NULL`.

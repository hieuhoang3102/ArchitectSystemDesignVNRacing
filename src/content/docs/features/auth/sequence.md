---
title: "Auth & Session · Sequence Diagram"
description: "Luồng đăng nhập Social/Guest, khoá phiên thiết bị (Session Lock), khôi phục phiên trước trận và unlink/xoá tài khoản."
---

> Nguồn: code hiện tại — `SocialAuthSubsystem.cpp`, `NakamaServiceSubsystem.cpp`, `auth_hooks.go`, `session_lock.go`, `session_lifecycle.go`, `account_management.go`. Sơ đồ bấm vào để phóng to.

## 1. Đăng nhập Social / Guest & Session Lock thiết bị đơn

```mermaid
sequenceDiagram
    autonumber
    actor Player as Người chơi
    participant SA as USocialAuthSubsystem
    participant NK as UNakamaServiceSubsystem
    participant HOOK as auth_hooks.go
    participant LOCK as session_lock.go
    participant DB as PostgreSQL + Storage

    Player->>NK: LoginWithSocial(Provider)
    NK->>SA: BeginAuth(Provider)
    SA-->>NK: OnAuthCompleted(FSocialAuthResult Token)
    NK->>HOOK: Authenticate(Token, vars["pr_device"])
    HOOK->>HOOK: stampAuthVars kiểm tra pr_device (10..128 chars)
    HOOK->>DB: Tạo / xác thực user trong bảng users
    HOOK-->>NK: Nakama Session (AuthToken + RefreshToken)
    NK->>LOCK: RPC prototype_session_acquire
    LOCK->>DB: Đọc pr_session_lock/active + StreamUserList
    alt Thiết bị khác đang giữ phiên hoặc còn trong grace 60s
        LOCK-->>NK: granted=false, reason="account_in_use"
        NK-->>Player: OnLoginBlockedAccountInUse
    else Hợp lệ
        LOCK->>DB: CAS ghi deviceId + updatedAt vào pr_session_lock/active
        LOCK-->>NK: granted=true
        NK->>LOCK: Connect Realtime Socket
        LOCK->>LOCK: eventSessionLockStart (đóng socket cũ nếu trùng deviceId)
        NK->>NK: SaveSessionToken (NakamaAuthSlot)
        NK-->>Player: OnAuthSessionValidatedAndReady
    end
```

## 2. Xử lý rớt mạng, Ban (-8), Unlink & Xoá tài khoản

```mermaid
sequenceDiagram
    autonumber
    participant CONN as UConnectionManagerSubsystem
    participant NK as UNakamaServiceSubsystem
    participant LIFE as session_lifecycle.go
    participant LOCK as session_lock.go
    participant ACCT as account_management.go
    participant DB as PostgreSQL

    Note over NK,LIFE: Khi socket ngắt bất ngờ (EventSessionEnd)
    LOCK->>LOCK: Xoá sessionId, bắt đầu grace 60s
    LIFE->>LIFE: Đặt hẹn 10s (multiplayerDisconnectGrace) dọn QM/Lobby
    CONN-->>NK: OnConnectionStateChanged(Reconnecting)
    alt Kết nối lại trong 10s
        NK->>LIFE: RPC prototype_resume_pre_race
        LIFE->>LIFE: cancelMultiplayerDisconnectCleanup
        LIFE-->>NK: context (quick_match | lobby | handoff_loading | none)
    else Hết grace hoặc nhận notification -8 (Banned)
        NK->>NK: ResetLocalAuthState(true) + OnForcedSignOut
    end

    Note over NK,ACCT: Unlink / Delete Account (chỉ chủ phiên đang giữ lock)
    NK->>ACCT: RPC prototype_account_unlink / prototype_account_delete
    ACCT->>LOCK: requireSessionOwner(ctx, userID)
    alt Unlink
        ACCT->>DB: UPDATE users SET <provider>_id = NULL (phải còn >= 1 social ID)
    else Delete
        ACCT->>DB: SessionLogout + AccountDeleteId(cascade)
        NK-->>NK: OnAccountDeleteSuccess + OnLoggedOut
    end
```

---
title: "Auth & Session · Class Diagram"
description: "Class / interface bên trong luồng SocialAuth, NakamaServiceSubsystem, ConnectionManagerSubsystem và Session Lock."
---

> Nguồn: code hiện tại — `Plugins/SocialAuth/`, `Source/PrototypeRacing/Public/BackendSubsystem/Online/`, `Server/Nakama/go-runtime/{auth_hooks,session_lock,session_lifecycle,account_management}.go`. Sơ đồ bấm vào để phóng to.

## Client (Unreal Engine 5 · SocialAuth & Nakama)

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
    class USocialAuthSubsystem {
        +OnAuthCompleted
        +BeginAuth(Provider, Options)
        +BeginAuthSimple(Provider)
        +GetAvailableProviders() TArray~ESocialAuthProvider~
        +IsProviderAvailable(Provider) bool
        +ClearAllCachedCredentials()
        +CheckCredentialState(Provider)
        +GetStableDeviceId() FString
        -RegisterBuiltInProviders()
    }
    class ISocialAuthProvider {
        <<interface>>
        +GetProvider() ESocialAuthProvider
        +IsAvailable() bool
        +RequestToken(Callback)
        +ClearCachedCredential()
        +CheckCredentialState()
    }
    class FGuestAuthProvider
    class FGoogleAuthProvider
    class FAppleAuthProvider
    class FFacebookAuthProvider
    class FGooglePlayGamesAuthProvider
    class FMockAuthProvider
    class FSocialAuthResult {
        +bool bSuccess
        +ESocialAuthProvider Provider
        +ESocialAuthTokenKind TokenKind
        +FString Token
        +FString ProviderUserId
        +ESocialAuthFailure Failure
        +IsSilentFailure() bool
    }
    class UNakamaServiceSubsystem {
        +ValidateOrRestoreSession()
        +LoginByEmail(Email, Password, bCreate)
        +LoginByUserName(Username, Password)
        +LoginWithDeviceID()
        +LoginWithSocial(Provider)
        +LinkSocialAccount(Provider)
        +UnlinkSocialAccount(Provider)
        +CanUnlinkProvider(Provider) bool
        +RequestDeleteAccount()
        +Logout()
        +EnsureSessionFresh()
        +OnAuthSessionValidatedAndReady
        +OnLoginBlockedAccountInUse
        +OnAccountBanned
        +OnForcedSignOut
        +OnAccountLinkSuccess
        +OnAccountUnlinkSuccess
        +OnAccountDeleteSuccess
    }
    class UNakamaAuthSaveGame {
        +FString AuthToken
        +FString RefreshToken
        +FString UserId
        +FString Username
        +FString DisplayName
        +FString PlayerCode
        +ESocialAuthProvider SocialAuthProvider
        +HasValidTokens() bool
    }
    class UConnectionManagerSubsystem {
        -EPreRaceConnectionState ConnectionState
        +GetConnectionState() EPreRaceConnectionState
        +TriggerDisconnect()
        +AbandonPreRaceRooms()
        +OnConnectionLost
        +OnConnectionFatalTimeout
        +OnConnectionStateChanged
    }

    ISocialAuthProvider <|.. FGuestAuthProvider
    ISocialAuthProvider <|.. FGoogleAuthProvider
    ISocialAuthProvider <|.. FAppleAuthProvider
    ISocialAuthProvider <|.. FFacebookAuthProvider
    ISocialAuthProvider <|.. FGooglePlayGamesAuthProvider
    ISocialAuthProvider <|.. FMockAuthProvider
    USocialAuthSubsystem "1" o-- "0..*" ISocialAuthProvider
    USocialAuthSubsystem ..> FSocialAuthResult
    UNakamaServiceSubsystem --> USocialAuthSubsystem : LoginWithSocial / LinkSocialAccount
    UNakamaServiceSubsystem --> UNakamaAuthSaveGame : NakamaAuthSlot
    UConnectionManagerSubsystem --> UNakamaServiceSubsystem : RealtimeDisconnected / Error
```

## Server (Nakama Go runtime · Auth Hooks, Session Lock & Account)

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
    class auth_hooks {
        <<module>>
        +registerAuthHooks(initializer)
        -beforeAuthenticateDevice()
        -afterAuthenticateDevice()
        -beforeAuthenticateEmail()
        -afterAuthenticateEmail()
        -beforeAuthenticateGoogle()
        -beforeAuthenticateApple()
        -beforeAuthenticateFacebook()
        -beforeAuthenticateCustom()
        -stampAuthVars(vars)
    }
    class loginRateLimiter {
        -time.Duration window
        -int maxPerKey
        -int maxPerIP
        +allow(key, ip) bool
        +hit(counters, key, limit, now) bool
        +reset(key)
    }
    class session_lock {
        <<module>>
        +registerSessionLock(initializer, nk)
        +rpcSessionAcquire(payload)
        +rpcSessionRelease(payload)
        +acquireSessionLock(userID, deviceID) bool
        +requireSessionOwner(ctx, nk, userID)
        -eventSessionLockStart(evt)
        -eventSessionLockEnd(evt)
    }
    class sessionLock {
        +string DeviceID
        +string SessionID
        +int64 UpdatedAt
    }
    class session_lifecycle {
        <<module>>
        +registerMultiplayerSessionEnd(initializer, nk)
        +rpcResumePreRace(payload)
        -scheduleMultiplayerDisconnectCleanup(userID)
        -cancelMultiplayerDisconnectCleanup(userID)
    }
    class account_management {
        <<module>>
        +registerAccountManagementRPCs(initializer)
        +rpcAccountDelete(payload)
        +rpcAccountUnlink(payload)
    }

    auth_hooks --> loginRateLimiter : 10 key / 30 IP per 15m
    session_lock --> sessionLock : pr_session_lock/active
    account_management ..> session_lock : requireSessionOwner
    session_lifecycle ..> session_lock : EventSessionStart / End
```

## Blueprint & UI Blueprint chính

| Asset | Lớp cha / Nguồn | Vai trò |
|---|---|---|
| `WBP_Login` (`Auth` / `Login` / `ProfileAndLogin`) | `UUserWidget` | Màn hình đăng nhập Guest / Email / Google / Apple / Facebook |
| `WBP_UI_Profile_Link_UnLink` | `UUserWidget` | Liên kết hoặc gỡ liên kết nhà cung cấp tài khoản mạng xã hội |
| `WBP_LogOut` | `UUserWidget` | Xác nhận đăng xuất và thu hồi `Session Lock` |

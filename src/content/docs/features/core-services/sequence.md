---
title: "Core Services & Event Bus · Sequence Diagram"
description: "Luồng nạp DataTable sau khi mount chunk CDN, phát sự kiện qua EventLoggerSubsystem và khởi động server Nakama."
---

> Nguồn: code hiện tại — `RacingCarGameInstance.cpp`, `EventLoggerSubsystem.cpp`, `PrototypeInputValidator.cpp`, `ControlledRandomness.cpp`, `main.go`, `legacy_compat.go`. Sơ đồ bấm vào để phóng to.

```mermaid
sequenceDiagram
    autonumber
    participant GI as URacingCarGameInstance
    participant CHUNK as UChunkDownloaderSubsystem
    participant BOOT as UBootFlowCoordinator
    participant EVT as UEventLoggerSubsystem
    participant BP as UBattlePassSubsystem
    participant NK as main.go / legacy_compat.go

    Note over GI,NK: 1. Server startup & seed tester accounts (Go runtime)
    NK->>NK: InitModule -> schema qm_* + leaderboard + RPCs + StartOutboxRelay(100ms)
    opt PR_SEED_TESTER_ACCOUNTS = true
        NK->>NK: seedTesterEmailAccounts (13 email + kết bạn 2 chiều)
    end

    Note over GI,BOOT: 2. Nạp DataTable an toàn sau CDN chunk mount
    GI->>GI: Init() -> InitializeGameplayDataTables() (giữ hard-ref DT_Themes)
    CHUNK-->>GI: OnPostMountComplete
    GI->>GI: ResolveChunkedAssetReferences (LoadSynchronous soft ptrs)
    GI->>GI: Chạy 11 one-shot init guards + SyncDefinitionsFromTable
    GI->>BOOT: NotifyGameplayInitAggregate(bAggregateReady)

    Note over EVT,BP: 3. Event Bus nội bộ (GameThread, re-entrant safe)
    EVT->>EVT: RecordEvent (gán EventId + TimestampUtc, giữ tối đa 256 sự kiện)
    EVT-->>BP: OnGameplayEventLoggedNative / OnGameplayEventLogged
```

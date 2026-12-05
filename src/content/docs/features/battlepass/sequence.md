---
title: "Battle Pass · Sequence Diagram"
description: "Luồng ghi nhận XP khi hoàn thành chặng đua (idempotent theo raceId.7), claim tầng thưởng và kích hoạt Premium."
---

> Nguồn: code hiện tại — `BattlePassSubsystem.cpp`, `battlepass.go`, `battlepass_race.go`, `battlepass_rpc.go`. Sơ đồ bấm vào để phóng to.

```mermaid
sequenceDiagram
    autonumber
    participant EVT as UEventLoggerSubsystem
    participant BP as UBattlePassSubsystem
    participant RACE as battlepass_race.go
    participant RPC as battlepass_rpc.go
    participant DB as PostgreSQL (Storage + Wallet)

    Note over EVT,DB: 1. Hoàn thành chặng đua -> cộng XP có trần tuần & chống trùng raceId
    EVT-->>BP: OnGameplayEventLogged(RaceCompleted)
    BP->>BP: Đưa vào hàng đợi FPendingRaceReport (retry 2s/10s)
    BP->>RACE: RPC prototype_battlepass_report_race_complete
    RACE->>DB: Kiểm tra receipt vnracing_battlepass_race_rewards/<raceId>.7
    alt Đã có receipt trùng khớp
        RACE-->>BP: alreadyProcessed=true
    else Chưa xử lý
        RACE->>DB: Đọc nakama_battlepass + bp_levelup_methods (method 7) + progress
        RACE->>RACE: Reset WeeklyEarnedXP nếu sang tuần mới, giới hạn theo WeeklyXPCap
        RACE->>DB: MultiUpdate [progress/<seasonId> + race_rewards/<raceId>.7] (5 retries)
        RACE-->>BP: {success, expGranted, currentXp, currentLevel, weeklyEarnedXp}
        BP-->>EVT: OnRaceXPGranted / OnBattlePassStateUpdated
    end

    Note over BP,DB: 2. Claim thưởng Free / Premium & Mua Premium
    BP->>RPC: RPC prototype_battlepass_claim_reward / claim_all
    RPC->>DB: Kiểm tra HasPremium, CurrentXp >= CumulativeXp, chưa claimed
    RPC->>DB: Ghi ClaimedTiers + UpdateWallet (nếu reward_type = "currency")
    RPC-->>BP: BattlePassClaimResponse
    BP->>RPC: RPC prototype_battlepass_buy_premium (client gửi store_platform="mock")
    RPC->>DB: ActivateBattlePassPremium (set hasPremium=true)
```

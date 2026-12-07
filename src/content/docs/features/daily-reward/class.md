---
title: "Daily Reward · Class Diagram"
description: "Class / struct bên trong UDailyRewardSubsystem, DailyRewardTypes.h và daily_reward.go."
---

> Nguồn: code hiện tại — `DailyRewardSubsystem.h`, `DailyRewardTypes.h`, `Server/Nakama/go-runtime/daily_reward.go`. Sơ đồ bấm vào để phóng to.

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
    class UDailyRewardSubsystem {
        -FDailyRewardRuntimeInfo CachedRuntimeInfo
        +LoadDailyRewardConfigFromDataTables()
        +RequestDailyRewardInfo()
        +RequestClaimTodayReward()
        +RequestReclaimPastReward(Day)
        +SyncWalletBalancesToProfile(Cash, Coin)
        +GetDayState(Day) EDailyRewardDayState
        +GetReclaimCostForDay(DayIndex) int64
        +DispatchGrantReward(RewardEntry)
        +OnDailyRewardInfoUpdated
        +OnDailyRewardClaimCompleted
    }
    class FDailyRewardRuntimeInfo {
        +FString ActiveCycleID
        +int32 MaxDays
        +int32 CurrentLoginDay
        +bool bCanClaimToday
        +int32 FreeClaimDay
        +TArray~int32~ ClaimedDays
        +int32 ReclaimCount
        +int64 BaseReclaimCost
        +int64 NextReclaimCost
        +int64 WalletCash
        +int64 WalletCoin
    }
    class UProfileManagerSubsystem {
        +EarnCurrency(Amount, Type)
        +UnlockCosmeticItem(Type, ItemId)
    }
    class UInventoryManager {
        +AddItem(ItemId, Qty, Source)
    }
    class daily_reward_go {
        <<daily_reward.go>>
        +registerDailyRewardRPCs()
        +rpcGetDailyRewardInfo()
        +rpcClaimDailyReward()
        +rpcReclaimDailyReward()
        +rpcDebugDailyReward()
        -getDailyRewardContext(userID)
        -grantDailyRewardItem(userID, reward)
    }
    class DailyRewardCycle {
        +string CycleID
        +string StartDate
        +string EndDate
        +int MaxLoginDay
        +int64 BaseReclaimCost
        +string ReclaimCurrency
        +DailyRewardEntry[] Rewards
    }
    class DailyRewardDashboard {
        <<Tools/DailyRewardDashboard/server.js>>
        +validateCycleRules()
        +GET /api/cycle/pull
        +POST /api/cycle/publish
        +POST /api/catalog/sync
        +mergeWithLocalCycles()
    }
    class PlayerDailyRewardProgress {
        +string CycleID
        +int[] ClaimedDays
        +int[] ReclaimedDays
        +int ReclaimCount
        +string LastClaimDate
        +int VirtualDayOffset
    }

    UDailyRewardSubsystem *-- FDailyRewardRuntimeInfo
    UDailyRewardSubsystem ..> UProfileManagerSubsystem : SyncWallet / Cosmetic
    UDailyRewardSubsystem ..> UInventoryManager : HandleGrantItem
    UDailyRewardSubsystem --> daily_reward_go : RPC prototype_*_daily_reward
    DailyRewardDashboard --> DailyRewardCycle : validate & publish
    DailyRewardDashboard ..> daily_reward_go : healthcheck / pull / publish
    daily_reward_go --> DailyRewardCycle : daily_reward_config
    daily_reward_go --> PlayerDailyRewardProgress : daily_reward_progress
```

## Blueprint & UI Blueprint chính

| Asset | Lớp cha C++ | Vai trò |
|---|---|---|
| `WBP_DailyReward_Main` | `UUserWidget` | Màn hình chính hiển thị chu kỳ điểm danh hàng ngày |
| `WBP_DailyRewardCard` · `WBP_DailyRewardCard_Day7` | `UUserWidget` | Ô phần thưởng từng ngày thường và mốc đặc biệt ngày 7 |
| `WBP_DailyRewardButton` | `UUserWidget` | Nút nhận / bù thưởng tương tác trên từng ô ngày |
| `WBP_ConfirmReclaimPopup` · `WBP_DailyReward_ClaimSuccessPopup` | `UUserWidget` | Popup xác nhận tiêu tiền bù ngày (reclaim) và báo nhận thành công |

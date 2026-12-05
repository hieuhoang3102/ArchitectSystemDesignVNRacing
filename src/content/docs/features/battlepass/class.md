---
title: "Battle Pass · Class Diagram"
description: "Class / widget bên trong UBattlePassSubsystem, UI Battle Pass và các module Go battlepass*.go."
---

> Nguồn: code hiện tại — `Source/PrototypeRacing/Public/BattlePass/`, `Server/Nakama/go-runtime/{battlepass,battlepass_race,battlepass_rpc}.go`. Sơ đồ bấm vào để phóng to.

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
    class UBattlePassScreenWidget {
        +RefreshData()
        +OnBattlePassDataUpdated
        +OnRewardClaimed
        +OnClaimAll
        +OnBattlePassError
    }
    class UBattlePassTierWidget {
        +SetupTier(Level)
        +RefreshTierState()
        +RequestClaimFree()
        +RequestClaimPremium()
    }
    class UBattlePassSubsystem {
        -FBattlePassProgress Progress
        +FetchBattlePassState()
        +ClaimReward(Level, Track)
        +ClaimAllRewards()
        +PurchasePremium()
        +RetryPendingRaceReports()
        +GetRewardState(Level, Track) ERewardClaimState
        +GetClaimableCount() int32
        +OnBattlePassStateUpdated
        +OnRewardClaimedSuccess
        +OnClaimAllSuccess
        +OnRaceXPGranted
    }
    class FBattlePassProgress {
        +FString SeasonId
        +EBattlePassSeasonPhase Phase
        +int32 CurrentXp
        +int32 CurrentLevel
        +bool bHasPremium
        +int32 WeeklyEarnedXp
        +int32 WeeklyXpCap
        +TArray~FString~ ClaimedTiers
    }
    class UEventLoggerSubsystem {
        +OnGameplayEventLogged
    }
    class battlepass_rpc {
        <<battlepass.go / battlepass_rpc.go>>
        +rpcGetBattlePassProgress()
        +rpcClaimBattlePassReward()
        +rpcClaimAllBattlePassRewards()
        +rpcBuyBattlePassPremium()
        +rpcCheatAddBattlePassXP()
        +rpcCheatResetBattlePassProgress()
        +ActivateBattlePassPremium()
        +AddBattlePassXPByMethod()
    }
    class battlepass_race {
        <<battlepass_race.go>>
        +rpcReportBattlePassRaceComplete()
        +settleBattlePassRaceCompletion()
    }
    class wallet_go {
        <<wallet.go>>
        +UpdateWallet()
    }

    UBattlePassScreenWidget "1" *-- "0..*" UBattlePassTierWidget
    UBattlePassScreenWidget --> UBattlePassSubsystem
    UBattlePassTierWidget --> UBattlePassSubsystem
    UBattlePassSubsystem *-- FBattlePassProgress
    UBattlePassSubsystem <-- UEventLoggerSubsystem : RaceCompleted
    UBattlePassSubsystem --> battlepass_rpc : RPC prototype_battlepass_*
    UBattlePassSubsystem --> battlepass_race : RPC prototype_battlepass_report_race_complete
    battlepass_rpc ..> wallet_go : grantBattlePassReward (currency)
```

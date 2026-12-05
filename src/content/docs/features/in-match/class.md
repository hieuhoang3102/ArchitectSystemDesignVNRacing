---
title: "In-Match & Progression · Class Diagram"
description: "Class / component bên trong RaceMode, SimpleCarPhysics (Drift/NOS/Airborne/AI), SkillCombo, Setting và Progression/VN Tour."
---

> Nguồn: code hiện tại — `RacingCarGameMode.h`, `RaceGameState.h`, `RacingCarController.h`, `RaceMode/`, `SimulatePhysicsCarWithCustom.h`, `Plugins/SimpleCarPhysics/`, `SkillSystem/`, `RampZone.h`, `AISystem/`, `SettingSystem/`, `ProgressionSystem/`, `BackendSubsystem/Progression/`. Sơ đồ bấm vào để phóng to.

## Gameplay, Vật lý xe, NOS / SkillCombo & AI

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
    class ARacingCarGameMode {
        +InitGame(Options)
        +PostInitializeComponents()
        +PreLogin(Credentials)
        +PostLogin(NewPlayer)
        +SpawnPlayerCar(Controller, SeatIndex)
        +CheckAndReleaseLoadingGate()
        +Logout(Exiting)
    }
    class ARaceGameState {
        +int32 TotalCarCount
        +TArray~ASimulatePhysicsCar*~ CarsList
        +IsReadyForTheRace() bool
    }
    class ARacingCarController {
        +FString VehicleId
        +FString MatchPlayerId
        +int32 PlayerIndex
        +OnPossess(InPawn)
        +HandleCheckpointPassedCallToClient()
        +HandleRaceEndedCallToClient()
    }
    class ARaceTrackManager {
        +ERaceModeState RaceModeState
        +SetupAICar(PlayerStarts)
        +StartRace()
        +HandleVehicleDetectedAtCheckpoint(Car, Checkpoint)
        +MarkFinished(Car, State)
        +EndRace()
        +OnCheckpointPassed
        +OnLapCompleted
        +OnRankingUpdated
        +OnRaceEnded
    }
    class ASimulatePhysicsCar {
        +UpdatePhysicsCore()
        +DriftMode()
        +BoostNitro()
        +ReceiveBoostNitro(Amount)
        +ReceiveBoostNitroFromComboNos()
        +TriggerAllowFlying()
        +AutoDrive(DeltaTime)
        +OnVehicleSkillReported
        +OnHeavyCollision
        +OnNitroFxOnCarTriggered
    }
    class ASimulatePhysicsCarWithCustom {
        +USkillComboComponent SkillComboComponent
        +FString ReplicatedConfigJson
        +SetCarConfiguration(ConfigJson)
    }
    class USkillComboComponent {
        +ConsumeResolvedComboBonusNos() float
        +OnGlobalComboUpdated
        +OnSpeedUpCurrentUIPhase
    }
    class ANosPickUpItem {
        +OnOverlapBegin()
        +ResetPickedUp()
    }
    class ARampZone {
        +bool bIsHighPlatform
        +CalculateBoostMultiplier(Car) float
    }
    class UAIManagerSubsystem {
        +float TargetTicksPerSecond
        +SetFreezeAiCar(bFreeze)
    }
    class UAIDecisionComponent {
        +EAIDecisionState DecisionState
        +bool bShouldUseNOS
    }
    class UCarSettingSubsystem {
        +GetVolumeConfig()
        +GetPlayerControl()
        +GetGraphicSetting()
    }

    ARacingCarGameMode --> ARaceGameState : AddCarIntoList
    ARacingCarGameMode --> ARaceTrackManager : loading gate / AI setup
    ARacingCarGameMode ..> ASimulatePhysicsCarWithCustom : SpawnPlayerCar
    ARaceTrackManager ..> ARacingCarController : Client RPC events
    ASimulatePhysicsCar <|-- ASimulatePhysicsCarWithCustom
    ASimulatePhysicsCarWithCustom *-- USkillComboComponent
    ASimulatePhysicsCar <-- ANosPickUpItem : ReceiveBoostNitro
    ASimulatePhysicsCar <-- ARampZone : TriggerAllowFlying / OnRampBoost
    UAIManagerSubsystem ..> ASimulatePhysicsCar : AutoDrive (1 AI per frame)
    ASimulatePhysicsCar *-- UAIDecisionComponent
    ASimulatePhysicsCar ..> UCarSettingSubsystem : Control / DriftMode
```

## Progression, VN Tour, FanService, RewardCenter & Tutorial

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
    class UProgressionCenterSubsystem {
        +SetupRaceData()
        +TravelToCurrentRace()
        +InRaceHandlerStartCheckFanServiceProgress()
        +HandleRaceCompleted()
        +GrantMultiplayerRaceReward(Rank, State)
    }
    class UProgressionSubsystem {
        +RecordRaceResult()
        +ProcessCurrentCityGoals()
        +CheckCityGoalsAndUnlockNextCity()
        +ApplyFromSnapshot(Snapshot)
    }
    class UFanServiceSubsystem {
        +StartProgressCheck()
        +InitPlayerForProgressCheck()
        +HandleCollision()
    }
    class URewardCenterSubsystem {
        +CalculatePostRaceItemReward()
        +CalculatePostRaceCashReward()
        +DistributeRewards()
        +GrantPostRaceReward()
    }
    class URaceSessionSubsystem {
        +int32 TrackId
        +int32 FuelTicks
        +BeginRace()
    }
    class UMatchConfigSubsystem {
        +GetMatchConfig() FMatchConfig
    }
    class UGameAnalyticsSubsystem {
        +RecordRaceStart()
        +RecordRaceComplete()
        +RecordRaceFail()
    }
    class UTutorialManagerSubsystem {
        +TriggerOnCheckpointPassed()
        +LockAllControls()
    }

    UProgressionCenterSubsystem --> UProgressionSubsystem
    UProgressionCenterSubsystem --> UFanServiceSubsystem
    UProgressionCenterSubsystem --> URewardCenterSubsystem
    UProgressionCenterSubsystem --> URaceSessionSubsystem
    UProgressionCenterSubsystem --> UMatchConfigSubsystem
    UProgressionCenterSubsystem --> UGameAnalyticsSubsystem
    ARaceTrackManager ..> UTutorialManagerSubsystem : Checkpoint trigger
```

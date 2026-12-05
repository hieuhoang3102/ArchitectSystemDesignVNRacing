---
title: "Core Services & Event Bus · Class Diagram"
description: "Class / helper lõi của URacingCarGameInstance, UEventLoggerSubsystem, UNakamaNetworkSubsystem, UPrototypeInputValidator, FControlledRandomness và UVehicleFactory."
---

> Nguồn: code hiện tại — `RacingCarGameInstance.h`, `EventLoggerSubsystem.h`, `NakamaNetworkSubsystem.h`, `Validation/`, `ControlledRandomness.h`, `VehicleFactory.h`, `CustomChaosWheeledVehicle.h`, `legacy_compat.go`, `main.go`. Sơ đồ bấm vào để phóng to.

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
    class URacingCarGameInstance {
        +FProgressionDataTable ProgressionDataTable
        +TSoftObjectPtr~UDataTable~ ProgressionCityDataTableSoft
        +TObjectPtr~UDataTable~ ThemeDataTable
        +ResolveChunkedAssetReferences()
        +InitializeGameplayDataTables()
        +AreGameplayDataTablesFullyInitialized() bool
        +OnChunkedDataTablesReady()
    }
    class UEventLoggerSubsystem {
        -int32 HistoryLimit
        -TArray~FGameplayEvent~ RecentEvents
        +RecordEvent(Event) bool
        +LogEvent(Type, Amount, ValueMode, Source) bool
        +GetRecentEvents(Type) TArray~FGameplayEvent~
        +ClearHistory()
        +OnGameplayEventLogged
        +OnGameplayEventLoggedNative
    }
    class UNakamaNetworkSubsystem {
        +BroadcastBackendState(State, Message, ErrorReason)
        +ServerConfirmReward(JsonData)
        +OnBackendStateChanged
        +OnRewardReceived
    }
    class UPrototypeInputValidator {
        <<BlueprintFunctionLibrary>>
        +SanitizePlayerDisplayName(Raw)$ FString
        +CountUnicodeCharacters(Text)$ int32
        +ContainsEmojiOrSymbols(Text)$ bool
        +ContainsPersonalInfo(Text)$ bool
        +ContainsForbiddenWords(Text, Banned)$ bool
        +ValidatePlayerDisplayName(Name, Banned)$ FPrototypeInputValidationResult
        +StripVietnameseDiacritics(Text)$ FString
    }
    class FControlledRandomness {
        <<static utility>>
        +Initialize(Items)$
        +PickByLowestMark(Candidates, OutItem)$
        +PushMarkForward(Item, Feedback, Scale)$
        +UpdateDistribution(Items)$
        +InitializePerTypeRarityGroup()$
        +EstimatePickRatePercent()$
    }
    class UVehicleFactory {
        +CreateRacingCar()$ ASimulatePhysicsCarWithCustom
        +CreateCustomizableCar()$ ACustomizableCar
    }
    class UCustomChaosWheeledVehicle {
        +SetRearWheelSpecifications(Spec)
        +SetFrontWheelSpecifications(Spec)
        +SetVehicleMass(Mass)
        +OnChangeFrontWheelSuccess
        +OnChangeRearWheelSuccess
        +OnChangeSuccess
    }
    class nakama_core_go {
        <<main.go / legacy_compat.go>>
        +InitModule()
        +seedTesterEmailAccounts()
        +allowLegacyClients() bool
        +isLegacySession() bool
    }

    URacingCarGameInstance ..> UVehicleFactory : DataTables & chunk mount
    URacingCarGameInstance ..> UEventLoggerSubsystem : session lifecycle
    UEventLoggerSubsystem ..> UNakamaNetworkSubsystem : state sync
    UVehicleFactory ..> UCustomChaosWheeledVehicle : spawns physics/custom car
    UPrototypeInputValidator ..> nakama_core_go : clean display_name
```

## Blueprint & UI Blueprint chính

| Asset | Lớp cha C++ | Vai trò |
|---|---|---|
| `BP_VehicleGameInstance` | `URacingCarGameInstance` | GameInstance chính bật DataTable sau khi mount CDN và giữ các Subsystem |
| `UILB` | `UBlueprintFunctionLibrary` | Thư viện hàm UI dùng chung cho các Widget Blueprint toàn game |
| `BPI_Touchable` | `UInterface` | Blueprint Interface chuẩn hóa tương tác chạm trên màn hình |

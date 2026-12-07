---
title: "Debug & TrackTest · Class Diagram"
description: "Class bên trong DebugSystem (14 UDebugModule_*, UDebugToolsSubsystem, UCarProfileSubsystem, UDataExportManager) và TrackTestSystem."
---

> Nguồn: code hiện tại — `Source/PrototypeRacing/Public/DebugSystem/`, `TrackTestSystem/`, `DebugCheatSubsystem.h`, `Tool/CollisionSplineTool.h`. Sơ đồ bấm vào để phóng to.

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
    class UDebugToolsSubsystem {
        +RegisterModule(Module)
        +GetCategories() TArray~FName~
        +ExecuteEntry(Category, EntryId, Value, Key, Toggle)
        +IsVehicleDebugApplyBlocked() bool
    }
    class UDebugModuleBase {
        <<abstract>>
        +GetCategoryName() FName
        +GetEntries() TArray~FDebugEntry~
        +ExecuteEntry()
    }
    class UDebugGestureSubsystem {
        -int32 RequiredTouchCount
        -int32 RequiredGestureCount
        +ReportTouch()
    }
    class UDebugPanelWidget {
        +BP_OnRefreshFromRegistry()
        +BP_OnPopulateCategory()
    }
    class UDebugCheatSubsystem {
        +ConfirmAll()
        +RevertAll()
        +ExportLogToTXT()
    }
    class UCarProfileSubsystem {
        +ApplyProfileToCar()
        +GetCurrentProfileFloatValueByFieldName()
    }
    class UDriveModeDebugSubsystem {
        +EDebugBasicRacingMode Mode
        +OnOpenDriveModeOverlay
    }
    class ADriveModeDebugActor
    class URaceDataCollector {
        +RecordSectionCrossing()
        +RecordLapComplete()
        +FinalizeRun()
    }
    class UDataExportManager {
        +ExportToCSV(Mode, Results, Scope)
        +ExportToGoogleSheets(ScriptURL, Results)
    }
    class ATrackTestGameMode {
        +ETrackTestMode CurrentTestMode
        +StartBatchSimulation(Count)
    }
    class ATrackTestPlayerController {
        +ToggleDriveMode()
    }
    class UBatchSimulationManager {
        -EBatchSimState State
        +Tick(DeltaTime)
        +OnBatchProgressUpdated
        +OnBatchCompleted
    }
    class UMistakeDetector {
        +OnNewMistakeRecorded
        -DetectTrackBoundaryViolation()
        -DetectLossOfControl()
        -DetectWallBarrierContact()
    }
    class ACollisionSplineTool {
        +USplineComponent SplineComponent
    }

    UDebugGestureSubsystem ..> UDebugToolsSubsystem : 3 fingers x2
    UDebugToolsSubsystem "1" o-- "14" UDebugModuleBase : auto-discovers UDebugModule_*
    UDebugToolsSubsystem --> UDebugPanelWidget : WBP_DebugPanel
    UDebugToolsSubsystem ..> UCarProfileSubsystem : via UDebugPresetManager
    UDebugToolsSubsystem ..> UDriveModeDebugSubsystem
    UDriveModeDebugSubsystem ..> ADriveModeDebugActor
    ATrackTestGameMode --> UBatchSimulationManager
    ATrackTestGameMode --> UDataExportManager
    ATrackTestGameMode --> ATrackTestPlayerController
    ATrackTestGameMode "1" o-- "0..*" URaceDataCollector
    URaceDataCollector <-- UMistakeDetector : OnNewMistakeRecorded
    UMistakeDetector ..> ACollisionSplineTool : BoundaryLeft / Right
```

- **14 `UDebugModule_*` đang hoạt động:** `Camera`, `Cheat`, `DailyReward`, `Inbox`, `Overlay`, `PendingFriend`, `Progression`, `ShopInventory`, `SkillCombo`, `TestMaps`, `TrackLogic`, `Tutorial`, `UIElementExample`, `Vehicle` *(hai module `Gameplay` và `Rendering` đang được comment out; `DebugStatsHUD.h/.cpp` hiện đang trống 0 byte).*

## Blueprint & UI Blueprint chính

| Asset | Lớp cha C++ | Vai trò |
|---|---|---|
| `WBP_DebugPanel` · `WBP_DebugStatsOverlay` | `UDebugPanelWidget` / `UStateOverlayWidget` | Giao diện Debug 3 ngón và overlay thông số realtime |
| `GM_DebugDriveMode` · `BP_DebugDriveModeController` · `BP_Wall` | `AGameModeBase` / `ADriveModeDebugActor` | Màn test StraightLine/Drift/NOS và tường va chạm đón đầu xe |
| `GM_TrackTestPerformace` · `BP_TrackTestController` · `BP_TrackTestCheckPoint` | `ATrackTestGameMode` / `ATrackTestPlayerController` / `ARaceCheckpoint` | Môi trường TrackTest chạy batch N lượt & xuất CSV |
| `BP_SplineTool_Collision` · `BP_PerfCheat` | `ACollisionSplineTool` / `UCheatManager` | Sinh biên tường spline bắt lỗi & bộ cheat đo hiệu năng |

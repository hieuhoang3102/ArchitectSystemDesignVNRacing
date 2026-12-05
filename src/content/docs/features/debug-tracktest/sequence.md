---
title: "Debug & TrackTest · Sequence Diagram"
description: "Luồng mở Debug Panel bằng cử chỉ 3 ngón, chạy Batch Simulation trên TrackTestGameMode, bắt lỗi 20Hz và xuất CSV / Google Sheets."
---

> Nguồn: code hiện tại — `DebugGestureSubsystem.cpp`, `DebugToolsSubsystem.cpp`, `TrackTestGameMode.cpp`, `BatchSimulationManager.cpp`, `MistakeDetector.cpp`, `DataExportManager.cpp`. Sơ đồ bấm vào để phóng to.

```mermaid
sequenceDiagram
    autonumber
    actor QA as Dev / QA
    participant GEST as UDebugGestureSubsystem
    participant DBG as UDebugToolsSubsystem
    participant GM as ATrackTestGameMode
    participant BATCH as UBatchSimulationManager
    participant DET as UMistakeDetector (20Hz)
    participant COL as URaceDataCollector
    participant EXP as UDataExportManager

    Note over QA,DBG: 1. Mở Debug Panel in-game (!UE_BUILD_SHIPPING)
    QA->>GEST: Chạm 3 ngón tay 2 lần trong 1.0s (khi không đang Running)
    GEST->>DBG: RequestToggleDebugPanel() -> mở WBP_DebugPanel
    QA->>DBG: ExecuteEntry(Category, EntryId) (chặn Vehicle khi đang đua RacingCarGameMode)

    Note over QA,EXP: 2. Chạy Batch Simulation & xuất dữ liệu TrackTest
    QA->>GM: StartBatchSimulation(Count)
    loop Mỗi lượt chạy (Idle -> StartRun -> Racing -> CollectResults)
        GM->>BATCH: Tick(DeltaTime) (kiểm tra FStuckCarTracker 10s < 50 cm/s)
        DET->>DET: Quét BoundaryLeft/Right, LossOfControl, WallContact mỗi 0.05s
        DET-->>COL: OnNewMistakeRecorded
        BATCH->>COL: FinalizeRun()
    end
    BATCH-->>GM: OnBatchCompleted
    GM->>EXP: ExportToCSV (RaceExport/TestRun_*.csv)
    opt Đẩy báo cáo lên Google Sheets
        QA->>EXP: ExportToGoogleSheets(ScriptURL, Results) -> HTTP POST JSON
    end
```

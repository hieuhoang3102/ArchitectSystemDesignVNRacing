---
title: "Tutorial & FTUE · Sequence Diagram"
description: "Luồng chạy Scripted Tutorial theo bước, mở khoá bước bằng TriggerCondition_CheckpointPassed và pool Tooltip tối đa 3 widget."
---

> Nguồn: code hiện tại — `TutorialManagerSubsystem.cpp`, `ScriptTutorialWidget.cpp`, `TooltipTutorialWidget.cpp`, `TriggerCondition_CheckpointPassed.cpp`. Sơ đồ bấm vào để phóng to.

```mermaid
sequenceDiagram
    autonumber
    actor Player as Người chơi
    participant TM as ARaceTrackManager
    participant TUT as UTutorialManagerSubsystem
    participant SW as UScriptTutorialWidget
    participant TW as UTooltipTutorialWidget (Pool 3)
    participant SAVE as UTutorialSaveGame

    Note over TUT,SAVE: 1. Khởi tạo & Scripted Tutorial theo bước
    TUT->>SAVE: LoadTutorialProgress (slot "Tutorial")
    TUT->>TUT: CheckAndTriggerTutorial(ETutorialID)
    TUT->>SW: StartTutorial -> PerformCurrentStep()
    SW->>SW: ApplySlowMotion(TimeDelation), khoá input trừ HighlightedControl
    alt Bước tự đóng (AutoDismissTime > 0) hoặc người chơi bấm tiếp
        Player->>SW: Thao tác / Dismiss
        SW-->>TUT: OnTutorialStepDismissed -> MarkCurrentScriptStepCompleted()
        TUT->>TUT: Khởi tạo TriggerConditions cho bước kế
    else Chờ qua Checkpoint trên đường đua
        TM->>TUT: TriggerOnCheckpointPassed(FPlayerRaceState)
        TUT->>TUT: Khớp UTriggerCondition_CheckpointPassed -> ActivateCurrentScriptStep()
    end
    SW-->>TUT: OnMarkTutorialCompleted -> SaveTutorialProgress()

    Note over TUT,TW: 2. Hiển thị Tooltip từ Pool (tối đa 3 widget, dedup theo phiên)
    TUT->>TW: ShowTooltip(ETooltipType)
    alt Pool đang bận cả 3 widget
        TUT->>TUT: Đẩy vào WaitingTooltips
    else Có widget rảnh
        TW->>TW: ShowTooltip (HitTestInvisible, auto-dismiss 10s)
        TW-->>TUT: OnTooltipTutorialDismissed -> rút từ WaitingTooltips
    end
```

---
title: "Tutorial & FTUE · Class Diagram"
description: "Class / struct bên trong UTutorialManagerSubsystem, TriggerCondition, ScriptTutorialWidget, TooltipTutorialWidget và DebugCmdTutorial."
---

> Nguồn: code hiện tại — `Source/PrototypeRacing/Public/TutorialSystem/*.h`. Sơ đồ bấm vào để phóng to.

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
    class UTutorialManagerSubsystem {
        +bool bIsEnableTutorial
        -int32 MaxTooltipInPool
        -TMap~ETutorialID, bool~ CompletedTutorials
        +CheckAndTriggerTutorial(TutorialID)
        +TriggerTutorial(TutorialID)
        +MarkCurrentScriptStepCompleted()
        +TriggerOnCheckpointPassed(PlayerRaceState)
        +RegisterControls(ControlMap)
        +LockAllControls()
        +UnlockControl(ControlType)
        +ShowTooltip(Type, CustomMsg)
        +OnSetLockControls
        +OnLoadWidget
    }
    class UTriggerCondition {
        -bool bIsTriggered
        +IsTriggered() bool
        +SetIsTriggered(bTriggered)
        +IsSameCondition(Other) bool
    }
    class UTriggerCondition_CheckpointPassed {
        +int32 RequiredCheckpoint
        +IsSameCondition(Other) bool
    }
    class UScriptTutorialWidget {
        +StartTutorial(Steps)
        +PerformCurrentStep()
        +OnCurrentTutorialStepDismiss()
        +CompleteTutorial()
        +OnSetControlsIsLocked
        +OnMarkTutorialCompleted
        +OnTutorialStepDismissed
        +OnWidgetLoadCalled
    }
    class UTooltipTutorialWidget {
        +ShowTooltip(Type, Message, Duration)
        +DismissTooltip()
        +IsActive() bool
        +OnTooltipTutorialDismissed
    }
    class UTutorialSaveGame {
        +FTutorialSaveData TutorialSaveData
    }
    class UDebugCmdTutorial {
        +ResetTutorials()
        +TriggerTutorial(TutorialName)
        +ShowTooltip(TooltipName)
    }

    UTriggerCondition <|-- UTriggerCondition_CheckpointPassed
    UTutorialManagerSubsystem "1" o-- "0..*" UTriggerCondition : CurrentStepTriggerConditions
    UTutorialManagerSubsystem --> UScriptTutorialWidget : ActiveScriptTutorial
    UTutorialManagerSubsystem "1" *-- "0..3" UTooltipTutorialWidget : TooltipPool
    UTutorialManagerSubsystem --> UTutorialSaveGame : slot Tutorial
    UDebugCmdTutorial ..> UTutorialManagerSubsystem : cheat exec
```

## Blueprint & UI Blueprint chính

| Asset | Lớp cha C++ | Vai trò |
|---|---|---|
| `WBP_ScriptTutorial` | `UScriptTutorialWidget` | Overlay hướng dẫn từng bước FTUE, highlight nút & slow-motion |
| `WBP_TooltipTutorial` | `UTooltipTutorialWidget` | Bong bóng tooltip gọn (pool 3) hiển thị mẹo theo ngữ cảnh |
| `BP_Trigger_PassCheckpoint_0` / `_2` / `_3` | `UTriggerCondition_CheckpointPassed` | Điều kiện kích hoạt bước tutorial theo checkpoint trên đường đua |

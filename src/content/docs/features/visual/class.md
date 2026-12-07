---
title: "Visual, Audio & UI Core · Class Diagram"
description: "Class / Blueprint bên trong PerformanceMonitorSubsystem, LiteSignificanceManager, ActorObjectPool, OpponentInfo, TouchRouter, Minimap, UI Hub (WBP_UI512_MainScreen) và hệ thống Audio Pure-BP."
---

> Nguồn: code hiện tại — `PerformanceMonitorSubsystem/`, `ObjectPool/`, `OpponentinfoWidget/`, `UIElement/`, `LibraryWidgetRegistry.h`, `CityCinematicPlaybackLibrary.h`, `Plugins/{Minimap,NiagaraUIRenderer,CustomBackdrop,Vehicle_Rig_Module}` và `/Game/Audio/Blueprint/*`. Sơ đồ bấm vào để phóng to.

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
    class UPerformanceMonitorSubsystem {
        +ToggleOnScreenDisplay()
        +ResetMinFPS()
        +GetCurrentMetrics() FPerformanceMetrics
    }
    class ULiteSignificanceManager {
        +float DistanceLimit
        +RegisterActor(Actor)
        +RegisterNiagara(NiagaraComp)
        -HandleTick()
    }
    class ULiteSignificanceAutoRegister
    class ALiteSignificanceStation {
        +TArray~AActor*~ ActorToHide
        +TArray~ANiagaraActor*~ NiagaraToHide
    }
    class UActorObjectPoolSubsystem {
        +GetActor(ActorClass, Parent) AActor
        +ReleaseActor(Actor)
        +AttachActor(MeshComp, Actor)
        +ReactivateActor(Actor)
    }
    class IPoolObjectInterface {
        <<interface>>
        +OnCreate()
        +OnGetFromPool()
        +OnReleaseToPool()
        +OnAttachToStaticMesh()
    }
    class UOpponentInfoManager {
        +OnNearestRacersUpdated
        -UpdateOpponentVisibility()
        -UpdateNearestRacers()
    }
    class UOpponentInfoWidget {
        +ShowPosition()
        +ShowName()
        +TransitionToName()
        +HideWithAnimation()
    }
    class UTouchRouter {
        -TSharedPtr~FTouchInputProcessor~ InputProcessor
        -TMap ActiveTouches
    }
    class UBaseTouchButton
    class UGlobalComboSkillWidget {
        +SetCar(InCar)
        +CompleteCurrentUIPhase()
    }
    class UAnimatedLetterHelperSubsystem {
        +TransformStringWithRandomCharacters()
    }
    class UCityCinematicPlaybackLibrary {
        <<BlueprintFunctionLibrary>>
        +ResetAndPlayCityCinematic(Texture, Volume)$
        +StopCityCinematic(Texture)$
    }
    class UMinimapSubsystem {
        +SetLookActor(Actor)
        +RegisterMinimapEntity()
        +DrawPath()
    }
    class UNiagaraSystemWidget {
        <<NiagaraUIRenderer>>
    }

    ULiteSignificanceAutoRegister ..> ULiteSignificanceManager : BeginPlay register
    ALiteSignificanceStation ..> ULiteSignificanceManager : BeginPlay register
    UActorObjectPoolSubsystem ..> IPoolObjectInterface
    UOpponentInfoManager ..> UOpponentInfoWidget : max 8 AI widgets
    UTouchRouter ..> UBaseTouchButton : SetTouchHover
    UMinimapSubsystem ..> UOpponentInfoManager : minimap & flank radar
    UCityCinematicPlaybackLibrary ..> UGlobalComboSkillWidget : Bink2 / Slate UI
```

## Audio System (Pure Blueprint · `/Game/Audio`) & Shared UI Hub

```mermaid
flowchart LR
    Save["B_AudioSaveGame<br/>(SaveGame)"] --> RacingMgr["Bp_Racing_Music_Manager<br/>/ BP_RacingMusicV2 (Actor)"]
    Save --> GarageMgr["BP_GarageMusic<br/>(Actor)"]
    SongDA["DA_SongStructure<br/>(PrimaryDataAsset)"] --> RacingMgr
    Triggers["MusicCheckPoint / Bp_LoaTrigger*<br/>BP_AudioSpawnTrigger / Gate_finish"] --> RacingMgr
    PhysCar["SimpleCarPhysics"] --> PhysicAudio["BP_PhysicAudio<br/>(ActorComponent + DriftPulseCurve*)"]
    Listener["BP_AudioListener<br/>(AudioListenerActor)"] --> PhysicAudio
```

| Asset | Lớp cha / Nguồn | Vai trò |
|---|---|---|
| `WBP_UI512_MainScreen` | `WidgetBlueprint` (`UI/Widgets/`) | Lobby hub điều hướng sang Mode, Shop, Customize, Social, BattlePass, Profile, Inventory |
| `UILB` · `BPI_Touchable` | `BlueprintFunctionLibrary` / `Interface` | Hàm tiện ích UI & giao diện cảm ứng dùng chung toàn bộ widget |
| `WE_BaseTouchButton` (19 `WE_*`) · `WE_Notification` | `UBaseTouchButton` / `UUIElementNoti` | Nút cảm ứng đa điểm và toast thông báo |
| `WB_Minimap` · `WB_MinimapEntry` · `WF_*` | `Minimap` / `UOpponentInfoWidget` | Minimap đường đua (`WB_*`), radar AI (`WF_StateAir`, `WF_CarPosition`, `WF_CarStatus`, `WF_LineAI`) |
| `WBP_GlobalSkill` · `WBP_PerfHUD` | `UGlobalComboSkillWidget` / `UserWidget` | HUD combo NOS & hiển thị FPS/hiệu năng tại client |

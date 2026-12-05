---
title: "Visual, Performance & UI · Class Diagram"
description: "Class / interface bên trong PerformanceMonitorSubsystem, LiteSignificanceManager, ActorObjectPool, OpponentInfo, TouchRouter, Minimap và NiagaraUIRenderer."
---

> Nguồn: code hiện tại — `PerformanceMonitorSubsystem/`, `ObjectPool/`, `OpponentinfoWidget/`, `UIElement/`, `LibraryWidgetRegistry.h`, `CityCinematicPlaybackLibrary.h`, `Plugins/{Minimap,NiagaraUIRenderer,CustomBackdrop,Vehicle_Rig_Module}`. Sơ đồ bấm vào để phóng to.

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
        +GetMetrics() FPerformanceMetrics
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

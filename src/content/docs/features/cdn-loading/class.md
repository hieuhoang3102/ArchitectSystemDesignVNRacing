---
title: "CDN, Loading & PSO · Class Diagram"
description: "Class diagram của ChunkDownloaderCustom, BootFlowCoordinator, LoadingScreenSubsystem và hệ thống PSO warm-up."
---

> Nguồn: code hiện tại — `Plugins/ChunkDownloaderCustom/`, `Source/PrototypeRacing/Public/LoadingScreenSystem/`, `Source/PrototypeRacing/Public/PSO/`, `Plugins/SimpleCarPhysics/Public/PSOCameraDrone.h`. Sơ đồ bấm vào để phóng to.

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
    class UBootFlowCoordinator {
        -EBootFlowPhase CurrentPhase
        +GetBootFraction01() float
        +GetBootPercent() int32
        +GetBootPhase() EBootFlowPhase
        +IsReadyToPlay() bool
        +BeginTravelPhase(TargetMapName)
        +ReportTravelFailure(Error)
        +NotifyGameplayInitAggregate(bSuccess)
        +OnBootProgress
        +OnBootReadyToPlay
        +OnBootError
    }
    class UChunkDownloaderSubsystem {
        -EChunkDownloaderPrototypeState State
        -EChunkDownloaderNetworkRoute NetworkRoute
        +StartTestBundlePatch()
        +RetryPatch()
        +ConfirmCellularDownload()
        +DenyCellularDownload()
        +ResumeOnCellular()
        +MountCachedTestBundle()
        +GetProgress() FChunkDownloaderPrototypeProgress
        +GetPerChunkResults() TArray~FChunkDownloaderPerChunkResult~
        +OnProgressChanged
        +OnPatchComplete
        +OnPatchError
        +OnPostMountComplete
    }
    class FChunkDownloaderJournal {
        +VerifyFileSha256(Path, ExpectedSha) bool
        +TryAssembleLogicalFile(LogicalFile) bool
        +IsAllLogicalFilesAssembled() bool
    }
    class AChunkDownloaderController {
        +bool bShowPatchWidgetOnBeginPlay
        #BeginPlay()
    }
    class UChunkDownloaderWidget {
        +FString GarageWorkshopMapName
        +HandlePatchComplete()
        +OnDownloadProgress
        +OnDownloadComplete
        +OnDownloadError
    }
    class ULoadingScreenSubsystem {
        -ELoadingScreenState CurrentState
        +StartLoading(State, OptionalTrackID)
        +StopLoading()
        +SetExternalLoadingProgress(Progress)
        +OnAreaInfoUpdated
        +OnTipUpdated
        +OnLoadingStateChanged
        +OnMapLoadProgressUpdated
    }
    class APSOCameraDrone {
        +int32 PSOPrecacheCount
        +GetPrecacheProgress() float
        +OnPrecachePSODone
        +OnFPSBeStable
    }
    class APSOEffectManager {
        +TArray~UNiagaraSystem*~ GameEffects
        +float EffectLifetime
        #BeginPlay()
    }
    class ARestLevelManager {
        +float StableFrameTimeTarget
        +BlockFPS()
        +UnblockFPS()
    }
    class UPSOPrecacheSaveGame {
        +TMap~FName, int32~ PSOPrecacheCount
    }

    AChunkDownloaderController ..> UChunkDownloaderWidget : spawns WBP_ChunkDownloader
    UChunkDownloaderWidget --> UChunkDownloaderSubsystem : StartTestBundlePatch
    UChunkDownloaderWidget --> UBootFlowCoordinator : BeginTravelPhase
    UChunkDownloaderSubsystem *-- FChunkDownloaderJournal : segment SHA-256
    UChunkDownloaderSubsystem ..> UBootFlowCoordinator : CdnDownload / Mount
    ULoadingScreenSubsystem ..> APSOCameraDrone : GetPrecacheProgress
    UBootFlowCoordinator ..> ULoadingScreenSubsystem : WarmUp ShaderPipelineCache
    APSOEffectManager ..> UPSOPrecacheSaveGame : LoadPSOPrecacheCount
    ARestLevelManager ..> APSOCameraDrone : frame time <= 28ms
```

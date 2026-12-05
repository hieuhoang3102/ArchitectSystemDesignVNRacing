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

## Blueprint & UI Blueprint chính

| Asset | Lớp cha C++ | Vai trò |
|---|---|---|
| `GM_ChunkDownloader` · `BP_ChunkDownloader_Controller` | `AGameModeBase` / `AChunkDownloaderController` | Khởi chạy `StartTestBundlePatch` và gắn màn tải gói CDN |
| `WBP_ChunkDownloader` | `UChunkDownloaderWidget` | Hiển thị tiến độ tải/mount CDN và popup hỏi tải qua 4G/Cellular |
| `BP_ChunkAsset` | `AActor` | Actor đại diện asset theo chunk trong luồng nạp gói |
| `WBP_LevelLoading` | `ULoadingWidget` | Màn hình loading hợp nhất % tải level, PSO và tips khu vực |
| `BP_PSODrone` · `BP_PSOEffectManager` · `BP_RestLevelManager` | `APSOCameraDrone` / `APSOEffectManager` / `ARestLevelManager` | Warm-up shader cache, đo ổn định frame (≤ 28 ms) rồi travel |

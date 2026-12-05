---
title: "CDN, Loading & PSO · Sequence Diagram"
description: "Luồng khởi động game: chọn LAN/WAN CDN, tải segment SHA-256, mount pak, travel vào Garage và warm-up shader PSO."
---

> Nguồn: code hiện tại — `BootFlowCoordinator.cpp`, `ChunkDownloaderSubsystem.cpp`, `ChunkDownloaderWidget.cpp`, `LoadingScreenSubsystem.cpp`, `PSOEffectManager.cpp`, `RestLevelManager.cpp`. Sơ đồ bấm vào để phóng to.

```mermaid
sequenceDiagram
    autonumber
    actor Player as Người chơi
    participant Ctrl as AChunkDownloaderController
    participant Widget as UChunkDownloaderWidget
    participant Chunk as UChunkDownloaderSubsystem
    participant Journal as FChunkDownloaderJournal
    participant CDN as WAN / LAN Edge CDN
    participant Boot as UBootFlowCoordinator
    participant Load as ULoadingScreenSubsystem

    Player->>Ctrl: Mở game (BeginPlay)
    Ctrl->>Widget: Tạo WBP_ChunkDownloader
    Widget->>Chunk: StartTestBundlePatch()
    Chunk->>CDN: BeginCdnEndpointSelection (race LAN edge-ct/edge-dn vs WAN)
    Chunk->>CDN: Tải BuildManifest-{Platform}.json (xác thực RSA-256)
    alt File chưa có hoặc chưa ghép đủ trong Journal
        Chunk->>Chunk: Kiểm tra GetNetworkRoute (chờ đồng ý nếu Cellular 4G)
        loop Từng segment 8 MiB (HTTP Range)
            Chunk->>CDN: Tải segment
            Chunk->>Journal: VerifyFileSha256 + TryAssembleLogicalFile
        end
    end
    Chunk->>Chunk: BeginLoadingMode -> MountChunks -> RunStructuredRuntimeProbes
    Chunk-->>Widget: OnPatchComplete
    Widget->>Chunk: Broadcast OnPostMountComplete
    Note over Chunk,Boot: GameInstance nạp DataTables & gọi NotifyGameplayInitAggregate
    Widget->>Boot: BeginTravelPhase("/Game/Maps/Map_Test/GarageWorkshop")
    Boot->>Load: OpenLevel + StartLoading(Loading_Into_Game)
    loop WarmUp (tối đa PsoTimeCapSeconds = 30s)
        Boot->>Load: Poll FShaderPipelineCache.NumPrecompilesRemaining()
    end
    Boot-->>Player: OnBootReadyToPlay (Phase = Ready)
```

*(Ngoài luồng khởi động chính, tại map đua hoặc rest level, `APSOEffectManager` spawn hiệu ứng Niagara nếu `PSOPrecacheCount < 1` trong `UPSOPrecacheSaveGame`, còn `ARestLevelManager` xen kẽ `t.MaxFPS 1` / `60` cho tới khi median frame time đạt `<= 28ms` rồi mới travel vào chặng đua.)*

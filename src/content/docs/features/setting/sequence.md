---
title: "Setting System · Sequence Diagram"
description: "Luồng khởi tạo benchmark phần cứng, cập nhật thiết lập đồ hoạ (Custom/Profile) và đồng bộ PostProcessVolume / FollowCamera."
---

> Nguồn: code hiện tại — `CarSettingSubsystem.cpp`, `GraphicTierPolicy.cpp`, `GraphicsSettingsActor.cpp`. Sơ đồ bấm vào để phóng to.

```mermaid
sequenceDiagram
    autonumber
    actor Player as Người chơi
    participant SET as UCarSettingSubsystem
    participant TIER as UGraphicTierPolicy
    participant GUS as UGameUserSettings / PostProcess
    participant GFX as AGraphicsSettingsActor
    participant SAVE as UCarSaveGameManager

    Note over SET,SAVE: 1. Khởi tạo & Hardware Benchmark
    SET->>GUS: RunHardwareBenchmark() -> lưu SuitableQuality
    SET->>SAVE: LoadSetting("GameSettings") -> UCarSaveSetting
    SET->>SET: LoadGraphicSettings() + LoadMotionBlurAndBloomSettings()

    Note over Player,GFX: 2. Thay đổi từng mục đồ hoạ hoặc AutoUpdateGraphic
    Player->>SET: UpdateTextures / UpdateShadowResolutions / UpdateFrameRateLimit
    SET->>TIER: ClampProfile / ClampFPS (r.Game.Cap.MaxProfile & Allow60)
    SET->>SET: Chuyển GraphicProfile = Custom (hoặc chạy AutoUpdateGraphic)
    SET->>GUS: Áp scalability + APostProcessVolume (Bloom / RadialBlur Blur_weight)
    SET->>GFX: SetFPSLimit / SetTextureQuality / SetLightQuality / SetAAQuality
    SET->>SAVE: SaveSettings() -> UCarSaveSetting
    SET-->>Player: OnGraphicSettingsChanged / SettingWarnings (nếu vượt SuitableQuality)
```

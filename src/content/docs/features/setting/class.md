---
title: "Setting System · Class Diagram"
description: "Class / struct bên trong UCarSettingSubsystem, UGraphicTierPolicy, AGraphicsSettingsActor, UCarSaveSetting và UCarSettingsDeveloperSettings."
---

> Nguồn: code hiện tại — `Source/PrototypeRacing/Public/SettingSystem/*.h`, `Source/PrototypeRacing/Public/GraphicsSettingsActor.h`. Sơ đồ bấm vào để phóng to.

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
    class ISettingDataProvider {
        <<interface>>
        +GetVolumeConfigs()
        +GetPlayerControl()
        +GetDisplaySettings()
        +GetGraphicSettings()
        +GetLanguageSettings()
        +SaveSettings()
        +AutoUpdateGraphic()
        +CheckGraphicSettings()
    }
    class UCarSettingSubsystem {
        -FGraphicSetting GraphicSetting
        -FPlayerControl PlayerControl
        -FDisplaySettings DisplaySettings
        +UpdateFrameRateLimit(Limit)
        +UpdateGraphicProfile(Profile)
        +LoadMotionBlurAndBloomSettings(Blur, Bloom)
        +ResetToDefaults()
        +OnGraphicSettingsChanged
        +SettingWarnings
        +OnAllSettingsReset
    }
    class UGraphicTierPolicy {
        <<BlueprintFunctionLibrary>>
        +GetDeviceMaxProfileTier()$ int32
        +Is60FPSAllowed()$ bool
        +IsProfileLocked(Profile)$ bool
        +ClampProfile(Profile)$ EGraphicDetails
        +ClampFPS(FPS)$ float
        +GetBloomQualityForCurrentTier(bBloom)$ int32
    }
    class AGraphicsSettingsActor {
        +SetFPSLimit(FPS)
        +SetTextureQuality(Quality)
        +SetBloom(bEnable)
        +SetMotionBlur(bEnable)
        +SetLightQuality(Quality)
        +SetShadowQuality(Quality)
        +SetAAQuality(Quality)
    }
    class UCarSaveSetting {
        +TArray~FVolumeConfig~ VolumeConfigs
        +FPlayerControl PlayerControl
        +FDisplaySettings DisplaySettings
        +FGraphicSetting GraphicSetting
        +FLanguageSettings LanguageSettings
        +FRaceModeSensitivitySettings RaceModeSensitivitySettings
    }
    class UCarSettingsDeveloperSettings {
        +FString DefaultSaveSlotName
        +int32 SettingSaveVersion
    }

    ISettingDataProvider <|.. UCarSettingSubsystem
    UCarSettingSubsystem ..> UGraphicTierPolicy : CVars r.Game.Cap.*
    UCarSettingSubsystem ..> AGraphicsSettingsActor : console commands
    UCarSettingSubsystem --> UCarSaveSetting : slot GameSettings
    UCarSettingSubsystem ..> UCarSettingsDeveloperSettings : DefaultGame.ini
```

## Blueprint & UI Blueprint chính

| Asset | Lớp cha C++ | Vai trò |
|---|---|---|
| `WF_Setting` | `UUserWidget` | Màn hình cài đặt tổng (âm lượng, đồ họa, điều khiển, ngôn ngữ) |
| `WBP_CarSettings` · `WBP_CarSetting` | `UUserWidget` | Tab tinh chỉnh cảm giác lái (`EControlType` / `EDriftMode` / sensitivity) |
| `WF_Toggle_Camera` | `UUserWidget` | Nút chuyển chế độ góc nhìn camera khi đua |
| `BP_GraphicSetting` | `AGraphicsSettingsActor` | Actor thực thi console command (`t.MaxFPS`, `sg.*`, `r.Bloom*`) |

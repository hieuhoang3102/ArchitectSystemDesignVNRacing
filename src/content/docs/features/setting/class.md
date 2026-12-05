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
        +GetVolumeConfig()
        +GetPlayerControl()
        +GetDisplaySettings()
        +GetGraphicSetting()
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
        +FRaceModeSensitivitySettings SensitivitySettings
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

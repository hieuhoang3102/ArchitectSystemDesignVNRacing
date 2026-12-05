---
title: "Customize & Theme · Class Diagram"
description: "Class / struct bên trong UCarCustomizationManager, ACustomizableCar, UCarRatingSubsystem, UThemeManagerSubsystem và player_skin.go."
---

> Nguồn: code hiện tại — `CustomizeCarSubsystem.h`, `CarCustomizationSystem/`, `CarRatingSubsystem.h`, `ThemeSystem/`, `WorkshopTransitHelper/`, `Server/Nakama/go-runtime/player_skin.go`. Sơ đồ bấm vào để phóng to.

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
    class UCarCustomizationManager {
        +FString DefaultCarID
        +FCarConfiguration CarConfiguration
        +FCarConfiguration PreviewCarConfiguration
        -bool bCommittedSkinDirty
        +SaveCarConfiguration()
        +ApplyCarConfig()
        +UpgradePerformanceStat(StatType)
        +RecalculateCarRatingLevel()
        +GetPlayerSkin()
        +ApplySkin()
        +ResolvePaintMaterials()
        +TryUploadCommittedSkinAfterSave()
        +OnCarConfigurationChanged
        +OnPerformanceStatUpgraded
    }
    class ACustomizableCar {
        +bool bUseMultiplayerConfigOnly
        +ConfigCar(BaseDef, Config, Meshes, Decals)
        +PlayPreviewEffect()
        +SyncCarMeshesToFX()
    }
    class UCustomizeCarSubsystem {
        +SetPartMeshAndMaterials()
        +ApplyMeshAndMaterialToActor(Actor)
    }
    class UCarRatingSubsystem {
        +GetCarRatingByLevel(Level)
        +CalculateCarPerformance()
        +ResolveStartingCarRatingLevelByCityIndex(CityIdx)
        +ResolveCarRatingLevelByUpgradeIndex(Base, LocalIdx)
    }
    class FCarConfiguration {
        +FName BaseCarID
        +FName AppliedStyleID
        +TMap~ECarPartSlot, FName~ CustomParts
        +TMap~ECarColorSlot, FLinearColor~ CustomColors
        +TMap~ECarColorSlot, FName~ CustomPaints
        +FName AppliedDecalID
        +TMap~EPerformanceStatType, int32~ BasePerformanceStateLevel
        +int32 UpgradeLevel
    }
    class UThemeManagerSubsystem {
        +GetActiveThemeId() FName
        +SetActiveTheme(ThemeId)
        +UnlockThemeByCash(ThemeId)
        +RequestPurchaseThemeOnServer(ThemeId)
        +ApplyTheme()
        +OnActiveThemeChanged
    }
    class ULevelReflectionSystem {
        +GetTextureCube()
        +GetAOMask()
        +SetCurrentLevelState(State)
    }
    class URacingSaveGame {
        +FString CurrentSelectCarName
        +TMap PlayerGarage
        +bool bCommittedSkinDirty
    }
    class UNakamaServiceSubsystem {
        +UploadCommittedSkinToNakama()
        +SyncActiveSkinAfterLogin()
    }
    class player_skin_go {
        <<player_skin.go>>
        +rpcSetActiveSkin()
        +rpcGetActiveSkin()
        +rpcGetCarRating()
        +rpcServerGetMatchSkins()
        +sanitizeCommittedConfigJSON()
    }

    UCarCustomizationManager *-- FCarConfiguration
    UCarCustomizationManager ..> ACustomizableCar : ConfigCar
    UCarCustomizationManager ..> UCarRatingSubsystem : CR calculation
    UCarCustomizationManager ..> URacingSaveGame : CarConfig save
    UCarCustomizationManager ..> UNakamaServiceSubsystem : TryUploadCommittedSkinAfterSave
    ACustomizableCar ..> UCustomizeCarSubsystem
    UThemeManagerSubsystem ..> ULevelReflectionSystem
    UNakamaServiceSubsystem --> player_skin_go : RPC prototype_set/get_active_skin
```

## Blueprint & UI Blueprint chính

| Asset | Lớp cha C++ | Vai trò |
|---|---|---|
| `WBP_UI491_CarCustomize` | `UUserWidget` | Màn hình độ xe tổng trong Gara / Workshop |
| `WBP_UI493_CarCustomize_Performance` | `UUserWidget` | Tab nâng cấp chỉ số hiệu năng & gắn phụ tùng xe |
| `WBP_UI496_CarCustomize_Visual_Parts` · `WBP_PopupChangeSkin` | `UUserWidget` | Tab ngoại hình (Bumper/Spoiler/Wheels/Decal) & đổi skin |
| `WBP_CarRating` · `WBP_BoxCarRating` | `UUserWidget` | Hiển thị chỉ số Car Rating (CR) sau mỗi lần thay đổi |
| `WBP_ThemeCollection` · `WBP_ThemeCard` · `BP_Camera_Workshop` | `UUserWidget` / `AActor` | Bộ sưu tập Theme gara và camera xoay/zoom ngắm xe |

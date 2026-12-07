---
title: "Editor & LiveOps Tools · Class Diagram"
description: "Class / module bên trong Source/PrototypeRacingEditor, Tools/DailyRewardDashboard và 3 plugin Editor (VNRAssetOrganizer, BlueprintMerge, UnrealMCPython)."
---

> Nguồn: code hiện tại — `Source/PrototypeRacingEditor/`, `Tools/DailyRewardDashboard/`, `Plugins/{VNRAssetOrganizer,BlueprintMerge,UnrealMCPython}`. Sơ đồ bấm vào để phóng to.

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
    class UItemDatabaseAuditorSubsystem {
        +OpenAuditorWindow()
        +AuditItemDatabase()
        +AuditShopItemDatabase()
    }
    class UMapIntegrationEditorSubsystem {
        +AddMapToPackagingSettings()
        +SaveDataTableAsset()
    }
    class UShopCategoryImporterSubsystem {
        +ValidateCsv()
        +DryRunImport()
        +ApplyImport()
    }
    class UShopItemImporterSubsystem {
        +ValidateCsv()
        +DryRunImport()
        +ApplyImport()
    }
    class UAchievementToolEditorSubsystem {
        +OpenAchievementTool()
        +SpawnTab()
    }
    class UChunkDependencyGraphSubsystem {
        <<VNRAssetOrganizer>>
        +AnalyzeDependencies()
        +GeneratePrimaryAssetLabels()
        +ExportInteractiveHtmlGraph()
    }
    class UGenerateChunkGraphCommandlet {
        <<-run=GenerateChunkGraph>>
    }
    class FBlueprintMergeEngine {
        <<BlueprintMerge>>
        +Analyze()
        +Apply()
        +GetReport()
    }
    class FMCPythonTcpServer {
        <<UnrealMCPython : 12029>>
        +HandlePing()
        +HandleLiveCodingCompile()
        +ExecutePython()
    }
    class DailyRewardDashboard {
        <<Tools/DailyRewardDashboard/server.js>>
        +POST /api/cycle/validate
        +GET /api/cycle/pull
        +POST /api/cycle/publish
        +POST /api/catalog/sync
    }

    UChunkDependencyGraphSubsystem <-- UGenerateChunkGraphCommandlet
    DailyRewardDashboard ..> UItemDatabaseAuditorSubsystem : export_catalog_from_uasset.js
```

- Lưu ý trong `Source/PrototypeRacingEditor`: `UShopCategoryImporterSubsystem` có widget `UMapIntegrationWidget`-style (`UShopCategoryImporterWidget`) và nút toolbar riêng, còn `UShopItemImporterSubsystem` hiện chạy độc lập qua API (chưa có Widget/Toolbar entry).
- Trong `Plugins/`: `Monetiza63ff578473cbV7` (`MonetizationGoodies`) đang **tắt (`Enabled: false`)** trong `.uproject` và không còn được `Source/PrototypeRacing` tham chiếu.

## Blueprint & UI Blueprint chính

| Asset | Lớp cha C++ | Vai trò |
|---|---|---|
| `EUW_MapIntegrator` | `UMapIntegrationWidget` (`EditorUtilityWidget`) | Giao diện Editor tích hợp map mới vào `MapsToCook` và `DT_Map` / `DT_Track` |
| `EUW_ShopCategoryImporter` | `UShopCategoryImporterWidget` (`EditorUtilityWidget`) | Giao diện Editor kiểm tra & import CSV danh mục Shop |

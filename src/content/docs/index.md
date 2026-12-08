---
title: "VNRacing · Kiến trúc hệ thống theo mô hình C4"
description: "Tài liệu kiến trúc tổng thể PrototypeRacing (VNRacing) phủ 100% source code UE 5.6, Plugins, Editor Tools, LiveOps Dashboard và Nakama 3.39."
---

Tài liệu kiến trúc tổng thể của **VNRacing (`PrototypeRacing`)** đi từ ngoài vào trong theo [mô hình C4](https://c4model.com), đã đối chiếu đầy đủ với toàn bộ source code C++ (Client, Dedicated Server, Editor), Plugins, Tools LiveOps và Nakama 3.39 Go Runtime:

| Mức | Trang | Nội dung chính |
|---|---|---|
| C1 · Bối cảnh | [Kiến trúc hệ thống](/architecture/#c1--bối-cảnh) | Người chơi, Admin/LiveOps và 5 dịch vụ ngoài (`IAP`, `CDN`, `Social Auth`, `Edgegap`, `GameAnalytics`) |
| C2 · Runtime (Container) | [Kiến trúc hệ thống](/architecture/#c2--runtime-container) | **5 runtime chạy độc lập**: UE5 Game Client, UE5 Dedicated Server, Nakama Server (Core + Console + Go plugin + JS legacy), PostgreSQL, DailyRewardDashboard. Editor tách sang Dev Tools |
| C3 · Nhóm miền & Drill-down | [Kiến trúc hệ thống](/architecture/#c3--game-client--nhóm-miền--tính-năng) | **9 nhóm miền** (`Hạ tầng`, `Dữ liệu & Tài sản`, `Kinh tế`, `Trang bị`, `Tương tác`, `Offline`, `Online`, `Visual & Audio`, `QA/Debug/Tools`) bọc module & vùng tính năng nhỏ; **bấm trực tiếp vào từng tính năng trên sơ đồ LikeC4** để mở chi tiết `SubSystem → Component` |
| ERD · Dữ liệu tổng thể | [ERD — Dữ liệu tổng thể](/erd/) | Toàn bộ bảng gốc Nakama (`users`, `user_edge`, `leaderboard`), 8 bảng SQL Quick Match (`qm_*`) và tất cả Storage collection |
| C4 · Theo từng tính năng | Sidebar **C4 · Tính năng (Features)** | **19 cụm tính năng** phủ kín toàn bộ dự án (`Class Diagram`, `Sequence Diagram` và `ERD` nếu có dữ liệu server) |

## Bản đồ 19 cụm tính năng (100% độ phủ dự án)

| Miền (C3) | Tính năng | C4 · Code (Mermaid) |
|---|---|---|
| 1. Hạ tầng | Auth & Session | [Class](/features/auth/class/) · [Sequence](/features/auth/sequence/) · [ERD](/features/auth/erd/) |
| 1. Hạ tầng | Core Services & Event Bus | [Class](/features/core-services/class/) · [Sequence](/features/core-services/sequence/) |
| 1. Hạ tầng | CDN, Loading & PSO | [Class](/features/cdn-loading/class/) · [Sequence](/features/cdn-loading/sequence/) |
| 1. Hạ tầng | Profile & Rank | [Class](/features/profile/class/) · [Sequence](/features/profile/sequence/) · [ERD](/features/profile/erd/) |
| 2. Dữ liệu & Tài sản | Inventory & Wallet | [Class](/features/inventory/class/) · [Sequence](/features/inventory/sequence/) · [ERD](/features/inventory/erd/) |
| 3. Kinh tế | Shop & IAP | [Class](/features/shop/class/) · [Sequence](/features/shop/sequence/) · [ERD](/features/shop/erd/) |
| 3. Kinh tế | Daily Reward | [Class](/features/daily-reward/class/) · [Sequence](/features/daily-reward/sequence/) · [ERD](/features/daily-reward/erd/) |
| 3. Kinh tế | Achievement | [Class](/features/achievement/class/) · [Sequence](/features/achievement/sequence/) · [ERD](/features/achievement/erd/) |
| 3. Kinh tế | Battle Pass | [Class](/features/battlepass/class/) · [Sequence](/features/battlepass/sequence/) · [ERD](/features/battlepass/erd/) |
| 4. Trang bị | Customize & Theme | [Class](/features/customize/class/) · [Sequence](/features/customize/sequence/) · [ERD](/features/customize/erd/) |
| 5. Tương tác | Social & Rivals | [Class](/features/social/class/) · [Sequence](/features/social/sequence/) · [ERD](/features/social/erd/) |
| 5. Tương tác | Inbox | [Class](/features/inbox/class/) · [Sequence](/features/inbox/sequence/) · [ERD](/features/inbox/erd/) |
| 6. Offline Game Mode | In-Match & Progression | [Class](/features/in-match/class/) · [Sequence](/features/in-match/sequence/) |
| 6. Offline Game Mode | Setting System | [Class](/features/setting/class/) · [Sequence](/features/setting/sequence/) |
| 6. Offline Game Mode | Tutorial & FTUE | [Class](/features/tutorial/class/) · [Sequence](/features/tutorial/sequence/) |
| 7. Online Game Mode | Multiplayer | [Class](/features/multiplayer/class/) · [Sequence](/features/multiplayer/sequence/) · [ERD](/features/multiplayer/erd/) |
| 8. Visual & Audio | Visual, Audio & UI | [Class](/features/visual/class/) · [Sequence](/features/visual/sequence/) |
| 9. QA, Debug & Tools | Debug & TrackTest | [Class](/features/debug-tracktest/class/) · [Sequence](/features/debug-tracktest/sequence/) |
| 9. QA, Debug & Tools | Editor & LiveOps Tools | [Class](/features/editor-liveops/class/) · [Sequence](/features/editor-liveops/sequence/) |

## Nguồn code đã đối chiếu (`PrototypeRacing`)

- **UE 5.6 Runtime (`Source/PrototypeRacing/`):** `AISystem/`, `BackendSubsystem/`, `BattlePass/`, `CarCustomizationSystem/`, `DebugSystem/`, `IAPSystem/`, `InventorySystem/`, `LoadingScreenSystem/`, `Multiplayer/`, `ObjectPool/`, `OpponentinfoWidget/`, `PerformanceMonitorSubsystem/`, `ProgressionSystem/`, `PSO/`, `RaceMode/`, `SaveLoadGame/`, `SettingSystem/`, `ShopSystem/`, `SkillSystem/`, `ThemeSystem/`, `Tool/`, `TrackTestSystem/`, `TutorialSystem/`, `UI/`, `UIElement/`, `Validation/`, `WorkshopTransitHelper/`, cùng các class gốc (`RacingCarGameInstance`, `RacingCarGameMode`, `RaceGameState`, `RacingCarController`, `VehicleFactory`, `CustomChaosWheeledVehicle`, `CityCinematicPlaybackLibrary`, `LibraryWidgetRegistry`).
- **UE 5.6 Editor (`Source/PrototypeRacingEditor/`):** `ItemDatabaseAuditorSubsystem`, `MapIntegrationEditorSubsystem`, `ShopCategoryImporterSubsystem`, `ShopItemImporterSubsystem`, `AchievementToolEditorSubsystem`.
- **UE Plugins (`Plugins/`):** `AsyncTickPhysics`, `BlueprintMerge`, `ChunkDownloaderCustom`, `ClickStudioIAP`, `CustomBackdrop`, `EdgegapIntegrationKit`, `GA-SDK-UNREAL-v6.1.2-UE_5.6`, `MathHelper`, `Minimap`, `Nakama`, `NiagaraUIRenderer`, `SimpleCarPhysics`, `SocialAuth`, `UnrealMCPython`, `Vehicle_Rig_Module`, `VNRAssetOrganizer` *(riêng `Monetiza63ff578473cbV7` / `MonetizationGoodies` đã tắt trong `.uproject` và không còn tham chiếu C++)*.
- **UE 5.6 Blueprints & UI Blueprints (verified via `UnrealMCPython` AssetRegistry):**
  - **Audio System (Pure BP · `/Game/Audio/`):** `Bp_Racing_Music_Manager`, `BP_RacingMusicV2`, `BP_GarageMusic`, `BP_PhysicAudio`, `DA_SongStructure`, `MusicCheckPoint`, `Bp_LoaTrigger*`, `BP_AudioListener`, `B_AudioSaveGame`.
  - **UI Hub & Gameplay BPs:** `WBP_UI512_MainScreen` (hub điều hướng), `UILB`, `BPI_Touchable`, 19 `WE_*` buttons, 14 `DestructibleItem` BPs (`BP_Vending_machine`, `BP_LH_GanhTauHu`...) và các entry-point `WBP_*`/`BP_*` gắn trong từng mục C4.
- **Tools & Backend (`Tools/`, `Server/Nakama/`):** `Tools/DailyRewardDashboard/` (`server.js`, `export_catalog_from_uasset.js`), `Server/Nakama/go-runtime/*.go`, `migrations/001_quick_match_coordinator.sql`, `docker-compose.yml`.

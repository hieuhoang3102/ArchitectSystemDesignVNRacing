---
title: "Thuật ngữ (Glossary)"
description: "Giải thích ngắn các thuật ngữ hay gặp trong VNRacing: DS, handoff, PSO, chunk, http_key, session lock, lease, storage collection…"
---

Mỗi mục có 1–2 câu giải thích, kèm chỗ trong code hoặc trang tài liệu liên quan. Gõ `Ctrl K` để tìm nhanh trên toàn site.

## Kiến trúc & runtime

**C1 / C2 / C3 / C4 (mô hình C4)**
: Bốn mức phóng to của kiến trúc. C1 là hệ thống và người dùng. C2 là các runtime chạy độc lập. C3 là thành phần bên trong một runtime. C4 là code (class, sequence). Xem [Kiến trúc](/architecture/).

**Runtime / Container (C2)**
: Một tiến trình hoặc đơn vị deploy riêng: Game Client, Dedicated Server, Nakama, PostgreSQL, DailyRewardDashboard. Xem [C2](/architecture/#c2--runtime-container).

**Nhóm miền (domain)**
: Cách chia code thành 9 nhóm nghiệp vụ (Hạ tầng, Dữ liệu & Tài sản, Kinh tế…). Đây là cách chia logic bên trong runtime nên nằm ở C3. Xem [C3 Game Client](/architecture/#c3--game-client--nhóm-miền--tính-năng).

**Target**
: Cấu hình build của Unreal trong `Source/*.Target.cs`: `PrototypeRacing`, `PrototypeRacingClient`, `PrototypeRacingServer`, `PrototypeRacingEditor`.

**Subsystem**
: Lớp singleton theo vòng đời của Unreal (`UGameInstanceSubsystem`, `UWorldSubsystem`, `UEditorSubsystem`…). Phần lớn tính năng client được viết thành subsystem, ví dụ `UShopSubsystem`, `UBattlePassSubsystem`. Tra trong [bảng kiểu](/reference/types/).

**UCLASS / USTRUCT / UINTERFACE / UENUM**
: Macro reflection của Unreal, giúp Blueprint và hệ thống save/serialize nhìn thấy kiểu. UINTERFACE sinh ra cặp `UFoo` (reflection) và `IFoo` (class C++ để implement). Xem [bảng kiểu](/reference/types/).

**Data provider (interface)**
: Các interface `ICarDataProvider`, `IProgressionDataProvider`, `ISettingDataProvider` tách UI khỏi nguồn dữ liệu.

## Online & Nakama

**Nakama**
: Game server mã nguồn mở (bản 3.39), lo Authenticate, Storage, Wallet, Friends, Notification, Leaderboard và Realtime socket. Cổng `:7350` là API/socket, `:7351` là Console. Xem [C3 Nakama](/architecture/#c3--bên-trong-nakama-server).

**Go plugin (`backend.so`)**
: Code server của dự án trong `Server/Nakama/go-runtime/`, được Nakama nạp lúc khởi động. Nó đăng ký RPC, hook, event, match, worker và trang Console. Xem [Nakama RPC & Storage](/reference/nakama/).

**RPC**
: Hàm server gọi bằng tên, ví dụ `prototype_account_delete`. Client gọi bằng session. Dedicated Server và Admin gọi S2S bằng `http_key`. Xem [danh sách RPC](/reference/nakama/).

**Hook (Before / After)**
: Hàm chen vào trước hoặc sau API có sẵn của Nakama, ví dụ `RegisterBeforeAuthenticateDevice` trong `auth_hooks.go` để kiểm ban và giới hạn tần suất.

**http_key (S2S)**
: Khoá để server gọi RPC của Nakama mà không cần session người chơi. Dedicated Server nhận khoá qua biến môi trường `PR_NAKAMA_HTTP_KEY` do Edgegap inject. Khoá không bao giờ hardcode trong code.

**Storage collection**
: Tên nhóm dữ liệu trong Nakama Storage, lưu ở bảng `storage` của PostgreSQL, ví dụ `inventory`, `daily_reward_progress`, `pr_session_lock`. Xem [danh sách collection](/reference/nakama/).

**Notify code**
: Mã số của Nakama Notification gửi xuống client: 2xx cho lobby/trận, 301–303 cho bạn bè, 401 cho achievement, 402–403 cho inbox. Xem [bảng mã notify](/reference/nakama/).

**Session lock**
: Luật "thiết bị đang online thắng". Sau khi đăng nhập, client phải giữ khoá bằng RPC `prototype_session_acquire`. Thiết bị thứ hai bị từ chối thay vì đá thiết bị đầu. Code ở `session_lock.go`, xem [Auth](/features/auth/sequence/).

**Nakama Console / Inbox Admin**
: Trang quản trị có sẵn của Nakama (`:7351`). Go plugin gắn thêm trang `/inbox-admin` và API `/v2/console/hiro/inbox/*` bằng `RegisterConsoleHttp`.

## Multiplayer

**Dedicated Server (DS)**
: Bản build Linux (`PrototypeRacingServer`) chạy trận đua online có thẩm quyền: `AMultiplayerWaitingRoomGameMode` → `ServerTravel` → `ARacingCarGameMode`. Xem [Multiplayer](/features/multiplayer/class/).

**Edgegap**
: Dịch vụ cloud khởi chạy container DS cho từng trận. Nakama gọi `POST /v2/deployments`, rồi poll trạng thái tới khi sẵn sàng.

**Handoff (`prototype_edgegap_handoff`)**
: Authoritative match của Nakama. Nó gom người chơi, xin Edgegap cấp DS, rồi gửi IP:port kèm join token để client vào trận. Xem [luồng Dynamic](/architecture/#dynamic--quick-match--dedicated-server).

**Join token**
: Token riêng cho từng người chơi (`JoinToken`, `PlayerJoinTokens` trong `MatchServiceSubsystem`), gắn vào `ClientTravel` để DS xác nhận đúng người.

**ServerTravel / ClientTravel**
: Hàm chuyển map của Unreal. DS dùng `ServerTravel` để chuyển cả phòng sang map đua. Client dùng `ClientTravel` để kết nối tới DS.

**Quick Match coordinator / lease**
: Bộ ghép trận Quick Match chạy theo kiểu active/passive. Chỉ runtime giữ *lease* (ghi trong PostgreSQL, bảng tạo bởi `001_quick_match_coordinator.sql`) mới được ghép, nhờ vậy hai Nakama không ghép trùng người. Code ở `matchmaking_coordinator.go`.

**Waiting room / fill loop**
: Phòng chờ Quick Match. Vòng fill tăng số ghế theo thời gian và gộp phòng trước khi đếm ngược. Khi đếm ngược bắt đầu, danh sách người chơi bị khoá. Code ở `qm_rooms.go`.

**Private Lobby**
: Phòng tự tạo (RPC `prototype_*_lobby`): mời bạn, chọn track, bật AI fill, chuyển host. Notify 201–208.

**Predict**
: Người chơi đặt tiền dự đoán (`predictCash`) trong trận. Server giữ snapshot theo `matchId` và gửi notify 230. Có các RPC `prototype_predict` và `prototype_predict_snapshot`.

## Nội dung, build & hiệu năng

**Chunk / pak**
: Gói asset tách riêng để tải từ CDN sau khi cài game. Plugin `ChunkDownloaderCustom` tải, kiểm và mount. Xem [CDN & Loading](/features/cdn-loading/class/).

**BuildManifest (RSA-256)**
: File liệt kê các chunk của một bản build, có chữ ký RSA để client kiểm trước khi tải (`ChunkDownloaderSubsystem`).

**PrimaryAssetLabel**
: DataAsset gán asset vào chunk. `VNRAssetOrganizer` sinh nhãn này và kiểm asset đặt đúng thư mục chunk.

**PSO precache**
: Biên dịch trước Pipeline State Object của shader để tránh giật khi gặp hiệu ứng lần đầu (`PSOEffectManager`, `RestLevelManager`). Xem [CDN, Loading & PSO](/features/cdn-loading/class/).

**Significance (LiteSignificance)**
: Giảm tần suất tick và chất lượng của actor ở xa hoặc ít quan trọng để tiết kiệm hiệu năng trên mobile (`LiteSignificanceManager`).

**Object pool**
: Tái sử dụng actor thay vì spawn/destroy liên tục (`UActorObjectPoolSubsystem`, `IPoolObjectInterface`).

## Kinh tế & LiveOps

**Wallet / Inventory**
: Ví tiền (`users.wallet` của Nakama) và kho vật phẩm (collection `inventory`). Client đồng bộ bằng `load_snapshot`. Xem [Inventory](/features/inventory/class/).

**Grant**
: Bước cộng vật phẩm/tiền sau khi mua hoặc nhận thưởng, làm ở server (`shop_grant.go`) và đồng bộ về client (`ShopSystem/Grant`).

**Daily Reward cycle**
: Chu kỳ quà đăng nhập hằng ngày. Cấu hình nằm ở collection `daily_reward_config` (publish bằng DailyRewardDashboard), tiến độ người chơi ở `daily_reward_progress`. Xem [Daily Reward](/features/daily-reward/class/).

**Battle Pass**
: Thẻ thưởng theo mùa. Tiến độ tăng khi đua xong (sự kiện `RaceCompleted` từ `UEventLoggerSubsystem`), lưu ở `vnracing_battlepass_progress`. Xem [Battle Pass](/features/battlepass/class/).

**Inbox**
: Hộp thư trong game (thư riêng và broadcast) có quà đính kèm. Admin gửi qua trang Inbox Admin. Xem [Inbox](/features/inbox/class/).

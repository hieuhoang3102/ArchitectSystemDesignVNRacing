---
title: "Daily Reward · Sequence Diagram"
description: "Luồng lấy thông tin chu kỳ điểm danh (UTC+7), nhận quà hôm nay và trả phí bù ngày bỏ lỡ."
---

> Nguồn: code hiện tại — `DailyRewardSubsystem.cpp`, `daily_reward.go`. Sơ đồ bấm vào để phóng to.

```mermaid
sequenceDiagram
    autonumber
    actor Player as Người chơi
    participant DR as UDailyRewardSubsystem
    participant RPC as daily_reward.go
    participant GI as wallet.go / inventory.go
    participant DB as PostgreSQL (Storage + Wallet)

    Player->>DR: RequestDailyRewardInfo()
    DR->>RPC: RPC prototype_get_daily_reward_info
    RPC->>DB: Đọc daily_reward_config/active_cycles + progress_<cycleId> + GetWallet
    RPC-->>DR: currentLoginDay, canClaimToday, freeClaimDay, nextReclaimCost
    DR-->>Player: OnDailyRewardInfoUpdated

    alt Điểm danh miễn phí hôm nay
        Player->>DR: RequestClaimTodayReward()
        DR->>RPC: RPC prototype_claim_daily_reward
        RPC->>RPC: Kiểm tra LastClaimDate != today (UTC+7) & targetDay <= currentLoginDay
        RPC->>DB: Ghi ClaimedDays + LastClaimDate vào progress_<cycleId>
        RPC->>GI: grantDailyRewardItem (UpdateWallet hoặc grantItems)
        RPC-->>DR: DailyRewardClaimResponse (claimedDay, walletCash, walletCoin)
    else Bù ngày đã lỡ (chỉ khi đã nhận quà hôm nay)
        Player->>DR: RequestReclaimPastReward(Day)
        DR->>RPC: RPC prototype_reclaim_daily_reward
        RPC->>RPC: Kiểm tra Day == len(ClaimedDays)+1 & đã claim hôm nay
        RPC->>GI: UpdateWallet (-cost) theo ReclaimCurrency (Cash hoặc Coin)
        RPC->>DB: Ghi ClaimedDays, ReclaimedDays, ReclaimCount++
        RPC->>GI: grantDailyRewardItem (cộng quà ngày Day)
        RPC-->>DR: DailyRewardClaimResponse
    end
    DR->>DR: DispatchGrantReward + SyncWalletBalancesToProfile
```

## 2. LiveOps Dashboard cấu hình & publish chu kỳ (`Tools/DailyRewardDashboard`)

```mermaid
sequenceDiagram
    autonumber
    actor Admin as LiveOps / Admin
    participant DASH as DailyRewardDashboard (server.js)
    participant EXP as export_catalog_from_uasset.js
    participant NK as Nakama Console / Storage API

    Admin->>DASH: POST /api/auth/login (bcrypt + HMAC 8h)
    opt Đồng bộ item mới từ UE
        Admin->>DASH: POST /api/catalog/sync
        DASH->>EXP: Đọc Content/Inventory/Data/DT_ItemDefinitions.uasset
        EXP-->>DASH: Cập nhật game_items_catalog.json
    end
    Admin->>DASH: GET /api/cycle/pull
    DASH->>NK: GET /v2/console/storage/daily_reward_config/active_cycles (fallback Storage/RPC)
    Admin->>DASH: POST /api/cycle/validate (8 rule ngày, gap, overlap, CarVisual clamp)
    Admin->>DASH: POST /api/cycle/publish
    DASH->>DASH: Lưu cycles_store.json
    DASH->>NK: PUT /v2/console/storage/daily_reward_config/active_cycles
```

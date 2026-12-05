---
title: "Achievement · Sequence Diagram"
description: "Luồng báo cáo sự kiện tiến độ, nhận notification mở khoá (401) và claim thưởng thành tựu."
---

> Nguồn: code hiện tại — `AchievementOnlineSubsystem.cpp`, `achievement.go`. Sơ đồ bấm vào để phóng to.

```mermaid
sequenceDiagram
    autonumber
    actor Player as Người chơi
    participant UI as UAchievementPanelWidget
    participant ACH as UAchievementOnlineSubsystem
    participant NK as UNakamaServiceSubsystem
    participant SRV as achievement.go
    participant PM as UProfileManagerSubsystem
    participant DB as Storage (prototype_racing_achievements)

    Note over ACH,DB: 1. Báo cáo hành động & mở khoá thành tựu
    ACH->>SRV: RPC prototype_achievement_report (events[{action, amount, mode}])
    SRV->>DB: CAS prototype_racing_achievements/progress (3 retries)
    alt Đạt TargetValue lần đầu
        SRV->>NK: Send Notification 401 ("achievement_unlocked")
        NK-->>ACH: NotificationReceived(401) -> RefreshFromServer()
        ACH-->>Player: OnAchievementUnlocked + PendingPopup
    end

    Note over Player,PM: 2. Người chơi bấm Claim trên UI
    Player->>UI: Click Button_Claim
    UI->>ACH: ClaimReward(AchievementId)
    ACH->>SRV: RPC prototype_achievement_claim {id}
    SRV->>DB: Kiểm tra Unlocked && !Claimed -> set Claimed=true
    SRV-->>ACH: {ok, id, reward {xp, currency}, achievement}
    ACH->>PM: EarnCurrency(reward.currency, ECurrencyType::Cash)
    ACH-->>UI: OnAchievementClaimResult(true)
```

:::note[Lưu ý hiện trạng code]
`rpcAchievementClaim` hiện chỉ đánh dấu `Claimed = true` trong `prototype_racing_achievements/progress`; việc cộng `RewardCurrency` vào hồ sơ hiện vẫn thực hiện cục bộ qua `UProfileManagerSubsystem::EarnCurrency`, chưa gọi `UpdateWallet` trên server (`achievement.go:260`).
:::

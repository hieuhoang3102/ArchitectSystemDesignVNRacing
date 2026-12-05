---
title: "Social & Rivals · Sequence Diagram"
description: "Luồng đồng bộ danh sách bạn bè (fan-in 5 request), gửi/nhận lời mời (301/302), chặn/bỏ chặn khôi phục bạn và xác định Rival."
---

> Nguồn: code hiện tại — `FriendServiceSubsystem.cpp`, `SocialCenterSubsystem.cpp`, `social_friends.go`, `social_block.go`, `main.go`. Sơ đồ bấm vào để phóng to.

```mermaid
sequenceDiagram
    autonumber
    actor Player as Người chơi
    participant SC as USocialCenterSubsystem
    participant FS as UFriendServiceSubsystem
    participant SRV as social_*.go / main.go
    participant DB as PostgreSQL (user_edge + Storage)

    Note over FS,DB: 1. Đồng bộ Social (Fan-in 5 luồng khi đăng nhập / RefreshAll)
    par Lấy bạn bè, chặn, lời mời & trạng thái phụ
        FS->>SRV: ListFriends (state 0=FRIEND, 3=BLOCKED, 2=INVITE_RECEIVED)
        FS->>SRV: RPC prototype_social_get_favourites
        FS->>SRV: RPC prototype_social_get_seen_requests
        FS->>SRV: RPC prototype_social_get_player_code
    end
    SRV-->>FS: Hợp nhất DisplayRows (online trước, sau đó A-Z)
    FS-->>SC: OnRequestsUpdated -> RecomputeBadge

    Note over Player,DB: 2. Tìm kiếm, gửi lời mời & nhận realtime (301 / 302)
    Player->>FS: SearchPlayer(9-digit code hoặc displayName)
    FS->>SRV: RPC prototype_social_search_user
    SRV->>DB: Tìm code_index:<code> hoặc users.display_name (bỏ qua nếu block)
    Player->>FS: SendFriendRequest(TargetUserId)
    FS->>SRV: RPC prototype_social_send_friend_request
    SRV->>DB: nk.FriendsAdd
    SRV-->>FS: Realtime Notify 301 (nếu mời mới) hoặc 302 (nếu đôi bên cùng mời)

    Note over Player,DB: 3. Chặn / Bỏ chặn & truy vấn Rival
    Player->>FS: SetBlock(TargetUserId, true/false)
    FS->>SRV: RPC prototype_social_set_block
    SRV->>DB: Lưu "friend" vào block_restore trước khi FriendsBlock; khôi phục 2 chiều khi unblock
    Player->>SRV: RPC prototype_get_rivals(user_ids[])
    SRV->>DB: Duyệt ngược prototype_racing_race_history/<targetId>
    SRV-->>Player: rivalIds[] (thắng ở lần chạm trán gần nhất)
```

---
title: "Multiplayer · Sequence Diagram"
description: "Luồng Private Lobby, Quick Match Coordinator (RangeTree + Outbox), cấp phát Dedicated Server Edgegap, vào đua & Predict."
---

> Nguồn: code hiện tại — `LobbyServiceSubsystem.cpp`, `MatchServiceSubsystem.cpp`, `MultiplayerWaitingRoomGameMode.cpp`, `RacingCarGameMode.cpp`, `lobby.go`, `qm_rooms.go`, `matchmaking_coordinator.go`, `predict.go`, `main.go`. Sơ đồ bấm vào để phóng to.

## 1. Private Lobby & Quick Match → Handoff Match

```mermaid
sequenceDiagram
    autonumber
    actor Player as Người chơi
    participant CLI as Lobby / MatchServiceSubsystem
    participant NK as lobby.go / qm_rooms.go / coordinator
    participant DB as PostgreSQL (qm_* + Storage)
    participant BROKER as main.go (handoffMatch)

    alt Luồng Private Lobby
        Player->>CLI: CreateLobby / JoinLobbyById / InviteFriend
        CLI->>NK: RPC prototype_create_lobby / join_lobby / invite_lobby
        NK->>DB: Ghi prototype_racing_lobbies + phát Notify 201..208
        Player->>CLI: SetLocalReady(true) + SelectTrack
        NK->>BROKER: tickPrivateLobbyCountdowns -> startHandoffMatch
    else Luồng Quick Match
        Player->>CLI: JoinQuickMatchRoom()
        CLI->>NK: RPC prototype_qm_join
        NK->>NK: QueueState.Join (RP window 300..1500) + MergeStep (RangeTree)
        NK->>DB: SaveRoomTx (qm_room, qm_membership, qm_outbox)
        NK-->>CLI: Outbox Relay (100ms) -> Notify 1 / 220 (qm_roster) / 222 (qm_countdown)
        NK->>BROKER: commitWaitingRoomMatch (AI fill sau 10s) -> startHandoffMatch
    end
    BROKER->>DB: Tạo match prototype_edgegap_handoff + registerPredictMatch + lưu prototype_racing_matches
    BROKER-->>CLI: Notify 204 (prototype_match_started)
```

## 2. Cấp phát Edgegap Dedicated Server, Predict, Vào Đua & Báo Kết Quả

```mermaid
sequenceDiagram
    autonumber
    participant CLI as UMatchServiceSubsystem / Controller
    participant BROKER as handoffMatch / predict.go
    participant EG as Edgegap API
    participant DS as Dedicated Server (WaitingRoom -> RaceGM)
    participant DB as PostgreSQL (Storage + Leaderboard)

    CLI->>BROKER: JoinHandoffMatch(matchId)
    BROKER-->>CLI: MatchData Opcode 4 (Pre-deploy countdown)
    BROKER->>EG: POST /v2/deployments (PR_SERVER_JOIN_TOKEN, PR_PLAYER_ROSTER)
    loop Poll mỗi 5s
        BROKER->>EG: GET /v1/status/{requestId}
    end
    EG-->>BROKER: Host + GamePort ready
    BROKER-->>CLI: MatchData Opcode 1 (DedicatedServerConnectionURL, PlayerJoinTokens)

    opt Người chơi đặt Predict trước khi đua
        CLI->>BROKER: RPC prototype_predict (5 req/10s, +15000 cash)
        BROKER-->>CLI: Realtime Notify 230 (predict)
    end

    CLI->>DS: ClientTravel (?JoinToken=...&PlayerId=...&ClientProtocol=1)
    DS->>DS: WaitingRoomGameMode (PreLogin + chờ đủ người hoặc 5s) -> ServerTravel(PR_TARGET_MAP)
    DS->>BROKER: HTTP S2S prototype_server_get_match_skins + prototype_match_started
    BROKER->>BROKER: closePredictMatch(matchId)
    Note over DS,CLI: Chạy cuộc đua ARaceTrackManager
    DS->>BROKER: S2S prototype_match_report_results
    BROKER->>DB: Lưu results vào prototype_racing_matches + prototype_racing_race_history
    DS-->>CLI: HandleRaceEndedCallToClient
    CLI->>BROKER: RPC prototype_update_rp_result (±30 RP)
    BROKER->>DB: Cập nhật prototype_racing_multiplayer/profile + prototype_racing_rp
    BROKER-->>CLI: MatchData Opcode 3 (Complete -> ClientTravel về Multiplayer_ClientLobby)
```

:::note[Lệch hợp đồng đã phát hiện khi đối chiếu code]
1. `LobbyServiceSubsystem.cpp` có gọi `prototype_start_lobby` / `prototype_start_lobby_countdown` và `lobby.go` có định nghĩa `rpcStartLobby` / `rpcStartLobbyCountdown`, nhưng cả 2 RPC này **chưa được đăng ký** trong `registerLobbyRPCs` (`lobby.go:99-119`).
2. Comment trong `MatchServiceSubsystem.h:315` ghi mã `221 qm_match_started`, nhưng `startHandoffMatch` (`main.go:953`) thực tế gửi mã `204` (`"prototype_match_started"`), khớp với handler ở `MatchServiceSubsystem.cpp:1406`.
3. `ProcessOutboxBatch` (`matchmaking_coordinator.go:602`) phát thông báo mã `1` (`"quick_match_roster"`), trong khi `notifyWaitingRoomRoster` (`qm_rooms.go:759`) phát mã `220`.
:::

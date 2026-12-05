---
title: "Multiplayer · Class Diagram"
description: "Class / struct bên trong LobbyServiceSubsystem, MatchServiceSubsystem, Dedicated Server WaitingRoom và Go runtime Lobby/QM/Broker/Predict."
---

> Nguồn: code hiện tại — `LobbyServiceSubsystem.h`, `MatchServiceSubsystem.h`, `Multiplayer/`, `UI/Multiplayer/`, `Server/Nakama/go-runtime/{lobby,qm_rooms,matchmaking_coordinator,matchmaking_queue_state,matchmaking_range_tree,predict,main}.go`. Sơ đồ bấm vào để phóng to.

## Client & Dedicated Server (Unreal Engine 5)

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
    class ULobbyServiceSubsystem {
        +CreateLobby()
        +JoinLobbyByCode(Code)
        +LeaveLobby()
        +InviteFriendToLobby(UserId)
        +SetReady(bReady)
        +SelectTrack(TrackConfig)
        +TransferHost(UserId)
        +KickMember(UserId)
        +OnLobbySnapshotUpdated
        +OnLobbyMatchStarted
        +OnLobbyCountdown
    }
    class UMatchServiceSubsystem {
        -EMatchmakingPhase Phase
        +JoinQuickMatchRoom()
        +LeaveQuickMatchRoom()
        +JoinMatch(MatchId)
        +SendPredictRequest()
        +StartDedicatedServerHandoff()
        +JoinDedicatedServer(Url, Token)
        +ReconcilePreRaceResume()
        +OnQuickMatchRoomUpdated
        +OnMatchReady
        +OnMatchCompleted
        +OnPredictNotification
    }
    class UMultiplayerLobbyWidget {
        +BindLobbySubsystem()
    }
    class UQuickMatchWidget {
        +OnFindMatchClicked()
    }
    class AQMShowroomDirector {
        +SpawnShowroomCars()
    }
    class AMultiplayerWaitingRoomGameMode {
        +BeginPlay()
        +PreLogin(Credentials)
        +PostLogin(NewPlayer)
        +TransitionToTargetMap()
    }
    class FPlayerValidator {
        +LoadConfigurationFromEnvironment()
        +LoadOrderedRosterFromEnvironment()
        +ValidateConnection(Credentials)
    }
    class ARacingCarGameMode {
        +RequestSkinsFromNakama()
        +TryAllocatePlayerGridSlot()
    }

    UMultiplayerLobbyWidget --> ULobbyServiceSubsystem
    UMultiplayerLobbyWidget --> AQMShowroomDirector
    UQuickMatchWidget --> UMatchServiceSubsystem
    AMultiplayerWaitingRoomGameMode ..> FPlayerValidator : PR_SERVER_JOIN_TOKEN / PR_PLAYER_ROSTER
    AMultiplayerWaitingRoomGameMode ..> ARacingCarGameMode : ServerTravel PR_TARGET_MAP
```

## Server (Nakama Go runtime · Lobby, Quick Match, Broker & Predict)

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
    class lobby_go {
        <<lobby.go>>
        +rpcCreateLobby()
        +rpcJoinLobby()
        +rpcInviteLobby()
        +rpcSetReadyLobby()
        +tickPrivateLobbyCountdowns()
    }
    class qm_rooms_go {
        <<qm_rooms.go>>
        +rpcQuickMatchJoin()
        +rpcQuickMatchLeave()
        +tickWaitingRoomFill()
        +commitWaitingRoomMatch()
    }
    class matchmaking_coordinator {
        <<matchmaking_coordinator.go>>
        +initializeQuickMatchCoordinator()
        +requireQuickMatchLeader()
        +StartOutboxRelay()
        +ProcessOutboxBatch()
    }
    class QueueState {
        <<queue_state / range_tree>>
        +Join()
        +MergeStep(limit)
        -dynamicRangeTree roomsByRP
        -deadlines minHeap
    }
    class handoffMatch {
        <<main.go>>
        +MatchInit()
        +MatchJoinAttempt()
        +MatchLoop()
        +allocateDedicatedServer()
        +completeMatchSession()
        +rpcMatchStarted()
        +rpcMatchReportResults()
        +rpcUpdateMMRResult()
    }
    class predict_go {
        <<predict.go>>
        +registerPredictMatch(matchID)
        +rpcPredict()
        +rpcPredictSnapshot()
        +closePredictMatch(matchID)
    }

    qm_rooms_go --> QueueState : RangeTree RP (300..1500)
    qm_rooms_go --> matchmaking_coordinator : Lease 15s + Outbox 100ms
    lobby_go ..> handoffMatch : startHandoffMatch
    qm_rooms_go ..> handoffMatch : commitWaitingRoomMatch
    handoffMatch ..> predict_go : register / drop / close
```

## Blueprint & UI Blueprint chính

| Asset | Lớp cha C++ | Vai trò |
|---|---|---|
| `GM_MultiplayerLobby` · `WBP_Multiplayer_Lobby` | `AGameModeBase` / `UUserWidget` | GameMode phòng chờ showroom đối thủ & màn hình Lobby |
| `WF_MatchMaking_Multiplayer` | `UMultiplayerHubWidget` | Hub tìm trận Multiplayer (Quick Match / Lobby / Predict) |
| `WBP_LobbyMatch` · `WBP_QuickMatch` | `UMultiplayerLobbyWidget` / `UQuickMatchWidget` | Quản lý phòng riêng, ghép cặp RangeTree & roster đối thủ |
| `WBP_SelectTrack_Multiplayer` · `WBP_InviteFriendMultiplayer` · `WBP_PlayerDisconnect` | `UUserWidget` | Chọn map phòng, mời bạn bè & thông báo mất kết nối |
| `BP_SimulatePhysicsCar_TestMultiplayer` | `ASimulatePhysicsCarWithCustom` | Xe vật lý cấu hình test/đồng bộ mạng Multiplayer |

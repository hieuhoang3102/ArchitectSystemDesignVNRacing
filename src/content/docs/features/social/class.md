---
title: "Social & Rivals · Class Diagram"
description: "Class / struct bên trong USocialCenterSubsystem, UFriendServiceSubsystem và các file Go social_*.go."
---

> Nguồn: code hiện tại — `Source/PrototypeRacing/Public/BackendSubsystem/Online/Social/`, `Server/Nakama/go-runtime/{social_friends,social_block,social_favourites,social_player_code,social_seen,social_debug,main}.go`. Sơ đồ bấm vào để phóng to.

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
    class USocialCenterSubsystem {
        -ESocialTab ActiveTab
        -FSocialBadgeState BadgeState
        +OpenSocial(Tab)
        +CloseSocial()
        +SetActiveTab(Tab)
        +PushToast(Toast)
        +ResolveFriendRequestPrompt(UserId, bAccept)
        +RecomputeBadge()
        +OnBadgeChanged
        +OnToastPushed
        +OnFriendRequestPrompt
    }
    class UFriendServiceSubsystem {
        -TArray~FSocialPlayerRow~ CachedFriends
        -TArray~FSocialPlayerRow~ CachedBlocked
        -TArray~FSocialPlayerRow~ CachedRequests
        -TSet~FString~ FavouriteUserIds
        -TSet~FString~ SeenRequestUserIds
        +SearchPlayer(Query)
        +SendFriendRequest(UserId)
        +AcceptFriendRequest(UserId)
        +DenyFriendRequest(UserId)
        +MarkRequestsSeen()
        +RefreshAll()
        +SetFavourite(UserId, bFav)
        +Unfriend(UserId)
        +SetBlock(UserId, bBlock)
        +OnDisplayRowsUpdated
        +OnFriendRequestReceived
        +OnRelationChanged
    }
    class UInboxServiceSubsystem {
        +OnSummaryChanged
        +OnGiftReceived
    }
    class UNakamaServiceSubsystem {
        +RequestRivalsForUsers(UserIds)
    }
    class social_friends_go {
        <<social_friends.go / social_block.go>>
        +rpcSearchUser()
        +rpcSendFriendRequest()
        +rpcRespondFriendRequest()
        +rpcUnfriend()
        +rpcSetBlock()
    }
    class social_meta_go {
        <<player_code / favourites / seen>>
        +rpcGetPlayerCode()
        +rpcGetFavourites()
        +rpcSetFavourite()
        +rpcGetSeenRequests()
        +rpcMarkRequestsSeen()
    }
    class rivals_go {
        <<main.go>>
        +writeRaceHistoryForMatch()
        +rpcGetRivals()
    }

    USocialCenterSubsystem --> UFriendServiceSubsystem
    USocialCenterSubsystem --> UInboxServiceSubsystem : badge tab Gift + toast
    UFriendServiceSubsystem --> UNakamaServiceSubsystem : RPC + Notify 301/302/303
    UFriendServiceSubsystem --> social_friends_go
    UFriendServiceSubsystem --> social_meta_go
    UNakamaServiceSubsystem --> rivals_go : prototype_get_rivals
```

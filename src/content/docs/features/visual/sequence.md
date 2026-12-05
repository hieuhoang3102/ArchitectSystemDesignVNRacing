---
title: "Visual, Audio & UI Core · Sequence Diagram"
description: "Luồng tối ưu Significance 0.25s, cập nhật chỉ báo đối thủ, định tuyến cảm ứng TouchRouter, phát Bink2 cinematic và Audio Pure-BP trong trận."
---

> Nguồn: code hiện tại — `LiteSignificanceManager.cpp`, `OpponentInfoManager.cpp`, `TouchRouter.cpp`, `CityCinematicPlaybackLibrary.cpp`, `MinimapSubsystem.h`. Sơ đồ bấm vào để phóng to.

```mermaid
sequenceDiagram
    autonumber
    actor Player as Người chơi
    participant TOUCH as UTouchRouter (IInputProcessor)
    participant SIG as ULiteSignificanceManager
    participant OPP as UOpponentInfoManager
    participant MINI as UMinimapSubsystem
    participant BINK as UCityCinematicPlaybackLibrary

    Note over SIG,OPP: 1. Vòng lặp tối ưu khoảng cách & HUD đối thủ trong trận
    loop Mỗi 0.25s (HandleTick)
        SIG->>SIG: Đo DistSquaredXY từ PlayerCamera tới Actor / Niagara
        SIG->>SIG: Bật/tắt ActorTick, HiddenInGame & Pause/Deactivate Niagara (> 100m)
    end
    loop Mỗi 0.1s (Visibility) & mỗi Frame (Nearest Threat)
        OPP->>OPP: Lọc tối đa 8 xe AI (< 90m) -> ShowName / TransitionToName / ShowPosition
        OPP->>OPP: Chiếu màn hình đối thủ sau lưng/sườn -> OnNearestRacersUpdated (Near/Medium/Far)
    end

    Note over Player,BINK: 2. Định tuyến cảm ứng đa điểm & phát Bink2 trên UI
    Player->>TOUCH: Touch / Pointer Move (PointerIndex)
    TOUCH->>TOUCH: LocateWindowUnderMouse -> quét FWidgetPath tìm UBaseTouchButton
    TOUCH->>TOUCH: SetTouchHover(false/true) không chặn input gốc
    Player->>MINI: Cập nhật LookActor & DrawPath trên Minimap
    BINK->>BINK: FTSTicker mỗi frame đẩy UpdateResources lên Render Thread cho BinkMediaTexture

    Note over Player,BINK: 3. Lobby Hub (WBP_UI512_MainScreen) & Audio System (Pure BP)
    Player->>Player: Trigger MusicCheckPoint / Bp_LoaTrigger -> Bp_Racing_Music_Manager chuyển track theo lap & Gate_finish
    Player->>Player: BP_PhysicAudio đọc RPM & DriftPulseCurve -> phát âm thanh động cơ / lốp qua BP_AudioListener
```

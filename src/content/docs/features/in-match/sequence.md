---
title: "In-Match & Progression · Sequence Diagram"
description: "Luồng một chặng đua VN Tour: kiểm tra fuel, travel, intro, countdown, vòng đời Drift/NOS/Ramp/Checkpoint và tổng kết phần thưởng."
---

> Nguồn: code hiện tại — `ProgressionCenterSubsystem.cpp`, `RacingCarGameMode.cpp`, `RaceTrackManager.cpp`, `SimulatePhysicsCar.cpp`, `SkillComboComponent.cpp`, `RampZone.cpp`. Sơ đồ bấm vào để phóng to.

```mermaid
sequenceDiagram
    autonumber
    actor Player as Người chơi
    participant PROG as UProgressionCenterSubsystem
    participant GM as ARacingCarGameMode
    participant TM as ARaceTrackManager
    participant CAR as ASimulatePhysicsCarWithCustom
    participant SKILL as USkillComboComponent
    participant GA as UGameAnalyticsSubsystem

    Note over Player,GA: 1. Chuẩn bị & Travel vào chặng đua VN Tour
    Player->>PROG: SetupRaceData() + TravelToCurrentRace()
    PROG->>PROG: Kiểm tra & trừ FuelTicks, dựng TravelOptions (TrackId, RaceMode, Difficulty, CityIndex)
    PROG->>GA: RecordRaceStart
    PROG->>GM: OpenLevel -> InitGame + SetupAICar (offline) + SpawnPlayerCar

    Note over GM,TM: 2. Intro & Bắt đầu chặng đua
    TM->>TM: OnDoneLoadingScreen -> PlayLevelIntroSequence -> PlayCarIntroSequence -> CreateCountdown
    TM->>TM: StartRace() (RaceModeState = Running) -> SignalRaceBegin (NetMulticast)
    TM->>PROG: InRaceHandlerStartCheckFanServiceProgress()

    Note over CAR,SKILL: 3. Vòng lặp vật lý trong trận (Drift, Ramp, NOS Combo, Checkpoint)
    loop Mỗi khung hình / AsyncTick
        Player->>CAR: Lái xe, phanh tay DriftMode(), ăn ANosPickUpItem hoặc qua ARampZone
        CAR->>SKILL: OnVehicleSkillReported (Drift / Air / Pursuit)
        alt Va chạm mạnh (OnHeavyCollision)
            SKILL->>SKILL: Ngắt chuỗi combo & reset GlobalSkillPoints
        else Đạt milestone hoặc hết cửa sổ
            SKILL-->>CAR: ReceiveBoostNitroFromComboNos -> BoostNitro()
        end
        TM->>TM: HandleVehicleDetectedAtCheckpoint (cập nhật Lap & Ranking)
    end

    Note over TM,GA: 4. Về đích & tổng kết VN Tour
    TM->>TM: MarkFinished(Completed) -> OutroSequence -> EndRace() (đóng băng AI)
    TM->>PROG: HandleRaceCompleted
    PROG->>GA: RecordRaceComplete / RecordRaceFail + Metrics
    PROG->>PROG: URewardCenterSubsystem + UProgressionSubsystem.RecordRaceResult (mở khoá City/Track)
```

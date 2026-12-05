---
title: "Editor & LiveOps Tools · Sequence Diagram"
description: "Luồng làm việc của các công cụ Editor (Import Shop CSV, Audit/Chunk Graph, BlueprintMerge, UnrealMCPython) và LiveOps Dashboard."
---

> Nguồn: code hiện tại — `PrototypeRacingEditor/*.cpp`, `VNRAssetOrganizer`, `BlueprintMerge`, `UnrealMCPython`, `DailyRewardDashboard/server.js`. Sơ đồ bấm vào để phóng to.

```mermaid
sequenceDiagram
    autonumber
    actor Team as Dev / Designer / LiveOps
    participant ED as PrototypeRacingEditor
    participant ORG as VNRAssetOrganizer / Merge
    participant MCP as UnrealMCPython (Port 12029)
    participant DASH as DailyRewardDashboard (Port 3000)
    participant NK as Nakama / Config Files

    Note over Team,NK: 1. Editor DataTable Importer & Achievement Export
    Team->>ED: ValidateCsv -> DryRunImport (PlanSignature) -> ApplyImport
    ED->>NK: Ghi DT_ShopCategories / DefaultGameplayTags.ini / DT_Map / achievements.json

    Note over Team,ORG: 2. Kiểm soát Chunk CDN & Merge Blueprint 3-way
    Team->>ORG: Mở Chunk Analyzer hoặc chạy -run=GenerateChunkGraph
    ORG->>NK: Phát hiện Chunk 0 leak, cập nhật DefaultChunkRules.ini & PrimaryAssetLabel
    Team->>ORG: BlueprintMerge 3-way (Context Menu hoặc -run=BlueprintMerge) -> p4 resolve

    Note over Team,MCP: 3. Tự động hoá Editor qua AI / Python MCP
    Team->>MCP: FastMCP stdio -> TCP UMCP (127.0.0.1:12029) -> python_call / livecoding_compile

    Note over Team,DASH: 4. LiveOps DailyRewardDashboard
    Team->>DASH: /api/catalog/sync -> /api/cycle/validate -> /api/cycle/publish
    DASH->>NK: PUT /v2/console/storage/daily_reward_config/active_cycles
```

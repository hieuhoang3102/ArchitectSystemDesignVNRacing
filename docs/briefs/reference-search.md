# Brief: Reference tra cứu Class / Interface / RPC cho site kiến trúc VNRacing

- **Ngày tạo:** 2026-12-08
- **Model Brainstorm:** Claude Opus 5.5
- **Model Triển khai đề xuất:** Gemini 4 Neon

## 1. Mục tiêu
Site kiến trúc (Astro + Starlight, repo này) chưa có phần **Reference**. Người mới cần tra nhanh: class/struct/interface/enum nào tồn tại, nằm ở file nào, thuộc tính năng nào; Nakama RPC & storage; thư mục nào làm gì; thuật ngữ. Dữ liệu phải **đúng với code hiện tại** của workspace `D:\WS_VNRACING_EID61_DEV\PrototypeRacing` (gọi tắt `CODE_ROOT`).

## 2. Scope
### In-scope (Làm)
1. **Script sinh dữ liệu một lần** `scripts/gen-reference.mjs` (Node 22, không thêm dependency):
   - Nhận `CODE_ROOT` qua tham số/biến môi trường (mặc định đường dẫn trên). Chỉ đọc, không ghi gì vào `CODE_ROOT`.
   - Quét mọi `*.h` trong `CODE_ROOT/Source/**` và `CODE_ROOT/Plugins/**` (kể cả SDK bên thứ ba: Nakama, GA-SDK, Edgegap, Monetiza…, Vehicle_Rig_Module, CustomBackdrop…), bỏ qua `Intermediate/`, `Binaries/`, `ThirdParty/` nếu là thư viện C thuần không có macro UE.
   - Bắt khai báo `UCLASS(` / `USTRUCT(` / `UINTERFACE(` / `UENUM(` và dòng `class|struct|enum class X : ...` ngay sau (bỏ qua `*_API` macro). Với UINTERFACE ghi cả cặp `UFoo` / `IFoo`. Ghi: `name`, `kind` (class/struct/interface/enum), `parent` (class cha đầu tiên), `interfaces` (các `I*` khác trong danh sách kế thừa), `module` (thư mục con cấp 1 dưới `Source/PrototypeRacing/{Public,Private}` hoặc tên plugin), `source` (`project` | `plugin-internal` | `sdk`), `file` (đường dẫn tương đối `CODE_ROOT`, dấu `/`), `line`, `meta` (Blueprintable/BlueprintType/Abstract nếu có trong macro).
   - Phân loại `source`: `Source/**` → `project`; plugin nội bộ = ChunkDownloaderCustom, SocialAuth, SimpleCarPhysics, Minimap, VNRAssetOrganizer, BlueprintMerge, UnrealMCPython, NiagaraUIRenderer, AsyncTickPhysics, MathHelper, CustomBackdrop, Vehicle_Rig_Module, ClickStudioIAP → `plugin-internal`; còn lại (Nakama, GA-SDK-*, EdgegapIntegrationKit, Monetiza*) → `sdk`. Đặt danh sách này thành một hằng trong script.
   - **Map sang trang C4:** với mỗi `src/content/docs/features/<f>/class.md`, nếu tên kiểu xuất hiện (word boundary) trong file thì gắn `features: ["<f>"]` → link `/features/<f>/class/`.
   - Quét `CODE_ROOT/Server/Nakama/go-runtime/*.go`:
     - RPC: mọi `RegisterRpc("<name>", <handler>)`; **lưu ý** có file đăng ký trong vòng lặp qua map/slice (vd `achievement.go:430` `RegisterRpc(name, fn)`) — phải resolve tên từ map literal đó, không được bỏ sót. Ghi `name`, `handler`, `file`, `line`.
     - Hooks / events / match / console: `RegisterBefore*`, `RegisterAfter*`, `RegisterEvent*`, `RegisterMatch(`, `RegisterConsoleHttp(`.
     - Storage collection: hằng `...Collection = "<value>"` và nơi dùng `Collection:`; ghi tên hằng, giá trị chuỗi, file.
     - Mã notify: hằng `Code`/`notify` số (vd 301/302/401/402/403) nếu khai báo dạng const; ghi tên + số + file.
   - Bên gọi RPC (nếu suy ra được): grep tên RPC trong `CODE_ROOT/Source/**/*.cpp` → `client`; trong `RacingCarGameMode*.cpp` / code server → `ds`; trong `Tools/DailyRewardDashboard/**` → `dashboard`. Không suy ra được thì để trống.
   - Xuất `src/data/reference/types.json`, `rpc.json` (gồm rpc, hooks, storage, notify), `meta.json` (thời điểm sinh, số lượng theo kind/source, P4 changelist nếu lấy được bằng `p4 changes -m1 //...#have` — không lấy được thì bỏ qua).
   - **Tự kiểm:** sau khi sinh, đọc lại từng `file` và xác nhận tên xuất hiện ở đúng `line`; đếm lại số macro bằng regex độc lập và so khớp tổng. Sai lệch → in lỗi và `process.exit(1)`.
2. **Trang Reference** (Starlight, thêm nhóm sidebar `Reference` trong `astro.config.mjs` sau ERD):
   - `src/content/docs/reference/index.mdx` — giới thiệu ngắn, cách dùng, link 4 trang con, hiển thị số liệu từ `meta.json`.
   - `reference/types.mdx` — component React `src/components/TypeIndex.tsx` (`client:load`): ô tìm (lọc tức thì theo tên, không phân biệt hoa thường, khớp chuỗi con), lọc theo `kind` và `source`, lọc theo module; bảng cột Tên · Loại · Kế thừa · Module · Nguồn · File:line · Tính năng (link C4). Render ảo/phân trang nếu cần cho ~1000 dòng, không giật. **Đồng thời** render sẵn danh sách tĩnh (HTML) tên + file để Pagefind index được (vd. bảng markdown sinh ra trong `.mdx` hoặc `<noscript>`/khối ẩn có `data-pagefind-body`) — mục tiêu: tìm `UCarDataProvider` bằng ô search chung của site ra trang này.
   - `reference/nakama.mdx` — bảng RPC (tên, handler, file:line, bên gọi), hooks/events/match/console, storage collections, mã notify. Có ô lọc như trên (tái dùng component, không viết component thứ hai nếu tham số hoá được).
   - `reference/folders.md` — bản đồ thư mục: `Source/PrototypeRacing/Public/*` (từng thư mục con), `Source/PrototypeRacingEditor`, từng `Plugins/*` (ghi nhãn nội bộ/SDK), `Server/Nakama/{go-runtime,modules,migrations}`, `Tools/DailyRewardDashboard`. Mỗi mục 1 dòng mô tả **dựa trên code thật** (đọc header/README trong thư mục), kèm link miền C3 (`/architecture/#...`) hoặc trang C4 liên quan. Số kiểu mỗi thư mục lấy từ `types.json`.
   - `reference/glossary.md` — ~25–40 thuật ngữ (DS, Edgegap handoff, PSO precache, chunk/pak, BuildManifest RSA-256, http_key, session lock, Quick Match lease/coordinator, waiting room, ServerTravel/ClientTravel, Go plugin `backend.so`, Nakama Console, storage collection, notify code, Battle Pass, Daily Reward cycle, Significance, ActorObjectPool, Subsystem, UINTERFACE…), mỗi mục 1–2 câu + link trang liên quan. Chỉ ghi điều có trong code/tài liệu site; không bịa.
3. Thêm 1 dòng vào `README.md` hướng dẫn chạy lại `node scripts/gen-reference.mjs`.

### Out-of-scope (Không làm)
- Tự chạy lại khi code đổi / CI / hook (làm sau).
- Trang onboarding "Bắt đầu cho người mới".
- Class C++ thuần không có macro reflection; chi tiết method/property từng kiểu.
- Sửa model LikeC4, các trang features, architecture.mdx (chỉ được thêm link tới Reference trong `index.md` nếu cần).
- Không commit/push.

## 3. Thiết kế & File dự kiến thay đổi
- `scripts/gen-reference.mjs` (mới): quét + tự kiểm, xuất JSON.
- `src/data/reference/{types,rpc,meta}.json` (mới, sinh ra, commit được).
- `src/components/TypeIndex.tsx` (mới): bảng lọc tham số hoá (cột, bộ lọc).
- `src/content/docs/reference/{index.mdx,types.mdx,nakama.mdx,folders.md,glossary.md}` (mới).
- `astro.config.mjs`: thêm nhóm sidebar Reference.
- `README.md`: 1 dòng lệnh sinh lại.
- Tham khảo: `src/components/DiagramView.tsx` (cách viết component React đang dùng), `scripts/validate-site.mjs` (validator link/fragment — trang mới phải qua).

## 4. Rủi ro & Edge cases cần giữ
- Header có macro trên nhiều dòng, `UCLASS()` rỗng, `class FOO_API UBar final : public UObject`, template base `TSharedFromThis<...>`, `enum class EFoo : uint8`, `UENUM()` cho `namespace` cũ (`namespace EFoo { enum Type ... }`) — phải bắt đúng tên.
- Trùng tên kiểu ở nhiều plugin/SDK: giữ tất cả, phân biệt bằng `file`.
- File `.h` có BOM/CRLF/UTF-16 — đọc an toàn.
- Không đưa secret vào site: **không** đọc/ghi giá trị `http_key`, token, `ENV` trong Dockerfile, `.env`; chỉ ghi tên RPC/hằng. Repo site được push lên GitHub.
- Kích thước JSON: nếu `types.json` > ~1 MB, bỏ trường thừa; không để build chậm rõ rệt.
- `validate-site.mjs` kiểm link nội bộ và fragment: mọi link `/features/...`, `/architecture/#...` phải tồn tại.

## 5. Ngưỡng hỏi Advisor (Claude Fable 5.2)
Chỉ gọi Advisor khi gặp một trong các tình huống:
- Phải đổi kiến trúc, API/contract, hoặc schema ngoài phạm vi brief này
- Đụng vấn đề bảo mật, phân quyền, dữ liệu nhạy cảm, hoặc race condition
- Sửa một lỗi thất bại 2 lần liên tiếp chưa rõ nguyên nhân gốc

## 6. Definition of Done (DoD)
- [ ] Hoàn thành đủ các mục In-scope, không sửa ngoài phạm vi
- [ ] Không có lỗi typecheck / lint / build
- [ ] Chạy qua toàn bộ lệnh kiểm chứng sau và pass 100% (cwd = repo site):
  - `node scripts/gen-reference.mjs` → exit 0, in tổng số theo kind/source; tổng UCLASS+USTRUCT+UINTERFACE+UENUM khớp đếm độc lập (≈990 tại thời điểm brief: Source 593, Plugins 397), số RPC = số tên RPC thực sự đăng ký (kể cả đăng ký trong vòng lặp)
  - `npx likec4 validate likec4`
  - `npm run build`
  - `node scripts/validate-site.mjs`
- [ ] Kiểm tay trên `npm run dev` (http://localhost:4321/reference/types/): gõ `URacingCarGameInstance` ra đúng 1 dòng, cột Tính năng link sang `/features/core-services/class/` mở được; ô Tìm kiếm chung của site (Pagefind, trên bản build) tìm `UCarDataProvider` ra trang Reference; `/reference/nakama/` có `prototype_account_delete` với file `account_management.go`.
- [ ] Báo cáo: danh sách file tạo/sửa, số liệu meta, các trường hợp parser bỏ qua (nếu có) kèm lý do.

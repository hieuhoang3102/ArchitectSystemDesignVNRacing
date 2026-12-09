# Brief: C1 cửa hàng ứng dụng + 3 sơ đồ hành trình người chơi

## Mục tiêu
Làm rõ ở mức C1 cách app đến tay người chơi (Google Play / App Store), cách mua đồ và tải nội dung CDN, đúng chuẩn C4: C1 giữ tĩnh, chi tiết từng bước nằm ở dynamic view.

## In-scope
- `system.c4`: khối `iap` thành "Cửa hàng ứng dụng" gồm Google Play & Apple App Store (vừa phát hành/cài app vừa thanh toán). C1 vẽ 2 store riêng, có mũi tên Người chơi → Store (cài app) và VNRacing → Store (thanh toán).
- 3 dynamic view mức container: `journeyInstall` (cài app + tải chunk CDN), `journeyPurchase` (IAP), `journeyPlay` (đăng nhập, đua online, tương tác).
- `architecture.mdx`: cập nhật mô tả C1, thêm mục "Hành trình người chơi" nhúng 3 sơ đồ.

## Out-of-scope
- Bước đội release upload build/chunk (thuộc Dev Tools).
- Không đưa key, package id, bundle id thật (repo public).
- Không đổi id `iap` (nhiều view feature đang tham chiếu).

## Definition of Done
- `npx likec4 validate likec4` ✓, `npm run build` ✓, `node scripts/validate-site.mjs` ✓.
- Ảnh chụp c1, journeyInstall, journeyPurchase, journeyPlay: đường vuông 90°, không chồng nhãn.

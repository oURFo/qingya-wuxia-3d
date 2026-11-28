# 沈青崖｜武俠角色展示

使用 Three.js 的靜態展示。角色由 JavaScript 建構網格，雲紋長袍使用 AI 生成的布料色彩貼圖。待機動畫由程式即時計算，包含呼吸、頭部轉動、袖臂、下襬與馬尾微動。

## 本機預覽

在此資料夾執行 `python preview.py`，開啟 http://127.0.0.1:8766/。瀏覽器需支援 WebGL 2。所有執行時資源都隨專案提供。

- 拖曳或方向鍵環繞模型。
- 滾輪、雙指或加減鍵縮放。
- 按鈕可暫停待機、開關自動旋轉或重設視角。
- 支援系統的減少動態效果偏好。

## 素材

使用內建 ImageGen 產出下列兩張素材。

- `assets/concept.png` — Original wuxia game character concept, full body centered vertical studio key art. Young adult male wandering swordsman Shen Qingya, realistic East Asian face, ink-black high ponytail, layered ink navy and jade green silk hanfu combat robes with embroidered cloud motifs and brass edging, black boots, slim jade-hilt straight sword held point down, misty mountains, cinematic warm rim light. Entire silhouette head to feet. Premium Chinese RPG character art. No text logo UI.
- `assets/brocade.png` — Square seamless flat PBR albedo textile material texture, dark muted ink jade silk brocade with tiny softly embroidered desaturated brass Chinese auspicious cloud curls, fine thread weave. Evenly distributed repeating pattern, edge seamless, straight overhead fabric scan, perfectly flat, no shadows or folds, no text. For original wuxia 3D role-playing game coat UV material.

Three.js r180 的 MIT 授權位於 `vendor/LICENSE`。


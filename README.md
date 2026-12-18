# 星渡り　虹星夜行

夜空を自由に飛び回り、3Dの弾幕の中を抜けていくブラウザゲームです。第一面「湖上の星詣で」と博麗霊夢戦を遊べます。

**本作は[東方Project](https://touhou-project.news/)の二次創作です。** 原作は上海アリス幻樂団（ZUN）で、本作は公式とは関係ありません。無料で、広告もありません。

## 遊ぶ

**▶ [ブラウザで遊ぶ](https://osame-30.github.io/danmaku-3d/)**

PC の Chrome または Edge で開いてください（WebGL 2 を使います）。音が出ます。ダウンロードした場合は `index.html` をそのまま開けば動きます。

| 操作 | キー |
|---|---|
| 一面を始める ／ 霊夢戦から ／ 区間練習（タイトル画面） | Enter ／ B ／ P |
| 左右に旋回 ／ 上昇・下降 | A D ／ E ↓ |
| 接近・離脱 ／ 加速 | W S ／ Shift |
| 注目先へ連射 ／ マウスで狙い撃ち | Z ／ 左クリック |
| ブレイジングスター（3.5秒間無敵） | C または Q |
| マスタースパーク（長押しで溜めて離す） | X ／ 中クリック |
| 視点の旋回 ／ 注目の切替 | 右ドラッグ ／ T |
| 時を止めて飛行 ／ 一時停止 | Space ／ Esc |
| 音の切替 ／ 全画面 | M ／ F |

自機の中央の白い点が当たり判定です。

くわしくはゲーム内の「操作方法」にあります。

## 自分の弾幕を作る

敵弾は `night-patterns.js` にまとまっています。書き換えて `index.html` を開き直すと、その弾幕の中を飛べます。ビルドは不要です。

- `night.js` … ステージ進行、戦闘、画面
- `index.html` … 飛行、カメラ、描画、射撃
- `shrine-pixel.js` … 立体ドットの霊夢

`sync.mjs` は作者の開発フォルダから公開版を作るためのもので、遊ぶときも改造するときも使いません。

## クレジット

- 原作・原曲：上海アリス幻樂団 ZUN
- 自機の霧雨魔理沙：[Rondline](#魔理沙の画像について) さん制作の MMD モデル「霧雨魔理沙 Ver.1.04NS」を、いろいろな角度から描き出した画像です。モデルデータは含みません。
- 立体ドットの霊夢：にがもんさん制作（セットアップ：しえらさん）の MMD モデル「にがもん式霊夢」の見た目を参考に、コードで形を組み立てたものです。モデルデータは含みません。
- 会話の立ち絵：画像生成 AI で作成
- 曲：「童祭　～ Innocent Treasures」「少女綺想曲　～ Dream Battle」のアレンジ。採譜の参考は [wag さん](https://touhou.pub/touhou_piano_library/arrangement_info.html?id=hr03_01)と [ALFetite さん](https://alfetite.com/sheet-music/touhou/8-4-2)
- 音源
  - ピアノ：[Salamander Grand Piano V3](https://github.com/sfzinstruments/SalamanderGrandPiano)（Alexander Holm、[CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)）
  - ギター：[FreePats Electric Guitar FSBS clean](https://github.com/freepats/electric-guitar-FSBS-clean)（CC0）を加工
  - ベース：Ample Bass P Lite
  - ドラム：[AVL Drumkits](http://www.bandshed.net/avldrumkits/)（Glen MacArthur、[CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)、制作した音楽は自由にライセンスできる例外つき）。付属の文書は `night-tracks.js` の先頭に収録

## ライセンス

プログラムは [MIT License](LICENSE) です。次のものは **MIT の対象外** です。

- 東方Project のキャラクター、世界観、原曲。[東方Projectの二次創作ガイドライン](https://touhou-project.news/guideline/)に従ってください。
- `index.html` に埋め込んだ魔理沙の画像
- `night-art.js` の立ち絵
- `night-tracks.js` の曲

### 魔理沙の画像について

元のモデルは、作者 Rondline さんの許可のない商業利用と、データの再配布が禁止されています（改変したものも同じです）。改造版を公開するときに広告や課金を入れる場合は、魔理沙の画像を別のものに差し替えてください。

# 星渡り　虹星夜行

夜空を自由に飛び回り、3Dの弾幕の中を抜けていくブラウザゲームです。第一面「湖上の星詣で」と博麗霊夢戦を遊べます。

**本作は[東方Project](https://touhou-project.news/)の二次創作です。** 原作は上海アリス幻樂団（ZUN）で、本作は公式とは関係ありません。無料で、広告もありません。

## 遊ぶ

**▶ [ブラウザで遊ぶ](https://osame-30.github.io/danmaku-3d/)**

PC の Chrome または Edge がおすすめです（WebGL 2 を使います）。スマホは横向きで遊べます。操作と案内は端末に合わせて切り替わります。音が出ます。ダウンロードした場合は `index.html` をそのまま開けば動きます。

| 操作 | 初めのキー |
|---|---|
| 一面を始める ／ 霊夢戦から ／ 区間練習 ／ 弾幕工房（タイトル画面） | Enter ／ B ／ P ／ O |
| 奥へ ／ 左へ ／ 手前へ ／ 右へ | W ／ A ／ S ／ D（矢印キーでも可） |
| 上へ ／ 下へ ／ 加速 | Space ／ Ctrl ／ Shift |
| 射撃（追尾弾つき） | 左クリック（カーソルを狙う）／ Z（ロックオン相手を狙う） |
| マスタースパーク（長押しで溜めて離す） | ホイール ／ X |
| ブレイジングスター（3.5秒間無敵） | C ／ Q |
| ロックオンの切替（なしの間は、マウスを動かして見回す） | T |
| 時を止めて飛行 ／ 一時停止 | G ／ Esc |
| 音の切替 ／ 全画面 | M ／ F |

キーは、タイトル画面か一時停止の「キー設定」（K）で変えられます。マウスのボタンも使えます。

被弾すると「中破」になり、射撃やマスタースパークが使えなくなります。しのげば復帰し、その間にもう一度当たると終わりです。空や敵から降る星を集めておくと、当たった瞬間にマスタースパークのボタンで星をひとつ放ち、被弾を帳消しにできます。

スマホでは、左のスティックで左右旋回・前進・後退、右のボタンで射撃とマスタースパーク（長押しで溜めて離す）、画面のドラッグで上下左右（上昇・下降も）に動きます。

自機の中央の白い点が当たり判定です。

下へ動きながら奥へ進む（Ctrl + W）と、ブラウザの「タブを閉じる」と重なります。F の全画面で遊ぶのがおすすめです（Chrome で確認）。全画面をやめるときは、F か Esc の長押しです。窓のままのときは、閉じる前に確認が出ます。

くわしくはゲーム内の「操作方法」にあります。

## 自分の弾幕を作る

タイトル画面の「弾幕工房」で、弾の形を指やマウスで描くと、3Dの弾幕になります。立体の形・色・回転・速さと、途中で止まるか、はじけるかを選んで、その中を飛べます。「友だちに渡すリンク」を送ると、開いた人もすぐその中を飛べて、描き足すこともできます。弾幕はリンクの中に入っているので、登録もサーバーも要りません。

プログラムで作りたい場合、敵弾は `night-patterns.js` にまとまっています。書き換えて `index.html` を開き直すと、その弾幕の中を飛べます。ビルドは不要です。

- `night-workshop.js` … 弾幕工房（描く画面と、共有リンクの読み書き）

- `night.js` … ステージ進行、戦闘、画面
- `index.html` … 飛行、カメラ、描画、射撃
- `shrine-pixel.js` … 立体ドットの霊夢
- `touch.js` … スマホ用のスティックとボタン

`sync.mjs` は作者の開発フォルダから公開版を作るためのもので、遊ぶときも改造するときも使いません。

## クレジット

- 原作・原曲：上海アリス幻樂団 ZUN
- 自機の霧雨魔理沙：自作の3Dモデル。AI を使ってコードで形を組み立てたもので、ほかの方のモデルや画像は使っていません。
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
- `index.html` に埋め込んだ魔理沙の3Dモデル
- `night-art.js` の立ち絵
- `night-tracks.js` の曲

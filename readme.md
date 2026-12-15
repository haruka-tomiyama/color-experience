# 色識別能力検査・色錯視計算モデル評価

## カラーマッチング実験

URLは `?mode=matching` でカラーマッチング、`?skip=1` で色覚検査省略に切り替えます（旧 `?skip-vision-check=1` も互換対応）。通常URLは従来の比較実験です。年齢・性別・同意と被験者ID生成は全モード共通です。

カラーマッチングは6条件をランダム順に提示し、右画像の球体だけをCIELABスライダー（初期値は `config.js` の `CONFIG.matching.initialLab`、刻み幅は `sliderStep`、基本範囲は `sliderRange`）で調整します。背景は変更せず、元画像の球体領域をD65 CIELABへ変換した画素差分を再利用して陰影を維持します。Lab↔sRGB変換はColor.js 0.7.1の `lab-d65` / `srgb` / `srgb-linear` を使用します。現在は `allowOutOfGamutRounding: true` のため、色域外の線形RGBを描画時に0〜1へ制限して8bit RGBへ丸め、実験を停止しません。保存するLab値はクリッピング前のスライダー値です。30秒制限、5秒灰色注視、確認・再試行・中断・タブ非表示時の中断を実装しています。

変換の回帰テストは `tests/matching-color-conversion.html` です。ブラウザで開くと、既存の `input/origin/` 6画像の球体領域についてRGB→Lab→RGBの往復誤差を確認します。テスト画面は実験UIから独立しています。

刺激対応は `CONFIG.matching.stimuli` に定義しています。基準画像・調整画像の元画像はいずれも既存の `input/origin/` 内の6画像を使用します。各画像は500×500、球体中心(250,250)、半径50pxであることを実験開始時に検証します。

GASでは `Participants` のJ列に色覚検査実施有無を数値で保存します（実施 `1`、スキップ `0`）。JSONの `experimentType`（`comparison` / `matching`）は保存先判定のために保持し、matching の6行は7列のみの `ColorMatching` シートへ保存します。シートの1行目は `被験者ID, 問題ID, 刺激条件, 出題順序, 最終L*, 最終a*, 最終b*` としてください。既存デプロイの `Code.gs` を更新して同じURLを継続利用します。

Vanilla JavaScriptで動作する静的Webサイトです。既存の色覚検査結果を構造化して保持し、終了後に計算モデル比較実験へ進みます。Googleフォームは使用しません。

## ファイル構成

- `index.html`：既存検査、説明、刺激提示、回答、送信画面
- `main.js`：既存検査の進行、結果保持、比較実験、再送信
- `config.js`：実験モード、時間、刺激対応、GAS URL
- `style.css`：無彩色中心のUIと固定レイアウト
- `colors.js` / `scoring.js`：既存の色票と採点
- `input/fiji/`、`input/goto/`、`input/origin/`：刺激画像
- `gas/Code.gs`：GASの受信・検証・排他制御・3シート保存

## 現在の刺激画像の確認結果

全画像ファイルは500×500ですが、比較実験の画面上では最大250×250pxで表示します。既存ファイルから確認できるのは次の3条件です。

| 条件 | 基準 | 比較 |
|---|---|---|
| green-red | `origin/green_green.png` | `green_red` |
| blue-yellow | `origin/blue_blue.png` | `blue_yellow` |
| dark-light | `origin/dark_dark.png` | `dark_light` |

逆方向の3条件は、指定された対応関係に従って設定しています。`origin/red_green.png` は `origin/green_green.png`、`origin/yellow_blue.png` は `origin/blue_blue.png`、`origin/light_dark.png` は `origin/dark_dark.png` として扱います。`fiji` と `goto` の逆方向ファイルは現状同一内容ですが、将来差し替えられるよう別パスで管理しています。

## 実験条件の変更

`config.js` の `CONFIG.experiment.comparisonMode` を `2` または `3` に変更します。

- `2`：3枚の組合せを各刺激条件で実施（6条件×3問=18問）
- `3`：Fiji・後藤・未補正を一度に提示（6条件×1問=6問）

同じ設定内の `observationTime`、`autoPresentationTime`、`restTime`、`randomizeTrials`、`randomizeImageLabels` を変更できます。画像A/B/Cと実際の手法の対応、全自動提示順、切り替え履歴は保存されます。

`comparisonMode` は被験者画面には表示せず、被験者が変更するUIもありません。

## 画像の追加・変更

1. 500×500で、対象物の位置・アスペクト比・色を変更せずに画像を配置します。
2. `CONFIG.stimuli` の `reference` と `images` に相対パスを追加します。
3. 変更前画像を `reference`、背景変更後画像を `images.origin` に設定します。
4. ファイル名だけで対応が分からない場合は設定前に画像内容を確認してください。

## GoogleスプレッドシートとGAS

### スプレッドシート作成

1. Googleスプレッドシートを新規作成します。
2. シート名を `Participants`、`ColorVision`、`Trials` に変更します。
3. 1行目にそれぞれ次の見出しを設定します。

`Participants`：A〜G列は既存のまま（被験者ID、実験開始日時、実験モード、設定バージョン、色覚検査ABC、完了状況、実験所要時間）。H列に年齢、I列に性別、J列に色覚検査実施有無（実施 `1`、スキップ `0`）を追加します。C列の実験モードは比較実験を `2` または `3`、カラーマッチングを `matching` として保存します。J列には実験種別を保存しません。既存列の順序や内容は変更しません。

`ColorVision`：1人1行で `被験者ID,H1,H2,L3,a3,b3,L5,a5,b5,pass` を保存します。H1/H2には色相環の色票ID（0〜15）を2桁連結した並び順、L3〜b5にはLab色票の並び順（0〜6）を保存します。未実施のH2またはLevel 1項目は `NA`、`pass` は研究データに使用可能なら `1`、不可なら `0` です。Pass判定は色相環PassかつLabのA/B判定、または検査スキップ時です。

`Trials`：被験者ID、モード、問題ID、刺激条件、出題順序、画像Aの手法、画像Bの手法、画像Cの手法、回答、最も近い手法、最も遠い手法、切り替え回数、各画像の観察時間、観察時間、切り替え履歴、タブ非表示

### GAS設定・デプロイ

1. スプレッドシートで「拡張機能」→「Apps Script」を開きます。
2. `gas/Code.gs` の内容を貼り付けて保存します。
3. `SHEETS` の名前が実際の3シート名と一致することを確認します。
4. 「デプロイ」→「新しいデプロイ」→種類「ウェブアプリ」を選びます。
5. 実行ユーザーは自分、アクセスできるユーザーは研究運用に合わせて設定します（匿名回答を受ける場合は「全員」）。
6. デプロイして表示されたWebアプリURLをコピーします。
7. `config.js` の `CONFIG.experiment.gasUrl` にURLを設定します。認証情報や秘密鍵は書きません。

既存のGASを更新する場合は、`Code.gs`を上書き保存した後、「デプロイ」→「デプロイを管理」→対象デプロイの編集→新しいバージョン→「デプロイ」を選びます。URLを変更した場合だけ、`config.js`の`gasUrl`も更新してください。

送信はJSONをPOSTし、GASのJSONレスポンスが `ok:true` の場合だけ成功表示します。通信エラー・HTTPエラー・検証エラーでは成功と表示せず、`localStorage` に保存した結果から再送信できます。GAS側ではスクリプトロックと被験者ID重複確認を行います。

## ローカル確認・公開

ローカルでは、ブラウザのファイル直接起動で画像が読めない場合があるため、プロジェクトルートで次を実行します。

```sh
python3 -m http.server 8000
```

ブラウザで `http://localhost:8000/` を開きます。GAS送信テスト時は一時的なテスト用スプレッドシートを使用し、URL設定後にテスト被験者で送信してください。ブラウザの開発者ツールでネットワーク応答が `ok:true` か確認します。

動作確認用に、URL末尾へ `?skip-vision-check=1` を付けると、年齢・性別・同意の入力後に視覚検査を省略し、満点（ABC判定A）の結果を記録して本実験へ進めます。このパラメータは localhost と GitHub Pages のどちらでも使えます。送信データには `visionCheckSkipped: true` と `colorVision.skipped: true` が付くため、研究データには使用しないでください。

GitHub Pagesでは、このフォルダをリポジトリにコミットし、Settings → Pages → GitHub Actionsまたは対象ブランチのルートを選択します。公開後のURLで画像パスとGAS送信を再確認してください。

## 集計

`Trials` のモード列を条件にして、手法別の選択回数・割合、刺激条件別分布、判断不能率、モード2の比較組合せ、モード3の近い/遠い選択を集計できます。`Participants` と `ColorVision` を被験者IDで結合すれば、色覚検査の合否別にも絞り込めます。必要に応じてスプレッドシートのピボットテーブルやグラフを作成してください。

## 注意

既存のD-15色票データと横断線計算には、元コードどおり暫定・未検証の注記があります。研究本番で使用する前に、色票値と採点法を正式資料で確認してください。

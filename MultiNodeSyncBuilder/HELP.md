# MultiNode Sync Builder ヘルプ & マニュアル / Help & Manual

> 📖 **全機能を 16 枚の最新スクリーンショットと GIF 動画で解説した公式ユーザーガイドはこちら**
> 👉 **[MultiNode Sync Builder ユーザー利用ガイド（HTML版）](https://synarrowz.github.io/AppSupport/MultiNodeSyncBuilder/)**
>
> 🌐 **製品紹介ページ ＆ インストール不要の 3 秒 Web ライブデモ**
> 👉 **[MultiNode Sync Builder LP](https://synarrowz.github.io/AppSupport/MultiNodeSyncBuilder/lp/)** / **[ライブデモを開く](https://synarrowz.github.io/AppSupport/MultiNodeSyncBuilder/lp/demo/?template=gantt_kanban)**
>
> 📖 **Full illustrated user guide (16 v1.0.4 screenshots & animated GIFs):**
> 👉 **[MultiNode Sync Builder Interactive User Guide (HTML)](https://synarrowz.github.io/AppSupport/MultiNodeSyncBuilder/?lang=en)**
>
> 🌐 **Product Page & 3-Second Live Browser Demo:**
> 👉 **[Product LP](https://synarrowz.github.io/AppSupport/MultiNodeSyncBuilder/lp/?lang=en)** / **[Open Live Demo](https://synarrowz.github.io/AppSupport/MultiNodeSyncBuilder/lp/demo/?template=gantt_kanban&lang=en)**

---

## アプリの概要 / App Overview

**MultiNode Sync Builder** は、タスク・人材・リスク・システム構成などのデータを **1 箇所に入力するだけ** で、ガントチャート・優先度マトリクス・9-Box 人材評価・システム構成図・統計グラフへ **1 クリックで自動同期** できる完全オフライン対応の Windows デスクトップアプリです。

プロジェクトデータはすべてお使いの PC 内の `.mnsb` ファイルに保存され、外部サーバーへ送信されることは一切ありません。AES-256 パスワード暗号化保存にも対応しているため、社外秘の人事評価（9-Box）や未公開の製品ロードマップも安心して管理できます。

**MultiNode Sync Builder** is a 100% offline Windows desktop app where you enter tasks, people, risks, or system components **once** and instantly sync them across Gantt timelines, priority matrices, 9-Box talent grids, architecture maps, and live statistics charts in **one click**.

All project data stays strictly on your PC in local `.mnsb` files with optional AES-256 password encryption—zero cloud uploads, no accounts, and no monthly subscription.

---

## 基本的な使い方（4 ステップ） / Quick Start (4 Steps)

1. **テンプレートを選ぶか、0 から新規作成 / Pick a Template or Start Blank**
   - 起動ダッシュボードから 6 種類の実用テンプレート（ガント＆カンバン／リスク評価マトリクス／機能優先順位付け／9-Box 人材評価／カスタマージャーニー／システム構成マップ）を選ぶか、「0 から新規作成」で始めます。
2. **ノードを追加・編集し、リンクで接続 / Add Nodes, Edit Details & Connect Links**
   - キャンバス空白をダブルクリックすると座標のレーン・日付・数値が自動入力されたノードを作成できます。ノード右クリックメニューからリンク作成・関連経路の一括選択・複製・分類切替・削除を素早く行えます。
3. **軸とビューを切り替えて多角的に分析 / Switch Axes & Views to Analyze**
   - 右側の「軸設定」やキャンバス下の軸カプセル `◀ ▶` で X/Y 軸・色・形・枠囲み（G）を切り替えたり、上部タブの「統計グラフ」から棒・積み上げ・折れ線・円・ドーナツグラフを生成し、クリックで該当ノードへドリルダウンできます。
4. **暗号化保存（`.mnsb`）や高解像度出力で共有 / Save Encrypted (`.mnsb`) or Export**
   - `Ctrl+S` で上書き保存。パスワード設定で AES-256 暗号化保存できます。有料版では Excel 双方向 CSV 連携（UTF-8 / Shift-JIS 自動判別）や高解像度 2x PNG / ベクター SVG 出力も利用できます。

---

## 主な機能 / Key Features

- **6 種の即戦力テンプレート / 6 Ready-to-Use Templates**: かんばんタイムライン、リスク評価マトリクス、機能優先順位付け、人材評価・9 ボックス（写真付き）、ジャーニーマップ、システム構成マップ。
- **描き直しゼロの軸マッピング / Zero-Redraw Axis Sync**: 横軸・縦軸・色・形状・枠囲み（グループハル）を 1 クリックで切り替え、自動で再配置。
- **スマート編集 UX / Smart Canvas Editing**: 空白ダブルクリック自動属性作成、レーン間ドラッグ＆ドロップ属性更新、ガントバー移動・リサイズ、ノード右クリックメニュー、範囲選択（`Shift+ドラッグ`）＆一括編集パネル。
- **マルチホップ依存経路ハイライト / Multi-Hop Dependency Highlighting**: ノードのホバー／選択で上流〜下流の連鎖影響を自動強調表示。
- **統計グラフ ＆ ドリルダウン / Live Stats Charts & Drill-Down**: 5 種類のチャート（棒／積み上げ／折れ線／円／ドーナツ）。クリックで該当条件のままキャンバスへ即ジャンプ。
- **表計算モード＆4 種のデータ型 / Table Mode & 4 Field Types**: ノード一覧／フィールド一覧モーダルで `select`・`number`・`currency`（JPY/USD/EUR）・`date_period` をまとめて定義・並び替え。
- **完全オフライン ＆ AES-256 暗号化保存 / 100% Offline & AES-256 Encryption**: 外部送信ゼロ、アトミック書き込み、`.mnsb` ファイル関連付け、ウィンドウへの `.mnsb` / `.csv` ドラッグ＆ドロップ読み込み対応。
- **ライト／ダークモード ＆ 日英リアルタイム切替 / Light/Dark Mode & Bilingual UI**: ツールバーから即座にテーマと言語を切替可能。

---

## 無料版と有料版（買い切り）の違い / Free vs Paid (One-Time Purchase)

| 項目 / Feature | 無料版 / Free | 有料版（買い切り） / Paid |
| :--- | :---: | :---: |
| 全 6 テンプレート ＆ 全ビュー同期 | ✅ | ✅ |
| 完全オフライン ＆ AES-256 暗号化保存 | ✅ | ✅ |
| ノード数（1 プロジェクトあたり） | 最大 7 個 / Up to 7 | **無制限 / Unlimited** |
| カスタムフィールド数 | 最大 3 個 / Up to 3 | **無制限 / Unlimited** |
| 選択肢数（select 型 1 項目あたり） | 最大 5 個 / Up to 5 | **無制限 / Unlimited** |
| Excel 双方向 CSV インポート / エクスポート | — | ✅（UTF-8 / Shift-JIS・検証付） |
| 高解像度 2x PNG / ベクター SVG 出力 | — | ✅（凡例付・ダークモード対応） |
| 料金形態 | 無料 | **買い切り（月額課金なし）** |

- Microsoft Store: https://apps.microsoft.com/detail/9PLFBNV1DCDN

---

## キーボードショートカット / Keyboard Shortcuts

- `Ctrl+S` : 上書き保存 / Save
- `Ctrl+Shift+S` : 名前を付けて保存 / Save As
- `Ctrl+O` : プロジェクトを開く（`.mnsb`） / Open
- `Ctrl+N` : 0 から新規プロジェクト作成 / New Blank Project
- `Ctrl+Z` / `Ctrl+Y` (`Ctrl+Shift+Z`) : 元に戻す / やり直す (Undo / Redo)
- `Ctrl+F` : ノード検索 / Search Nodes
- `Ctrl+A` : 表示中ノードをすべて選択 / Select All Visible Nodes
- `Shift + ドラッグ` : 範囲選択（複数ノード） / Marquee Multi-Select
- `Delete` : 選択中ノードを削除 / Delete Selected Node(s)
- `F1` : ヘルプを表示 / Open Help

---

## よくある質問 / Frequently Asked Questions (FAQ)

### Q. データはクラウドや外部サーバーに送信されますか？ / Is any data sent to the cloud?
**A.** いいえ。すべてのデータはお使いの PC 内の `.mnsb` ファイルに保存され、外部サーバーへ送信されることは一切ありません。
**A.** No. Everything is stored locally on your PC in `.mnsb` files and never transmitted externally.

### Q. オフライン環境でも有料版は使えますか？ / Does the Paid Version work offline?
**A.** はい。v1.0.4 以降、ローカルのオフラインライセンスキャッシュを優先確認するため、インターネット未接続環境でも有料版機能をそのまま利用できます。
**A.** Yes. Starting in v1.0.4, local offline Store license verification keeps Paid features unlocked even without an internet connection.

### Q. 暗号化した `.mnsb` のパスワードを忘れた場合、復元できますか？ / Can a forgotten password be recovered?
**A.** いいえ。パスワードを外部へ保管していないため、開発元でも復号できません。パスワード管理ツール等で安全に保管してください。
**A.** No. Because passwords are never stored externally, neither the app nor the developer can decrypt or recover a forgotten password.

### Q. PC を買い替えたとき、有料版は引き継げますか？ / Can I transfer my Paid upgrade to a new PC?
**A.** はい。購入時と同じ Microsoft アカウントで Microsoft Store にサインインしてインストールすれば、追加料金なしで自動反映されます。
**A.** Yes. Sign in to Microsoft Store with the same Microsoft account you purchased with, and your one-time upgrade carries over automatically.

### Q. `.mnsb` ファイルをダブルクリックしても開かない場合は？ / What if double-clicking a `.mnsb` file does not open the app?
**A.** v1.0.4 以降へアップデートして拡張子関連付けを有効にするか、右クリック →「プログラムから開く」→「MultiNode Sync Builder」、またはアプリ画面へのドラッグ＆ドロップで開いてください。
**A.** Update to v1.0.4+ for file association, or right-click → **Open with → MultiNode Sync Builder**, or drag and drop the file directly onto the app window.

---

## お問い合わせ / Contact
不具合の報告や機能のご要望は、[GitHubのIssue](https://github.com/SynArrowz/AppSupport/issues)までお願いいたします。
For bug reports and feature requests, please open an issue on our [GitHub Issues page](https://github.com/SynArrowz/AppSupport/issues).

[プライバシーポリシーはこちら / Privacy Policy](https://synarrowz.github.io/AppSupport/MultiNodeSyncBuilder/PRIVACY)

[トップページに戻る / Back to Top Page](https://synarrowz.github.io/AppSupport/)

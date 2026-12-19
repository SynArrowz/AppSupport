# LocalVoice Sync Minutes ヘルプ & マニュアル / Help & Manual

> 📖 **全機能を図解・画面キャプチャ付きで解説した公式ユーザーガイドはこちら**
> 👉 **[LocalVoice Sync Minutes ユーザー利用ガイド（HTML版）](https://synarrowz.github.io/AppSupport/LocalVoiceSyncMinutes/)**
>
> 📖 **Full illustrated user guide with screenshots of every feature:**
> 👉 **[LocalVoice Sync Minutes Interactive User Guide (HTML)](https://synarrowz.github.io/AppSupport/LocalVoiceSyncMinutes/)**

---

## アプリの概要 / App Overview

**LocalVoice Sync Minutes** は、会議やインタビューなどの録音・動画ファイルから、文字起こし・話者ごとの書き分け・議事録作成までを、お使いの Windows PC の中だけで完結できるデスクトップアプリです。

音声や議事録が外部のサーバーへ送信されることはないため、社外秘の会議や取引先との打ち合わせ、取材・研究インタビューなど、外部に出せない音声でも安心して使えます。声の特徴で話している人を自動的に見分けて書き起こし、一度「声紋」として名前を登録しておくと、次回以降の会議でも「田中」「佐藤」のように自動で名前が表示されます。

**LocalVoice Sync Minutes** is a Windows desktop application that transcribes audio and video recordings, separates speakers by voice, and creates structured meeting minutes completely locally on your PC.

Your audio files, transcripts, and minutes are never uploaded to external servers — making it safe for confidential business meetings, client interviews, and research recordings. It automatically separates utterances by voice, and once you register a speaker's voiceprint with their name, future meetings automatically label their utterances by real name.

---

## 基本的な使い方（4ステップ） / Quick Start (4 Steps)

1. **音声・動画を取り込む / Import Audio or Video**
   左メニューの「＋ 新しい音声を取り込む」を開き、ファイル（MP3 / WAV / M4A / MP4 / FLAC / OGG）をドロップして「処理を開始」をクリックします。
   Open **+ Import Audio**, drop your audio/video files (MP3, WAV, M4A, MP4, FLAC, OGG), choose your options, and click **Start Processing**.

2. **自動で文字起こし・話者分離・議事録作成 / Automatic Local Processing**
   複数ファイルを登録した場合も、1件ずつ順番に処理して完了した会議から即座に保存します。進捗は「処理状況」画面で確認できます。
   Files are processed sequentially on your PC and saved immediately upon completion. Track progress and estimated time in the **Processing** queue view.

3. **音声を聞きながら確認・修正（STEP 1） / Review & Edit with Synced Audio (STEP 1)**
   発言行の再生ボタンを押すと、その箇所から音声が再生され、読み上げ位置に合わせて文字がハイライトされます。ドラッグ選択で単語修正や話者分離、行間ダブルクリックで文字の挿入ができ、修正内容は議事録へ自動反映されます。
   Click Play on any utterance to listen with synchronized word highlighting. Drag-select text to edit words, split speakers, or delete text; double-click between characters to insert text. Edits automatically sync into your minutes.

4. **議事録の確認とファイル書き出し（STEP 2） / Review Minutes & Export (STEP 2)**
   要点・決定事項・ToDo に整理された議事録を確認・編集し、`.docx`（Word）/ `.md` / `.txt` / 文字起こし `.txt` / 字幕 `.srt` で書き出せます。英語翻訳版の作成や一括出力にも対応しています。
   Review or edit your structured minutes (summary, decisions, action items), optionally generate an English version or alternative styles, and export to `.docx`, `.md`, `.txt`, transcript `.txt`, or `.srt` subtitles.

👉 各画面の詳細な操作方法・スクリーンショットは **[ユーザー利用ガイド（HTML版）](https://synarrowz.github.io/AppSupport/LocalVoiceSyncMinutes/)** をご覧ください。

---

## 主な機能一覧 / Feature Highlights

- **完全オフライン処理 / 100% Offline Local Processing**: すべての処理が PC 内で完結。機内モードでも動作します。
- **声による話者分離と声紋登録 / Voice-Based Speaker Separation & Voiceprints**: 話している人を声で見分けて書き分け、名前を登録すると次回以降も自動で実名表示します（生音声は保存せず数値パターンのみ保存）。
- **音声連動の直感的な編集 / Audio-Synced Intuitive Editing**: カラオケ風ハイライト、自動追従、編集中の自動一時停止・再開、ドラッグ選択での単語修正・話者分離、無音区間への追記、元に戻す（`Ctrl+Z`）/ やり直し（`Ctrl+Y`）。
- **文字起こし先行ワークフロー / Transcript-First Workflow**: 文字起こしだけを先に作成し、誤字や話者名を整えてから議事録化できます。
- **まとめスタイルと複数タブ比較（Pro） / Multiple Summary Styles & Comparison Tabs (Pro)**: 標準会議・インタビュー・日常会話・講義ノート・商談レビューの5種に加え、カスタムプロンプト作成や同一会議での複数スタイル比較に対応。
- **用語辞書と表計算入力 / Term Dictionary & Spreadsheet Input**: 社名・人名・専門用語を一覧または Excel 風の表計算モードで一括登録・CSV 入出力。修正した固有名詞の自動学習にも対応。
- **5形式の書き出し＋英語翻訳 / 5 Export Formats + English Translation**: Word (`.docx`)、Markdown (`.md`)、テキスト (`.txt`)、文字起こし (`.txt`)、字幕 (`.srt`)、および英語議事録出力。

---

## よくある質問 / Frequently Asked Questions (FAQ)

### Q. 無料プランと Pro プラン（買い切り）の違いは？ / What is the difference between Free and Pro?
- **無料プラン（Free）**: 月 60 分まで処理可能（毎月 1 日リセット）、会議履歴は最大 3 件保持（古い会議を削除すると空き枠が回復）、声紋登録は最大 2 名、標準会議議事録スタイル。**文字起こし精度・話者分離・用語辞書・5形式書き出しは Pro と完全に同じ品質です（広告・透かしなし）。**
- **Pro プラン（買い切り）**: 月額課金なしの 1 回買い切り（Microsoft Store）。処理時間・会議履歴・声紋登録が無制限になり、全 5 種のまとめスタイル、カスタムプロンプト、複数スタイル比較タブ、英語テンプレートが解放されます。

- **Free**: Up to 60 minutes/month (resets on the 1st), up to 3 saved meetings (delete older ones to free slots), up to 2 voiceprints, and Standard Meeting Minutes style — with **the exact same transcription accuracy, speaker separation, dictionary, and all 5 export formats** (no ads or watermarks).
- **Pro (One-Time Purchase)**: No subscription. Unlocks unlimited processing minutes, unlimited meetings and voiceprints, all 5 summary styles, custom prompts, multi-tab comparison, and the English minutes template via Microsoft Store.

### Q. 元の音声ファイルはコピーされますか？ / Does the app duplicate my audio files?
**A.** いいえ。取り込んだ音声・動画ファイルは元の場所を直接参照するため、ストレージ容量を圧迫しません。元ファイルを移動した場合は、会議詳細の「参照元 ▾」→「再指定」から再リンクできます。
**A.** No. Imported audio/video files are referenced directly in place so they don't consume duplicate disk space. If you move the original file later, relink it via **Source ▾ → Relink** in the meeting view.

### Q. PC を買い替えたり再インストールしたとき、Pro 購入は引き継げますか？ / Can I restore my Pro purchase on a new PC or after reinstalling?
**A.** はい。購入時と同じ Microsoft アカウントで Microsoft Store にサインインし、アプリ内の「プラン」または「一般設定」画面にある「購入を復元」ボタンを押すことで復元できます。
**A.** Yes. Sign in to Microsoft Store with the same Microsoft account you used to purchase Pro, then click **Restore Purchases** in the **Plans** or **Settings** screen.

### Q. 処理にはどれくらい時間がかかりますか？ / How long does processing take?
**A.** お使いの PC の CPU 性能によって変わります。「一般設定」画面の「PC 処理速度目安」で、お使いの PC で 60 分の音声を処理する目安時間を確認できます。
**A.** Processing time depends on your PC's CPU. Check **Settings → PC Benchmark** to measure your PC's speed and estimated time for a 60-minute recording.

---

## お問い合わせ / Contact
不具合の報告や機能のご要望は、[GitHubのIssue](https://github.com/SynArrowz/AppSupport/issues)までお願いいたします。
For bug reports and feature requests, please open an issue on our [GitHub Issues page](https://github.com/SynArrowz/AppSupport/issues).

[プライバシーポリシーはこちら / Privacy Policy](https://synarrowz.github.io/AppSupport/LocalVoiceSyncMinutes/PRIVACY)

[トップページに戻る / Back to Top Page](https://synarrowz.github.io/AppSupport/)

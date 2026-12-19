# プライバシーポリシー / Privacy Policy

## アプリケーション名 / Application Name
LocalVoice Sync Minutes (SynArrowz)

## 個人情報の取り扱いについて / Handling of Personal Information
本アプリケーションは、ユーザーの個人情報、音声・動画ファイル、文字起こしテキスト、議事録、用語辞書、声紋特徴データ、利用統計（テレメトリ）、およびクラッシュレポートを収集、保存、または開発者や第三者の外部サーバーへ送信することは一切ありません。

This application does not collect, save, or transmit any user's personal information, audio/video files, transcripts, meeting minutes, custom dictionaries, speaker voiceprint data, usage telemetry, or crash reports to the developer or any third-party servers.

## データの保存と利用 / Local Data Storage & Usage
本アプリケーションで取り扱うすべてのデータは、お客様のWindows PC内（標準では `%LOCALAPPDATA%\LocalVoiceSyncMinutes`、およびお客様が指定した書き出し先フォルダ）にのみ保存され、外部サーバーへ送信されることはありません。

All data handled by this application is stored exclusively on your local Windows PC (by default in `%LOCALAPPDATA%\LocalVoiceSyncMinutes` and your chosen export folders) and is never transmitted to external servers.

| データの種類 / Data Type | 保存場所 / Storage Location | 管理・保護方針 / Storage & Protection Policy | 外部送信 / External Transmission |
|---|---|---|---|
| 音声・動画ファイル / Audio & Video Files | ローカルPCのみ / Local PC only | 元のファイルを直接参照し、処理時のみPC内で一時変換して文字起こし・話者分離を行います。 / Referenced directly on your PC and converted temporarily during local processing. | **なし / None** |
| 文字起こし・議事録・用語辞書・設定 / Transcripts, Minutes, Dictionary & Settings | ローカルPC（`meetings/`、`dictionary.json`、`settings.json`） | お客様自身の操作でいつでも確認・編集・削除できます。 / Fully under your control; view, edit, or delete anytime. | **なし / None** |
| 声紋プロファイル / Speaker Voiceprints | ローカルPC（`voiceprints.json`） | **生音声サンプルは保存しません。** 話者を識別するための数値パターン（192次元の特徴ベクトル）と表示名・累積秒数のみを保存します。アプリ内の「話者・声紋」画面からいつでも削除できます。 / **No raw voice recordings are saved.** Only numerical speaker feature vectors (192-dim embeddings), display names, and duration metadata are stored locally and can be deleted anytime in the Voiceprints screen. | **なし / None** |
| 無料枠の月間集計・ライセンスキャッシュ / Free Allowance & License Cache | ローカルPC（`usage_ledger.json`、`license_cache.dat`） | 無料プランの月間利用分数の集計、およびProライセンスのWindows DPAPI暗号化キャッシュ（現在のWindowsユーザー保護）を端末内にのみ保持します。 / Stores monthly Free-tier minutes and a Windows DPAPI-protected Pro entitlement cache locally on your device. | **なし / None** |

## ネットワーク権限（`internetClient`）の利用目的 / Network Capability (`internetClient`)
本アプリケーションのパッケージに含まれる `internetClient` 権限は、**Microsoft Store公式の課金API（`Windows.Services.Store`）による有料版（Pro・買い切り）の購入手続き、および再インストール・PC買い替え時の「購入を復元」操作にのみ使用**されます。

- 決済情報およびMicrosoftアカウントの認証はMicrosoft Corporationによって処理され、開発者がクレジットカード情報やアカウント情報を取得・保存することはありません。
- AI処理（文字起こし・話者分離・声紋照合・議事録生成・英語翻訳）はすべてアプリに同梱されたモデルをPC内で実行するため、購入後のライセンス状態を含め、**機内モード等のインターネット未接続環境でも完全に動作**します。
- 広告SDK、アクセス解析SDK、外部クラウドAI APIは一切含まれていません。

The `internetClient` capability declared in the app package is used **solely by the official Microsoft Store billing API (`Windows.Services.Store`) for purchasing or restoring the optional one-time Pro upgrade**.

- Payment processing and Microsoft account verification are handled directly by Microsoft Corporation. The developer never receives or stores your payment details or account credentials.
- All AI processing (transcription, speaker diarization, voiceprint matching, minutes generation, and English translation) runs locally on your PC using bundled models. All features — including your unlocked Pro status — work **completely offline (including in Airplane Mode)**.
- The app contains no advertising SDKs, analytics trackers, or external cloud AI calls.

## お問い合わせ / Contact
本アプリおよびプライバシーポリシーに関するご質問は、[GitHubのIssue](https://github.com/SynArrowz/AppSupport/issues)までお願いいたします。
If you have any questions regarding this application or this privacy policy, please open an issue on our [GitHub Issues page](https://github.com/SynArrowz/AppSupport/issues).

---

[使い方ガイド（画像付きマニュアル） / Visual User Guide](https://synarrowz.github.io/AppSupport/LocalVoiceSyncMinutes/) | [ヘルプ / Help](https://synarrowz.github.io/AppSupport/LocalVoiceSyncMinutes/HELP) | [トップページに戻る / Back to Top Page](https://synarrowz.github.io/AppSupport/)

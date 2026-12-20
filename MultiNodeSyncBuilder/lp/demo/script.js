// Global error banner for quick debugging in WebView2
const originalConsoleLog = console.log;
console.log = function(...args) {
    originalConsoleLog.apply(console, args);
    if (window.chrome && window.chrome.webview) {
        try {
            window.chrome.webview.postMessage({
                type: "ConsoleLog",
                message: args.map(a => {
                    if (typeof a === 'object' && a !== null) {
                        try { return JSON.stringify(a); } catch (_) { return String(a); }
                    }
                    return String(a);
                }).join(' ')
            });
        } catch (_) {}
    }
};

window.onerror = function(message, source, lineno, colno, error) {
    if (window.chrome && window.chrome.webview) {
        try {
            window.chrome.webview.postMessage({
                type: "ConsoleError",
                message: String(message || ""),
                source: String(source || ""),
                lineno: Number(lineno) || 0,
                colno: Number(colno) || 0,
                stack: error ? String(error.stack || "") : ""
            });
        } catch (_) {}
    }
    let errDiv = document.getElementById("debug-error-banner");
    if (!errDiv) {
        errDiv = document.createElement("div");
        errDiv.id = "debug-error-banner";
        errDiv.style = "position:fixed; bottom:16px; left:16px; background:#ef4444; color:#ffffff; padding:12px 32px 12px 16px; border-radius:8px; z-index:99999; font-family:monospace; font-size:12px; box-shadow:0 4px 12px rgba(0,0,0,0.3); max-width:400px; word-break:break-all; cursor:pointer;";
        errDiv.title = "クリックで閉じる / Click to dismiss";
        errDiv.onclick = function() { errDiv.remove(); };
        document.body.appendChild(errDiv);
    }
    const safeMsg = typeof escapeHtml === 'function' ? escapeHtml(String(message || '')) : String(message || '').replace(/[<>&"']/g, '');
    const safeSrc = typeof escapeHtml === 'function' ? escapeHtml(String(source || '')) : String(source || '').replace(/[<>&"']/g, '');
    errDiv.innerHTML = `<strong>JS Error:</strong> ${safeMsg}<br/><small>at ${safeSrc}:${Number(lineno) || 0}:${Number(colno) || 0}</small><span style="position:absolute; top:4px; right:8px; font-size:16px; font-weight:bold; color:rgba(255,255,255,0.8);">×</span>`;
    return false;
};

// === Panel Visibility Control ===
let panelVisibilities = {
    'node-detail-panel': false,
    'filter-control-panel': true,
    'stats-panel': true,
    'axis-control-panel': true,
    'info-panel': true,
    'date-scale-selector-container': false
};

// Localization Dictionary
const i18n = {
    ja: {
        tab_task: "ノード", tab_master: "フィールド", tab_filter: "🔍フィルタ",
        form_title: "📝 ノードの追加・編集", task_name: "ノード名 (必須)", task_name_ph: "例: プロジェクト開始",
        existing_links: "設定済みの関連ノード", task_memo: "メモ (任意)", task_memo_ph: "ノードの詳細や備考を入力...",
        task_image: "画像 (アイコン/写真)", btn_set_image: "画像を選択", btn_clear_image: "画像を削除",
        add_relation: "新しく関連を追加 (任意)", btn_save: "保存・更新", btn_cancel: "キャンセル", btn_delete: "ノードを削除",
        sec_basic_info: "基本情報", sec_fields: "フィールド属性", sec_relations: "関連ノード設定", sec_media_notes: "画像・メモ", field_search_ph: "フィールド名で検索...",
        master_title: "⚙️ フィールドの管理", master_edit_axis: "編集するフィールド", btn_add_axis: "＋フィールドを追加",
        axis_name_ph: "フィールド名", btn_del_axis: "フィールドを削除", axis_items: "このフィールドに含まれる選択肢",
        new_item_ph: "新しい選択肢を追加", btn_add: "追加",
        filter_title: "🔍 フィルタリング", filter_task: "ノードを選択して絞り込み", filter_task_ph: "ノード名で検索...",
        select_all: "すべて選択", deselect_all: "すべて解除", btn_reset_filters: "すべてのフィルタをリセット",
        view_graph: "📊 グラフ", view_table: "📋 ノード一覧", view_master: "⚙️ フィールド一覧",
        axis_x: "横軸:", axis_y: "縦軸:", axis_label_pos: "文字位置:", pos_top: "上", pos_center: "中央", pos_bottom: "下",
        axis_group: "枠囲み(G):", link_mode: "🔗 直感リンクモード", graph_search_ph: "ノードを検索...",
        btn_export_graph: "🖼️ グラフを保存", btn_validate: "✅ データ検証", btn_reset: "🗑️ リセット",
        stats_title: "📊 統計情報", legend_title: "📋 凡例", color_by: "● 色分け", shape_by: "▲ 形状分け",
        view_stats_chart: "📈 統計グラフ", stats_chart_config_header: "グラフ設定",
        task_table_title: "ノードリスト", btn_save_changes: "💾 変更を保存して反映", btn_export_csv: "⬇️ CSV書き出し",
        btn_import_csv: "CSV読み込み", btn_new_task: "＋ 新規ノード追加", master_table_title: "フィールドリスト",
        msg_already_exists: "既に存在します", msg_no_graph: "グラフがありません", export_title: "書き出し形式を選択",
        export_png: "PNG形式で保存", export_svg: "SVG形式で保存", export_cancel: "キャンセル", msg_saving: "保存ウィンドウを開いています...",
        csv_col_name: "ノード名", csv_col_memo: "メモ", unset: "未設定", msg_csv_export: "CSV書き出し完了", msg_csv_master_export: "フィールドCSV書き出し完了",
        msg_csv_import: "CSVインポート完了", msg_csv_master_import: "フィールドCSVインポート完了", validate_unset: "ノード「{0}」の「{1}」が未設定です",
        validate_orphan: "ノード「{0}」はリンクがありません", validate_ok: "✅ データに問題はありません", validate_result: "データ検証結果:",
        confirm_reset: "すべてのデータをリセットしますか？\nこの操作は元に戻せません。", msg_reset: "データをリセットしました",
        default_project: "プロジェクト", default_graph: "グラフ", label_x_axis: "横軸:", label_y_axis: "縦軸:", confirm_delete_link: "「{0}」から「{1}」へのリンクを削除しますか？",
        btn_new_project: "📁+ 新規プロジェクト", title_new_graph: "新しいグラフを追加", title_delete_graph: "グラフ削除",
        axis_type_label: "型", type_select: "単一選択", type_number: "数値", type_currency: "通貨", type_date_period: "日付（期間）",
        currency_unit: "通貨単位", start_date: "開始日", end_date: "終了日", gantt_mode: "ガントチャートモード",
        type_info_number: "各ノードに数値を入力します。", type_info_currency: "各ノードに金額を入力します。",
        type_info_date_period: "各ノードに終了日（必須）と開始日（任意）を入力します。X軸に設定するとガントチャートとして表示されます。",
        no_value: "未入力", period_separator: "～",
        "Status": "ステータス", "Priority": "優先度",
        "To Do": "未着手", "In Progress": "進行中", "Done": "完了",
        "High": "高", "Medium": "中", "Low": "低",
        "None": "指定なし",
        shape_circle: "●",
        shape_square: "■",
        shape_triangle: "▲",
        shape_diamond: "◆",
        shape_pentagon: "⬠",
        shape_hexagon: "⬡",
        shape_star: "★",
        "shape_double-circle": "●●",
        "shape_double-square": "■■",
        "shape_double-triangle": "▲▲",
        "shape_double-diamond": "◆◆",
        "shape_double-hexagon": "⬡⬡",
        scale_day: "日",
        scale_week: "週",
        scale_month: "月",
        scale_quarter: "四半期",
        scale_year: "年",
        scale_label: "スケール:",
        width_adjust: "幅調整",
        title_export_graph: "グラフを保存",
        title_validate: "データ検証を実行",
        title_reset: "すべてのデータをリセット",
        btn_delete_selected_nodes: "🗑️",
        btn_delete_selected_master: "🗑️",
        confirm_delete_selected_nodes: "選択した {0} 個のノードを完全に削除しますか？\n（関連するリンクも削除されます）",
        confirm_delete_selected_master: "選択したフィールド項目（フィールド: {0}個, 選択肢: {1}個）を完全に削除しますか？\n（ノードに設定された値は削除または「未設定」に戻ります）",
        msg_no_nodes_selected: "削除するノードが選択されていません。",
        msg_no_master_selected: "削除するフィールドまたは選択肢が選択されていません。",
        btn_project_mgmt: "📁 プロジェクト管理",
        project_mgmt_title: "プロジェクト管理",
        tab_project_list: "📋 プロジェクト一覧",
        tab_project_fields: "⚙️ フィールドリスト",
        project_name_label: "プロジェクト名",
        project_memo_label: "プロジェクトメモ/概要",
        btn_add_project_field: "＋ フィールドを追加",
        project_settings_title: "プロジェクト設定",
        btn_delete_selected_project_fields: "🗑️",
        confirm_delete_project_fields: "選択したプロジェクトフィールドを完全に削除しますか？\n（プロジェクトに設定された値も削除されます）",
        msg_no_project_fields_selected: "削除するフィールドが選択されていません。",
        unified_node_mgmt_title: "ノード＆フィールド管理",
        tab_node_list: "📋 ノードリスト",
        tab_field_list: "⚙️ フィールドリスト",
        panel_node_mgmt: "操作パネル",
        stats_tab_text: "🔢 数値",
        stats_tab_chart: "📈 グラフ",
        stats_chart_groupby: "切り口:",
        stats_chart_metric: "集計値:",
        stats_chart_type: "種類:",
        stats_chart_type_bar: "📊 棒グラフ",
        stats_chart_type_stacked: "🥞 積み上げグラフ",
        stats_chart_type_line: "📈 折れ線グラフ",
        stats_chart_type_pie: "🍕 円グラフ",
        stats_chart_type_donut: "🍩 ドーナツグラフ",
        stats_chart_err_no_axes: "切り口と集計値を設定してください",
        stats_chart_err_no_data: "データなし",
        stats_total: "合計",
        stats_chart_direction: "方向:",
        stats_chart_direction_horizontal: "⇆ 横方向 (左から右)",
        stats_chart_direction_vertical: "⇅ 縦方向 (下から上)",
        node_size: "🔷 ノードサイズ",
        node_size_short: "サイズ%",
        size_scaling: "サイズ連動",
        item_size_title: "ノードサイズ(%)",
        edit_image_title: "ノード画像の配置調整",
        edit_image_help: "ドラッグして画像を移動できます",
        image_zoom: "ズーム",
        btn_edit_image: "編集",
        menu_view: "表示パネル",
        menu_view_details: "詳細パネル",
        menu_view_filter: "フィルターパネル",
        menu_view_stats: "統計パネル",
        menu_view_node_mgmt: "操作パネル",
        menu_view_axis_settings: "軸設定",
        menu_view_legend: "凡例",
        menu_view_scale: "スケール",
        axis_settings_header: "軸設定",
        scale_header: "スケール",
        node_details_header: "✏️ 詳細パネル",
        save_project_title: "プロジェクトの保存",
        save_use_password_label: "パスワードを設定して保存する",
        save_password_label: "パスワード",
        save_password_confirm_label: "パスワード（確認用）",
        save_password_warning: "※パスワードを紛失した場合、データを復元・解除することは開発者側でも不可能です。大切に保管してください。",
        decrypt_project_title: "パスワード保護の解除",
        decrypt_prompt: "このファイルはパスワードで保護されています。パスワードを入力してください。",
        decrypt_password_label: "パスワード",
        decrypt_btn: "解除して開く",
        
        // Add new localization strings
        startup_desc: "プロジェクトの開始方法を選択してください",
        startup_scratch_title: "0から新規作成",
        startup_scratch_desc: "空のプロジェクトを作成し、独自のフィールドやノードを追加して最初から構築します。",
        startup_open_title: "保存済みのファイルを開く",
        startup_open_desc: "以前にエクスポートしたプロジェクトファイル (.mnsb) を読み込んで再開します。",
        startup_recent_title: "最近使用したプロジェクト",
        startup_templates_title: "テンプレートから作成 (6種)",
        template_gantt_title: "かんばんタイムライン",
        template_gantt_desc: "進捗ステータスと期間、優先度、工数を組み合わせて開発ロードマップを管理。",
        template_risk_title: "リスク評価マトリクス",
        template_risk_desc: "発生確率と影響度の5段階マトリクスで脅威を可視化、対策状況を追跡。",
        template_value_title: "機能優先順位付け",
        template_value_desc: "開発コスト (Effort) とユーザー価値の2軸で、クイックウィン機能を見極め。",
        template_nine_box_title: "人材評価・9ボックス",
        template_nine_box_desc: "社員のパフォーマンスとポテンシャルをマッピングし、育成や後継者計画に利用。",
        template_journey_title: "ジャーニーマップ",
        template_journey_desc: "カスタマージャーニー各フェーズでの満足度をマッピングし、行動動線を追跡。",
        template_system_title: "システム構成マップ",
        template_system_desc: "DNS/CDN、Web、API、DBレイヤーと環境(本番/検証)ごとの接続・セキュリティ可視化。",
        crop_x: "X位置 (px)",
        crop_y: "Y位置 (px)",
        title_undo: "元に戻す (Ctrl+Z)",
        title_redo: "やり直す (Ctrl+Y)",
        title_theme: "ダーク/ライトテーマ切り替え",
        title_templates: "テンプレート",
        title_view: "表示パネル設定",
        title_tools: "設定・ツール",
        tooltip_duplicate_nodes: "選択ノードを複製",
        tooltip_delete_nodes: "選択ノードを削除",
        tooltip_duplicate_fields: "選択項目を複製",
        tooltip_delete_fields: "選択項目を削除",
        title_drag: "ドラッグして移動",
        title_minimize: "最小化",
        title_restore: "元に戻す",
        title_close: "閉じる",
        tooltip_delete_project_fields: "選択フィールドを削除",
        project_memo_ph: "プロジェクトの詳細を入力...",
        bulk_edit_title: "👥 一括編集",
        bulk_selected_suffix: "個のノードが選択されています",
        bulk_set_value: "一括値変更",
        btn_apply: "適用",
        btn_delete_bulk: "削除",
        btn_copy: "複製",

        // Dynamic template attributes translation
        "Effort": "工数", "Review": "レビュー中",
        "Probability": "発生確率", "Impact": "影響度", "Risk Level": "リスクレベル", "Mitigation Status": "対策状況",
        "Almost Certain": "ほぼ確実", "Likely": "可能性高い", "Possible": "あり得る", "Unlikely": "可能性低い", "Rare": "極めて稀",
        "Critical": "致命的", "Major": "重大", "Moderate": "中程度", "Minor": "軽微", "Negligible": "無視可能",
        "Extreme": "極大", "Not Started": "未着手", "Mitigated": "対策済",
        "Value": "ユーザー価値",
        "Performance": "業績評価", "Potential": "潜在能力",
        "Stage": "ステージ", "Satisfaction": "満足度", "Touchpoint": "接点",
        "Awareness": "認知", "Consideration": "検討", "Purchase": "購買", "Retention": "継続", "Advocacy": "推奨",
        "Very Satisfied": "大変満足", "Satisfied": "満足", "Neutral": "普通", "Dissatisfied": "不満", "Very Dissatisfied": "大変不満",
        "Web/Ad": "ウェブ広告", "Website": "公式サイト", "Store/App": "店舗・アプリ", "Email/Push": "メルマガ・通知", "SNS/Reviews": "SNS・口コミ",
        "Layer": "レイヤー", "Environment": "環境", "Security Level": "セキュリティ",
        "DNS/CDN": "DNS/CDN", "Web Proxy": "ウェブプロキシ", "API Gateway": "APIゲートウェイ", "Microservices": "マイクロサービス", "Database": "データベース",
        "Production": "本番環境", "Staging": "検証環境", "Development": "開発環境",
        "Strict": "厳格", "Basic": "基本",

        // HR Fields
        "Job Title": "役職", "Salary (Annual)": "年収", "Years of Service": "勤続年数", "Department": "所属部署",
        "CEO": "代表取締役", "Director": "取締役", "Manager": "部長", "Leader": "課長", "Member": "一般社員",
        "Sales": "営業部", "Engineering": "技術開発部", "HR": "人事部", "Marketing": "マーケティング部",
        csv_error_title: "CSVインポートエラー",
        csv_error_desc: "インポートしたCSVの中に無効な値が検出されました。エラー箇所はグラフ上では一時的に「未設定 (unset)」として扱われます。モーダルを閉じると、ノード管理テーブルの対象項目が赤くハイライトされますので、正しい値に修正してください。",
        csv_error_col_node: "ノード名",
        csv_error_col_field: "フィールド",
        csv_error_col_value: "入力値",
        csv_error_col_reason: "エラー理由",
        csv_error_close: "閉じる",
        err_invalid_select: "選択肢にありません(候補: {0})",
        err_invalid_number: "無効な数値形式です",
        err_invalid_date: "無効な日付フォーマットです(YYYY-MM-DD または YYYY-MM-DD ~ YYYY-MM-DD)",
        err_date_order: "開始日は終了日より前である必要があります",
        premium_modal_title: "有料版機能",
        premium_modal_badge: "買い切り・サブスクなし",
        premium_modal_message: "この機能は有料版の機能です。一度の購入でずっと使える買い切りアップグレードをご検討ください。",
        premium_benefit_1: "ノード数・カスタムフィールド数・選択肢数の上限を完全解除（無料版: 7 / 3 / 5）",
        premium_benefit_2: "Excel連携のCSVインポート／エクスポート（UTF-8・Shift-JIS自動判別）",
        premium_benefit_3: "資料作成に使える高解像度2x PNG／ベクターSVG出力（凡例込み）",
        premium_benefit_4: "完全オフライン＆AES-256暗号化対応 — 一度の購入で永続利用",
        premium_modal_buy_btn: "買い切りで解放する",
        review_banner_title: "使い心地はいかがですか？",
        review_banner_desc: "気に入っていただけたら、Microsoft Store のレビューで応援していただけると開発の励みになります。",
        review_btn_now: "レビューを書く",
        review_btn_later: "あとで",
        review_btn_never: "今後表示しない",
        btn_close: "閉じる",
        btn_confirm: "確認",
        btn_unlink: "解除"
    },
    en: {
        tab_task: "Node", tab_master: "Field", tab_filter: "🔍Filter",
        form_title: "📝 Add/Edit Node", task_name: "Node Name (Required)", task_name_ph: "e.g. Project Start",
        existing_links: "Existing Links", task_memo: "Memo (Optional)", task_memo_ph: "Enter node details...",
        task_image: "Image (Icon/Photo)", btn_set_image: "Select Image", btn_clear_image: "Clear Image",
        add_relation: "Add New Relation (Optional)", btn_save: "Save/Update", btn_cancel: "Cancel", btn_delete: "Delete Node",
        sec_basic_info: "Basic Info", sec_fields: "Fields / Attributes", sec_relations: "Relations / Links", sec_media_notes: "Media & Notes", field_search_ph: "Search fields...",
        master_title: "⚙️ Field Management", master_edit_axis: "Edit Field", btn_add_axis: "＋Add Field",
        axis_name_ph: "Field Name", btn_del_axis: "Delete Field", axis_items: "Items in this Field",
        new_item_ph: "Add new item", btn_add: "Add",
        filter_title: "🔍 Filtering", filter_task: "Filter by Node", filter_task_ph: "Search by node name...",
        select_all: "Select All", deselect_all: "Deselect All", btn_reset_filters: "Reset All Filters",
        view_graph: "📊 Graph", view_table: "📋 Node List", view_master: "⚙️ Field List",
        axis_x: "X-Axis:", axis_y: "Y-Axis:", axis_label_pos: "Label Pos:", pos_top: "Top", pos_center: "Center", pos_bottom: "Bottom",
        axis_group: "Grouping (G):", link_mode: "🔗 Intuitive Link Mode", graph_search_ph: "Search nodes...",
        btn_export_graph: "🖼️ Save Graph", btn_validate: "✅ Validate Data", btn_reset: "🗑️ Reset",
        stats_title: "📊 Statistics", legend_title: "📋 Legend", color_by: "● Color By", shape_by: "▲ Shape By",
        view_stats_chart: "📈 Stats Chart", stats_chart_config_header: "Chart Settings",
        task_table_title: "Node List", btn_save_changes: "💾 Save Changes", btn_export_csv: "⬇️ Export CSV",
        btn_import_csv: "Import CSV", btn_new_task: "＋ New Node", master_table_title: "Field List",
        msg_already_exists: "Already exists", msg_no_graph: "No graph available", export_title: "Select Export Format",
        export_png: "Save as PNG", export_svg: "Save as SVG", export_cancel: "Cancel", msg_saving: "Opening save window...",
        csv_col_name: "Node Name", csv_col_memo: "Memo", unset: "Unset", msg_csv_export: "CSV exported successfully", msg_csv_master_export: "Field CSV exported successfully",
        msg_csv_import: "CSV imported successfully", msg_csv_master_import: "Field CSV imported successfully", validate_unset: "Node '{0}' missing '{1}'",
        validate_orphan: "Node '{0}' has no links", validate_ok: "✅ No data issues found", validate_result: "Data Validation Result:",
        confirm_reset: "Are you sure you want to reset all data?\nThis action cannot be undone.", msg_reset: "Data reset successfully",
        default_project: "Project", default_graph: "Graph", label_x_axis: "X-Axis:", label_y_axis: "Y-Axis:", confirm_delete_link: "Delete link from '{0}' to '{1}'?",
        btn_new_project: "📁+ New Project", title_new_graph: "Add New Graph", title_delete_graph: "Delete Graph",
        axis_type_label: "Type", type_select: "Single Select", type_number: "Number", type_currency: "Currency", type_date_period: "Date (Period)",
        currency_unit: "Currency Unit", start_date: "Start", end_date: "End", gantt_mode: "Gantt Chart Mode",
        type_info_number: "Enter a numeric value for each node.", type_info_currency: "Enter a monetary amount for each node.",
        type_info_date_period: "Enter an end date (required) and start date (optional) for each node. Assign to X-axis for Gantt chart view.",
        no_value: "No value", period_separator: "~",
        "Status": "Status", "Priority": "Priority",
        "To Do": "To Do", "In Progress": "In Progress", "Done": "Done",
        "High": "High", "Medium": "Medium", "Low": "Low",
        "None": "None",
        shape_circle: "●",
        shape_square: "■",
        shape_triangle: "▲",
        shape_diamond: "◆",
        shape_pentagon: "⬠",
        shape_hexagon: "⬡",
        shape_star: "★",
        "shape_double-circle": "●●",
        "shape_double-square": "■■",
        "shape_double-triangle": "▲▲",
        "shape_double-diamond": "◆◆",
        "shape_double-hexagon": "⬡⬡",
        scale_day: "Day",
        scale_week: "Week",
        scale_month: "Month",
        scale_quarter: "Quarter",
        scale_year: "Year",
        scale_label: "Scale:",
        width_adjust: "Width Adjust",
        title_export_graph: "Save Graph Image",
        title_validate: "Validate Data Structure",
        title_reset: "Reset All Project Data",
        btn_delete_selected_nodes: "🗑️",
        btn_delete_selected_master: "🗑️",
        confirm_delete_selected_nodes: "Are you sure you want to permanently delete {0} selected nodes?\n(All associated links will also be deleted)",
        confirm_delete_selected_master: "Are you sure you want to permanently delete the selected master items (Fields: {0}, Items: {1})?\n(Values set on nodes will be deleted or reset to 'Unset'.)",
        msg_no_nodes_selected: "No nodes selected for deletion.",
        msg_no_master_selected: "No fields or items selected for deletion.",
        btn_project_mgmt: "📁 Manage Projects",
        project_mgmt_title: "Project Manager",
        tab_project_list: "📋 Project List",
        tab_project_fields: "⚙️ Field List",
        project_name_label: "Project Name",
        project_memo_label: "Project Memo/Description",
        btn_add_project_field: "＋ Add Field",
        project_settings_title: "Project Settings",
        btn_delete_selected_project_fields: "🗑️",
        confirm_delete_project_fields: "Are you sure you want to permanently delete selected project fields?\n(Set project-level values will also be deleted)",
        msg_no_project_fields_selected: "No project fields selected for deletion.",
        unified_node_mgmt_title: "Node & Field Management",
        tab_node_list: "📋 Node List",
        tab_field_list: "⚙️ Field List",
        panel_node_mgmt: "Management Node",
        stats_tab_text: "🔢 Text",
        stats_tab_chart: "📈 Chart",
        stats_chart_groupby: "Group By:",
        stats_chart_metric: "Metric:",
        stats_chart_type: "Type:",
        stats_chart_type_bar: "📊 Bar Chart",
        stats_chart_type_stacked: "🥞 Stacked Bar",
        stats_chart_type_line: "📈 Line Chart",
        stats_chart_type_pie: "🍕 Pie Chart",
        stats_chart_type_donut: "🍩 Donut Chart",
        stats_chart_err_no_axes: "Please select Group By and Metric",
        stats_chart_err_no_data: "No Data",
        stats_total: "TOTAL",
        stats_chart_direction: "Direction:",
        stats_chart_direction_horizontal: "⇆ Horizontal (L to R)",
        stats_chart_direction_vertical: "⇅ Vertical (B to T)",
        node_size: "🔷 Node Size",
        node_size_short: "Size%",
        size_scaling: "Size Scaling",
        item_size_title: "Node Size (%)",
        edit_image_title: "Adjust Node Image Placement",
        edit_image_help: "Drag image to adjust position",
        image_zoom: "Zoom",
        btn_edit_image: "Edit",
        menu_view: "View Panels",
        menu_view_details: "Node Details Panel",
        menu_view_filter: "Filter Control Panel",
        menu_view_stats: "Statistics Panel",
        menu_view_node_mgmt: "Management Node",
        menu_view_axis_settings: "Axis Settings",
        menu_view_legend: "Legend",
        menu_view_scale: "Scale",
        axis_settings_header: "Axis Settings",
        scale_header: "Scale",
        node_details_header: "✏️ Node Details",
        save_project_title: "Save Project",
        save_use_password_label: "Set password for this project",
        save_password_label: "Password",
        save_password_confirm_label: "Confirm Password",
        save_password_warning: "* If you lose your password, the developers cannot recover or decrypt your data. Please keep it in a safe place.",
        decrypt_project_title: "Unlock Password Protection",
        decrypt_prompt: "This file is password-protected. Please enter the password.",
        decrypt_password_label: "Password",
        decrypt_btn: "Decrypt & Open",
        
        // Add new localization strings
        startup_desc: "Choose how you want to start planning and visualizing",
        startup_scratch_title: "Create from Scratch",
        startup_scratch_desc: "Create an empty project and build it from scratch by adding custom fields and nodes.",
        startup_open_title: "Open Project",
        startup_open_desc: "Load and resume from a previously exported project file (.mnsb).",
        startup_recent_title: "Recent Projects",
        startup_templates_title: "Create from Templates (6 types)",
        template_gantt_title: "Gantt & Kanban Timeline",
        template_gantt_desc: "Manage development roadmaps by combining progress status, duration, priority, and effort.",
        template_risk_title: "Risk Assessment Matrix",
        template_risk_desc: "Visualize threats using a 5-step matrix of probability and impact, tracking mitigation status.",
        template_value_title: "Value vs Effort Prioritization",
        template_value_desc: "Identify quick-win features using two axes: development cost (Effort) and user value.",
        template_nine_box_title: "9-Box Talent Grid",
        template_nine_box_desc: "Map employee performance and potential to support development and succession planning.",
        template_journey_title: "Customer Journey Map",
        template_journey_desc: "Map satisfaction across customer journey phases and trace user action flows.",
        template_system_title: "System Architecture Map",
        template_system_desc: "Visualize connections and security for DNS/CDN, Web, API, and DB layers across environments.",
        crop_x: "X Position (px)",
        crop_y: "Y Position (px)",
        title_undo: "Undo (Ctrl+Z)",
        title_redo: "Redo (Ctrl+Y)",
        title_theme: "Toggle Dark/Light Mode",
        title_templates: "Templates",
        title_view: "View Panels",
        title_tools: "Settings & Tools",
        tooltip_duplicate_nodes: "Duplicate selected nodes",
        tooltip_delete_nodes: "Delete selected nodes",
        tooltip_duplicate_fields: "Duplicate selected items",
        tooltip_delete_fields: "Delete selected items",
        title_drag: "Drag to move",
        title_minimize: "Minimize",
        title_restore: "Restore",
        title_close: "Close",
        tooltip_delete_project_fields: "Delete selected project fields",
        project_memo_ph: "Enter project details...",
        bulk_edit_title: "👥 Bulk Edit",
        bulk_selected_suffix: "nodes selected",
        bulk_set_value: "Set Field Value",
        btn_apply: "Apply",
        btn_delete_bulk: "Delete",
        btn_copy: "Duplicate",

        // Dynamic template attributes translation
        "Effort": "Effort", "Review": "Review",
        "Probability": "Probability", "Impact": "Impact", "Risk Level": "Risk Level", "Mitigation Status": "Mitigation Status",
        "Almost Certain": "Almost Certain", "Likely": "Likely", "Possible": "Possible", "Unlikely": "Unlikely", "Rare": "Rare",
        "Critical": "Critical", "Major": "Major", "Moderate": "Moderate", "Minor": "Minor", "Negligible": "Negligible",
        "Extreme": "Extreme", "Not Started": "Not Started", "Mitigated": "Mitigated",
        "Value": "Value",
        "Performance": "Performance", "Potential": "Potential",
        "Stage": "Stage", "Satisfaction": "Satisfaction", "Touchpoint": "Touchpoint",
        "Awareness": "Awareness", "Consideration": "Consideration", "Purchase": "Purchase", "Retention": "Retention", "Advocacy": "Advocacy",
        "Very Satisfied": "Very Satisfied", "Satisfied": "Satisfied", "Neutral": "Neutral", "Dissatisfied": "Dissatisfied", "Very Dissatisfied": "Very Dissatisfied",
        "Web/Ad": "Web/Ad", "Website": "Website", "Store/App": "Store/App", "Email/Push": "Email/Push", "SNS/Reviews": "SNS/Reviews",
        "Layer": "Layer", "Environment": "Environment", "Security Level": "Security Level",
        "DNS/CDN": "DNS/CDN", "Web Proxy": "Web Proxy", "API Gateway": "API Gateway", "Microservices": "Microservices", "Database": "Database",
        "Production": "Production", "Staging": "Staging", "Development": "Development",
        "Strict": "Strict", "Basic": "Basic",

        // HR Fields
        "Job Title": "Job Title", "Salary (Annual)": "Salary (Annual)", "Years of Service": "Years of Service", "Department": "Department",
        "CEO": "CEO", "Director": "Director", "Manager": "Manager", "Leader": "Leader", "Member": "Member",
        "Sales": "Sales", "Engineering": "Engineering", "HR": "HR", "Marketing": "Marketing",
        csv_error_title: "CSV Import Errors",
        csv_error_desc: "Invalid values were detected in the imported CSV. These values are temporarily treated as 'unset' on the graph. When you close this modal, the target items in the node management table will be highlighted in red for correction.",
        csv_error_col_node: "Node Name",
        csv_error_col_field: "Field",
        csv_error_col_value: "Value",
        csv_error_col_reason: "Error Reason",
        csv_error_close: "Close",
        err_invalid_select: "Not in options (Options: {0})",
        err_invalid_number: "Invalid numeric format",
        err_invalid_date: "Invalid date format (YYYY-MM-DD or YYYY-MM-DD ~ YYYY-MM-DD)",
        err_date_order: "Start date must be before end date",
        premium_modal_title: "Paid Version Feature",
        premium_modal_badge: "One-Time Purchase • No Subscription",
        premium_modal_message: "This feature is part of the Paid Version. Upgrade once and keep all pro features forever.",
        premium_benefit_1: "Unlimited nodes, custom fields & options (Free: 7 / 3 / 5)",
        premium_benefit_2: "Bidirectional CSV Import & Export (Excel UTF-8 / Shift-JIS)",
        premium_benefit_3: "Crisp 2x PNG & Vector SVG Export (including chart legends)",
        premium_benefit_4: "100% Offline & AES-256 Encrypted — pay once, keep forever",
        premium_modal_buy_btn: "Unlock One-Time",
        review_banner_title: "Enjoying MultiNode Sync Builder?",
        review_banner_desc: "If this app helps your workflow, a quick review on the Microsoft Store means a lot to our indie development.",
        review_btn_now: "Write a Review",
        review_btn_later: "Later",
        review_btn_never: "Don't ask again",
        btn_close: "Close",
        btn_confirm: "OK",
        btn_unlink: "Unlink"
    }
};

let currentLang = 'ja';
function setLanguage(lang) {
    if (!i18n[lang]) return;
    currentLang = lang;
    if (document.documentElement) {
        document.documentElement.lang = lang;
    }
    try {
        localStorage.setItem('lang', lang);
    } catch (e) {
        console.warn("Could not save language to localStorage:", e);
    }
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (i18n[lang][key]) el.innerHTML = i18n[lang][key];
    });
    document.querySelectorAll('[data-i18n-ph]').forEach(el => {
        const key = el.getAttribute('data-i18n-ph');
        if (i18n[lang][key]) el.placeholder = i18n[lang][key];
    });
    document.querySelectorAll('[data-i18n-title]').forEach(el => {
        const key = el.getAttribute('data-i18n-title');
        if (i18n[lang][key]) el.setAttribute('title', i18n[lang][key]);
    });
    
    // Highlight language switch buttons
    document.querySelectorAll('.lang-btn-en').forEach(btn => {
        if (lang === 'en') {
            btn.style.background = 'var(--primary)';
            btn.style.color = '#ffffff';
        } else {
            btn.style.background = 'transparent';
            btn.style.color = 'var(--text-light)';
        }
    });
    document.querySelectorAll('.lang-btn-ja').forEach(btn => {
        if (lang === 'ja') {
            btn.style.background = 'var(--primary)';
            btn.style.color = '#ffffff';
        } else {
            btn.style.background = 'transparent';
            btn.style.color = 'var(--text-light)';
        }
    });
    
    // Notify WPF host about the language change
    try {
        if (window.chrome && window.chrome.webview) {
            window.chrome.webview.postMessage({ type: 'LanguageChanged', lang: lang });
        }
    } catch (e) {
        console.error("Failed to notify WPF host of language change", e);
    }
    
    if (typeof updateUpgradeUILabels === 'function') {
        updateUpgradeUILabels();
    }
    if (typeof syncDocumentStatusUI === 'function') {
        syncDocumentStatusUI(true);
    }
    if (typeof updateAllViews === 'function') {
        updateAllViews();
    }
    if (typeof selectedNodeId !== 'undefined' && selectedNodeId && typeof selectNode === 'function') {
        selectNode(selectedNodeId);
    }
    if (typeof renderRecentFiles === 'function') {
        renderRecentFiles();
    }
}
window.setLanguage = setLanguage;

function t(key, ...args) {
    if (key === '未設定') {
        key = 'unset';
    }
    const dict = i18n[currentLang];
    let str = (dict && Object.prototype.hasOwnProperty.call(dict, key)) ? dict[key] : key;
    if (typeof str === 'string') {
        args.forEach((a, i) => str = str.replace(`{${i}}`, a));
    }
    return str;
}

// WebView2 Communication
function sendMessageToHost(message) {
    if (window.chrome && window.chrome.webview) {
        try {
            window.chrome.webview.postMessage(message);
        } catch (e) {
            console.error("Failed to post message to host:", e);
        }
    }
}

let pendingPurchaseCallback = null;
window.isPremiumUser = false;

// If not in WebView2 environment, default to premium enabled for browser development
if (!(window.chrome && window.chrome.webview)) {
    window.isPremiumUser = true;
}

function updateUpgradeUILabels() {
    const isJa = (currentLang === 'ja');
    
    const lblMainUpgrade = document.getElementById('lbl-main-upgrade');
    if (lblMainUpgrade) {
        lblMainUpgrade.textContent = isJa ? '有料版を購入' : 'Buy Paid Version';
    }
    
    const lblStartupTitle = document.getElementById('lbl-startup-upgrade-title');
    if (lblStartupTitle) {
        lblStartupTitle.textContent = isJa ? '有料版 (Paid Version) にアップグレード' : 'Upgrade to Paid Version';
    }
    
    const lblStartupDesc = document.getElementById('lbl-startup-upgrade-desc');
    if (lblStartupDesc) {
        lblStartupDesc.textContent = isJa 
            ? 'CSVインポート/エクスポート、高解像度画像出力、ノード/フィールド数の制限解除' 
            : 'Unlocks CSV Import/Export, High-res Export, and unlimited nodes/fields.';
    }
    
    const lblStartupBtn = document.getElementById('lbl-startup-upgrade-btn');
    if (lblStartupBtn) {
        lblStartupBtn.textContent = isJa ? '購入する' : 'Buy Now';
    }
    
    const lblStartupHelp = document.getElementById('lbl-startup-help');
    if (lblStartupHelp) {
        lblStartupHelp.textContent = isJa ? 'ヘルプ' : 'HELP';
    }
}
window.updateUpgradeUILabels = updateUpgradeUILabels;

window.setPremiumStatus = function(isPremium) {
    window.isPremiumUser = isPremium;
    console.log("[JS] Premium Status updated: " + isPremium);
    
    const startupUpgradeSec = document.getElementById('startup-store-upgrade-section');
    const mainUpgradeBtn = document.getElementById('main-upgrade-btn');
    
    if (startupUpgradeSec) {
        startupUpgradeSec.style.display = isPremium ? 'none' : 'flex';
    }
    if (mainUpgradeBtn) {
        mainUpgradeBtn.style.display = isPremium ? 'none' : 'flex';
    }
    
    updateUpgradeUILabels();
};

function triggerStorePurchase(preservePendingCallback = false) {
    if (window.isPremiumUser) {
        showNotification(currentLang === 'ja' ? 'すでに有料版が有効です。' : 'Paid Version is already active.', 'info');
        return;
    }
    const existingCb = preservePendingCallback ? pendingPurchaseCallback : null;
    pendingPurchaseCallback = () => {
        showNotification(currentLang === 'ja' ? '有料版のご購入ありがとうございます！' : 'Thank you for purchasing the Paid Version!', 'success');
        if (typeof existingCb === 'function') {
            existingCb();
        }
    };
    if (window.chrome && window.chrome.webview) {
        sendMessageToHost({ type: 'RequestPurchase', feature: 'PaidVersionUpgrade' });
    } else {
        window.isPremiumUser = true;
        window.onPurchaseResult('PaidVersionUpgrade', true);
    }
}
window.triggerStorePurchase = triggerStorePurchase;

function checkPremiumAndExecute(feature, callback) {
    if (window.isPremiumUser) {
        callback();
        return;
    }
    if (window.chrome && window.chrome.webview) {
        pendingPurchaseCallback = callback;
        if (feature === 'PaidVersionUpgrade') {
            sendMessageToHost({ type: 'RequestPurchase', feature: feature });
        } else {
            showPremiumModal();
        }
    } else {
        callback();
    }
}

window.onPurchaseResult = function(feature, isPremium) {
    if (typeof isPremium === 'boolean') {
        window.isPremiumUser = isPremium;
    }
    const cb = pendingPurchaseCallback;
    pendingPurchaseCallback = null;
    if (isPremium && typeof cb === 'function') {
        cb();
    }
};

function showPremiumModal() {
    const modal = document.getElementById('premium-modal');
    if (modal) {
        modal.style.display = 'flex';
        modal.classList.add('show');
    }
}
window.showPremiumModal = showPremiumModal;

function closePremiumModal(keepPending = false) {
    const modal = document.getElementById('premium-modal');
    if (modal) {
        modal.style.display = 'none';
        modal.classList.remove('show');
    }
    if (!keepPending) {
        pendingPurchaseCallback = null;
    }
}
window.closePremiumModal = closePremiumModal;

function buyPremiumFromModal() {
    closePremiumModal(true);
    triggerStorePurchase(true);
}
window.buyPremiumFromModal = buyPremiumFromModal;

function trackPositiveActionForReview() {
    if (!(window.chrome && window.chrome.webview)) return;
    if (window._reviewPromptShownThisSession) return;
    try {
        const status = localStorage.getItem('mnsb_review_status');
        if (status === 'reviewed' || status === 'never') return;
        const count = parseInt(localStorage.getItem('mnsb_positive_actions') || '0', 10) + 1;
        localStorage.setItem('mnsb_positive_actions', String(count));
        if (count >= 3) {
            window._reviewPromptShownThisSession = true;
            setTimeout(() => {
                const banner = document.getElementById('store-review-banner');
                if (banner) {
                    banner.style.display = 'block';
                }
            }, 1500);
        }
    } catch (_) {}
}
window.trackPositiveActionForReview = trackPositiveActionForReview;

function openStoreReviewFromBanner() {
    try {
        localStorage.setItem('mnsb_review_status', 'reviewed');
    } catch (_) {}
    const banner = document.getElementById('store-review-banner');
    if (banner) banner.style.display = 'none';
    sendMessageToHost({ type: 'OpenStoreReview' });
}
window.openStoreReviewFromBanner = openStoreReviewFromBanner;

function dismissStoreReviewBanner(never) {
    try {
        if (never) {
            localStorage.setItem('mnsb_review_status', 'never');
        } else {
            localStorage.setItem('mnsb_positive_actions', '0');
        }
    } catch (_) {}
    const banner = document.getElementById('store-review-banner');
    if (banner) banner.style.display = 'none';
}
window.dismissStoreReviewBanner = dismissStoreReviewBanner;

function showAlert(message, type = 'info', title = null) {
    const modal = document.getElementById('alert-modal');
    const titleEl = document.getElementById('alert-modal-title');
    const msgEl = document.getElementById('alert-modal-message');
    const iconEl = document.getElementById('alert-modal-icon');
    const headerEl = document.getElementById('alert-modal-header');
    const okBtn = document.getElementById('alert-modal-ok');
    
    if (!modal || !titleEl || !msgEl || !iconEl || !headerEl || !okBtn) {
        alert((title ? title + '\n\n' : '') + message);
        return;
    }
    
    let icon = 'ℹ️';
    let headerBg = 'rgba(14, 165, 233, 0.08)';
    let headerBorder = 'rgba(14, 165, 233, 0.15)';
    let iconColor = '#0ea5e9';
    let defaultTitle = currentLang === 'ja' ? 'お知らせ' : 'Information';
    let okBtnBg = 'var(--primary, #6366f1)';
    
    if (type === 'success') {
        icon = '✅';
        headerBg = 'rgba(16, 185, 129, 0.08)';
        headerBorder = 'rgba(16, 185, 129, 0.15)';
        iconColor = '#10b981';
        defaultTitle = currentLang === 'ja' ? '成功' : 'Success';
        okBtnBg = '#10b981';
    } else if (type === 'warning') {
        icon = '⚠️';
        headerBg = 'rgba(245, 158, 11, 0.08)';
        headerBorder = 'rgba(245, 158, 11, 0.15)';
        iconColor = '#f59e0b';
        defaultTitle = currentLang === 'ja' ? '警告' : 'Warning';
        okBtnBg = '#f59e0b';
    } else if (type === 'error') {
        icon = '❌';
        headerBg = 'rgba(239, 68, 68, 0.08)';
        headerBorder = 'rgba(239, 68, 68, 0.15)';
        iconColor = '#ef4444';
        defaultTitle = currentLang === 'ja' ? 'エラー' : 'Error';
        okBtnBg = '#ef4444';
    }
    
    iconEl.textContent = icon;
    iconEl.style.color = iconColor;
    headerEl.style.background = headerBg;
    headerEl.style.borderBottom = `1px solid ${headerBorder}`;
    titleEl.textContent = title || defaultTitle;
    titleEl.style.color = iconColor;
    msgEl.innerHTML = escapeHtml(message).replace(/\n/g, '<br>');
    
    okBtn.style.background = okBtnBg;
    okBtn.style.border = 'none';
    okBtn.style.color = 'white';
    okBtn.textContent = currentLang === 'ja' ? '確認' : 'OK';
    
    modal.style.display = 'flex';
    modal.classList.add('show');
}
window.showAlert = showAlert;

function closeAlertModal() {
    const modal = document.getElementById('alert-modal');
    if (modal) {
        modal.style.display = 'none';
        modal.classList.remove('show');
    }
}
window.closeAlertModal = closeAlertModal;

function showConfirm(message, title = null) {
    return new Promise((resolve) => {
        const modal = document.getElementById('confirm-modal');
        const msgEl = document.getElementById('confirm-modal-message');
        const titleEl = document.getElementById('confirm-modal-title');
        const btnOk = document.getElementById('confirm-modal-ok');
        const btnCancel = document.getElementById('confirm-modal-cancel');
        
        if (!modal || !msgEl || !titleEl || !btnOk || !btnCancel) {
            resolve(confirm(message));
            return;
        }
        
        titleEl.textContent = title || (currentLang === 'ja' ? '確認' : 'Confirm');
        msgEl.textContent = message;
        
        btnCancel.textContent = currentLang === 'ja' ? 'キャンセル' : 'Cancel';
        
        if (message.includes("削除") || message.includes("Delete") || message.includes("消去") || message.includes("Erase") || message.includes("リセット") || message.includes("Reset")) {
            btnOk.textContent = currentLang === 'ja' ? '削除' : 'Delete';
            btnOk.style.background = '#ef4444';
        } else {
            btnOk.textContent = currentLang === 'ja' ? '実行' : 'Execute';
            btnOk.style.background = 'var(--primary, #6366f1)';
        }
        
        modal.style.display = 'flex';
        modal.classList.add('show');
        
        const cleanup = (result) => {
            modal.style.display = 'none';
            modal.classList.remove('show');
            btnOk.onclick = null;
            btnCancel.onclick = null;
            resolve(result);
        };
        
        btnOk.onclick = () => cleanup(true);
        btnCancel.onclick = () => cleanup(false);
    });
}
window.showConfirm = showConfirm;

// Application State Variables
let palettes = [
    d3.schemeCategory10, // ビビッド
    ["#fca5a5", "#93c5fd", "#6ee7b7", "#fcd34d", "#c4b5fd", "#f472b6", "#67e8f9", "#bef264"], // パステル
    ["#1e293b", "#475569", "#64748b", "#94a3b8", "#cbd5e1", "#e2e8f0", "#334155", "#0f172a"], // モノクロトーン
    d3.schemeDark2, // ダークトーン
    d3.schemeSet3, // ミューテッド
    ["#78350f", "#b45309", "#d97706", "#f59e0b", "#fbbf24", "#fde68a", "#fef3c7", "#fffbeb"] // アースカラー
];
let paletteIdx = 2;
let axesMaster = [];
let projectAxesMaster = [];
let nextProjectAxisId = 1;
let rawNodes = [];
let rawLinks = [];
let nextAxisId = 3;
let currentView = 'graph';
let currentXScale = null;
let currentYScale = null;
let currentCustomAxisPositions = {};
let tableColWidths = { name: "180px", memo: "200px", links: "300px" }; 
let simulation = null;
let selectedNodeId = null;
let selectedNodeIds = [];
let isDrawLinkMode = false;
let currentSelections = { x: "none", y: "none", color: "none", shape: "none", labelPos: "bottom", group: "none" };
let activeFilters = { tasks: null, axes: {} };
let newlyAddedNodeId = null;
let newlyAddedAxisId = null;
let currentActiveFilePath = "";
window._isDirtyInternal = false;
Object.defineProperty(window, 'isDirty', {
    get() {
        return window._isDirtyInternal;
    },
    set(val) {
        const boolVal = !!val;
        const changed = (window._isDirtyInternal !== boolVal);
        window._isDirtyInternal = boolVal;
        if (typeof syncDocumentStatusUI === 'function') {
            syncDocumentStatusUI(changed);
        }
    },
    configurable: true
});
let isPendingCloseAfterSave = false;

function syncDocumentStatusUI(notifyHost = true) {
    const activeProj = (typeof projects !== 'undefined' && projects && projects[activeProjectIdx]) ? projects[activeProjectIdx] : null;
    const projName = activeProj ? (activeProj.name || '') : '';
    const dirty = !!window._isDirtyInternal;

    const pill = document.getElementById('current-file-status-pill');
    const nameLabel = document.getElementById('current-file-name-label');
    const dirtyDot = document.getElementById('current-file-dirty-dot');
    if (pill && nameLabel && dirtyDot) {
        const fileNameOnly = currentActiveFilePath
            ? currentActiveFilePath.split(/[\\/]/).pop()
            : (typeof currentLang !== 'undefined' && currentLang === 'ja' ? '未保存のプロジェクト' : 'Untitled Project');
        nameLabel.textContent = fileNameOnly;
        pill.classList.toggle('is-dirty', dirty);
        dirtyDot.style.display = dirty ? 'inline' : 'none';
        dirtyDot.title = (typeof currentLang !== 'undefined' && currentLang === 'ja')
            ? '未保存の変更があります'
            : 'Unsaved changes';
        const tipPath = currentActiveFilePath || fileNameOnly;
        if (typeof currentLang !== 'undefined' && currentLang === 'ja') {
            pill.title = dirty
                ? `${tipPath} (未保存の変更あり — クリックで上書き保存 Ctrl+S)`
                : `${tipPath} (保存済み — クリックで上書き保存 Ctrl+S)`;
        } else {
            pill.title = dirty
                ? `${tipPath} (Unsaved changes — Click to Save Ctrl+S)`
                : `${tipPath} (Saved — Click to Save Ctrl+S)`;
        }
    }

    if (notifyHost && typeof sendMessageToHost === 'function') {
        sendMessageToHost({
            type: 'DocumentStatusChanged',
            isDirty: dirty,
            projectName: projName
        });
    }
}
window.syncDocumentStatusUI = syncDocumentStatusUI;

function triggerQuickSaveFromUI() {
    sendMessageToHost({ type: 'TriggerSaveFromUI' });
}
window.triggerQuickSaveFromUI = triggerQuickSaveFromUI;

function serializeFilters(filters) {
    if (!filters) return { tasks: null, axes: {} };
    const serialized = {
        tasks: filters.tasks ? Array.from(filters.tasks) : null,
        axes: {}
    };
    for (let axisId in filters.axes) {
        const val = filters.axes[axisId];
        if (val instanceof Set) {
            serialized.axes[axisId] = Array.from(val);
        } else {
            serialized.axes[axisId] = val; // range { type: 'range', min, max }
        }
    }
    return serialized;
}

function deserializeFilters(serialized) {
    if (!serialized) return { tasks: null, axes: {} };
    const deserialized = {
        tasks: serialized.tasks ? new Set(serialized.tasks) : null,
        axes: {}
    };
    const isoDateRe = /^\d{4}-\d{2}-\d{2}(T.*)?$/;
    const reviveDate = (v) => {
        if (v instanceof Date) return isNaN(v.getTime()) ? null : v;
        if (typeof v === 'string' && isoDateRe.test(v)) {
            const d = new Date(v);
            return isNaN(d.getTime()) ? v : d;
        }
        return v;
    };
    for (let axisId in serialized.axes) {
        const val = serialized.axes[axisId];
        if (Array.isArray(val)) {
            deserialized.axes[axisId] = new Set(val);
        } else if (val && val.type === 'range') {
            deserialized.axes[axisId] = {
                type: 'range',
                min: reviveDate(val.min),
                max: reviveDate(val.max)
            };
        } else {
            deserialized.axes[axisId] = val;
        }
    }
    return deserialized;
}
let tempLine = null, sourceNodeIdLocal = null;
const shapeList = ["circle", "square", "triangle", "diamond", "pentagon", "hexagon", "star", "double-circle", "double-square", "double-triangle", "double-diamond", "double-hexagon"];
let currentDateScale = 'month'; // 'day', 'week', 'month', 'quarter', 'year'
let currentScaleZoom = 1.0;

// Multi-project & graph tab system
// Project = { id, name, axesMaster, rawNodes, rawLinks, nextAxisId, graphs: [{id, name, selections}], activeGraphIdx }
let projects = [];
let activeProjectIdx = 0;
let nextProjectId = 1;
let nextGraphId = 1;
let undoStack = [];
let redoStack = [];

let currentTheme = 'dark';
try {
    currentTheme = localStorage.getItem('mnb-theme-v2') || 'dark';
} catch (e) {
    console.warn("localStorage is not available:", e);
}

function applyTheme(theme) {
    currentTheme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    const btn = document.getElementById('btn-theme-toggle');
    if (btn) {
        btn.textContent = theme === 'dark' ? '☀️' : '🌙';
        btn.title = theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode';
    }
    const svg = document.querySelector('#graph-container svg');
    if (svg) svg.style.background = theme === 'dark' ? '#0d1117' : '#f8fafc';
    if (typeof renderProjectTabs === 'function') renderProjectTabs();
    if (typeof updateAllViews === 'function') updateAllViews();
    try {
        localStorage.setItem('mnb-theme-v2', theme);
    } catch (e) {
        console.warn("localStorage is not available:", e);
    }
}

function toggleTheme() {
    applyTheme(currentTheme === 'dark' ? 'light' : 'dark');
}
window.toggleTheme = toggleTheme;

let isEditingUI = false;

function ensureAxesValuesProxy(node) {
    if (!node || !node.axesValues) return;
    if (node.axesValues.__isProxy) return;

    const rawData = node.axesValues;
    const handler = {
        get(target, prop) {
            if (prop === '__isProxy') return true;
            if (prop === 'rawAxesValues') return target;
            if (prop === 'toJSON') return () => target;
            
            if (typeof prop === 'symbol' || prop === 'constructor' || prop === 'prototype') {
                return Reflect.get(target, prop);
            }
            
            if (isEditingUI) {
                return target[prop];
            }
            
            if (node.validationErrors && node.validationErrors[prop] !== undefined) {
                const ax = axesMaster.find(a => a.id === prop);
                if (ax) {
                    const type = getAxisType(ax);
                    if (type === 'select') return "未設定";
                    return null;
                }
            }
            return target[prop];
        },
        set(target, prop, value) {
            if (target[prop] !== value) {
                target[prop] = value;
                isDirty = true;
            }
            return true;
        },
        deleteProperty(target, prop) {
            if (prop in target) {
                delete target[prop];
                isDirty = true;
            }
            return true;
        },
        ownKeys(target) {
            return Reflect.ownKeys(target);
        },
        getOwnPropertyDescriptor(target, prop) {
            return Reflect.getOwnPropertyDescriptor(target, prop);
        }
    };
    node.axesValues = new Proxy(rawData, handler);
}

function wrapAllNodesAxesValues() {
    if (Array.isArray(rawNodes)) {
        rawNodes.forEach(ensureAxesValuesProxy);
    }
}

// Utilities
function escapeHtml(text) {
    if (text === null || text === undefined) return '';
    return String(text)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

let statsTooltip = null;
function showTooltip(event, htmlContent) {
    if (!statsTooltip) {
        statsTooltip = document.createElement("div");
        statsTooltip.style.position = "fixed";
        statsTooltip.style.pointerEvents = "none";
        statsTooltip.style.background = "var(--panel-bg, #ffffff)";
        statsTooltip.style.border = "1px solid var(--panel-divider, #cbd5e1)";
        statsTooltip.style.borderRadius = "var(--radius-md, 8px)";
        statsTooltip.style.padding = "8px 12px";
        statsTooltip.style.fontSize = "10px";
        statsTooltip.style.color = "var(--panel-text, #1f2937)";
        statsTooltip.style.boxShadow = "0 4px 12px rgba(0,0,0,0.15)";
        statsTooltip.style.zIndex = "10000";
        statsTooltip.style.transition = "opacity 0.15s ease";
        statsTooltip.style.opacity = "0";
        document.body.appendChild(statsTooltip);
    }
    statsTooltip.innerHTML = htmlContent;
    statsTooltip.style.opacity = "1";
    
    const offset = 12;
    let x = event.clientX + offset;
    let y = event.clientY + offset;
    
    const rect = statsTooltip.getBoundingClientRect();
    if (x + rect.width > window.innerWidth) {
        x = event.clientX - rect.width - offset;
    }
    if (y + rect.height > window.innerHeight) {
        y = event.clientY - rect.height - offset;
    }
    
    statsTooltip.style.left = `${x}px`;
    statsTooltip.style.top = `${y}px`;
}

function hideTooltip() {
    if (statsTooltip) {
        statsTooltip.style.opacity = "0";
    }
}

let notificationTimeout = null;
function showNotification(message, type = 'info', duration = 3000) {
    const existing = document.getElementById('notification-toast');
    if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
    if (notificationTimeout) clearTimeout(notificationTimeout);
    
    const colors = {
        info: { bg: '#0ea5e9', border: '#0284c7' },
        success: { bg: '#10b981', border: '#059669' },
        warning: { bg: '#f59e0b', border: '#d97706' },
        error: { bg: '#ef4444', border: '#dc2626' }
    };
    const color = colors[type] || colors.info;
    const notification = document.createElement('div');
    notification.id = 'notification-toast';
    notification.style.cssText = `position: fixed; top: 20px; right: 20px; background: ${color.bg}; color: white; padding: 12px 20px; border-radius: 8px; border: 2px solid ${color.border}; box-shadow: 0 4px 12px rgba(0,0,0,0.2); z-index: 10000; font-size: 14px; font-weight: bold;`;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    notificationTimeout = setTimeout(() => { if (notification && notification.parentNode) notification.parentNode.removeChild(notification); }, duration);
}

function getAxisType(ax) { return ax.type || 'select'; }

function getCurrencySymbol(currency) {
    switch(currency) {
        case 'USD': return '$';
        case 'EUR': return '€';
        case 'JPY': default: return '¥';
    }
}

function getNodeDateRange(node, axId) {
    if (!node || !node.axesValues) return null;
    const val = node.axesValues[axId];
    if (!val || !val.end) return null;
    const endDate = new Date(val.end);
    if (isNaN(endDate.getTime())) return null;
    
    let startDate = null;
    if (val.start) {
        startDate = new Date(val.start);
    }
    if (!startDate || isNaN(startDate.getTime())) {
        // Default to 1 day before end date
        startDate = new Date(endDate.getTime() - 24 * 60 * 60 * 1000);
    }
    return { start: startDate, end: endDate };
}

function createAxisScale(axId, range) {
    if (!axId || axId === 'none') {
        const center = (range[0] + range[1]) / 2;
        return d3.scaleLinear().domain([0, 100]).range([center, center]);
    }
    const ax = axesMaster.find(a => a.id === axId);
    if (!ax) {
        const center = (range[0] + range[1]) / 2;
        return d3.scaleLinear().domain([0, 100]).range([center, center]);
    }
    const type = getAxisType(ax);
    const nodes = getFilteredNodes();
    
    // Check if the axis is configured in a reversed state
    const isReversed = currentCustomAxisPositions && currentCustomAxisPositions[axId] && currentCustomAxisPositions[axId]._reversed;
    
    if (type === 'select') {
        const domain = [...ax.items, "未設定"];
        if (isReversed) {
            domain.reverse();
        }
        const defaultScale = d3.scalePoint().domain(domain).range(range).padding(0.5);
        
        const scale = function(val) {
            if (currentCustomAxisPositions && currentCustomAxisPositions[axId] && currentCustomAxisPositions[axId][val] !== undefined) {
                const ratio = currentCustomAxisPositions[axId][val];
                return range[0] + ratio * (range[1] - range[0]);
            }
            return defaultScale(val);
        };
        scale.domain = () => defaultScale.domain();
        scale.range = () => defaultScale.range();
        scale.step = () => defaultScale.step(); // keep the same base step for now
        
        // Pre-fill missing custom positions to match default scale so they can be dragged relative to each other smoothly
        if (!currentCustomAxisPositions[axId]) currentCustomAxisPositions[axId] = {};
        domain.forEach(val => {
            if (currentCustomAxisPositions[axId][val] === undefined) {
                const px = defaultScale(val);
                currentCustomAxisPositions[axId][val] = (px - range[0]) / (range[1] - range[0]);
            }
        });
        
        return scale;
    } else if (type === 'number' || type === 'currency') {
        const vals = nodes.map(n => n.axesValues[axId]).filter(v => v !== null && !isNaN(v));
        let minVal = vals.length ? d3.min(vals) : 0;
        let maxVal = vals.length ? d3.max(vals) : 100;
        if (minVal === maxVal) {
            minVal -= 10;
            maxVal += 10;
        }
        const pad = (maxVal - minVal) * 0.1 || 10;
        
        let k = 1.0;
        if (currentCustomAxisPositions && currentCustomAxisPositions[axId] && currentCustomAxisPositions[axId]._scaleFactor !== undefined) {
            k = currentCustomAxisPositions[axId]._scaleFactor;
        }
        
        const dMin = minVal - pad;
        const dMax = maxVal + pad;
        const dSpan = dMax - dMin;
        const newDMax = dMin + dSpan / k;
        
        return d3.scaleLinear().domain(isReversed ? [newDMax, dMin] : [dMin, newDMax]).range(range);
    } else if (type === 'date_period') {
        const dates = [];
        nodes.forEach(n => {
            const r = getNodeDateRange(n, axId);
            if (r) {
                dates.push(r.start);
                dates.push(r.end);
            }
        });
        let minDate = dates.length ? d3.min(dates) : new Date("2026-01-01");
        let maxDate = dates.length ? d3.max(dates) : new Date("2026-12-31");
        if (minDate.getTime() === maxDate.getTime()) {
            minDate = new Date(minDate.getTime() - 7 * 24 * 60 * 60 * 1000);
            maxDate = new Date(maxDate.getTime() + 7 * 24 * 60 * 60 * 1000);
        }
        const padMs = (maxDate.getTime() - minDate.getTime()) * 0.1 || 7 * 24 * 60 * 60 * 1000;
        const scaleMin = new Date(minDate.getTime() - padMs);
        const scaleMax = new Date(maxDate.getTime() + padMs);
        const dSpan = scaleMax.getTime() - scaleMin.getTime();
        
        let baseMultiplier = 1.0;
        if (currentDateScale === 'day') baseMultiplier = 4.0;
        else if (currentDateScale === 'week') baseMultiplier = 2.0;
        else if (currentDateScale === 'month') baseMultiplier = 1.0;
        else if (currentDateScale === 'quarter') baseMultiplier = 0.6;
        else if (currentDateScale === 'year') baseMultiplier = 0.3;
        
        let k = 1.0;
        if (currentCustomAxisPositions && currentCustomAxisPositions[axId] && currentCustomAxisPositions[axId]._scaleFactor !== undefined) {
            k = currentCustomAxisPositions[axId]._scaleFactor;
        }
        
        const totalMultiplier = baseMultiplier * k;
        const newScaleMax = new Date(scaleMin.getTime() + dSpan / totalMultiplier);
        return d3.scaleTime().domain(isReversed ? [newScaleMax, scaleMin] : [scaleMin, newScaleMax]).range(range);
    }
}

function reverseAxis(axisId) {
    if (!axisId || axisId === "none") return;
    if (!currentCustomAxisPositions[axisId]) currentCustomAxisPositions[axisId] = {};
    
    const ax = axesMaster.find(a => a.id === axisId);
    if (!ax) return;
    
    const type = getAxisType(ax);
    
    // Toggle the reversed state
    currentCustomAxisPositions[axisId]._reversed = !currentCustomAxisPositions[axisId]._reversed;
    
    // For select type, mirror any existing custom item ratios to match the new direction
    if (type === 'select') {
        const domain = [...ax.items, "未設定"];
        domain.forEach(val => {
            if (currentCustomAxisPositions[axisId][val] !== undefined) {
                currentCustomAxisPositions[axisId][val] = 1 - currentCustomAxisPositions[axisId][val];
            }
        });
    }
    
    // Save selections and redraw graph and legend in real time!
    saveSelectionAndColor();
    renderGraph();
    renderLegend();
}

window.reverseAxis = reverseAxis;

function getNodeColor(d, colorAx) {
    if (!colorAx) return "var(--primary, #6366f1)";
    const type = getAxisType(colorAx);
    const val = d.axesValues[colorAx.id];
    
    if (type === 'select') {
        const itemVal = val || "未設定";
        if (colorAx.customColors && colorAx.customColors[itemVal]) {
            return colorAx.customColors[itemVal];
        }
        return colorAx.colorScale(itemVal);
    }
    
    const nodes = getFilteredNodes();
    const colors = palettes[paletteIdx % palettes.length];
    
    if (type === 'number' || type === 'currency') {
        const vals = nodes.map(n => n.axesValues[colorAx.id]).filter(v => v !== null && !isNaN(v));
        if (vals.length === 0) return "#94a3b8";
        const minVal = d3.min(vals);
        const maxVal = d3.max(vals);
        if (val === null || isNaN(val)) return "#94a3b8";
        
        if (minVal === maxVal) return colors[0];
        
        const colorScale = d3.scaleLinear()
            .domain([minVal, (minVal + maxVal) / 2, maxVal])
            .range([colors[0], colors[Math.floor(colors.length / 2)] || colors[0], colors[colors.length - 1]]);
        return colorScale(val);
    } else if (type === 'date_period') {
        const dateMs = [];
        nodes.forEach(n => {
            const r = getNodeDateRange(n, colorAx.id);
            if (r) {
                dateMs.push((r.start.getTime() + r.end.getTime()) / 2);
            }
        });
        if (dateMs.length === 0) return "#94a3b8";
        const minMs = d3.min(dateMs);
        const maxMs = d3.max(dateMs);
        
        const r = getNodeDateRange(d, colorAx.id);
        if (!r) return "#94a3b8";
        const midMs = (r.start.getTime() + r.end.getTime()) / 2;
        
        if (minMs === maxMs) return colors[0];
        
        const colorScale = d3.scaleLinear()
            .domain([minMs, (minMs + maxMs) / 2, maxMs])
            .range([colors[0], colors[Math.floor(colors.length / 2)] || colors[0], colors[colors.length - 1]]);
        return colorScale(midMs);
    }
    return "#94a3b8";
}

function syncData() {
    axesMaster.forEach((axis, i) => {
        if (!axis.type) axis.type = 'select';
        if(!axis.colorScale) { axis.colorScale = d3.scaleOrdinal(palettes[(paletteIdx + i) % palettes.length]); }
        if (getAxisType(axis) === 'select') {
            axis.colorScale.domain([...axis.items, "未設定"]);
        }
    });
    rawNodes.forEach(node => {
        if(!node.axesValues) node.axesValues = {};
        if(node.sizePercent === undefined) node.sizePercent = 100;
        if(node.imageScale === undefined) node.imageScale = 1.0;
        if(node.imageX === undefined) node.imageX = 0;
        if(node.imageY === undefined) node.imageY = 0;
        axesMaster.forEach(ax => {
            const type = getAxisType(ax);
            if (type === 'select') {
                if(!node.axesValues[ax.id]) node.axesValues[ax.id] = "未設定";
            } else {
                if(node.axesValues[ax.id] === undefined) node.axesValues[ax.id] = null;
            }
        });
    });
    validateAllNodesData();
    wrapAllNodesAxesValues();
}

function getFilteredNodes() {
    return rawNodes.filter(n => {
        if (activeFilters.tasks !== null && !activeFilters.tasks.has(n.id)) return false;
        for (let axisId in activeFilters.axes) {
            const allowed = activeFilters.axes[axisId];
            const ax = axesMaster.find(a => a.id === axisId);
            if (!ax) continue;
            const type = getAxisType(ax);
            
            if (type === 'select') {
                const val = (n.axesValues && n.axesValues[axisId]) ? n.axesValues[axisId] : "未設定";
                if (allowed instanceof Set) {
                    if (!allowed.has(val)) return false;
                }
            } else if (type === 'number' || type === 'currency') {
                const v = (n.axesValues && n.axesValues[axisId] !== undefined) ? n.axesValues[axisId] : null;
                if (allowed && allowed.type === 'range') {
                    if (v === null || v === undefined || isNaN(v)) {
                        if (allowed.min === null && allowed.max === null) continue;
                        return false;
                    }
                    if (allowed.min !== null && v < allowed.min) return false;
                    if (allowed.max !== null && v > allowed.max) return false;
                }
            } else if (type === 'date_period') {
                const r = getNodeDateRange(n, axisId);
                if (allowed && allowed.type === 'range') {
                    if (!r) {
                        if (allowed.min === null && allowed.max === null) continue;
                        return false;
                    }
                    if (allowed.min !== null && r.end < allowed.min) return false;
                    if (allowed.max !== null && r.start > allowed.max) return false;
                }
            }
        }
        return true;
    });
}

function saveSelectionAndColor() {
    saveSelectionAndRender('axis-color');
}
window.saveSelectionAndColor = saveSelectionAndColor;

function renderLegend() {
    const colorCont = document.getElementById("legend-color-items");
    const shapeCont = document.getElementById("legend-shape-items");
    if (!colorCont || !shapeCont) return;
    colorCont.innerHTML = "";
    shapeCont.innerHTML = "";
    
    if (currentSelections.color && currentSelections.color !== "none") {
        const ax = axesMaster.find(a => a.id === currentSelections.color);
        if (ax) {
            const type = getAxisType(ax);
            if (type === 'select') {
                ax.items.forEach(it => {
                    const col = (ax.customColors && ax.customColors[it]) ? ax.customColors[it] : ax.colorScale(it);
                    colorCont.innerHTML += `<div class="legend-item"><div class="legend-color" style="background:${col};"></div><span>${escapeHtml(t(it))}</span></div>`;
                });
                const unsetCol = (ax.customColors && (ax.customColors["未設定"] || ax.customColors["unset"] || ax.customColors[t("unset")])) ? (ax.customColors["未設定"] || ax.customColors["unset"] || ax.customColors[t("unset")]) : ax.colorScale("未設定");
                colorCont.innerHTML += `<div class="legend-item"><div class="legend-color" style="background:${unsetCol};"></div><span>${t("unset")}</span></div>`;
            } else {
                // Continuous / sequential color mapping
                const nodes = getFilteredNodes();
                const colors = palettes[paletteIdx % palettes.length];
                
                let minLabel = "", midLabel = "", maxLabel = "";
                
                if (type === 'number' || type === 'currency') {
                    const vals = nodes.map(n => n.axesValues ? n.axesValues[ax.id] : null).filter(v => v !== null && v !== undefined && v !== "" && !isNaN(v));
                    const minVal = vals.length ? d3.min(vals) : 0;
                    const maxVal = vals.length ? d3.max(vals) : 100;
                    const sym = type === 'currency' ? getCurrencySymbol(ax.currency) : '';
                    
                    minLabel = sym + minVal.toLocaleString(currentLang);
                    midLabel = sym + ((minVal + maxVal) / 2).toLocaleString(currentLang);
                    maxLabel = sym + maxVal.toLocaleString(currentLang);
                } else if (type === 'date_period') {
                    const dateMs = [];
                    nodes.forEach(n => {
                        const r = getNodeDateRange(n, ax.id);
                        if (r) dateMs.push((r.start.getTime() + r.end.getTime()) / 2);
                    });
                    const minMs = dateMs.length ? d3.min(dateMs) : new Date("2026-01-01").getTime();
                    const maxMs = dateMs.length ? d3.max(dateMs) : new Date("2026-12-31").getTime();
                    const fmt = (ms) => new Date(ms).toLocaleDateString(currentLang === 'ja' ? 'ja-JP' : 'en-US', { month: '2-digit', day: '2-digit' });
                    
                    minLabel = fmt(minMs);
                    midLabel = fmt((minMs + maxMs) / 2);
                    maxLabel = fmt(maxMs);
                }
                
                colorCont.innerHTML = `
                    <div class="legend-gradient-wrap" style="width:100%; margin-top:4px;">
                        <div class="legend-gradient-bar" style="height:10px; border-radius:2px; background: linear-gradient(to right, ${colors.join(', ')}); box-shadow: inset 0 1px 3px rgba(0,0,0,0.1);"></div>
                        <div class="legend-gradient-labels" style="display:flex; justify-content:space-between; font-size:10px; color:var(--panel-muted, #94a3b8); margin-top:4px; font-weight:600;">
                            <span>${escapeHtml(minLabel)}</span>
                            <span>${escapeHtml(midLabel)}</span>
                            <span>${escapeHtml(maxLabel)}</span>
                        </div>
                    </div>
                    <div class="legend-item" style="margin-top:8px;"><div class="legend-color" style="background:#94a3b8;"></div><span>${t("unset")} / ${t("no_value")}</span></div>
                `;
            }
        }
    }
    
    if (currentSelections.shape && currentSelections.shape !== "none") {
        const ax = axesMaster.find(a => a.id === currentSelections.shape);
        if (ax && ax.items) {
            ax.items.forEach((it, i) => {
                const defaultShape = shapeList[i % shapeList.length];
                const shapeName = (ax.customShapes && ax.customShapes[it]) ? ax.customShapes[it] : defaultShape;
                const rawSymbol = t('shape_' + shapeName) || "●";
                
                // Circles naturally render smaller and lower in standard fonts. We scale them up and lift them slightly using translateY.
                const isCircle = shapeName === 'circle' || shapeName === 'double-circle' || rawSymbol.includes('●');
                const symbolStyle = isCircle
                    ? "color:var(--panel-text); font-weight:bold; font-size:17px; width:14px; height:14px; display:inline-flex; align-items:center; justify-content:center; flex-shrink:0; transform:scale(1.25) translateY(-1.2px); transform-origin:center; margin-right:8px;"
                    : "color:var(--panel-text); font-weight:bold; font-size:14px; width:14px; height:14px; display:inline-flex; align-items:center; justify-content:center; flex-shrink:0; transform:translateY(-0.5px); margin-right:8px;";
                
                shapeCont.innerHTML += `<div class="legend-item"><span style="${symbolStyle}">${escapeHtml(rawSymbol)}</span><span>${escapeHtml(t(it))}</span></div>`;
            });
            const unsetShape = (ax.customShapes && (ax.customShapes["未設定"] || ax.customShapes["unset"] || ax.customShapes[t("unset")])) ? (ax.customShapes["未設定"] || ax.customShapes["unset"] || ax.customShapes[t("unset")]) : "circle";
            const rawUnsetSymbol = t('shape_' + unsetShape) || "●";
            
            const isUnsetCircle = unsetShape === 'circle' || unsetShape === 'double-circle' || rawUnsetSymbol.includes('●');
            const unsetSymbolStyle = isUnsetCircle
                ? "color:var(--panel-muted); font-weight:bold; font-size:17px; width:14px; height:14px; display:inline-flex; align-items:center; justify-content:center; flex-shrink:0; transform:scale(1.25) translateY(-1.2px); transform-origin:center; margin-right:8px;"
                : "color:var(--panel-muted); font-weight:bold; font-size:14px; width:14px; height:14px; display:inline-flex; align-items:center; justify-content:center; flex-shrink:0; transform:translateY(-0.5px); margin-right:8px;";
                
            shapeCont.innerHTML += `<div class="legend-item"><span style="${unsetSymbolStyle}">${escapeHtml(rawUnsetSymbol)}</span><span>${t("unset")}</span></div>`;
        }
    }
}

function renderStats() {
    const statsBody = document.getElementById("stats-body");
    if (!statsBody) return;
    statsBody.innerHTML = "";
    const nodes = getFilteredNodes();
    const orphans = nodes.filter(n => !rawLinks.some(l => {
        const s = typeof l.source === 'object' ? l.source.id : l.source;
        const t = typeof l.target === 'object' ? l.target.id : l.target;
        return s === n.id || t === n.id;
    }));
    const orphanCount = orphans.length;

    // Premium overall summary
    statsBody.innerHTML += `
        <div class="stat-row" style="margin-bottom: 6px; display:flex; justify-content:space-between; align-items:center;">
            <span class="stat-label" style="font-weight:700; font-size:11px; color:var(--panel-muted, #64748b); text-transform:uppercase; letter-spacing:0.02em;">
                ${currentLang === 'en' ? 'Visible Nodes' : '表示中タスク数'}
            </span>
            <span class="stat-value" style="font-weight:800; font-size:16px; color:var(--primary, #6366f1);">${nodes.length}</span>
        </div>
        <div class="stat-row" style="margin-bottom: 12px; display:flex; justify-content:space-between; align-items:center; border-bottom: 1px solid var(--sidebar-border, #cbd5e1); padding-bottom: 8px;">
            <span class="stat-label" style="font-weight:700; font-size:11px; color:var(--panel-muted, #64748b); text-transform:uppercase; letter-spacing:0.02em;">
                ${currentLang === 'en' ? 'Unconnected' : '未連携タスク数'}
            </span>
            <span class="stat-value" style="font-weight:800; font-size:16px; color:${orphanCount > 0 ? '#ef4444' : '#10b981'};">${orphanCount}</span>
        </div>
    `;
    
    const targets = [
        { label: currentLang === 'en' ? 'X-Axis' : '横軸', id: currentSelections.x },
        { label: currentLang === 'en' ? 'Y-Axis' : '縦軸', id: currentSelections.y },
        { label: currentLang === 'en' ? 'Color' : '色分け', id: currentSelections.color },
        { label: currentLang === 'en' ? 'Shape' : '形状分け', id: currentSelections.shape },
        { label: currentLang === 'en' ? 'Grouping' : '枠囲み', id: currentSelections.group }
    ];
    
    targets.forEach(target => {
        if (!target.id || target.id === "none") return;
        const ax = axesMaster.find(a => a.id === target.id);
        if (!ax) return;
        
        const type = getAxisType(ax);
        statsBody.innerHTML += `
            <div class="stat-section-title" style="margin-top:16px; margin-bottom:8px; font-weight:800; color:var(--primary, #6366f1); border-left: 3px solid var(--primary, #6366f1); padding-left: 6px; font-size: 11px; text-transform:uppercase; letter-spacing:0.02em;">
                【${target.label}】${escapeHtml(t(ax.name))}
            </div>
        `;
        
        if (type === 'select') {
            const groups = d3.rollup(nodes, v => v.length, d => (d.axesValues && d.axesValues[target.id]) || "未設定");
            const totalCount = nodes.length;
            
            // Find Mode (most frequent category)
            let maxCount = -1;
            let modeVal = "";
            [...ax.items, "未設定"].forEach(it => {
                const count = groups.get(it) || 0;
                if (count > maxCount) {
                    maxCount = count;
                    modeVal = it;
                }
            });

            [...ax.items, "未設定"].forEach(it => {
                const count = groups.get(it) || 0;
                const percentage = totalCount > 0 ? Math.round((count / totalCount) * 100) : 0;
                const isMode = it === modeVal && count > 0;
                
                if (count > 0) {
                    statsBody.innerHTML += `
                        <div class="stat-row" style="padding-left:8px; display:flex; justify-content:space-between; align-items:center; margin-bottom:2px;">
                            <span class="stat-label" style="font-size:11px; display:flex; align-items:center; gap:4px;">
                                ${escapeHtml(t(it))}
                                ${isMode ? `<span style="font-size:8px; background:rgba(99,102,241,0.15); color:var(--primary); padding:1px 4px; border-radius:4px; font-weight:800;">${currentLang === 'en' ? 'MODE' : '最頻'}</span>` : ''}
                            </span>
                            <span class="stat-value" style="font-size:11px; font-weight:600;">${count}</span>
                        </div>
                        <div class="stat-progress-container" style="display:flex; align-items:center; margin-top:2px; margin-bottom:8px; padding-left:8px; font-size:9px;">
                            <div style="flex:1; height:4px; background:var(--sidebar-border, #e2e8f0); border-radius:2px; overflow:hidden; margin-right:8px; position:relative;">
                                <div style="width:${percentage}%; height:100%; background:${isMode ? 'var(--primary, #6366f1)' : '#94a3b8'}; border-radius:2px;"></div>
                            </div>
                            <div style="width:28px; text-align:right; font-weight:bold; color:#64748b;">${percentage}%</div>
                        </div>
                    `;
                }
            });
        } else if (type === 'number' || type === 'currency') {
            const vals = nodes.map(n => {
                const val = (n.axesValues && n.axesValues[target.id]);
                if (val === null || val === undefined || String(val).trim() === '') return null;
                const num = Number(val);
                return isNaN(num) ? null : num;
            }).filter(v => v !== null);
            
            if (vals.length > 0) {
                const min = d3.min(vals);
                const max = d3.max(vals);
                const avg = d3.mean(vals);
                const sum = d3.sum(vals);
                
                // Advanced mathematical stats
                const median = d3.median(vals);
                const rangeSpan = max - min;
                const stdDev = d3.deviation(vals) || 0;
                const fillRate = Math.round((vals.length / nodes.length) * 100);
                
                const sym = type === 'currency' ? getCurrencySymbol(ax.currency) : '';
                const format = (v) => {
                    if (v === undefined || v === null || isNaN(v)) return '-';
                    return sym + Number(v).toLocaleString(currentLang, { minimumFractionDigits: 0, maximumFractionDigits: 2 });
                };
                
                statsBody.innerHTML += `
                    <div class="stat-row" style="padding-left:8px; display:flex; justify-content:space-between; margin-bottom:2px;"><span class="stat-label">Min:</span><span class="stat-value" style="font-weight:600;">${format(min)}</span></div>
                    <div class="stat-row" style="padding-left:8px; display:flex; justify-content:space-between; margin-bottom:2px;"><span class="stat-label">Max:</span><span class="stat-value" style="font-weight:600;">${format(max)}</span></div>
                    <div class="stat-row" style="padding-left:8px; display:flex; justify-content:space-between; margin-bottom:2px;"><span class="stat-label">${currentLang === 'en' ? 'Average' : '平均'}:</span><span class="stat-value" style="font-weight:600;">${format(avg)}</span></div>
                    <div class="stat-row" style="padding-left:8px; display:flex; justify-content:space-between; margin-bottom:2px;"><span class="stat-label">${currentLang === 'en' ? 'Median' : '中央値'}:</span><span class="stat-value" style="font-weight:600;">${format(median)}</span></div>
                    <div class="stat-row" style="padding-left:8px; display:flex; justify-content:space-between; margin-bottom:2px;"><span class="stat-label">${currentLang === 'en' ? 'Sum' : '合計'}:</span><span class="stat-value" style="font-weight:600;">${format(sum)}</span></div>
                    <div class="stat-row" style="padding-left:8px; display:flex; justify-content:space-between; margin-bottom:2px;"><span class="stat-label">${currentLang === 'en' ? 'Range' : '範囲'}:</span><span class="stat-value" style="font-weight:600;">${format(rangeSpan)}</span></div>
                    <div class="stat-row" style="padding-left:8px; display:flex; justify-content:space-between; margin-bottom:2px;"><span class="stat-label">${currentLang === 'en' ? 'Std Dev (σ)' : '標準偏差 (σ)'}:</span><span class="stat-value" style="font-weight:600;">${format(stdDev)}</span></div>
                    <div class="stat-row" style="padding-left:8px; display:flex; justify-content:space-between; margin-bottom:6px; border-top:1px dotted var(--sidebar-border, #e2e8f0); padding-top:2px;"><span class="stat-label" style="font-size:10px; color:#94a3b8;">${currentLang === 'en' ? 'Coverage' : '入力率'}:</span><span class="stat-value" style="font-size:10px; font-weight:600; color:#64748b;">${fillRate}%</span></div>
                `;
            } else {
                statsBody.innerHTML += `<div style="padding-left:8px; font-size:11px; color:#94a3b8;">${currentLang === 'en' ? 'No values' : 'データなし'}</div>`;
            }
        } else if (type === 'date_period') {
            const dates = [];
            const durations = [];
            
            nodes.forEach(n => {
                const r = getNodeDateRange(n, target.id);
                if (r) {
                    dates.push(r.start);
                    dates.push(r.end);
                    const days = Math.ceil((r.end.getTime() - r.start.getTime()) / (24 * 60 * 60 * 1000));
                    if (days >= 0) durations.push(days);
                }
            });
            
            if (dates.length > 0) {
                const minDate = d3.min(dates);
                const maxDate = d3.max(dates);
                const fmt = (d) => d.toLocaleDateString(currentLang === 'ja' ? 'ja-JP' : 'en-US', { year: 'numeric', month: '2-digit', day: '2-digit' });
                
                const totalSpan = Math.ceil((maxDate.getTime() - minDate.getTime()) / (24 * 60 * 60 * 1000));
                const avgDur = durations.length > 0 ? d3.mean(durations) : 0;
                const maxDur = durations.length > 0 ? d3.max(durations) : 0;
                const minDur = durations.length > 0 ? d3.min(durations) : 0;
                
                // Peak concurrent task overlapping (Sweep-line algorithm)
                const events = [];
                nodes.forEach(n => {
                    const r = getNodeDateRange(n, target.id);
                    if (r) {
                        events.push({ time: r.start.getTime(), type: 1 });
                        events.push({ time: r.end.getTime(), type: -1 });
                    }
                });
                events.sort((a, b) => a.time - b.time || a.type - b.type);
                let activeCount = 0;
                let peakCount = 0;
                events.forEach(e => {
                    activeCount += e.type;
                    if (activeCount > peakCount) peakCount = activeCount;
                });
                
                statsBody.innerHTML += `
                    <div class="stat-row" style="padding-left:8px; display:flex; justify-content:space-between; margin-bottom:2px;"><span class="stat-label">${currentLang === 'en' ? 'Overall Start' : '全体開始'}:</span><span class="stat-value" style="font-weight:600;">${fmt(minDate)}</span></div>
                    <div class="stat-row" style="padding-left:8px; display:flex; justify-content:space-between; margin-bottom:2px;"><span class="stat-label">${currentLang === 'en' ? 'Overall End' : '全体終了'}:</span><span class="stat-value" style="font-weight:600;">${fmt(maxDate)}</span></div>
                    <div class="stat-row" style="padding-left:8px; display:flex; justify-content:space-between; margin-bottom:2px;"><span class="stat-label">${currentLang === 'en' ? 'Total Span' : '総プロジェクト期間'}:</span><span class="stat-value" style="font-weight:600;">${totalSpan} ${currentLang === 'en' ? 'days' : '日間'}</span></div>
                    <div class="stat-row" style="padding-left:8px; display:flex; justify-content:space-between; margin-bottom:2px;"><span class="stat-label">${currentLang === 'en' ? 'Avg Duration' : 'タスク平均期間'}:</span><span class="stat-value" style="font-weight:600;">${avgDur.toFixed(1)} ${currentLang === 'en' ? 'days' : '日間'}</span></div>
                    <div class="stat-row" style="padding-left:8px; display:flex; justify-content:space-between; margin-bottom:2px;"><span class="stat-label">${currentLang === 'en' ? 'Max Task Duration' : '最長タスク期間'}:</span><span class="stat-value" style="font-weight:600;">${maxDur} ${currentLang === 'en' ? 'days' : '日間'}</span></div>
                    <div class="stat-row" style="padding-left:8px; display:flex; justify-content:space-between; margin-bottom:2px;"><span class="stat-label">${currentLang === 'en' ? 'Min Task Duration' : '最短タスク期間'}:</span><span class="stat-value" style="font-weight:600;">${minDur} ${currentLang === 'en' ? 'days' : '日間'}</span></div>
                    <div class="stat-row" style="padding-left:8px; display:flex; justify-content:space-between; margin-bottom:2px; border-top:1px dotted var(--sidebar-border, #e2e8f0); padding-top:2px;"><span class="stat-label">${currentLang === 'en' ? 'Peak Concurrency' : '最大同時進行タスク数'}:</span><span class="stat-value" style="font-weight:700; color:var(--primary, #6366f1);">${peakCount}</span></div>
                `;
            } else {
                statsBody.innerHTML += `<div style="padding-left:8px; font-size:11px; color:#94a3b8;">${currentLang === 'en' ? 'No dates' : '日付データなし'}</div>`;
            }
        }
    });
}

window.switchInfoTab = function(tab) {
    // Tab splitting: Deprecated, panels are now split into separate draggable containers
};
window.toggleMinimizePanel = function(btn) {
    const panel = btn.closest('.draggable-panel');
    if (!panel) return;
    const isMinimized = panel.classList.toggle('minimized');
    btn.textContent = isMinimized ? '▢' : '―';
    btn.title = isMinimized ? (currentLang === 'en' ? 'Restore' : '元に戻す') : (currentLang === 'en' ? 'Minimize' : '最小化');
    if (panel.id) {
        try {
            localStorage.setItem('panel_minimized_' + panel.id, isMinimized);
        } catch (e) {}
    }
};
let isSelectorAnimating = false;

function animateSelectorTransition(axisKey, direction, nextAxisName, callback) {
    const container = d3.select(`g[data-panel-id="${axisKey}"]`);
    if (container.empty()) {
        callback();
        return;
    }
    
    const sliderG = container.select(".text-slider-g");
    const currentText = sliderG.select(".capsule-center-text");
    
    if (sliderG.empty() || currentText.empty()) {
        callback();
        return;
    }
    
    const capWidth = parseFloat(container.attr("data-cap-width")) || 120;
    const slideOffset = direction === -1 ? (capWidth / 2) : -(capWidth / 2);
    
    const formattedName = t(nextAxisName);
    
    const newText = sliderG.append("text")
        .attr("class", "capsule-center-text new-slide-text")
        .attr("x", -slideOffset)
        .attr("y", 4)
        .attr("text-anchor", "middle")
        .attr("font-size", "12px")
        .attr("font-weight", "600")
        .attr("fill", currentTheme === 'dark' ? '#cbd5e1' : '#1e293b')
        .style("opacity", 0)
        .style("cursor", "default")
        .style("user-select", "none")
        .text(formattedName);
        
    const duration = 250;
    
    currentText.transition()
        .duration(duration)
        .attr("x", slideOffset)
        .style("opacity", 0)
        .remove();
        
    newText.transition()
        .duration(duration)
        .attr("x", 0)
        .style("opacity", 1)
        .on("end", () => {
            newText.classed("new-slide-text", false);
            callback();
        });
}

window.shiftAxis = function(axisKey, direction) {
    if (isSelectorAnimating) return;
    
    const list = [...axesMaster.map(a => a.id), 'none'];
    const currentId = currentSelections[axisKey] || 'none';
    let currentIndex = list.indexOf(currentId);
    if (currentIndex === -1) currentIndex = list.length - 1; // 'none'
    
    let nextIndex = currentIndex;
    let attempts = 0;
    
    if (axisKey !== 'group') {
        const otherKey = axisKey === 'x' ? 'y' : 'x';
        const otherId = currentSelections[otherKey];
        const otherAx = otherId && otherId !== 'none' ? axesMaster.find(a => a.id === otherId) : null;
        
        do {
            nextIndex = (nextIndex + direction + list.length) % list.length;
            attempts++;
            if (attempts > list.length) break;
            
            const nextId = list[nextIndex];
            if (nextId !== 'none') {
                const nextAx = axesMaster.find(a => a.id === nextId);
                if (nextAx && getAxisType(nextAx) === 'date_period') {
                    if (otherAx && getAxisType(otherAx) === 'date_period') {
                        continue; // Skip double Timeline configuration
                    }
                }
            }
            break;
        } while (true);
    } else {
        nextIndex = (nextIndex + direction + list.length) % list.length;
    }
    
    const nextAxisId = list[nextIndex];
    const nextAxisName = nextAxisId !== 'none' ? (axesMaster.find(a => a.id === nextAxisId)?.name || 'unset') : 'unset';
    
    isSelectorAnimating = true;
    animateSelectorTransition(axisKey, direction, nextAxisName, () => {
        captureUndoSnapshot();
        currentSelections[axisKey] = nextAxisId;
        
        if (axisKey === 'x' || axisKey === 'y') {
            const activeProj = projects[activeProjectIdx];
            const currentGraph = activeProj && activeProj.graphs ? activeProj.graphs[activeProj.activeGraphIdx] : null;
            if (currentGraph) currentGraph.nodePositions = {};
            if (Array.isArray(rawNodes)) {
                rawNodes.forEach(n => {
                    delete n.fx; delete n.fy; delete n.manualX; delete n.manualY;
                });
            }
        }
        
        const selectEl = document.getElementById(axisKey === 'x' ? 'axis-x' : (axisKey === 'y' ? 'axis-y' : 'axis-group'));
        if (selectEl) {
            selectEl.value = nextAxisId;
        }
        
        saveCurrentState();
        updateAllViews();
        isSelectorAnimating = false;
    });
};
let maxZIndex = 100;

function updatePanelMaxHeight(panel) {
    if (!panel) return;
    if (panel.id !== 'node-detail-panel' && panel.id !== 'bulk-edit-panel') return;
    const graphContainer = document.getElementById('graph-container');
    if (!graphContainer) return;
    const parentRect = graphContainer.getBoundingClientRect();
    let parentH = parentRect.height;
    if (parentH === 0) {
        parentH = window.innerHeight - 120;
    }

    const top = parseFloat(panel.style.top) || panel.offsetTop || 0;
    const margin = 20;
    const maxPanelH = Math.max(150, parentH - top - margin);
    panel.style.maxHeight = maxPanelH + 'px';

    // Directly constrain .panel-body max-height so overflow-y: auto triggers a scrollbar
    const header = panel.querySelector('.panel-header');
    const body = panel.querySelector('.panel-body');
    if (header && body) {
        const headerH = header.getBoundingClientRect().height || 30;
        const bodyMaxH = maxPanelH - headerH - 2; // 2px for border
        body.style.maxHeight = Math.max(50, bodyMaxH) + 'px';
    }
}
window.updatePanelMaxHeight = updatePanelMaxHeight;

function makeDraggable(panelId, handleId) {
    const panel = document.getElementById(panelId);
    const handle = document.getElementById(handleId);
    if (!panel || !handle) return;
    
    // Restore position
    try {
        const saved = localStorage.getItem('panel_pos_' + panelId);
        if (saved) {
            const pos = JSON.parse(saved);
            if (pos.left) panel.style.left = pos.left;
            if (pos.top) panel.style.top = pos.top;
            panel.style.bottom = 'auto';
            panel.style.right = 'auto';
        }
    } catch(e){}

    // Initial max-height adjustment
    updatePanelMaxHeight(panel);

    // Restore minimized state
    try {
        const minimized = localStorage.getItem('panel_minimized_' + panelId);
        if (minimized === 'true') {
            panel.classList.add('minimized');
            const btns = panel.querySelectorAll('.panel-minimize-btn');
            btns.forEach(btn => {
                const onclickAttr = btn.getAttribute('onclick');
                if (onclickAttr && onclickAttr.includes('toggleMinimizePanel')) {
                    btn.textContent = '▢';
                    btn.title = currentLang === 'en' ? 'Restore' : '元に戻す';
                }
            });
        }
    } catch(e){}

    // Bring panel to front on click/touch
    panel.addEventListener('mousedown', () => {
        maxZIndex++;
        panel.style.zIndex = maxZIndex;
    });

    let isDragging = false;
    let startX, startY, initialLeft, initialTop;
    handle.addEventListener('mousedown', (e) => {
        isDragging = true;
        maxZIndex++;
        panel.style.zIndex = maxZIndex;
        startX = e.clientX; startY = e.clientY;
        initialLeft = panel.offsetLeft; initialTop = panel.offsetTop;
        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', onMouseUp);
        e.preventDefault();
    });
    function onMouseMove(e) {
        if (!isDragging) return;
        const dx = e.clientX - startX; const dy = e.clientY - startY;
        let newLeft = initialLeft + dx; let newTop = initialTop + dy;
        const graphContainer = document.getElementById('graph-container');
        const parentRect = graphContainer ? graphContainer.getBoundingClientRect() : { width: window.innerWidth, height: window.innerHeight };
        const rect = panel.getBoundingClientRect();
        if (newLeft < 0) newLeft = 0; if (newTop < 0) newTop = 0;
        if (newLeft + rect.width > parentRect.width) newLeft = parentRect.width - rect.width;
        if (newTop + rect.height > parentRect.height) newTop = parentRect.height - rect.height;
        panel.style.left = newLeft + 'px'; panel.style.top = newTop + 'px';
        panel.style.bottom = 'auto'; panel.style.right = 'auto';
        updatePanelMaxHeight(panel);
    }
    function onMouseUp() {
        isDragging = false;
        document.removeEventListener('mousemove', onMouseMove);
        document.removeEventListener('mouseup', onMouseUp);
        try {
            localStorage.setItem('panel_pos_' + panelId, JSON.stringify({
                left: panel.style.left,
                top: panel.style.top
            }));
        } catch(e){}
    }
}
setTimeout(() => {
    makeDraggable('info-panel', 'info-drag-handle');
    makeDraggable('stats-panel', 'stats-drag-handle');
    makeDraggable('stats-chart-config-panel', 'stats-chart-config-drag-handle');
    makeDraggable('date-scale-selector-container', 'scale-drag-handle');
    makeDraggable('axis-control-panel', 'axis-drag-handle');
    makeDraggable('node-detail-panel', 'node-drag-handle');
    makeDraggable('bulk-edit-panel', 'bulk-drag-handle');
    makeDraggable('filter-control-panel', 'filter-drag-handle');
    // Restore state
    if (typeof restorePanelVisibilities === 'function') restorePanelVisibilities();
    if (typeof loadRecentFiles === 'function') loadRecentFiles();
    if (typeof renderRecentFiles === 'function') renderRecentFiles();
}, 100);

function searchFilterTasks() {
    const s = document.getElementById("filter-task-search");
    const list = document.getElementById("filter-task-list");
    if (!s || !list) return;
    const q = s.value.toLowerCase();
    list.innerHTML = "";
    rawNodes.forEach(n => {
        if (n.id.toLowerCase().includes(q)) {
            const isChecked = activeFilters.tasks === null || activeFilters.tasks.has(n.id) ? "checked" : "";
            list.innerHTML += `<div><label><input type="checkbox" value="${escapeHtml(n.id)}" class="filter-task-cb" ${isChecked} onchange="applyFilters()"> ${escapeHtml(n.id)}</label></div>`;
        }
    });
}
window.searchFilterTasks = searchFilterTasks;

function toggleFilterTasks(state) {
    document.querySelectorAll('.filter-task-cb').forEach(cb => cb.checked = state);
    applyFilters();
}
window.toggleFilterTasks = toggleFilterTasks;

function renderFilterAxes() {
    const cont = document.getElementById("filter-axes-container");
    if (!cont) return;
    
    // Save active element, selection range, and scroll positions to prevent cursor jump/loss
    const activeId = document.activeElement ? document.activeElement.id : null;
    const selectionStart = document.activeElement && (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA') ? document.activeElement.selectionStart : null;
    const selectionEnd = document.activeElement && (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA') ? document.activeElement.selectionEnd : null;

    let html = "";
    axesMaster.forEach(ax => {
        const type = getAxisType(ax);
        html += `<div class="filter-group" style="margin-bottom: 12px;">`;
        html += `<label style="font-size:12px; font-weight:bold; color:var(--text-muted, #64748b); display: block; margin-bottom: 4px;">${escapeHtml(ax.name)}</label>`;
        
        if (type === 'select') {
            html += `<div style="font-size:12px; max-height:100px; overflow-y:auto; border:1px solid var(--sidebar-border, #cbd5e1); padding:5px; border-radius:4px; background: rgba(0,0,0,0.1);">`;
            [...ax.items, "未設定"].forEach(it => {
                const isChecked = (!activeFilters.axes[ax.id] || (activeFilters.axes[ax.id] instanceof Set && activeFilters.axes[ax.id].has(it))) ? "checked" : "";
                const disp = it === "未設定" ? t('unset') : t(it);
                html += `<div><label style="cursor: pointer;"><input type="checkbox" class="filter-axis-cb" data-axis="${ax.id}" value="${escapeHtml(it)}" ${isChecked} onchange="applyFilters()"> ${escapeHtml(disp)}</label></div>`;
            });
            html += `</div>`;
        } else if (type === 'number' || type === 'currency') {
            const range = activeFilters.axes[ax.id] && activeFilters.axes[ax.id].type === 'range' ? activeFilters.axes[ax.id] : { min: null, max: null };
            const minVal = range.min !== null ? range.min : "";
            const maxVal = range.max !== null ? range.max : "";
            const symbol = type === 'currency' ? ` (${getCurrencySymbol(ax.currency)})` : '';
            html += `<div class="range-filter-inputs" style="display: flex; gap: 8px;">`;
            html += `<input type="number" id="filter-axis-min-${ax.id}" placeholder="Min${symbol}" class="glass-input filter-axis-range-input" value="${minVal}" oninput="applyFilters()" style="width: 50%; font-size: 11px; padding: 4px 6px; border-radius: 4px; border: 1px solid var(--sidebar-border, #cbd5e1); background: var(--bg-card, rgba(255,255,255,0.05)); color: var(--text-main, #e2e8f0);">`;
            html += `<input type="number" id="filter-axis-max-${ax.id}" placeholder="Max${symbol}" class="glass-input filter-axis-range-input" value="${maxVal}" oninput="applyFilters()" style="width: 50%; font-size: 11px; padding: 4px 6px; border-radius: 4px; border: 1px solid var(--sidebar-border, #cbd5e1); background: var(--bg-card, rgba(255,255,255,0.05)); color: var(--text-main, #e2e8f0);">`;
            html += `</div>`;
        } else if (type === 'date_period') {
            const range = activeFilters.axes[ax.id] && activeFilters.axes[ax.id].type === 'range' ? activeFilters.axes[ax.id] : { min: null, max: null };
            const minVal = range.min instanceof Date && !isNaN(range.min.getTime()) ? formatDateISO(range.min) : "";
            const maxVal = range.max instanceof Date && !isNaN(range.max.getTime()) ? formatDateISO(range.max) : "";
            html += `<div class="range-filter-inputs" style="display: flex; flex-direction: column; gap: 4px;">`;
            html += `<div style="display: flex; align-items: center; gap: 6px;">`;
            html += `<span style="font-size: 10px; min-width: 45px; color: var(--text-muted, #64748b);">${t('start_date')}</span>`;
            html += `<input type="date" id="filter-axis-min-${ax.id}" class="glass-input filter-axis-range-input" value="${minVal}" onchange="applyFilters()" style="flex: 1; font-size: 11px; padding: 3px 6px; border-radius: 4px; border: 1px solid var(--sidebar-border, #cbd5e1); background: var(--bg-card, rgba(255,255,255,0.05)); color: var(--text-main, #e2e8f0);">`;
            html += `</div>`;
            html += `<div style="display: flex; align-items: center; gap: 6px;">`;
            html += `<span style="font-size: 10px; min-width: 45px; color: var(--text-muted, #64748b);">${t('end_date')}</span>`;
            html += `<input type="date" id="filter-axis-max-${ax.id}" class="glass-input filter-axis-range-input" value="${maxVal}" onchange="applyFilters()" style="flex: 1; font-size: 11px; padding: 3px 6px; border-radius: 4px; border: 1px solid var(--sidebar-border, #cbd5e1); background: var(--bg-card, rgba(255,255,255,0.05)); color: var(--text-main, #e2e8f0);">`;
            html += `</div>`;
            html += `</div>`;
        }
        
        html += `</div>`;
    });
    cont.innerHTML = html;

    // Restore focus and cursor selection if applicable
    if (activeId) {
        const el = document.getElementById(activeId);
        if (el) {
            el.focus();
            if (selectionStart !== null && selectionEnd !== null) {
                try { el.setSelectionRange(selectionStart, selectionEnd); } catch(e){}
            }
        }
    }
}

function applyFilters() {
    const taskCbs = Array.from(document.querySelectorAll('.filter-task-cb'));
    if (taskCbs.length > 0) {
        const searchEl = document.getElementById('filter-task-search');
        const hasSearchQuery = !!(searchEl && searchEl.value.trim() !== '');
        if (!hasSearchQuery) {
            if (taskCbs.every(cb => cb.checked)) activeFilters.tasks = null;
            else activeFilters.tasks = new Set(taskCbs.filter(cb => cb.checked).map(cb => cb.value));
        } else {
            const nextSet = activeFilters.tasks instanceof Set
                ? new Set(activeFilters.tasks)
                : new Set(rawNodes.map(n => n.id));
            taskCbs.forEach(cb => {
                if (cb.checked) nextSet.add(cb.value);
                else nextSet.delete(cb.value);
            });
            activeFilters.tasks = (nextSet.size >= rawNodes.length && rawNodes.every(n => nextSet.has(n.id))) ? null : nextSet;
        }
    }
    
    activeFilters.axes = {};
    axesMaster.forEach(ax => {
        const type = getAxisType(ax);
        if (type === 'select') {
            const cbs = Array.from(document.querySelectorAll(`.filter-axis-cb[data-axis="${ax.id}"]`));
            if (cbs.length > 0) {
                if (!cbs.every(cb => cb.checked)) {
                    activeFilters.axes[ax.id] = new Set(cbs.filter(cb => cb.checked).map(cb => cb.value));
                }
            }
        } else if (type === 'number' || type === 'currency') {
            const minEl = document.getElementById(`filter-axis-min-${ax.id}`);
            const maxEl = document.getElementById(`filter-axis-max-${ax.id}`);
            const minVal = minEl && minEl.value !== "" ? parseFloat(minEl.value) : null;
            const maxVal = maxEl && maxEl.value !== "" ? parseFloat(maxEl.value) : null;
            if ((minVal !== null && !isNaN(minVal)) || (maxVal !== null && !isNaN(maxVal))) {
                activeFilters.axes[ax.id] = {
                    type: 'range',
                    min: minVal !== null && !isNaN(minVal) ? minVal : null,
                    max: maxVal !== null && !isNaN(maxVal) ? maxVal : null
                };
            }
        } else if (type === 'date_period') {
            const minEl = document.getElementById(`filter-axis-min-${ax.id}`);
            const maxEl = document.getElementById(`filter-axis-max-${ax.id}`);
            const minVal = minEl && minEl.value !== "" ? new Date(minEl.value + "T00:00:00") : null;
            const maxVal = maxEl && maxEl.value !== "" ? new Date(maxEl.value + "T23:59:59") : null;
            if ((minVal !== null && !isNaN(minVal.getTime())) || (maxVal !== null && !isNaN(maxVal.getTime()))) {
                activeFilters.axes[ax.id] = {
                    type: 'range',
                    min: minVal !== null && !isNaN(minVal.getTime()) ? minVal : null,
                    max: maxVal !== null && !isNaN(maxVal.getTime()) ? maxVal : null
                };
            }
        }
    });
    updateAllViews();
}
window.applyFilters = applyFilters;

function resetFilters() {
    activeFilters = { tasks: null, axes: {} };
    const s = document.getElementById("filter-task-search");
    if (s) s.value = "";
    searchFilterTasks();
    renderFilterAxes();
    updateAllViews();
}
window.resetFilters = resetFilters;

function updateActiveFilterBannerUI() {
    const banner = document.getElementById('active-filter-banner');
    if (!banner) return;

    const chips = [];
    if (activeFilters && activeFilters.tasks instanceof Set) {
        if (activeFilters.tasks.size < rawNodes.length) {
            const label = currentLang === 'ja'
                ? `タスク絞り込み (${activeFilters.tasks.size}/${rawNodes.length})`
                : `Tasks (${activeFilters.tasks.size}/${rawNodes.length})`;
            chips.push(label);
        }
    }

    if (activeFilters && activeFilters.axes) {
        Object.keys(activeFilters.axes).forEach(axId => {
            const f = activeFilters.axes[axId];
            const ax = axesMaster.find(a => a.id === axId);
            if (!ax || !f) return;
            const axName = t(ax.name);
            const type = getAxisType(ax);
            if (type === 'select' && f instanceof Set) {
                const totalItems = (ax.items ? ax.items.length : 0) + 1;
                if (f.size < totalItems) {
                    const vals = Array.from(f).map(v => v === '未設定' ? t('unset') : t(v));
                    const valText = vals.length <= 2 ? vals.join(', ') : `${vals.slice(0, 2).join(', ')} +${vals.length - 2}`;
                    chips.push(`${axName}: ${valText}`);
                }
            } else if (f && f.type === 'range' && (f.min !== null || f.max !== null)) {
                if (type === 'date_period') {
                    const minStr = f.min instanceof Date && !isNaN(f.min.getTime()) ? formatDateISO(f.min) : '';
                    const maxStr = f.max instanceof Date && !isNaN(f.max.getTime()) ? formatDateISO(f.max) : '';
                    chips.push(`${axName}: ${minStr || '..'} ~ ${maxStr || '..'}`);
                } else {
                    const sym = type === 'currency' ? getCurrencySymbol(ax.currency) : '';
                    const minStr = f.min !== null ? `${sym}${f.min.toLocaleString()}` : '';
                    const maxStr = f.max !== null ? `${sym}${f.max.toLocaleString()}` : '';
                    if (f.min !== null && f.max !== null && f.min === f.max) {
                        chips.push(`${axName}: ${minStr}`);
                    } else {
                        chips.push(`${axName}: ${minStr || '..'} ~ ${maxStr || '..'}`);
                    }
                }
            }
        });
    }

    if (chips.length === 0) {
        banner.style.display = 'none';
        banner.innerHTML = '';
        return;
    }

    const visibleCount = getFilteredNodes().length;
    const countLabel = currentLang === 'ja'
        ? `🔍 絞り込み中 (${visibleCount}/${rawNodes.length}件)`
        : `🔍 Filtered (${visibleCount}/${rawNodes.length})`;
    const clearLabel = currentLang === 'ja' ? '✕ 解除' : '✕ Clear';

    banner.innerHTML = `
        <span style="font-weight:700; white-space:nowrap;">${escapeHtml(countLabel)}</span>
        <div class="active-filter-banner-chips">
            ${chips.map(c => `<span class="active-filter-chip">${escapeHtml(c)}</span>`).join('')}
        </div>
        <button type="button" class="active-filter-clear-btn" onclick="resetFilters()">${escapeHtml(clearLabel)}</button>
    `;
    banner.style.display = 'flex';
}
window.updateActiveFilterBannerUI = updateActiveFilterBannerUI;

function updateAllViews() {
    syncData();
    
    const infoPanel = document.getElementById('info-panel');
    const statsPanel = document.getElementById('stats-panel');
    const filterPanel = document.getElementById('filter-control-panel');
    const detailPanel = document.getElementById('node-detail-panel');
    const selectors = document.getElementById('graph-selectors');
    const modeToggle = document.getElementById('graph-mode-toggle');

    if (currentView === 'chart') {
        if (infoPanel) infoPanel.style.display = 'none';
        if (statsPanel) statsPanel.style.display = panelVisibilities['stats-panel'] ? 'flex' : 'none';
        if (filterPanel) filterPanel.style.display = panelVisibilities['filter-control-panel'] ? 'flex' : 'none';
        if (detailPanel) detailPanel.style.display = panelVisibilities['node-detail-panel'] ? 'flex' : 'none';
        if (selectors) selectors.style.display = 'none';
        if (modeToggle) modeToggle.style.display = 'none';
    } else {
        if (infoPanel) infoPanel.style.display = panelVisibilities['info-panel'] ? 'flex' : 'none';
        if (statsPanel) statsPanel.style.display = panelVisibilities['stats-panel'] ? 'flex' : 'none';
        if (filterPanel) filterPanel.style.display = panelVisibilities['filter-control-panel'] ? 'flex' : 'none';
        if (detailPanel) detailPanel.style.display = panelVisibilities['node-detail-panel'] ? 'flex' : 'none';
        if (selectors) selectors.style.display = 'flex';
        if (modeToggle) modeToggle.style.display = 'flex';
    }

    renderGraphSelectors();
    renderFilterAxes();
    searchFilterTasks();
    renderLegend();
    renderStats();
    
    if (currentView === 'chart') {
        const svgElement = document.querySelector('#graph-container > svg');
        if (svgElement) svgElement.style.display = 'none';
        const scaleSelector = document.getElementById('date-scale-selector-container');
        if (scaleSelector) scaleSelector.style.display = 'none';
        const axisControl = document.getElementById('axis-control-panel');
        if (axisControl) axisControl.style.display = 'none';
        
        initStatsChartControls();
        updateStatsChart();
    } else {
        const svgElement = document.querySelector('#graph-container > svg');
        if (svgElement) svgElement.style.display = 'block';
        const mainChartContainer = document.getElementById('main-stats-chart-container');
        if (mainChartContainer) mainChartContainer.style.display = 'none';
        const chartConfigPanel = document.getElementById('stats-chart-config-panel');
        if (chartConfigPanel) chartConfigPanel.style.display = 'none';
        
        renderGraph();
    }
    
    // Refresh table modal content dynamically based on the active tab within the unified modal
    const tableModal = document.getElementById('node-table-modal');
    if (tableModal && (tableModal.style.display === 'block' || tableModal.classList.contains('show'))) {
        if (currentView === 'table') {
            renderTaskTable();
        } else if (currentView === 'master') {
            renderMasterTable();
        }
    }
    if (typeof updateViewSwitchButtons === 'function') {
        updateViewSwitchButtons();
    }
    if (typeof updateActiveFilterBannerUI === 'function') {
        updateActiveFilterBannerUI();
    }
}

function resetForm() {
    selectedNodeId = null;
    selectedNodeIds = [];
    
    const detailPanel = document.getElementById('node-detail-panel');
    if (detailPanel) {
        detailPanel.style.display = 'none';
    }
    updatePanelVisibilityState('node-detail-panel', false);
    
    // Hide bulk edit panel if any
    const bulkPanel = document.getElementById('bulk-edit-panel');
    if (bulkPanel) {
        bulkPanel.style.display = 'none';
    }
    
    renderGraph();
}

function showBulkEditPanel() {
    const bulkPanel = document.getElementById('bulk-edit-panel');
    if (!bulkPanel) return;
    bulkPanel.style.display = 'block';
    updatePanelVisibilityState('bulk-edit-panel', true);
    keepPanelsInBounds();
    
    // Bring to front
    maxZIndex++;
    bulkPanel.style.zIndex = maxZIndex;
    
    // Update selected count
    const countEl = document.getElementById('bulk-selected-count');
    if (countEl) {
        countEl.innerText = selectedNodeIds.length;
    }
    
    // Populate fields select
    const fieldSelect = document.getElementById('bulk-field-select');
    if (fieldSelect) {
        fieldSelect.innerHTML = `<option value="">${currentLang === 'ja' ? '-- フィールドを選択 --' : '-- Select Field --'}</option>`;
        axesMaster.forEach(ax => {
            const opt = document.createElement('option');
            opt.value = ax.id;
            opt.innerText = ax.name;
            fieldSelect.appendChild(opt);
        });
    }
    
    // Clear value input container
    const valContainer = document.getElementById('bulk-value-input-container');
    if (valContainer) {
        valContainer.innerHTML = '';
        valContainer.style.display = 'none';
    }
}

function hideBulkEditPanel() {
    const bulkPanel = document.getElementById('bulk-edit-panel');
    if (bulkPanel) {
        bulkPanel.style.display = 'none';
        updatePanelVisibilityState('bulk-edit-panel', false);
    }
}

function onBulkFieldChange() {
    const fieldSelect = document.getElementById('bulk-field-select');
    const valContainer = document.getElementById('bulk-value-input-container');
    if (!fieldSelect || !valContainer) return;
    
    const fieldId = fieldSelect.value;
    if (!fieldId) {
        valContainer.innerHTML = '';
        valContainer.style.display = 'none';
        return;
    }
    
    const ax = axesMaster.find(a => a.id === fieldId);
    if (!ax) return;
    
    valContainer.style.display = 'flex';
    valContainer.style.flexDirection = 'column';
    valContainer.style.gap = '4px';
    
    const type = getAxisType(ax);
    if (type === 'select') {
        let optionsHtml = `<option value="">-- ${currentLang === 'ja' ? '値を選択' : 'Select Value'} --</option>`;
        if (ax.items) {
            ax.items.forEach(item => {
                optionsHtml += `<option value="${escapeHtml(item)}">${escapeHtml(t(item))}</option>`;
            });
        }
        optionsHtml += `<option value="未設定">${escapeHtml(t('unset'))}</option>`;
        valContainer.innerHTML = `
            <label style="font-size:10px; font-weight:600; color:var(--panel-muted);">${escapeHtml(t(ax.name))}</label>
            <select id="bulk-value-input" style="width:100%; padding:6px; background:var(--panel-input-bg); border:1px solid var(--panel-divider); border-radius:var(--radius-sm); color:var(--panel-text); outline:none;">
                ${optionsHtml}
            </select>
        `;
    } else if (type === 'number') {
        valContainer.innerHTML = `
            <label style="font-size:10px; font-weight:600; color:var(--panel-muted);">${escapeHtml(t(ax.name))}${ax.unit ? ` (${escapeHtml(ax.unit)})` : ''}</label>
            <input type="number" step="any" id="bulk-value-input" style="width:100%; padding:6px; background:var(--panel-input-bg); border:1px solid var(--panel-divider); border-radius:var(--radius-sm); color:var(--panel-text); outline:none;">
        `;
    } else if (type === 'currency') {
        const currencySymbol = getCurrencySymbol(ax.currency);
        valContainer.innerHTML = `
            <label style="font-size:10px; font-weight:600; color:var(--panel-muted);">${escapeHtml(t(ax.name))} (${escapeHtml(currencySymbol)})</label>
            <input type="number" step="any" id="bulk-value-input" style="width:100%; padding:6px; background:var(--panel-input-bg); border:1px solid var(--panel-divider); border-radius:var(--radius-sm); color:var(--panel-text); outline:none;">
        `;
    } else if (type === 'date_period') {
        valContainer.innerHTML = `
            <label style="font-size:10px; font-weight:600; color:var(--panel-muted);">${escapeHtml(t(ax.name))} (Start - End)</label>
            <div style="display:flex; gap:4px; align-items:center;">
                <input type="date" id="bulk-value-input-start" style="flex:1; padding:6px; background:var(--panel-input-bg); border:1px solid var(--panel-divider); border-radius:var(--radius-sm); color:var(--panel-text); outline:none; font-size:11px;">
                <span style="color:var(--panel-text);">~</span>
                <input type="date" id="bulk-value-input-end" style="flex:1; padding:6px; background:var(--panel-input-bg); border:1px solid var(--panel-divider); border-radius:var(--radius-sm); color:var(--panel-text); outline:none; font-size:11px;">
            </div>
        `;
    } else {
        valContainer.innerHTML = `
            <label style="font-size:10px; font-weight:600; color:var(--panel-muted);">${escapeHtml(t(ax.name))}</label>
            <input type="text" id="bulk-value-input" style="width:100%; padding:6px; background:var(--panel-input-bg); border:1px solid var(--panel-divider); border-radius:var(--radius-sm); color:var(--panel-text); outline:none;">
        `;
    }
}

function applyBulkEdit() {
    if (selectedNodeIds.length === 0) return;
    
    const fieldSelect = document.getElementById('bulk-field-select');
    if (!fieldSelect) return;
    
    const fieldId = fieldSelect.value;
    if (!fieldId) {
        showAlert(currentLang === 'ja' ? "変更するフィールドを選択してください。" : "Please select a field to change.", 'warning');
        return;
    }
    
    const ax = axesMaster.find(a => a.id === fieldId);
    if (!ax) return;
    
    captureUndoSnapshot();
    
    const type = getAxisType(ax);
    
    if (type === 'date_period') {
        const startVal = document.getElementById('bulk-value-input-start').value;
        const endVal = document.getElementById('bulk-value-input-end').value;
        const finalEnd = endVal || startVal || '';
        if (startVal && finalEnd && startVal > finalEnd) {
            showAlert(t('err_date_order'), 'warning');
            return;
        }
        
        selectedNodeIds.forEach(id => {
            const nd = rawNodes.find(n => n.id === id);
            if (nd) {
                nd.axesValues[fieldId] = finalEnd ? { start: startVal || null, end: finalEnd } : null;
                clearManualPosition(id);
                nd.x = undefined;
                nd.y = undefined;
            }
        });
    } else {
        const valInput = document.getElementById('bulk-value-input');
        if (!valInput) return;
        const rawValue = valInput.value;
        if (type === 'select' && !rawValue) {
            showAlert(currentLang === 'ja' ? "適用する値を選択してください。" : "Please select a value to apply.", 'warning');
            return;
        }
        
        let value = rawValue;
        if (type === 'number' || type === 'currency') {
            if (rawValue === '') {
                value = null;
            } else {
                const parsed = parseFloat(rawValue);
                value = isNaN(parsed) ? null : parsed;
            }
        }
        
        selectedNodeIds.forEach(id => {
            const nd = rawNodes.find(n => n.id === id);
            if (nd) {
                nd.axesValues[fieldId] = value;
                clearManualPosition(id);
                nd.x = undefined;
                nd.y = undefined;
            }
        });
    }
    
    saveCurrentState();
    updateAllViews();
    
    showNotification(
        currentLang === 'ja' ? 
        `${selectedNodeIds.length}個のノードの一括更新を適用しました。` : 
        `Applied bulk updates to ${selectedNodeIds.length} nodes.`
    );
}

async function deleteBulkNodes() {
    if (selectedNodeIds.length === 0) return;
    
    const msg = currentLang === 'ja' ? 
        `選択された ${selectedNodeIds.length} 個のノードを削除しますか？` : 
        `Are you sure you want to delete ${selectedNodeIds.length} selected nodes?`;
        
    if (await showConfirm(msg)) {
        captureUndoSnapshot();
        
        rawNodes = rawNodes.filter(n => !selectedNodeIds.includes(n.id));
        
        rawLinks = rawLinks.filter(l => {
            const s = typeof l.source === 'object' ? l.source.id : l.source;
            const t = typeof l.target === 'object' ? l.target.id : l.target;
            return !selectedNodeIds.includes(s) && !selectedNodeIds.includes(t);
        });
        
        selectedNodeIds = [];
        selectedNodeId = null;
        
        resetForm();
        saveCurrentState();
        updateAllViews();
        
        showNotification(
            currentLang === 'ja' ? 
            "一括削除が完了しました。" : 
            "Selected nodes deleted successfully."
        );
    }
}

function selectNode(id) {
    selectedNodeId = id;
    if (!selectedNodeIds.includes(id)) {
        selectedNodeIds = [id];
    }
    const node = rawNodes.find(n => n.id === id);
    if(!node) return;
    
    // (B) Flowing Node Details Panel populating & showing
    const detailPanel = document.getElementById('node-detail-panel');
    if (detailPanel) {
        detailPanel.style.height = ''; // Clear custom height to auto-fit new node
        const bodyEl = detailPanel.querySelector('.panel-body');
        if (bodyEl) bodyEl.style.maxHeight = ''; // Clear body constraint for fresh measurement
        detailPanel.style.display = 'flex';
        updatePanelVisibilityState('node-detail-panel', true);
        keepPanelsInBounds();
        // Bring to front
        maxZIndex++;
        detailPanel.style.zIndex = maxZIndex;
        
        const searchFieldInput = document.getElementById('node-detail-field-search');
        if (searchFieldInput) searchFieldInput.value = "";
        document.querySelectorAll('#node-detail-panel .detail-section').forEach(sec => {
            sec.classList.remove('collapsed');
        });
        
        document.getElementById('node-detail-old-id').value = id;
        
        // Name Field setup
        const nameEl = document.getElementById('node-detail-name');
        nameEl.value = id;
        
        // Memo Field setup
        const memoEl = document.getElementById('node-detail-memo');
        memoEl.value = node.memo || "";
        
        // Image Field setup
        if (node.image) {
            document.getElementById('node-detail-image-base64').value = node.image;
            document.getElementById('node-detail-image-preview').src = node.image;
            document.getElementById('node-detail-image-preview').style.display = 'block';
            document.getElementById('btn-clear-image-detail').style.display = 'block';
            document.getElementById('btn-edit-image-detail').style.display = 'block';
        } else {
            document.getElementById('node-detail-image-base64').value = "";
            document.getElementById('node-detail-image-preview').style.display = 'none';
            document.getElementById('btn-clear-image-detail').style.display = 'none';
            document.getElementById('btn-edit-image-detail').style.display = 'none';
        }
        
        // Dynamic Axes
        renderNodeDetailAxes(node);
        
        // Node Size Percent
        const sizePct = node.sizePercent != null ? node.sizePercent : 100;
        const sizeSlider = document.getElementById('node-detail-size');
        const sizeNum = document.getElementById('node-detail-size-num');
        if (sizeSlider) sizeSlider.value = sizePct;
        if (sizeNum) sizeNum.value = sizePct;
        
        // Links & Relations
        const linksContainerDetail = document.getElementById('node-detail-links-container');
        const linksGroupDetail = document.getElementById('node-detail-links-group');
        linksContainerDetail.innerHTML = "";
        let linkCount = 0;
        rawLinks.forEach(l => {
            const src = typeof l.source === 'object' ? l.source.id : l.source;
            const tgt = typeof l.target === 'object' ? l.target.id : l.target;
            if(src === id || tgt === id) {
                const related = src === id ? tgt : src;
                const row = document.createElement('div');
                row.style.cssText = 'display:flex; justify-content:space-between; align-items:center; font-size:11px; padding:2px 4px; border-bottom:1px solid var(--panel-divider);';
                const labelSpan = document.createElement('span');
                labelSpan.style.cssText = 'color:var(--panel-text); font-weight:600; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:180px;';
                labelSpan.textContent = related;
                const unlinkBtn = document.createElement('button');
                unlinkBtn.className = 'btn-unlink';
                unlinkBtn.style.cssText = 'padding:2px 6px; font-size:9px; background:rgba(239,68,68,0.1); color:#ef4444; border:none; border-radius:3px; cursor:pointer;';
                unlinkBtn.textContent = t('btn_unlink');
                unlinkBtn.addEventListener('click', () => removeLinkDetail(src, tgt));
                row.appendChild(labelSpan);
                row.appendChild(unlinkBtn);
                linksContainerDetail.appendChild(row);
                linkCount++;
            }
        });
        linksGroupDetail.style.display = linkCount > 0 ? 'block' : 'none';
        
        const relSelDetail = document.getElementById('node-detail-relation');
        relSelDetail.innerHTML = `<option value="">-- ${t('None')} --</option>` + rawNodes.filter(n => n.id !== id).map(n => `<option value="${escapeHtml(n.id)}">${escapeHtml(n.id)}</option>`).join('');
        
        // Bind event listeners for real-time saving
        setupNodeDetailEventListeners(node);
    }
    
    applyFocusState();
    keepPanelsInBounds();
}

function clearManualPosition(nId) {
    const activeProj = projects[activeProjectIdx];
    const currentGraph = activeProj && activeProj.graphs ? activeProj.graphs[activeProj.activeGraphIdx] : null;
    
    if (currentGraph && currentGraph.nodePositions && currentGraph.nodePositions[nId]) {
        delete currentGraph.nodePositions[nId];
    }
    const node = rawNodes.find(n => n.id === nId);
    if (node) {
        node.fx = null;
        node.fy = null;
        node.manualX = undefined;
        node.manualY = undefined;
    }
}



function removeLink(src, tgt) {
    captureUndoSnapshot();
    rawLinks = rawLinks.filter(l => {
        const ls = typeof l.source === 'object' ? l.source.id : l.source;
        const lt = typeof l.target === 'object' ? l.target.id : l.target;
        return !(ls === src && lt === tgt || ls === tgt && lt === src);
    });
    if(selectedNodeId) selectNode(selectedNodeId);
    updateAllViews();
}



function closeNodeDetailPanel() {
    resetForm();
}

function toggleDetailSection(id) {
    const sec = document.getElementById(id);
    if (sec) {
        sec.classList.toggle('collapsed');
        const detailPanel = document.getElementById('node-detail-panel');
        if (detailPanel) {
            // Clear fixed heights so the panel can re-measure content
            detailPanel.style.height = '';
            const body = detailPanel.querySelector('.panel-body');
            if (body) body.style.maxHeight = '';
            
            keepPanelsInBounds();
            
            // Re-run after CSS transition ends (300ms ease)
            setTimeout(() => {
                detailPanel.style.height = '';
                if (body) body.style.maxHeight = '';
                keepPanelsInBounds();
            }, 320);
        }
    }
}
window.toggleDetailSection = toggleDetailSection;

function renderNodeDetailAxes(node) {
    const cont = document.getElementById("node-detail-axes-container");
    if (!cont) return;
    let html = '';
    axesMaster.forEach(a => {
        const type = getAxisType(a);
        const typeBadge = `<span class="axis-type-badge type-${type}">${t('type_' + type)}</span>`;
        html += `<div class="form-group"><label>${escapeHtml(t(a.name))} ${typeBadge}</label>`;
        
        const val = node.axesValues[a.id];
        
        if (type === 'select') {
            html += `<select id="node-detail-axis-${a.id}">`;
            a.items.forEach(it => {
                const selectedAttr = (val === it) ? 'selected' : '';
                html += `<option value="${escapeHtml(it)}" ${selectedAttr}>${escapeHtml(t(it))}</option>`;
            });
            const unsetSelected = (val === "未設定" || !val) ? 'selected' : '';
            html += `<option value="未設定" ${unsetSelected}>${t('unset')}</option></select>`;
        } else if (type === 'number') {
            const numVal = val != null ? val : '';
            html += `<input type="number" id="node-detail-axis-${a.id}" step="any" placeholder="${t('type_number')}" value="${numVal}">`;
        } else if (type === 'currency') {
            const numVal = val != null ? val : '';
            html += `<div style="display:flex; align-items:center; gap:4px; width:100%;">
                <span class="unit-label" style="font-size:12px; font-weight:600; color:var(--panel-muted);">${getCurrencySymbol(a.currency || 'JPY')}</span>
                <input type="number" id="node-detail-axis-${a.id}" step="1" placeholder="${t('type_currency')}" value="${numVal}" style="flex:1;">
            </div>`;
        } else if (type === 'date_period') {
            const startVal = (val && val.start) ? val.start : '';
            const endVal = (val && val.end) ? val.end : '';
            html += `<div style="display:flex; flex-direction:column; gap:4px;">
                <div style="display:flex; align-items:center; gap:4px;"><label style="font-size:8px; min-width:40px;">${t('start_date')}</label><input type="date" id="node-detail-axis-${a.id}-start" value="${startVal}"></div>
                <div style="display:flex; align-items:center; gap:4px;"><label style="font-size:8px; min-width:40px;">${t('end_date')}*</label><input type="date" id="node-detail-axis-${a.id}-end" value="${endVal}"></div>
            </div>`;
        }
        html += '</div>';
    });
    cont.innerHTML = html;
}

function setupNodeDetailEventListeners(node) {
    // 1. Node Name (Text Input)
    const nameEl = document.getElementById('node-detail-name');
    if (nameEl) {
        nameEl.oninput = function() {
            const newName = this.value.trim();
            if (newName && newName !== node.id) {
                // Update SVG labels immediately for dynamic feedback
                const containerG = d3.select(".graph-layer");
                containerG.selectAll(".node-group").filter(d => d.id === node.id)
                    .selectAll("text.node-label").text(newName);
            }
        };
        
        nameEl.onblur = function() {
            const newName = this.value.trim();
            if (!newName) {
                this.value = node.id;
                d3.select(".graph-layer").selectAll(".node-group").filter(d => d.id === node.id)
                    .selectAll("text.node-label").text(node.id);
                return;
            }
            if (newName !== node.id) {
                if (rawNodes.some(n => n.id === newName && n.id !== node.id)) {
                    showNotification(currentLang === 'ja' ? "同じ名前のノードが既に存在します。" : "Node name already exists.", "warning");
                    this.value = node.id;
                    d3.select(".graph-layer").selectAll(".node-group").filter(d => d.id === node.id)
                        .selectAll("text.node-label").text(node.id);
                    return;
                }
                captureUndoSnapshot();
                const oldName = node.id;
                node.id = newName;
                rawLinks.forEach(l => {
                    if (l.source === oldName) l.source = newName;
                    else if (l.source && l.source.id === oldName) l.source.id = newName;
                    
                    if (l.target === oldName) l.target = newName;
                    else if (l.target && l.target.id === oldName) l.target.id = newName;
                });
                const activeProj = projects[activeProjectIdx];
                if (activeProj && activeProj.graphs) {
                    activeProj.graphs.forEach(g => {
                        if (g.nodePositions && g.nodePositions[oldName]) {
                            g.nodePositions[newName] = g.nodePositions[oldName];
                            delete g.nodePositions[oldName];
                        }
                    });
                }
                if (activeFilters && activeFilters.tasks instanceof Set && activeFilters.tasks.has(oldName)) {
                    activeFilters.tasks.delete(oldName);
                    activeFilters.tasks.add(newName);
                }
                selectedNodeIds = selectedNodeIds.map(id => id === oldName ? newName : id);
                selectedNodeId = newName;
                updateAllViews();
                selectNode(newName); // Redraw details panel for new ID
            }
        };
        
        nameEl.onkeydown = function(e) {
            if (e.key === 'Enter') {
                this.blur();
            }
        };
    }
    
    // 2. Memo (Textarea)
    const memoEl = document.getElementById('node-detail-memo');
    if (memoEl) {
        memoEl.oninput = function() {
            node.memo = this.value;
        };
        memoEl.onblur = function() {
            captureUndoSnapshot();
            updateAllViews();
        };
    }
    
    // 3. Dynamic Axes Inputs
    axesMaster.forEach(a => {
        const type = getAxisType(a);
        if (type === 'select') {
            const el = document.getElementById(`node-detail-axis-${a.id}`);
            if (el) {
                el.onchange = function() {
                    captureUndoSnapshot();
                    node.axesValues[a.id] = this.value;
                    clearManualPosition(node.id);
                    node.x = undefined;
                    node.y = undefined;
                    updateAllViews();
                };
            }
        } else if (type === 'number' || type === 'currency') {
            const el = document.getElementById(`node-detail-axis-${a.id}`);
            if (el) {
                el.oninput = function() {
                    node.axesValues[a.id] = this.value !== '' ? parseFloat(this.value) : null;
                    clearManualPosition(node.id);
                    node.x = undefined;
                    node.y = undefined;
                    updateAllViews();
                };
                el.onblur = function() {
                    captureUndoSnapshot();
                    clearManualPosition(node.id);
                    node.x = undefined;
                    node.y = undefined;
                    updateAllViews();
                };
                el.onkeydown = function(e) {
                    if (e.key === 'Enter') this.blur();
                };
            }
        } else if (type === 'date_period') {
            const elStart = document.getElementById(`node-detail-axis-${a.id}-start`);
            const elEnd = document.getElementById(`node-detail-axis-${a.id}-end`);
            
            const handleDateChange = () => {
                captureUndoSnapshot();
                const startVal = elStart ? elStart.value : '';
                const endVal = elEnd ? elEnd.value : '';
                node.axesValues[a.id] = endVal ? { start: startVal || null, end: endVal } : null;
                clearManualPosition(node.id);
                node.x = undefined;
                node.y = undefined;
                updateAllViews();
            };
            
            if (elStart) elStart.onchange = handleDateChange;
            if (elEnd) elEnd.onchange = handleDateChange;
        }
    });
    
    // 4. Relation (Link Add Select)
    const relSel = document.getElementById('node-detail-relation');
    if (relSel) {
        relSel.onchange = function() {
            const targetId = this.value;
            if (targetId && targetId !== node.id) {
                const exists = rawLinks.some(l => {
                    const ls = typeof l.source === 'object' ? l.source.id : l.source;
                    const lt = typeof l.target === 'object' ? l.target.id : l.target;
                    return (ls === node.id && lt === targetId) || (ls === targetId && lt === node.id);
                });
                if (!exists) {
                    captureUndoSnapshot();
                    rawLinks.push({ source: node.id, target: targetId, weight: 2 });
                    updateAllViews();
                    selectNode(node.id); // Refresh detail list
                } else {
                    this.value = "";
                }
            }
        };
    }
    
    // Node Size inputs
    const sizeSlider = document.getElementById('node-detail-size');
    const sizeNum = document.getElementById('node-detail-size-num');
    if (sizeSlider && sizeNum) {
        sizeSlider.oninput = function() {
            const val = parseInt(this.value) || 100;
            sizeNum.value = val;
            node.sizePercent = val;
            updateAllViews();
        };
        sizeSlider.onchange = function() {
            captureUndoSnapshot();
            const val = parseInt(this.value) || 100;
            node.sizePercent = val;
            updateAllViews();
        };
        sizeNum.oninput = function() {
            const val = Math.max(10, Math.min(300, parseInt(this.value) || 100));
            sizeSlider.value = val;
            node.sizePercent = val;
            updateAllViews();
        };
        sizeNum.onblur = function() {
            captureUndoSnapshot();
            const val = Math.max(10, Math.min(300, parseInt(this.value) || 100));
            this.value = val;
            sizeSlider.value = val;
            node.sizePercent = val;
            updateAllViews();
        };
        sizeNum.onkeydown = function(e) {
            if (e.key === 'Enter') this.blur();
        };
    }
}

function removeLinkDetail(src, tgt) {
    captureUndoSnapshot();
    rawLinks = rawLinks.filter(l => {
        const ls = typeof l.source === 'object' ? l.source.id : l.source;
        const lt = typeof l.target === 'object' ? l.target.id : l.target;
        return !(ls === src && lt === tgt || ls === tgt && lt === src);
    });
    if(selectedNodeId) selectNode(selectedNodeId);
    updateAllViews();
}

function requestImageAssignmentDetail() {
    if (!selectedNodeId) {
        showNotification(currentLang === 'ja' ? "ノードを選択または作成してから画像を設定してください。" : "Please select or create a node before setting an image.", "warning");
        return;
    }
    sendMessageToHost({ type: 'SetImage', taskId: selectedNodeId });
}

function clearTaskImageDetail() {
    if (!selectedNodeId) return;
    const node = rawNodes.find(n => n.id === selectedNodeId);
    if (!node) return;
    
    captureUndoSnapshot();
    node.image = null;
    node.imageScale = 1.0;
    node.imageX = 0;
    node.imageY = 0;
    
    document.getElementById('node-detail-image-base64').value = "";
    document.getElementById('node-detail-image-preview').style.display = 'none';
    document.getElementById('btn-clear-image-detail').style.display = 'none';
    document.getElementById('btn-edit-image-detail').style.display = 'none';
    
    updateAllViews();
}

async function deleteCurrentTaskDetail() {
    if(!selectedNodeId) return;
    if(await showConfirm(currentLang === 'ja' ? `ノード「${selectedNodeId}」を削除しますか？` : `Delete node "${selectedNodeId}"?`)) {
        captureUndoSnapshot();
        const idToDelete = selectedNodeId;
        rawNodes = rawNodes.filter(n => n.id !== idToDelete);
        rawLinks = rawLinks.filter(l => {
            const s = typeof l.source === 'object' ? l.source.id : l.source;
            const t = typeof l.target === 'object' ? l.target.id : l.target;
            return s !== idToDelete && t !== idToDelete;
        });
        resetForm();
        updateAllViews();
    }
}

// ---------------------------------------------------------
// File Save/Load functionality mapped to WebView2
let currentProjectPassword = "";
let pendingSavePayload = null;
let pendingDecryptParams = null;

// Toggle password input fields inside Save Modal
window.toggleSavePasswordInputs = function() {
    try {
        console.log("toggleSavePasswordInputs called");
        const chk = document.getElementById('save-use-password-chk');
        const container = document.getElementById('save-password-fields-container');
        const input1 = document.getElementById('save-password-input');
        const input2 = document.getElementById('save-password-confirm-input');
        const err = document.getElementById('save-password-error');
        
        if (chk && container) {
            console.log("chk exists, checked =", chk.checked);
            if (chk.checked) {
                container.style.opacity = '1';
                container.style.pointerEvents = 'auto';
                if (input1) input1.disabled = false;
                if (input2) input2.disabled = false;
            } else {
                container.style.opacity = '0.5';
                container.style.pointerEvents = 'none';
                if (input1) {
                    input1.disabled = true;
                    input1.value = "";
                }
                if (input2) {
                    input2.disabled = true;
                    input2.value = "";
                }
                if (err) err.style.display = 'none';
            }
        } else {
            console.warn("chk or container not found in DOM");
        }
    } catch (e) {
        console.error("Error in toggleSavePasswordInputs:", e);
    }
};

// Open password save modal
window.openPasswordSaveModal = function(payload) {
    try {
        console.log("openPasswordSaveModal called");
        pendingSavePayload = payload;
        
        // Preset
        const chk = document.getElementById('save-use-password-chk');
        if (chk) {
            chk.checked = !!currentProjectPassword;
        }
        
        const input1 = document.getElementById('save-password-input');
        const input2 = document.getElementById('save-password-confirm-input');
        if (currentProjectPassword) {
            if (input1) input1.value = currentProjectPassword;
            if (input2) input2.value = currentProjectPassword;
        } else {
            if (input1) input1.value = "";
            if (input2) input2.value = "";
        }
        
        // Update enabled/disabled state and styles
        toggleSavePasswordInputs();
        
        const err = document.getElementById('save-password-error');
        if (err) err.style.display = 'none';
        
        console.log("Showing modal: password-save-modal");
        openModal('password-save-modal');
    } catch (e) {
        console.error("Error in openPasswordSaveModal:", e);
    }
};

// Close password save modal
window.closePasswordSaveModal = function(isCancelled = true) {
    closeModal('password-save-modal');
    pendingSavePayload = null;
    if (isCancelled) {
        isPendingCloseAfterSave = false;
        sendMessageToHost({ type: 'SaveCancelled' });
    }
};

window.closePasswordSaveModalOnOverlay = function(event) {
    if (event.target === document.getElementById('password-save-modal')) {
        closePasswordSaveModal();
    }
};

// Click 'Save' in Password Save Modal
window.submitSaveProject = function() {
    const chk = document.getElementById('save-use-password-chk');
    const errorEl = document.getElementById('save-password-error');
    errorEl.style.display = 'none';
    
    let password = null;
    if (chk && chk.checked) {
        const pass = document.getElementById('save-password-input').value;
        const confirmPass = document.getElementById('save-password-confirm-input').value;
        
        if (!pass) {
            errorEl.innerText = currentLang === 'ja' ? 'パスワードを入力してください。' : 'Please enter a password.';
            errorEl.style.display = 'block';
            return;
        }
        if (pass !== confirmPass) {
            errorEl.innerText = currentLang === 'ja' ? 'パスワードが一致しません。' : 'Passwords do not match.';
            errorEl.style.display = 'block';
            return;
        }
        password = pass;
    }
    
    sendMessageToHost({
        type: 'SaveData',
        payload: pendingSavePayload,
        password: password
    });
};

window.handleSavePasswordKeydown = function(event) {
    if (event.key === 'Enter') {
        event.preventDefault();
        window.submitSaveProject();
    }
};

// Callback from C# on save attempt success/failure
window.onProjectSaveResult = function(success, filePath, password, isOverwrite = false) {
    if (success) {
        currentProjectPassword = password || "";
        if (filePath) currentActiveFilePath = filePath;
        closePasswordSaveModal(false);
        isDirty = false;
        syncDocumentStatusUI(true);
        if (isPendingCloseAfterSave) {
            isPendingCloseAfterSave = false;
            sendMessageToHost({ type: 'ExitApplication' });
        } else {
            const baseFileName = filePath ? filePath.split(/[\\/]/).pop() : '';
            const msg = isOverwrite
                ? (currentLang === 'ja' ? `💾 上書き保存しました: ${baseFileName}` : `💾 Saved: ${baseFileName}`)
                : (currentLang === 'ja' ? `💾 プロジェクトを保存しました: ${baseFileName}` : `💾 Project saved: ${baseFileName}`);
            showNotification(msg, 'success');
            if (typeof trackPositiveActionForReview === 'function') trackPositiveActionForReview();
        }
    } else {
        closePasswordSaveModal(false);
        isPendingCloseAfterSave = false;
    }
};

function showSaveConfirm() {
    return new Promise((resolve) => {
        const modal = document.getElementById('save-confirm-modal');
        const titleEl = document.getElementById('save-confirm-modal-title');
        const msgEl = document.getElementById('save-confirm-modal-message');
        const btnSave = document.getElementById('save-confirm-modal-save');
        const btnDiscard = document.getElementById('save-confirm-modal-discard');
        const btnCancel = document.getElementById('save-confirm-modal-cancel');
        
        if (!modal || !btnSave || !btnDiscard || !btnCancel || !titleEl || !msgEl) {
            console.warn("Save confirmation modal elements missing. Falling back to standard confirm.");
            const res = confirm(currentLang === 'ja' ? '未保存の変更があります。保存しますか？' : 'Unsaved changes. Save?');
            resolve(res ? 'save' : 'discard');
            return;
        }
        
        try {
            titleEl.textContent = currentLang === 'ja' ? '未保存の変更' : 'Unsaved Changes';
            msgEl.innerHTML = currentLang === 'ja' 
                ? 'プロジェクトに未保存の変更があります。<br>保存してから閉じますか？' 
                : 'Unsaved changes detected.<br>Do you want to save before closing?';
                
            btnSave.textContent = currentLang === 'ja' ? '保存して終了' : 'Save and Close';
            btnDiscard.textContent = currentLang === 'ja' ? '保存せずに終了' : 'Discard and Close';
            btnCancel.textContent = currentLang === 'ja' ? 'キャンセル' : 'Cancel';
            
            modal.style.display = 'flex';
            modal.classList.add('show');
            
            const cleanup = (result) => {
                modal.style.display = 'none';
                modal.classList.remove('show');
                btnSave.onclick = null;
                btnDiscard.onclick = null;
                btnCancel.onclick = null;
                resolve(result);
            };
            
            btnSave.onclick = () => cleanup('save');
            btnDiscard.onclick = () => cleanup('discard');
            btnCancel.onclick = () => cleanup('cancel');
        } catch (e) {
            console.error("Error setting up save confirmation modal:", e);
            const res = confirm(currentLang === 'ja' ? '未保存の変更があります。保存しますか？' : 'Unsaved changes. Save?');
            resolve(res ? 'save' : 'discard');
        }
    });
}
window.showSaveConfirm = showSaveConfirm;

window.requestAppCloseFlow = async function() {
    try {
        if (!isDirty) {
            sendMessageToHost({ type: 'ExitApplication' });
            return;
        }
        
        const result = await showSaveConfirm();
        if (result === 'save') {
            isPendingCloseAfterSave = true;
            sendMessageToHost({ type: 'TriggerSaveFromUI' });
        } else if (result === 'discard') {
            sendMessageToHost({ type: 'ExitApplication' });
        } else {
            sendMessageToHost({ type: 'CloseFlowCancelled' });
        }
    } catch (e) {
        console.error("Error in requestAppCloseFlow:", e);
        try {
            const res = confirm(currentLang === 'ja' ? '未保存の変更があります。保存しますか？' : 'Unsaved changes. Save?');
            if (res) {
                isPendingCloseAfterSave = true;
                sendMessageToHost({ type: 'TriggerSaveFromUI' });
            } else {
                sendMessageToHost({ type: 'ExitApplication' });
            }
        } catch (innerErr) {
            sendMessageToHost({ type: 'ExitApplication' });
        }
    }
};

window.hasUnsavedChanges = function() {
    return isDirty;
};

// Callback from C# to show decryption prompt
window.promptPasswordToDecrypt = function(filePath, ciphertext, salt, iv) {
    pendingDecryptParams = { filePath, ciphertext, salt, iv };
    
    const input = document.getElementById('decrypt-password-input');
    if (input) input.value = "";
    
    const err = document.getElementById('decrypt-password-error');
    if (err) err.style.display = 'none';
    
    openModal('password-decrypt-modal');
    
    setTimeout(() => {
        if (input) {
            input.focus();
            input.select();
        }
    }, 150);
};

// Cancel decrypt modal
window.cancelDecryptProject = function() {
    closeModal('password-decrypt-modal');
    pendingDecryptParams = null;
};

// Submit password to decrypt
window.submitDecryptProject = function() {
    if (!pendingDecryptParams) return;
    const password = document.getElementById('decrypt-password-input').value;
    const errorEl = document.getElementById('decrypt-password-error');
    errorEl.style.display = 'none';
    
    if (!password) {
        errorEl.innerText = currentLang === 'ja' ? 'パスワードを入力してください。' : 'Please enter the password.';
        errorEl.style.display = 'block';
        return;
    }
    
    sendMessageToHost({
        type: 'SubmitPasswordToDecrypt',
        filePath: pendingDecryptParams.filePath,
        password: password,
        ciphertext: pendingDecryptParams.ciphertext,
        salt: pendingDecryptParams.salt,
        iv: pendingDecryptParams.iv
    });
};

// Enter key to decrypt
window.handleDecryptPasswordKeydown = function(event) {
    if (event.key === 'Enter') {
        submitDecryptProject();
    }
};

// Callback from C# on decryption success
window.onDecryptionSuccess = function(password) {
    currentProjectPassword = password;
    closeModal('password-decrypt-modal');
    pendingDecryptParams = null;
};

// Callback from C# on decryption failure (incorrect password)
window.onDecryptionFailure = function() {
    const errorEl = document.getElementById('decrypt-password-error');
    if (errorEl) {
        errorEl.innerText = currentLang === 'ja' ? 'パスワードが正しくありません。' : 'Incorrect password.';
        errorEl.style.display = 'block';
        
        const input = document.getElementById('decrypt-password-input');
        if (input) {
            input.focus();
            input.select();
        }
    }
};


window.requestSave = function(forceNewPrompt = false) {
    console.log("requestSave called, forceNewPrompt =", forceNewPrompt);
    try {
        saveCurrentState();
        console.log("saveCurrentState completed");
        const data = { projects, activeProjectIdx, paletteIdx, nextProjectId, nextGraphId };
        const payloadString = JSON.stringify(data);
        console.log("payloadString serialized, length =", payloadString.length);
        
        if (forceNewPrompt) {
            console.log("Prompting password modal for new file or Save As");
            openPasswordSaveModal(payloadString);
        } else {
            console.log("Saving directly with current password setting (one-click overwrite)");
            sendMessageToHost({
                type: 'SaveData',
                payload: payloadString,
                password: currentProjectPassword || null
            });
        }
    } catch (e) {
        console.error("Error in requestSave callback:", e);
    }
};

// Save and then close the application (called from C# on exit confirmation)
window.requestSaveAndClose = function() {
    isPendingCloseAfterSave = true;
    sendMessageToHost({ type: 'TriggerSaveFromUI' });
};

window.loadProjectDataFromJson = function(json, filePath = "") {
    try {
        let data = JSON.parse(json);
        if (typeof data === 'string') {
            data = JSON.parse(data);
        }
        
        // Free version limits validation
        if (!window.isPremiumUser) {
            let limitExceeded = false;
            let reasons = [];
            
            const projectsToCheck = data.projects ? data.projects : (data.rawNodes || data.axesMaster ? [data] : []);
            
            for (let i = 0; i < projectsToCheck.length; i++) {
                const p = projectsToCheck[i];
                const projName = p.name || (currentLang === 'ja' ? `プロジェクト ${i + 1}` : `Project ${i + 1}`);
                
                // 1. Check nodes count limit (max 7)
                const nodesCount = (p.rawNodes || []).length;
                if (nodesCount > 7) {
                    limitExceeded = true;
                    reasons.push(currentLang === 'ja' 
                        ? `・ノード数制限超過 (${projName}): ノード数 ${nodesCount}個 (無料版の上限は7個)`
                        : `• Node limit exceeded (${projName}): ${nodesCount} nodes (Free limit is 7)`
                    );
                }
                
                // 2. Check custom fields count limit (max 3)
                const nonSystemAxes = (p.axesMaster || []);
                if (nonSystemAxes.length > 3) {
                    limitExceeded = true;
                    reasons.push(currentLang === 'ja'
                        ? `・フィールド数制限超過 (${projName}): フィールド数 ${nonSystemAxes.length}種 (無料版の上限は3種)`
                        : `• Custom field limit exceeded (${projName}): ${nonSystemAxes.length} fields (Free limit is 3)`
                    );
                }
                
                // 3. Check select items count limit (max 5)
                if (p.axesMaster) {
                    p.axesMaster.forEach(ax => {
                        const type = ax.type || 'select';
                        if (type === 'select' && ax.items && ax.items.length > 5) {
                            limitExceeded = true;
                            reasons.push(currentLang === 'ja'
                                ? `・選択肢数制限超過 (${projName} - フィールド「${ax.name}」): 選択肢数 ${ax.items.length}個 (無料版の上限は5個)`
                                : `• Item limit exceeded (${projName} - Field '${ax.name}'): ${ax.items.length} options (Free limit is 5)`
                            );
                        }
                    });
                }
            }
            
            if (limitExceeded) {
                const errorMsg = currentLang === 'ja'
                    ? `このファイルには無料版の制限を超えるデータが含まれているため、読み込むことができません。\n\n【超過した制限値】\n${reasons.join('\n')}\n\nすべての機能制限を解除し、無制限にノードやフィールドを作成するには、有料版（プレミアム）のご購入をご検討ください。`
                    : `This file contains data that exceeds the Free Version limits and cannot be loaded.\n\n[Exceeded Limits]\n${reasons.join('\n')}\n\nPlease consider purchasing the Paid Version (Premium) to remove all limitations and create unlimited nodes and fields.`;
                
                showAlert(errorMsg, 'warning', currentLang === 'ja' ? '無料版の制限エラー' : 'Free Version Limit Error');
                isPendingCloseAfterSave = false;
                return false;
            }
        }

        // Only clear password & projectAxesMaster once JSON & free-tier validation pass
        currentProjectPassword = "";
        projectAxesMaster = Array.isArray(data.projectAxesMaster) ? JSON.parse(JSON.stringify(data.projectAxesMaster)) : [];

        if (data.projects && data.projects.length > 0 && data.projects[0] && data.projects[0].graphs) {
            projects = data.projects;
            activeProjectIdx = Math.max(0, Math.min(data.activeProjectIdx || 0, projects.length - 1));
            paletteIdx = data.paletteIdx || 2;
            nextProjectId = data.nextProjectId || projects.length + 1;
            nextGraphId = data.nextGraphId || 10;
            loadProjectAndGraph(activeProjectIdx, projects[activeProjectIdx].activeGraphIdx || 0);
        } else if (data.projects && data.projects.length > 0) {
            // Legacy multi-project (no graphs)
            projects = data.projects.map(p => ({
                ...p,
                memo: p.memo || "",
                projectAxesValues: p.projectAxesValues || {},
                graphs: [{ id: 1, name: 'グラフ 1', selections: p.selections || {x:'none',y:'none',color:'none',shape:'none',labelPos:'bottom',group:'none'} }],
                activeGraphIdx: 0
            }));
            activeProjectIdx = Math.max(0, Math.min(data.activeProjectIdx || 0, projects.length - 1));
            paletteIdx = data.paletteIdx || 2;
            nextProjectId = data.nextProjectId || projects.length + 1;
            nextGraphId = data.nextGraphId || 10;
            loadProjectAndGraph(activeProjectIdx, 0);
        } else {
            // Legacy single format
            projects = [{
                id: 1, name: 'プロジェクト 1',
                memo: "",
                projectAxesValues: {},
                axesMaster: data.axesMaster || [], rawNodes: data.rawNodes || [], rawLinks: data.rawLinks || [],
                nextAxisId: data.nextAxisId || 3,
                graphs: [{ id: 1, name: 'グラフ 1', selections: data.selections || {x:'none',y:'none',color:'none',shape:'none',labelPos:'bottom',group:'none'} }],
                activeGraphIdx: 0
            }];
            activeProjectIdx = 0;
            paletteIdx = data.paletteIdx || 2;
            nextProjectId = 2;
            nextGraphId = 2;
            loadProjectAndGraph(0, 0);
        }
        if (filePath) currentActiveFilePath = filePath;
        if (typeof closeStartupModal === 'function') closeStartupModal();
        isDirty = false;
        isPendingCloseAfterSave = false;
        syncDocumentStatusUI(true);
        const dispName = filePath ? filePath.split(/[\\/]/).pop() : '';
        if (dispName) {
            showNotification(currentLang === 'ja' ? `📂 読み込みました: ${dispName}` : `📂 Loaded: ${dispName}`, 'success');
        }
        return true;
    } catch(e) {
        showNotification(currentLang === 'ja' ? 'プロジェクトの読み込みに失敗しました。' : 'Failed to load project.', 'error');
        return false;
    }
};

function switchNodeManagementTab(tab) {
    const nodeListTab = document.getElementById('node-list-tab');
    const nodeFieldsTab = document.getElementById('node-fields-tab');
    const nodeListBtn = document.getElementById('node-list-tab-btn');
    const nodeFieldsBtn = document.getElementById('node-fields-tab-btn');

    if (!nodeListTab || !nodeFieldsTab || !nodeListBtn || !nodeFieldsBtn) return;

    if (tab === 'nodes') {
        nodeListTab.style.setProperty('display', 'flex', 'important');
        nodeFieldsTab.style.setProperty('display', 'none', 'important');
        
        nodeListBtn.className = 'btn-tab active';
        nodeListBtn.style.cssText = '';
        
        nodeFieldsBtn.className = 'btn-tab';
        nodeFieldsBtn.style.cssText = '';
        
        currentView = 'table';
    } else if (tab === 'fields') {
        nodeListTab.style.setProperty('display', 'none', 'important');
        nodeFieldsTab.style.setProperty('display', 'flex', 'important');
        
        nodeFieldsBtn.className = 'btn-tab active';
        nodeFieldsBtn.style.cssText = '';
        
        nodeListBtn.className = 'btn-tab';
        nodeListBtn.style.cssText = '';
        
        currentView = 'master';
    }
    updateAllViews();
}
window.switchNodeManagementTab = switchNodeManagementTab;

let lastCanvasView = 'graph';

function switchView(view) {
    const tableModal = document.getElementById('node-table-modal');
    if (!tableModal) return;

    // Hide or show D3 network / main container components based on view
    const svgElement = document.querySelector('#graph-container > svg');
    const mainChartContainer = document.getElementById('main-stats-chart-container');
    const chartConfigPanel = document.getElementById('stats-chart-config-panel');
    const scaleSelector = document.getElementById('date-scale-selector-container');
    const axisControl = document.getElementById('axis-control-panel');
    const legendPanel = document.getElementById('info-panel');

    if (view === 'graph') {
        closeModal('node-table-modal');
        currentView = 'graph';
        lastCanvasView = 'graph';
        if (svgElement) svgElement.style.display = 'block';
        if (mainChartContainer) mainChartContainer.style.display = 'none';
        if (chartConfigPanel) chartConfigPanel.style.display = 'none';
        if (axisControl) axisControl.style.display = panelVisibilities['axis-control-panel'] ? 'block' : 'none';
        if (legendPanel) legendPanel.style.display = panelVisibilities['info-panel'] ? 'flex' : 'none';
        if (typeof simulation !== 'undefined' && simulation) simulation.alpha(0.3).restart();
        saveCurrentState();
        updateAllViews();
        return;
    }
    
    if (view === 'chart') {
        closeModal('node-table-modal');
        currentView = 'chart';
        lastCanvasView = 'chart';
        if (svgElement) svgElement.style.display = 'none';
        if (mainChartContainer) mainChartContainer.style.display = 'flex';
        if (chartConfigPanel) chartConfigPanel.style.display = 'block';
        if (scaleSelector) scaleSelector.style.display = 'none';
        if (axisControl) axisControl.style.display = 'none';
        if (legendPanel) legendPanel.style.display = 'none';
        if (typeof simulation !== 'undefined' && simulation) simulation.stop();
        saveCurrentState();
        updateAllViews();
        return;
    }
    
    // For other table modal views, ensure main stats chart is hidden
    if (mainChartContainer) mainChartContainer.style.display = 'none';
    if (chartConfigPanel) chartConfigPanel.style.display = 'none';
    
    // Always keep Graph View container and panels visible
    document.getElementById('graph-container').style.display = 'block';
    
    if (view === 'table') {
        const isOpen = tableModal.classList.contains('show');
        if (isOpen && currentView === 'table') {
            window.closeNodeTableModal();
        } else {
            openModal('node-table-modal');
            switchNodeManagementTab('nodes');
        }
    } else if (view === 'master') {
        const isOpen = tableModal.classList.contains('show');
        if (isOpen && currentView === 'master') {
            window.closeNodeTableModal();
        } else {
            openModal('node-table-modal');
            switchNodeManagementTab('fields');
        }
    }
}

function updateViewSwitchButtons() {
    const btnGraph = document.getElementById('btn-view-graph');
    const btnChart = document.getElementById('btn-view-chart');
    const btnTable = document.getElementById('btn-view-table');
    const btnFields = document.getElementById('btn-view-master');
    if (!btnGraph || !btnTable || !btnFields) return;

    // Clear active states
    [btnGraph, btnChart, btnTable, btnFields].forEach(btn => {
        if (!btn) return;
        btn.classList.remove('active');
        btn.style.background = 'transparent';
        btn.style.color = 'var(--text-light)';
    });

    // Set active state based on currentView
    if (currentView === 'graph') {
        btnGraph.classList.add('active');
        btnGraph.style.background = 'var(--primary)';
        btnGraph.style.color = '#ffffff';
    } else if (currentView === 'chart') {
        if (btnChart) {
            btnChart.classList.add('active');
            btnChart.style.background = 'var(--primary)';
            btnChart.style.color = '#ffffff';
        }
    } else if (currentView === 'table') {
        btnTable.classList.add('active');
        btnTable.style.background = 'var(--primary)';
        btnTable.style.color = '#ffffff';
    } else if (currentView === 'master') {
        btnFields.classList.add('active');
        btnFields.style.background = 'var(--primary)';
        btnFields.style.color = '#ffffff';
    }
}
window.updateViewSwitchButtons = updateViewSwitchButtons;

function handleViewSwitch(view) {
    switchView(view);
    updateViewSwitchButtons();
}
window.handleViewSwitch = handleViewSwitch;

// ---------------------------------------------------------
// CSV Export Wrappers to prompt for premium
function exportTasksCSVClick() {
    checkPremiumAndExecute('ExportCSV', exportTasksCSV);
}

function exportMastersCSVClick() {
    checkPremiumAndExecute('ExportCSV', exportMastersCSV);
}

function importTasksCSVClick(event) {
    checkPremiumAndExecute('ImportCSV', () => {
        document.getElementById('importTasksFile').click();
    });
}

function importMastersCSVClick(event) {
    checkPremiumAndExecute('ImportCSV', () => {
        document.getElementById('importMastersFile').click();
    });
}

function exportGraphClick() {
    checkPremiumAndExecute('ExportImage', showExportFormatDialog);
}

// D3 and UI functionality
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'flex';
        // Force reflow
        modal.offsetHeight;
        modal.classList.add('show');
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('show');
        // Wait for CSS transition to finish before hiding display
        setTimeout(() => {
            if (!modal.classList.contains('show')) {
                modal.style.display = 'none';
            }
        }, 280);
    }
}

window.closeNodeTableModal = () => {
    if (currentView === 'table') {
        saveTaskTableChanges(true);
    }
    closeModal('node-table-modal');
    document.querySelectorAll('.view-btn').forEach(btn => btn.classList.remove('active'));
    // Restore the previous canvas view (graph or chart) properly
    switchView(lastCanvasView === 'chart' ? 'chart' : 'graph');
};

window.closeMasterTableModal = () => {
    closeModal('node-table-modal');
    document.querySelectorAll('.view-btn').forEach(btn => btn.classList.remove('active'));
    switchView(lastCanvasView === 'chart' ? 'chart' : 'graph');
};

window.closeNodeTableModalOnOverlay = (e) => {
    if (e.target.id === 'node-table-modal') window.closeNodeTableModal();
};



function getRadius(d) { 
    const baseRadius = 15;
    let fieldMultiplier = 1.0;
    
    // 1. フィールドベースのサイズ倍率を計算（X軸とY軸に指定されたフィールドのみ）
    const targetAxisIds = [];
    if (currentSelections.x && currentSelections.x !== 'none') targetAxisIds.push(currentSelections.x);
    if (currentSelections.y && currentSelections.y !== 'none') targetAxisIds.push(currentSelections.y);

    targetAxisIds.forEach(axId => {
        const ax = axesMaster.find(a => a.id === axId);
        if (!ax) return;
        const type = getAxisType(ax);
        if (type === 'select' && ax.customSizes) {
            const val = (d.axesValues && d.axesValues[ax.id]) || "未設定";
            const pct = ax.customSizes[val];
            if (pct != null && pct !== 100) fieldMultiplier *= (pct / 100);
        } else if ((type === 'number' || type === 'currency') && ax.sizeEnabled) {
            const val = d.axesValues ? d.axesValues[ax.id] : null;
            if (val != null && !isNaN(val)) {
                const allVals = rawNodes.map(n => (n.axesValues ? n.axesValues[ax.id] : null)).filter(v => v != null && !isNaN(v)).map(Number);
                if (allVals.length > 1) {
                    const minV = Math.min(...allVals);
                    const maxV = Math.max(...allVals);
                    if (maxV > minV) {
                        const normalized = (Number(val) - minV) / (maxV - minV);
                        fieldMultiplier *= (0.5 + normalized * 1.5); // 50%〜200%
                    }
                }
            }
        }
    });
    
    // 2. 個別ノードサイズ倍率
    const nodePct = (d.sizePercent != null && d.sizePercent !== 100) ? d.sizePercent / 100 : 1.0;
    
    return Math.max(5, baseRadius * fieldMultiplier * nodePct);
}

function getShapePath(type, r) {
    switch(type) {
        case "square": return `M ${-r},${-r} h ${r*2} v ${r*2} h ${-r*2} Z`;
        case "triangle": return `M 0,${-r*1.2} L ${r*1.1},${r} L ${-r*1.1},${r} Z`;
        case "diamond": return `M 0,${-r*1.3} L ${r*1.3},0 L 0,${r*1.3} L ${-r*1.3},0 Z`;
        case "pentagon": return `M 0,${-r*1.1} L ${r},${-r*0.3} L ${r*0.6},${r} L ${-r*0.6},${r} L ${-r},${-r*0.3} Z`;
        case "hexagon": return `M 0,${-r*1.1} L ${r*0.9},${-r*0.5} L ${r*0.9},${r*0.5} L 0,${r*1.1} L ${-r*0.9},${r*0.5} L ${-r*0.9},${-r*0.5} Z`;
        case "star": return `M 0,${-r*1.2} L ${r*0.3},${-r*0.3} L ${r*1.2},${-r*0.3} L ${r*0.5},${r*0.3} L ${r*0.8},${r*1.1} L 0,${r*0.6} L ${-r*0.8},${r*1.1} L ${-r*0.5},${r*0.3} L ${-r*1.2},${-r*0.3} L ${-r*0.3},${-r*0.3} Z`;
        case "double-circle": return `M 0,${-r} A ${r},${r} 0 1,1 0,${r} A ${r},${r} 0 1,1 0,${-r} M 0,${-r*0.6} A ${r*0.6},${r*0.6} 0 1,0 0,${r*0.6} A ${r*0.6},${r*0.6} 0 1,0 0,${-r*0.6}`;
        case "double-square": return `M ${-r},${-r} h ${r*2} v ${r*2} h ${-r*2} Z M ${-r*0.6},${-r*0.6} v ${r*1.2} h ${r*1.2} v ${-r*1.2} Z`;
        case "double-triangle": return `M 0,${-r*1.2} L ${r*1.1},${r} L ${-r*1.1},${r} Z M 0,${-r*0.5} L ${-r*0.5},${r*0.6} L ${r*0.5},${r*0.6} Z`;
        case "double-diamond": return `M 0,${-r*1.3} L ${r*1.3},0 L 0,${r*1.3} L ${-r*1.3},0 Z M 0,${-r*0.6} L ${-r*0.6},0 L 0,${r*0.6} L ${r*0.6},0 Z`;
        case "double-hexagon": return `M 0,${-r*1.1} L ${r*0.9},${-r*0.5} L ${r*0.9},${r*0.5} L 0,${r*1.1} L ${-r*0.9},${r*0.5} L ${-r*0.9},${-r*0.5} Z M 0,${-r*0.6} L ${-r*0.5},${-r*0.3} L ${-r*0.5},${r*0.3} L 0,${r*0.6} L ${r*0.5},${r*0.3} L ${r*0.5},${-r*0.3} Z`;
        default: return `M 0,${-r} A ${r},${r} 0 1,1 0,${r} A ${r},${r} 0 1,1 0,${-r}`; // circle
    }
}

function renderGraphSelectors() {
    const keyMap = {'axis-x':'x','axis-y':'y','axis-color':'color','axis-shape':'shape','axis-group':'group'};
    ['axis-x', 'axis-y', 'axis-color', 'axis-shape', 'axis-group'].forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            let optionsHTML = '';
            axesMaster.forEach(a => {
                // Shape and Grouping dropdowns must strictly only contain categorical select axes
                const type = getAxisType(a);
                if ((id === 'axis-shape' || id === 'axis-group') && type !== 'select') {
                    return;
                }

                let disabled = false;
                if (type === 'date_period') {
                    if (id === 'axis-x' && currentSelections.y) {
                        const yAx = axesMaster.find(ax => ax.id === currentSelections.y);
                        if (yAx && getAxisType(yAx) === 'date_period') disabled = true;
                    }
                    if (id === 'axis-y' && currentSelections.x) {
                        const xAx = axesMaster.find(ax => ax.id === currentSelections.x);
                        if (xAx && getAxisType(xAx) === 'date_period') disabled = true;
                    }
                }
                optionsHTML += `<option value="${a.id}" ${disabled ? 'disabled' : ''}>${escapeHtml(t(a.name))}</option>`;
            });
            el.innerHTML = optionsHTML + `<option value="none">${t('unset')}</option>`;
            const saved = currentSelections[keyMap[id]];
            if (saved) {
                if ([...el.options].some(o => o.value === saved)) {
                    el.value = saved;
                } else {
                    el.value = "none";
                    currentSelections[keyMap[id]] = "none";
                }
            }
        }
    });
    const lp = document.getElementById('label-position');
    if (lp && currentSelections.labelPos) lp.value = currentSelections.labelPos;
}


function computeDependencyPathState(focusIds) {
    const distMap = new Map();
    if (!focusIds || focusIds.length === 0) return { distMap, hasConnections: false };

    const visibleIds = new Set((typeof getFilteredNodes === 'function' ? getFilteredNodes() : (rawNodes || [])).map(n => n.id));
    const adj = new Map();
    const activeLinks = (rawLinks || []).filter(l => {
        const s = typeof l.source === 'object' ? l.source.id : l.source;
        const t = typeof l.target === 'object' ? l.target.id : l.target;
        return visibleIds.has(s) && visibleIds.has(t);
    });
    activeLinks.forEach(l => {
        const s = typeof l.source === 'object' ? l.source.id : l.source;
        const t = typeof l.target === 'object' ? l.target.id : l.target;
        if (!s || !t) return;
        if (!adj.has(s)) adj.set(s, []);
        if (!adj.has(t)) adj.set(t, []);
        adj.get(s).push(t);
        adj.get(t).push(s);
    });

    const queue = [];
    let hasConnections = false;
    focusIds.forEach(id => {
        distMap.set(id, 0);
        queue.push(id);
        if (adj.has(id) && adj.get(id).length > 0) {
            hasConnections = true;
        }
    });

    while (queue.length > 0) {
        const curr = queue.shift();
        const currDist = distMap.get(curr);
        const neighbors = adj.get(curr) || [];
        for (let i = 0; i < neighbors.length; i++) {
            const nb = neighbors[i];
            if (!distMap.has(nb)) {
                distMap.set(nb, currDist + 1);
                queue.push(nb);
            }
        }
    }

    return { distMap, hasConnections };
}
window.computeDependencyPathState = computeDependencyPathState;

function applyFocusState(hoveredNodeId = null) {
    const containerG = d3.select(".graph-layer");
    if (containerG.empty()) return;

    const hasSelection = selectedNodeIds && selectedNodeIds.length > 0;
    const focusIds = hasSelection ? selectedNodeIds : (hoveredNodeId ? [hoveredNodeId] : []);

    if (focusIds.length === 0) {
        containerG.selectAll(".node-group").style("opacity", 1).classed("selected", false);
        containerG.selectAll(".node-path").style("stroke", d => d.image ? "none" : "#ffffff").style("stroke-width", d => d.image ? "0px" : "2px");
        containerG.selectAll(".node-border-path").style("stroke", "#ffffff").style("stroke-width", "2px");
        containerG.selectAll(".gantt-bar, .gantt-bar-vertical").style("stroke", "#ffffff").style("stroke-width", "2px");
        containerG.selectAll(".node-label").style("opacity", 1).style("font-weight", null);
        containerG.selectAll(".link-group").style("opacity", 1);
        containerG.selectAll("line.link")
            .attr("stroke", currentTheme === 'dark' ? '#484f58' : '#cbd5e1')
            .attr("stroke-dasharray", null);
        return;
    }

    const { distMap, hasConnections } = computeDependencyPathState(focusIds);
    // If only hovering an isolated node with no links and nothing is selected, reset any prior dimming
    if (!hasSelection && !hasConnections) {
        containerG.selectAll(".node-group").style("opacity", 1).classed("selected", false);
        containerG.selectAll(".node-path").style("stroke", d => d.image ? "none" : "#ffffff").style("stroke-width", d => d.image ? "0px" : "2px");
        containerG.selectAll(".node-border-path").style("stroke", "#ffffff").style("stroke-width", "2px");
        containerG.selectAll(".gantt-bar, .gantt-bar-vertical").style("stroke", "#ffffff").style("stroke-width", "2px");
        containerG.selectAll(".node-label").style("opacity", 1).style("font-weight", null);
        containerG.selectAll(".link-group").style("opacity", 1);
        containerG.selectAll("line.link")
            .attr("stroke", currentTheme === 'dark' ? '#484f58' : '#cbd5e1')
            .attr("stroke-dasharray", null);
        return;
    }

    const getStrokeColor = (d) => {
        const dist = distMap.get(d.id);
        if (dist === 0) return "#ef4444"; // Root selected/hovered node
        if (dist === 1) return "#6366f1"; // 1-hop direct dependency
        if (dist !== undefined && dist >= 2) return "#06b6d4"; // Multi-hop upstream/downstream critical path
        return "#ffffff";
    };

    const getStrokeWidth = (d) => {
        const dist = distMap.get(d.id);
        if (dist === 0) return "4px";
        if (dist === 1) return "3.5px";
        if (dist !== undefined && dist >= 2) return "3px";
        return "2px";
    };

    const getNodeOpacity = (d) => {
        const dist = distMap.get(d.id);
        if (dist === 0) return 1;
        if (dist === 1) return 1;
        if (dist !== undefined && dist >= 2) return 0.9;
        return 0.22;
    };

    containerG.selectAll(".node-group")
        .style("opacity", d => getNodeOpacity(d))
        .classed("selected", d => distMap.get(d.id) === 0);

    containerG.selectAll(".node-path")
        .style("stroke", d => d.image ? "none" : getStrokeColor(d))
        .style("stroke-width", d => d.image ? "0px" : getStrokeWidth(d));

    containerG.selectAll(".node-border-path")
        .style("stroke", d => getStrokeColor(d))
        .style("stroke-width", d => getStrokeWidth(d));

    containerG.selectAll(".gantt-bar, .gantt-bar-vertical")
        .style("stroke", d => getStrokeColor(d))
        .style("stroke-width", d => getStrokeWidth(d));

    containerG.selectAll(".node-label")
        .style("opacity", d => getNodeOpacity(d))
        .style("font-weight", d => distMap.has(d.id) ? "700" : null);

    containerG.selectAll(".link-group")
        .style("opacity", l => {
            const s = typeof l.source === 'object' ? l.source.id : l.source;
            const t = typeof l.target === 'object' ? l.target.id : l.target;
            if (distMap.has(s) && distMap.has(t)) return 1;
            return 0.1;
        });

    containerG.selectAll("line.link")
        .attr("stroke", l => {
            const s = typeof l.source === 'object' ? l.source.id : l.source;
            const t = typeof l.target === 'object' ? l.target.id : l.target;
            const ds = distMap.get(s);
            const dt = distMap.get(t);
            if (ds !== undefined && dt !== undefined) {
                if (ds === 0 || dt === 0) return "#6366f1"; // Direct 1-hop link
                return "#06b6d4"; // Transitive path link
            }
            return currentTheme === 'dark' ? '#484f58' : '#cbd5e1';
        })
        .attr("stroke-dasharray", l => {
            const s = typeof l.source === 'object' ? l.source.id : l.source;
            const t = typeof l.target === 'object' ? l.target.id : l.target;
            const ds = distMap.get(s);
            const dt = distMap.get(t);
            if (ds !== undefined && dt !== undefined && ds > 0 && dt > 0) {
                return "6,3";
            }
            return null;
        });
}

const updateSelectionStyles = applyFocusState;

// === Axis Line Dragging Logic ===
function getAxisBoundaries(scale, val) {
    if (!scale || !scale.domain) return { minPos: -Infinity, maxPos: Infinity };
    const domain = scale.domain();
    const idx = domain.indexOf(val);
    if (idx === -1) return { minPos: -Infinity, maxPos: Infinity };
    
    const targetPos = scale(val);
    const range = scale.range ? scale.range() : [-Infinity, Infinity];
    
    let minPos = range[0] !== undefined ? range[0] : -Infinity;
    let maxPos = range[1] !== undefined ? range[1] : Infinity;
    
    if (idx > 0) {
        minPos = (scale(domain[idx - 1]) + targetPos) / 2;
    }
    if (idx < domain.length - 1) {
        maxPos = (scale(domain[idx + 1]) + targetPos) / 2;
    }
    return { minPos, maxPos };
}

function dragAxisStart(event, d) {
    if (simulation) simulation.alphaTarget(0.1).restart();
    const scale = d.isX ? currentXScale : currentYScale;
    d._scaleRange = scale.range();
    
    if (d.type === 'number' || d.type === 'currency' || d.type === 'date_period') {
        if (!currentCustomAxisPositions[d.id]) currentCustomAxisPositions[d.id] = {};
        if (currentCustomAxisPositions[d.id]._scaleFactor === undefined) {
            currentCustomAxisPositions[d.id]._scaleFactor = 1.0;
        }
        d._startPos = scale(d.val);
        d._startScaleFactor = currentCustomAxisPositions[d.id]._scaleFactor;
        
        const domain = scale.domain();
        d._dMin = domain[0];
        if (d.type === 'date_period') {
            d._baseDomainSpan = (domain[1].getTime() - domain[0].getTime()) * d._startScaleFactor;
        } else {
            d._baseDomainSpan = (domain[1] - domain[0]) * d._startScaleFactor;
        }
        
        const scaleStart = d._scaleRange[0];
        d._baseRangeSpan = d._scaleRange[1] - scaleStart;
    } else {
        d._lastValidRatio = currentCustomAxisPositions[d.id] && currentCustomAxisPositions[d.id][d.val] !== undefined
            ? currentCustomAxisPositions[d.id][d.val] : 0.5;
            
        // Find min and max bounds based on adjacent items
        const domain = scale.domain();
        const idx = d.index;
        
        d._minBound = 0;
        d._maxBound = 1;
        
        if (currentCustomAxisPositions[d.id]) {
            if (idx > 0) {
                const prevVal = domain[idx - 1];
                if (currentCustomAxisPositions[d.id][prevVal] !== undefined) {
                    d._minBound = currentCustomAxisPositions[d.id][prevVal];
                }
            }
            if (idx < domain.length - 1) {
                const nextVal = domain[idx + 1];
                if (currentCustomAxisPositions[d.id][nextVal] !== undefined) {
                    d._maxBound = currentCustomAxisPositions[d.id][nextVal];
                }
            }
        }
        
        // Add padding (e.g. 20px) so they don't overlap completely
        const paddingRatio = 20 / (d._scaleRange[1] - d._scaleRange[0]);
        d._minBound += paddingRatio;
        d._maxBound -= paddingRatio;
        
        if (d._minBound > d._maxBound) {
            const mid = (d._minBound + d._maxBound) / 2;
            d._minBound = mid; d._maxBound = mid;
        }
    }
}

function dragAxis(event, d) {
    const bgLayer = d3.select(".bg-layer");
    const rangeSpan = d._scaleRange[1] - d._scaleRange[0];
    const simNodes = simulation ? simulation.nodes() : [];
    const activeProj = projects[activeProjectIdx];
    const cg = activeProj && activeProj.graphs ? activeProj.graphs[activeProj.activeGraphIdx] : null;
    
    if (d.type === 'number' || d.type === 'currency' || d.type === 'date_period') {
        const scale = d.isX ? currentXScale : currentYScale;
        const scaleStart = d._scaleRange[0];
        
        // Calculate fraction of tick value along the domain
        let fraction;
        if (d.type === 'date_period') {
            fraction = (d.val.getTime() - d._dMin.getTime()) / d._baseDomainSpan;
        } else {
            fraction = (d.val - d._dMin) / d._baseDomainSpan;
        }
        
        let k = 1.0;
        if (fraction > 0.05) {
            const currentMouse = d.isX ? event.x : event.y;
            k = (currentMouse - scaleStart) / (fraction * d._baseRangeSpan);
        } else {
            k = currentCustomAxisPositions[d.id]._scaleFactor || 1.0;
        }
        
        // Apply bounds to k
        k = Math.max(0.15, Math.min(8.0, k));
        if (!currentCustomAxisPositions[d.id]) currentCustomAxisPositions[d.id] = {};
        currentCustomAxisPositions[d.id]._scaleFactor = k;
        
        // Update domain instead of range
        if (d.type === 'date_period') {
            scale.domain([d._dMin, new Date(d._dMin.getTime() + d._baseDomainSpan / k)]);
        } else {
            scale.domain([d._dMin, d._dMin + d._baseDomainSpan / k]);
        }
            
            // Update all ticks immediately
            bgLayer.selectAll(".axis-tick-group")
                .filter(tickData => tickData && tickData.id === d.id && tickData.isX === d.isX)
                .each(function(tickData) {
                    const tickG = d3.select(this);
                    const targetPos = d.isX ? scale(tickData.val) : scale(tickData.val);
                    if (d.isX) {
                        tickG.attr("transform", `translate(${targetPos}, 0)`);
                    } else {
                        tickG.attr("transform", `translate(0, ${targetPos})`);
                    }
                });
            
            // Update nodes immediately
            simNodes.forEach(nd => {
                if (d.type === 'date_period') {
                    const r = getNodeDateRange(nd, d.id);
                    if (r) {
                        const midDate = new Date((r.start.getTime() + r.end.getTime()) / 2);
                        const targetPos = scale(midDate);
                        if (d.isX) {
                            if (nd.fx !== null) nd.fx = targetPos;
                            nd.x = targetPos;
                            if (cg && cg.nodePositions && cg.nodePositions[nd.id]) {
                                cg.nodePositions[nd.id].x = targetPos;
                            }
                            
                            let minW = 35;
                            if (currentDateScale === 'quarter') minW = 15;
                            else if (currentDateScale === 'year') minW = 8;
                            const w = Math.max(minW, Math.abs(scale(r.end) - scale(r.start)));
                            
                            const nodeG = d3.selectAll(".node-group").filter(n => n.id === nd.id);
                            nodeG.select(".gantt-bar")
                                .attr("x", -w / 2)
                                .attr("width", w);
                            nodeG.select(".left-handle").attr("x", -w / 2);
                            nodeG.select(".right-handle").attr("x", w / 2 - 6);
                            
                            const textLabel = nodeG.select(".gantt-bar-label");
                            if (!textLabel.empty()) {
                                textLabel.text(nd.id.length > Math.floor(w / 7) ? nd.id.substring(0, Math.max(3, Math.floor(w / 7) - 2)) + ".." : nd.id);
                            }
                        } else {
                            if (nd.fy !== null) nd.fy = targetPos;
                            nd.y = targetPos;
                            if (cg && cg.nodePositions && cg.nodePositions[nd.id]) {
                                cg.nodePositions[nd.id].y = targetPos;
                            }
                            
                            let minH = 35;
                            if (currentDateScale === 'quarter') minH = 15;
                            else if (currentDateScale === 'year') minH = 8;
                            const h = Math.max(minH, Math.abs(scale(r.end) - scale(r.start)));
                            
                            const nodeG = d3.selectAll(".node-group").filter(n => n.id === nd.id);
                            nodeG.select(".gantt-bar-vertical")
                                .attr("y", -h / 2)
                                .attr("height", h);
                            nodeG.select(".top-handle").attr("y", -h / 2);
                            nodeG.select(".bottom-handle").attr("y", h / 2 - 6);
                            
                            const textLabel = nodeG.select(".gantt-bar-label");
                            if (!textLabel.empty()) {
                                textLabel.text(nd.id.length > Math.floor(h / 7) ? nd.id.substring(0, Math.max(3, Math.floor(h / 7) - 2)) + ".." : nd.id);
                            }
                        }
                    }
                } else {
                    const val = nd.axesValues[d.id];
                    if (val !== null && val !== undefined && !isNaN(val)) {
                        const targetPos = scale(Number(val));
                        if (d.isX) {
                            if (nd.fx !== null) nd.fx = targetPos;
                            nd.x = targetPos;
                            if (cg && cg.nodePositions && cg.nodePositions[nd.id]) {
                                cg.nodePositions[nd.id].x = targetPos;
                            }
                        } else {
                            if (nd.fy !== null) nd.fy = targetPos;
                            nd.y = targetPos;
                            if (cg && cg.nodePositions && cg.nodePositions[nd.id]) {
                                cg.nodePositions[nd.id].y = targetPos;
                            }
                        }
                    }
                }
            });
            
            if (simulation) {
                if (d.isX && simulation.force("x")) simulation.force("x").initialize(simNodes);
                if (!d.isX && simulation.force("y")) simulation.force("y").initialize(simNodes);
                simulation.alphaTarget(0.3).restart();
            }
    } else {
        const deltaRatio = (d.isX ? event.dx : event.dy) / rangeSpan;
        d._lastValidRatio += deltaRatio;
        
        let targetRatio = d._lastValidRatio;
        
        // Apply "rubber band" resistance if out of bounds
        let displayRatio = targetRatio;
        if (targetRatio < d._minBound) {
            const diff = d._minBound - targetRatio;
            displayRatio = d._minBound - (diff * 0.2); // rubber band 20%
        } else if (targetRatio > d._maxBound) {
            const diff = targetRatio - d._maxBound;
            displayRatio = d._maxBound + (diff * 0.2);
        }
        
        displayRatio = Math.max(0, Math.min(1, displayRatio));
        
        const oldRatio = currentCustomAxisPositions[d.id][d.val];
        const deltaPx = (displayRatio - oldRatio) * rangeSpan;
        
        currentCustomAxisPositions[d.id][d.val] = displayRatio;
        
        // Shift nodes that belong to this category
        simNodes.forEach(nd => {
            const nodeVal = nd.axesValues[d.id] || "未設定";
            if (nodeVal === d.val) {
                if (d.isX) {
                    if (nd.fx !== null) nd.fx += deltaPx;
                    if (nd._lastValidFx !== undefined) nd._lastValidFx += deltaPx;
                    nd.x += deltaPx;
                    // Keep nodePositions in sync
                    if (cg && cg.nodePositions && cg.nodePositions[nd.id] && cg.nodePositions[nd.id].x !== undefined) {
                        cg.nodePositions[nd.id].x += deltaPx;
                    }
                } else {
                    if (nd.fy !== null) nd.fy += deltaPx;
                    if (nd._lastValidFy !== undefined) nd._lastValidFy += deltaPx;
                    nd.y += deltaPx;
                    // Keep nodePositions in sync
                    if (cg && cg.nodePositions && cg.nodePositions[nd.id] && cg.nodePositions[nd.id].y !== undefined) {
                        cg.nodePositions[nd.id].y += deltaPx;
                    }
                }
            }
        });

        const axXd = currentSelections.x && currentSelections.x !== 'none' ? axesMaster.find(a => a.id === currentSelections.x) : null;
        const axYd = currentSelections.y && currentSelections.y !== 'none' ? axesMaster.find(a => a.id === currentSelections.y) : null;
        const xType = axXd ? getAxisType(axXd) : null;
        const yType = axYd ? getAxisType(axYd) : null;

        simNodes.forEach(nd => {
            if (nd.fx !== null && xType === 'select' && currentXScale) {
                const val = nd.axesValues[axXd.id] || '未設定';
                const bounds = getAxisBoundaries(currentXScale, val);
                nd.fx = Math.max(bounds.minPos, Math.min(bounds.maxPos, nd.fx));
                if (nd._lastValidFx !== undefined) nd._lastValidFx = nd.fx;
            }
            if (nd.fy !== null && yType === 'select' && currentYScale) {
                const val = nd.axesValues[axYd.id] || '未設定';
                const bounds = getAxisBoundaries(currentYScale, val);
                nd.fy = Math.max(bounds.minPos, Math.min(bounds.maxPos, nd.fy));
                if (nd._lastValidFy !== undefined) nd._lastValidFy = nd.fy;
            }
        });
        
        const pos = d._scaleRange[0] + displayRatio * rangeSpan;
        if (d.isX) {
            d3.select(this).attr("transform", `translate(${pos}, 0)`);
        } else {
            d3.select(this).attr("transform", `translate(0, ${pos})`);
        }
        
        // Keep simulation warm and re-evaluate forces
        if (simulation) {
            if (d.isX && simulation.force("x")) simulation.force("x").initialize(simNodes);
            if (!d.isX && simulation.force("y")) simulation.force("y").initialize(simNodes);
            simulation.alpha(0.3).restart();
        }
    }
}

function dragAxisEnd(event, d) {
    const bgLayer = d3.select(".bg-layer");
    if (simulation) simulation.alphaTarget(0);
    
    if (d.type === 'number' || d.type === 'currency' || d.type === 'date_period') {
        const scaleStart = d._scaleRange[0];
        
        let k = 1.0;
        if (currentCustomAxisPositions[d.id] && currentCustomAxisPositions[d.id]._scaleFactor !== undefined) {
            k = currentCustomAxisPositions[d.id]._scaleFactor;
        }
        
        // Temporarily stop simulation to prevent coordinate conflicts during transition
        if (simulation) simulation.stop();
        
        // Update the global active scale's domain for final target coordinate calculations
        const scale = d.isX ? currentXScale : currentYScale;
        if (d.type === 'date_period') {
            scale.domain([d._dMin, new Date(d._dMin.getTime() + d._baseDomainSpan / k)]);
        } else {
            scale.domain([d._dMin, d._dMin + d._baseDomainSpan / k]);
        }
            
            const DURATION = 900; // 0.9 seconds premium transition duration
            
            // 1. Gather all tick starting and target positions
            const tickElements = [];
            bgLayer.selectAll(".axis-tick-group")
                .filter(tickData => tickData && tickData.id === d.id && tickData.isX === d.isX)
                .each(function(tickData) {
                    const tickG = d3.select(this);
                    const transformStr = tickG.attr("transform") || "";
                    const match = transformStr.match(/translate\(([-\d.]+),\s*([-\d.]+)\)/);
                    const currentPos = match ? parseFloat(d.isX ? match[1] : match[2]) : 0;
                    const targetPos = d.isX ? currentXScale(tickData.val) : currentYScale(tickData.val);
                    
                    tickElements.push({
                        el: tickG,
                        start: currentPos,
                        target: targetPos
                    });
                });
                
            // 2. Gather all node starting and target positions
            const nodeElements = [];
            const simNodes = simulation ? simulation.nodes() : [];
            const activeProj = projects[activeProjectIdx];
            const cg = activeProj && activeProj.graphs ? activeProj.graphs[activeProj.activeGraphIdx] : null;
            
            d3.selectAll(".node-group")
                .each(function(nodeData) {
                    let targetPos = null;
                    let targetW = null, startW = null;
                    let targetH = null, startH = null;
                    if (d.type === 'date_period') {
                        const r = getNodeDateRange(nodeData, d.id);
                        if (r) {
                            const midDate = new Date((r.start.getTime() + r.end.getTime()) / 2);
                            targetPos = d.isX ? currentXScale(midDate) : currentYScale(midDate);
                            
                            const nodeG = d3.select(this);
                            if (d.isX) {
                                const rect = nodeG.select(".gantt-bar");
                                if (!rect.empty()) {
                                    startW = parseFloat(rect.attr("width")) || 0;
                                    let minW = 35;
                                    if (currentDateScale === 'quarter') minW = 15;
                                    else if (currentDateScale === 'year') minW = 8;
                                    targetW = Math.max(minW, currentXScale(r.end) - currentXScale(r.start));
                                }
                            } else {
                                const rect = nodeG.select(".gantt-bar-vertical");
                                if (!rect.empty()) {
                                    startH = parseFloat(rect.attr("height")) || 0;
                                    let minH = 35;
                                    if (currentDateScale === 'quarter') minH = 15;
                                    else if (currentDateScale === 'year') minH = 8;
                                    targetH = Math.max(minH, Math.abs(currentYScale(r.end) - currentYScale(r.start)));
                                }
                            }
                        }
                    } else {
                        const val = nodeData.axesValues[d.id];
                        if (val !== null && val !== undefined && !isNaN(val)) {
                            targetPos = d.isX ? currentXScale(val) : currentYScale(val);
                        }
                    }
                    if (targetPos !== null) {
                        const startX = nodeData.x;
                        const startY = nodeData.y;
                        
                        nodeElements.push({
                            nd: nodeData,
                            el: d3.select(this),
                            startX: startX,
                            startY: startY,
                            targetX: d.isX ? targetPos : startX,
                            targetY: d.isX ? startY : targetPos,
                            startW: startW,
                            targetW: targetW,
                            startH: startH,
                            targetH: targetH
                        });
                    }
                });
                
            // 3. Drive the synchronized CubicOut animation frame-by-frame
            const t0 = performance.now();
            
            function animateRelease(now) {
                const raw = Math.min((now - t0) / DURATION, 1);
                const ease = d3.easeCubicOut(raw);
                
                // Interpolate Ticks
                tickElements.forEach(tick => {
                    const pos = tick.start + (tick.target - tick.start) * ease;
                    tick.el.attr("transform", d.isX ? `translate(${pos}, 0)` : `translate(0, ${pos})`);
                });
                
                // Interpolate Nodes
                nodeElements.forEach(node => {
                    node.nd.x = node.startX + (node.targetX - node.startX) * ease;
                    node.nd.y = node.startY + (node.targetY - node.startY) * ease;
                    if (node.nd.fx !== null) node.nd.fx = node.nd.x;
                    if (node.nd.fy !== null) node.nd.fy = node.nd.y;
                    if (cg && cg.nodePositions && cg.nodePositions[node.nd.id]) {
                        if (d.isX) cg.nodePositions[node.nd.id].x = node.nd.x;
                        else cg.nodePositions[node.nd.id].y = node.nd.y;
                    }
                    
                    if (node.startW !== null && node.targetW !== null) {
                        const currW = node.startW + (node.targetW - node.startW) * ease;
                        node.el.select(".gantt-bar")
                            .attr("x", -currW / 2)
                            .attr("width", currW);
                        node.el.select(".left-handle").attr("x", -currW / 2);
                        node.el.select(".right-handle").attr("x", currW / 2 - 6);
                        
                        const textLabel = node.el.select(".gantt-bar-label");
                        if (!textLabel.empty()) {
                            textLabel.text(node.nd.id.length > Math.floor(currW / 7) ? node.nd.id.substring(0, Math.max(3, Math.floor(currW / 7) - 2)) + ".." : node.nd.id);
                        }
                    }
                    if (node.startH !== null && node.targetH !== null) {
                        const currH = node.startH + (node.targetH - node.startH) * ease;
                        node.el.select(".gantt-bar-vertical")
                            .attr("y", -currH / 2)
                            .attr("height", currH);
                        node.el.select(".top-handle").attr("y", -currH / 2);
                        node.el.select(".bottom-handle").attr("y", currH / 2 - 6);
                        
                        const textLabel = node.el.select(".gantt-bar-label");
                        if (!textLabel.empty()) {
                            textLabel.text(node.nd.id.length > Math.floor(currH / 7) ? node.nd.id.substring(0, Math.max(3, Math.floor(currH / 7) - 2)) + ".." : node.nd.id);
                        }
                    }
                });
                
                // Sync Visual DOM elements (Nodes, Labels, Links) in real-time
                d3.selectAll(".node-group").attr("transform", nd => `translate(${nd.x}, ${nd.y})`);
                d3.selectAll(".node-label").attr("x", nd => nd.x).attr("y", nd => nd.y);
                
                d3.selectAll(".link")
                    .attr("x1", l => typeof l.source === 'object' ? l.source.x : l.source)
                    .attr("y1", l => typeof l.source === 'object' ? l.source.y : l.source)
                    .attr("x2", l => typeof l.target === 'object' ? l.target.x : l.target)
                    .attr("y2", l => typeof l.target === 'object' ? l.target.y : l.target);
                    
                if (raw < 1) {
                    requestAnimationFrame(animateRelease);
                } else {
                    // Rebuild and finalize state after smooth arrival
                    captureUndoSnapshot();
                    saveCurrentState();
                    updateAllViews();
                }
            }
            requestAnimationFrame(animateRelease);
        return;
    }
    
    const rangeSpan = d._scaleRange[1] - d._scaleRange[0];
    
    let targetRatio = currentCustomAxisPositions[d.id][d.val];
    let snapped = false;
    
    if (targetRatio < d._minBound) {
        targetRatio = d._minBound;
        snapped = true;
    } else if (targetRatio > d._maxBound) {
        targetRatio = d._maxBound;
        snapped = true;
    }
    
    targetRatio = Math.max(0, Math.min(1, targetRatio));
    
    // Only difference between before and after snap back
    const startRatio = currentCustomAxisPositions[d.id][d.val];
    currentCustomAxisPositions[d.id][d.val] = targetRatio;

    const finalPos = d._scaleRange[0] + targetRatio * rangeSpan;
    const group = d3.select(this);
    
    if (snapped) {
        // Fuwa animation returning to bound
        const DURATION = 600;
        const transform = group.attr("transform");
        let startPos = d._scaleRange[0] + startRatio * rangeSpan;
        if (transform) {
            const match = d.isX ? transform.match(/translate\(([^,]+)/) : transform.match(/translate\([^,]+,\s*([^)]+)\)/);
            if (match) startPos = parseFloat(match[1]);
        }
        
        const t0 = performance.now();
        let lastPos = startPos;
        
        if (simulation) simulation.alpha(0.1).restart();
        
        function animateSnap(now) {
            const raw = Math.min((now - t0) / DURATION, 1);
            const ease = 1 - Math.pow(1 - raw, 3);
            const pos = startPos + (finalPos - startPos) * ease;
            const deltaPx = pos - lastPos;
            lastPos = pos;
            
            const simNodes = simulation ? simulation.nodes() : [];
            const activeProj2 = projects[activeProjectIdx];
            const cg2 = activeProj2 && activeProj2.graphs ? activeProj2.graphs[activeProj2.activeGraphIdx] : null;
            simNodes.forEach(nd => {
                const nodeVal = nd.axesValues[d.id] || "未設定";
                if (nodeVal === d.val) {
                    if (d.isX) {
                        if (nd.fx !== null) nd.fx += deltaPx;
                        if (nd._lastValidFx !== undefined) nd._lastValidFx += deltaPx;
                        nd.x += deltaPx;
                        // Keep nodePositions in sync
                        if (cg2 && cg2.nodePositions && cg2.nodePositions[nd.id] && cg2.nodePositions[nd.id].x !== undefined) {
                            cg2.nodePositions[nd.id].x += deltaPx;
                        }
                    } else {
                        if (nd.fy !== null) nd.fy += deltaPx;
                        if (nd._lastValidFy !== undefined) nd._lastValidFy += deltaPx;
                        nd.y += deltaPx;
                        // Keep nodePositions in sync
                        if (cg2 && cg2.nodePositions && cg2.nodePositions[nd.id] && cg2.nodePositions[nd.id].y !== undefined) {
                            cg2.nodePositions[nd.id].y += deltaPx;
                        }
                    }
                }
            });

            const axXd = currentSelections.x && currentSelections.x !== 'none' ? axesMaster.find(a => a.id === currentSelections.x) : null;
            const axYd = currentSelections.y && currentSelections.y !== 'none' ? axesMaster.find(a => a.id === currentSelections.y) : null;
            const xType = axXd ? getAxisType(axXd) : null;
            const yType = axYd ? getAxisType(axYd) : null;

            simNodes.forEach(nd => {
                if (nd.fx !== null && xType === 'select' && currentXScale) {
                    const val = nd.axesValues[axXd.id] || '未設定';
                    const bounds = getAxisBoundaries(currentXScale, val);
                    nd.fx = Math.max(bounds.minPos, Math.min(bounds.maxPos, nd.fx));
                    if (nd._lastValidFx !== undefined) nd._lastValidFx = nd.fx;
                }
                if (nd.fy !== null && yType === 'select' && currentYScale) {
                    const val = nd.axesValues[axYd.id] || '未設定';
                    const bounds = getAxisBoundaries(currentYScale, val);
                    nd.fy = Math.max(bounds.minPos, Math.min(bounds.maxPos, nd.fy));
                    if (nd._lastValidFy !== undefined) nd._lastValidFy = nd.fy;
                }
            });
            
            if (simulation) {
                if (d.isX && simulation.force("x")) simulation.force("x").initialize(simNodes);
                if (!d.isX && simulation.force("y")) simulation.force("y").initialize(simNodes);
                simulation.alpha(0.1).restart();
            }
            
            if (d.isX) {
                group.attr("transform", `translate(${pos}, 0)`);
            } else {
                group.attr("transform", `translate(0, ${pos})`);
            }
            
            if (raw < 1) {
                requestAnimationFrame(animateSnap);
            } else {
                captureUndoSnapshot();
            }
        }
        requestAnimationFrame(animateSnap);
    } else {
        if (d.isX) {
            group.attr("transform", `translate(${finalPos}, 0)`);
        } else {
            group.attr("transform", `translate(0, ${finalPos})`);
        }
        captureUndoSnapshot();
    }
}

function dragLinkStart(e, d) {
    sourceNodeIdLocal = d.id;
    const [px, py] = d3.pointer(e, d3.select(".graph-layer").node());
    tempLine = d3.select(".graph-layer").append("line")
        .attr("class", "temp-line")
        .attr("x1", d.x).attr("y1", d.y)
        .attr("x2", px).attr("y2", py)
        .attr("stroke", "#ef4444")
        .attr("stroke-width", 3)
        .attr("stroke-dasharray", "4,4");
}

function dragLinkDrag(e, d) {
    const [px, py] = d3.pointer(e, d3.select(".graph-layer").node());
    if (tempLine) {
        tempLine.attr("x2", px).attr("y2", py);
    }
}

function dragLinkEnd(e, d) {
    if (tempLine) {
        tempLine.remove();
        tempLine = null;
    }
    
    const [px, py] = d3.pointer(e, d3.select(".graph-layer").node());
    let targetNode = null;
    
    d3.select(".graph-layer").selectAll(".node-group").each(function(nd) {
        if (nd.id !== d.id) {
            const dx = nd.x - px;
            const dy = nd.y - py;
            const r = getRadius(nd);
            
            const axX = currentSelections.x && currentSelections.x !== 'none' ? axesMaster.find(a => a.id === currentSelections.x) : null;
            const axY = currentSelections.y && currentSelections.y !== 'none' ? axesMaster.find(a => a.id === currentSelections.y) : null;
            const isGanttX = axX && getAxisType(axX) === 'date_period';
            const isGanttY = axY && getAxisType(axY) === 'date_period';
            
            if (isGanttX || isGanttY) {
                const w = isGanttX ? 100 : 28;
                const h = isGanttY ? 100 : 28;
                if (Math.abs(dx) <= w/2 + 10 && Math.abs(dy) <= h/2 + 10) {
                    targetNode = nd;
                }
            } else {
                if (dx*dx + dy*dy <= (r + 10)*(r + 10)) {
                    targetNode = nd;
                }
            }
        }
    });
    
    if (targetNode) {
        const s = sourceNodeIdLocal;
        const t = targetNode.id;
        if (s && t && s !== t) {
            const existing = rawLinks.find(l => {
                const ls = typeof l.source === 'object' ? l.source.id : l.source;
                const lt = typeof l.target === 'object' ? l.target.id : l.target;
                return (ls === s && lt === t) || (ls === t && lt === s);
            });
            if (!existing) {
                captureUndoSnapshot();
                rawLinks.push({ source: s, target: t, weight: 2 });
                updateAllViews();
            }
        }
    }
    sourceNodeIdLocal = null;
}

// ============================================================
// Proposal A: Canvas UX Enhancements
// 1. Smart Double-Click Node Creation with Coordinate Attribute Inference
// 2. Swimlane / Matrix Drag-and-Drop Attribute Update with Visual Highlight
// 3. Node / Link / Canvas Right-Click Context Menu & Interactive Link Drawing
// ============================================================

let interactiveLinkSourceNode = null;

function findCategoryAtPos(scale, pos) {
    if (!scale || typeof scale.domain !== 'function') return null;
    const domain = scale.domain();
    if (!domain || domain.length === 0) return null;
    for (let i = 0; i < domain.length; i++) {
        const cat = domain[i];
        const b = getAxisBoundaries(scale, cat);
        const bMin = Math.min(b.minPos, b.maxPos);
        const bMax = Math.max(b.minPos, b.maxPos);
        if (pos >= bMin && pos <= bMax) {
            return cat;
        }
    }
    let closestCat = domain[0];
    let minDist = Infinity;
    domain.forEach(cat => {
        const p = scale(cat);
        const dist = Math.abs(pos - p);
        if (dist < minDist) {
            minDist = dist;
            closestCat = cat;
        }
    });
    return closestCat;
}

function roundAxisNumericValue(ax, rawVal, scale) {
    if (rawVal === null || rawVal === undefined || isNaN(rawVal)) return null;
    const type = getAxisType(ax);
    if (ax.interval && ax.interval > 0) {
        const inv = ax.interval >= 1 ? Math.round(rawVal) : Math.round(rawVal * 100) / 100;
        return inv;
    }
    if (type === 'currency') {
        return Math.round(rawVal);
    }
    if (scale && typeof scale.domain === 'function') {
        const dom = scale.domain();
        const span = Math.abs((dom[1] || 0) - (dom[0] || 0));
        if (span >= 20) return Math.round(rawVal);
        if (span >= 2) return Math.round(rawVal * 10) / 10;
        return Math.round(rawVal * 100) / 100;
    }
    return Math.round(rawVal * 10) / 10;
}

function inferAxesValuesAtPoint(mx, my) {
    const values = {};
    axesMaster.forEach(ax => {
        const type = getAxisType(ax);
        values[ax.id] = (type === 'select') ? "未設定" : null;
    });

    const applyAxisAtCoord = (axisId, coord, scale) => {
        if (!axisId || axisId === 'none' || !scale) return;
        const ax = axesMaster.find(a => a.id === axisId);
        if (!ax) return;
        const type = getAxisType(ax);
        if (type === 'select') {
            const cat = findCategoryAtPos(scale, coord);
            if (cat) values[ax.id] = cat;
        } else if ((type === 'number' || type === 'currency') && typeof scale.invert === 'function') {
            const rawVal = scale.invert(coord);
            values[ax.id] = roundAxisNumericValue(ax, rawVal, scale);
        } else if (type === 'date_period' && typeof scale.invert === 'function') {
            const clickedDate = scale.invert(coord);
            if (clickedDate instanceof Date && !isNaN(clickedDate.getTime())) {
                let halfSpanDays = 3;
                if (currentDateScale === 'day') halfSpanDays = 1;
                else if (currentDateScale === 'week') halfSpanDays = 2;
                else if (currentDateScale === 'month') halfSpanDays = 4;
                else if (currentDateScale === 'quarter') halfSpanDays = 7;
                else if (currentDateScale === 'year') halfSpanDays = 15;
                const dStart = new Date(clickedDate.getTime() - halfSpanDays * 86400000);
                const dEnd = new Date(clickedDate.getTime() + halfSpanDays * 86400000);
                values[ax.id] = {
                    start: formatDateISO(dStart),
                    end: formatDateISO(dEnd)
                };
            }
        }
    };

    applyAxisAtCoord(currentSelections.x, mx, currentXScale);
    applyAxisAtCoord(currentSelections.y, my, currentYScale);
    return values;
}

function createNodeAtCanvasPoint(mx, my) {
    if (!window.isPremiumUser && rawNodes.length >= 7) {
        showNotification(currentLang === 'ja' ? '無料版ではプロジェクト内のノード数は7個までに制限されています。' : 'Free Version is limited to 7 nodes per project.', 'warning');
        showPremiumModal();
        return null;
    }

    const baseName = currentLang === 'ja' ? "新規ノード" : "New Node";
    let nameCount = 1;
    let finalName = `${baseName} ${nameCount}`;
    while (rawNodes.some(n => n.id === finalName)) {
        nameCount++;
        finalName = `${baseName} ${nameCount}`;
    }

    captureUndoSnapshot();
    const inferredAxesValues = inferAxesValuesAtPoint(mx, my);
    const newNode = {
        id: finalName,
        axesValues: inferredAxesValues,
        sizePercent: 100,
        imageScale: 1.0,
        imageX: 0,
        imageY: 0,
        x: mx,
        y: my
    };

    const activeProj = projects[activeProjectIdx];
    const currentGraph = activeProj && activeProj.graphs ? activeProj.graphs[activeProj.activeGraphIdx] : null;
    const axX = currentSelections.x && currentSelections.x !== 'none' ? axesMaster.find(a => a.id === currentSelections.x) : null;
    const axY = currentSelections.y && currentSelections.y !== 'none' ? axesMaster.find(a => a.id === currentSelections.y) : null;
    const xType = axX ? getAxisType(axX) : 'none';
    const yType = axY ? getAxisType(axY) : 'none';

    if (currentGraph) {
        if (!currentGraph.nodePositions) currentGraph.nodePositions = {};
        const posEntry = {};
        if (xType === 'none' || xType === 'select') posEntry.x = mx;
        if (yType === 'none' || yType === 'select') posEntry.y = my;
        currentGraph.nodePositions[finalName] = posEntry;
    }

    rawNodes.push(newNode);
    saveCurrentState();
    updateAllViews();

    // Select the new node and focus the name input for immediate typing
    selectedNodeIds = [finalName];
    selectedNodeId = finalName;
    selectNode(finalName);
    hideBulkEditPanel();

    setTimeout(() => {
        const nameInput = document.getElementById('node-detail-name');
        if (nameInput && panelVisibilities['node-detail-panel']) {
            nameInput.focus();
            nameInput.select();
        }
    }, 50);

    return newNode;
}

function updateDragDropLaneHighlight(draggedNode) {
    const graphLayer = d3.select(".graph-layer");
    const bgLayer = d3.select(".bg-layer");
    if (graphLayer.empty() || bgLayer.empty() || !draggedNode) return;

    bgLayer.selectAll(".drag-lane-highlight-rect").remove();
    graphLayer.selectAll(".drag-value-badge-group").remove();

    const checkX = draggedNode.fx !== null && draggedNode.fx !== undefined ? draggedNode.fx : draggedNode.x;
    const checkY = draggedNode.fy !== null && draggedNode.fy !== undefined ? draggedNode.fy : draggedNode.y;

    const axXd = currentSelections.x && currentSelections.x !== 'none' ? axesMaster.find(a => a.id === currentSelections.x) : null;
    const axYd = currentSelections.y && currentSelections.y !== 'none' ? axesMaster.find(a => a.id === currentSelections.y) : null;
    const xType = axXd ? getAxisType(axXd) : null;
    const yType = axYd ? getAxisType(axYd) : null;

    const badgeParts = [];
    let highlightBoundsX = null;
    let highlightBoundsY = null;

    if (axXd && currentXScale) {
        if (xType === 'select') {
            const curVal = draggedNode.axesValues[axXd.id] || '未設定';
            const curBounds = getAxisBoundaries(currentXScale, curVal);
            const cMin = Math.min(curBounds.minPos, curBounds.maxPos);
            const cMax = Math.max(curBounds.minPos, curBounds.maxPos);
            if (checkX < cMin || checkX > cMax) {
                const targetCat = findCategoryAtPos(currentXScale, checkX);
                if (targetCat && targetCat !== curVal) {
                    const tb = getAxisBoundaries(currentXScale, targetCat);
                    const rRange = currentXScale.range();
                    const rMin = Math.min(rRange[0], rRange[1]) - 80;
                    const rMax = Math.max(rRange[0], rRange[1]) + 80;
                    highlightBoundsX = {
                        min: Math.max(rMin, Math.min(tb.minPos, tb.maxPos)),
                        max: Math.min(rMax, Math.max(tb.minPos, tb.maxPos))
                    };
                    const dispCat = targetCat === '未設定' ? t('unset') : t(targetCat);
                    badgeParts.push(`${t(axXd.name)}: ${dispCat}`);
                }
            }
        } else if ((xType === 'number' || xType === 'currency') && typeof currentXScale.invert === 'function') {
            if (draggedNode._dragStartX !== undefined && Math.abs(checkX - draggedNode._dragStartX) >= 5) {
                const v = roundAxisNumericValue(axXd, currentXScale.invert(checkX), currentXScale);
                if (v !== null) {
                    const sym = xType === 'currency' ? getCurrencySymbol(axXd.currency) : '';
                    badgeParts.push(`${t(axXd.name)}: ${sym}${v.toLocaleString()}`);
                }
            }
        }
    }

    if (axYd && currentYScale) {
        if (yType === 'select') {
            const curVal = draggedNode.axesValues[axYd.id] || '未設定';
            const curBounds = getAxisBoundaries(currentYScale, curVal);
            const cMin = Math.min(curBounds.minPos, curBounds.maxPos);
            const cMax = Math.max(curBounds.minPos, curBounds.maxPos);
            if (checkY < cMin || checkY > cMax) {
                const targetCat = findCategoryAtPos(currentYScale, checkY);
                if (targetCat && targetCat !== curVal) {
                    const tb = getAxisBoundaries(currentYScale, targetCat);
                    const rRange = currentYScale.range();
                    const rMin = Math.min(rRange[0], rRange[1]) - 80;
                    const rMax = Math.max(rRange[0], rRange[1]) + 80;
                    highlightBoundsY = {
                        min: Math.max(rMin, Math.min(tb.minPos, tb.maxPos)),
                        max: Math.min(rMax, Math.max(tb.minPos, tb.maxPos))
                    };
                    const dispCat = targetCat === '未設定' ? t('unset') : t(targetCat);
                    badgeParts.push(`${t(axYd.name)}: ${dispCat}`);
                }
            }
        } else if ((yType === 'number' || yType === 'currency') && typeof currentYScale.invert === 'function') {
            if (draggedNode._dragStartY !== undefined && Math.abs(checkY - draggedNode._dragStartY) >= 5) {
                const v = roundAxisNumericValue(axYd, currentYScale.invert(checkY), currentYScale);
                if (v !== null) {
                    const sym = yType === 'currency' ? getCurrencySymbol(axYd.currency) : '';
                    badgeParts.push(`${t(axYd.name)}: ${sym}${v.toLocaleString()}`);
                }
            }
        }
    }

    if (highlightBoundsX || highlightBoundsY) {
        const xR = currentXScale && currentXScale.range ? currentXScale.range() : [80, 900];
        const yR = currentYScale && currentYScale.range ? currentYScale.range() : [60, 600];
        const fullXMin = Math.min(xR[0], xR[1]) - 60;
        const fullXMax = Math.max(xR[0], xR[1]) + 60;
        const fullYMin = Math.min(yR[0], yR[1]) - 60;
        const fullYMax = Math.max(yR[0], yR[1]) + 60;

        const rx = highlightBoundsX ? highlightBoundsX.min : fullXMin;
        const rw = highlightBoundsX ? Math.max(20, highlightBoundsX.max - highlightBoundsX.min) : (fullXMax - fullXMin);
        const ry = highlightBoundsY ? highlightBoundsY.min : fullYMin;
        const rh = highlightBoundsY ? Math.max(20, highlightBoundsY.max - highlightBoundsY.min) : (fullYMax - fullYMin);

        bgLayer.append("rect")
            .attr("class", "drag-lane-highlight-rect")
            .attr("x", rx)
            .attr("y", ry)
            .attr("width", rw)
            .attr("height", rh)
            .attr("rx", 10)
            .attr("fill", "rgba(99, 102, 241, 0.12)")
            .attr("stroke", "#6366f1")
            .attr("stroke-width", 2)
            .attr("stroke-dasharray", "6,4")
            .style("pointer-events", "none");
    }

    if (badgeParts.length > 0) {
        const badgeText = "➔ " + badgeParts.join(" / ");
        const badgeG = graphLayer.append("g")
            .attr("class", "drag-value-badge-group")
            .attr("transform", `translate(${checkX}, ${checkY - getRadius(draggedNode) - 26})`)
            .style("pointer-events", "none");

        const estW = Math.max(90, badgeText.length * 7.5 + 20);
        badgeG.append("rect")
            .attr("x", -estW / 2)
            .attr("y", -13)
            .attr("width", estW)
            .attr("height", 24)
            .attr("rx", 12)
            .attr("fill", "#6366f1")
            .attr("stroke", "#ffffff")
            .attr("stroke-width", 1.5);

        badgeG.append("text")
            .attr("text-anchor", "middle")
            .attr("dy", 3)
            .attr("fill", "#ffffff")
            .attr("font-size", "11px")
            .attr("font-weight", "700")
            .text(badgeText);
    }
}

function clearDragDropLaneHighlight() {
    d3.selectAll(".drag-lane-highlight-rect").remove();
    d3.selectAll(".drag-value-badge-group").remove();
}

function hideCanvasContextMenu() {
    const existing = document.getElementById('canvas-context-menu');
    if (existing) existing.remove();
}

function positionContextMenuElement(menuEl, clientX, clientY) {
    document.body.appendChild(menuEl);
    const rect = menuEl.getBoundingClientRect();
    let left = clientX;
    let top = clientY;
    if (left + rect.width > window.innerWidth - 12) {
        left = Math.max(12, window.innerWidth - rect.width - 12);
    }
    if (top + rect.height > window.innerHeight - 12) {
        top = Math.max(12, window.innerHeight - rect.height - 12);
    }
    menuEl.style.left = `${left}px`;
    menuEl.style.top = `${top}px`;
}

function startInteractiveLinkFromNode(sourceNode) {
    hideCanvasContextMenu();
    cancelInteractiveLinkMode();
    if (!sourceNode) return;
    interactiveLinkSourceNode = sourceNode;

    const graphLayer = d3.select(".graph-layer");
    if (!graphLayer.empty()) {
        tempLine = graphLayer.append("line")
            .attr("class", "temp-line")
            .attr("x1", sourceNode.x).attr("y1", sourceNode.y)
            .attr("x2", sourceNode.x).attr("y2", sourceNode.y)
            .attr("stroke", "#6366f1")
            .attr("stroke-width", 3)
            .attr("stroke-dasharray", "5,4")
            .style("pointer-events", "none");
    }

    const banner = document.createElement('div');
    banner.id = 'interactive-link-banner';
    banner.className = 'interactive-link-banner';
    banner.innerHTML = `
        <span>🔗 ${currentLang === 'ja' ? `「${escapeHtml(sourceNode.id)}」からリンク先のノードをクリックしてください` : `Click a target node to link from "${escapeHtml(sourceNode.id)}"`}</span>
        <button type="button" onclick="cancelInteractiveLinkMode()">${currentLang === 'ja' ? 'キャンセル (Esc)' : 'Cancel (Esc)'}</button>
    `;
    document.body.appendChild(banner);
}

function cancelInteractiveLinkMode() {
    interactiveLinkSourceNode = null;
    if (tempLine) {
        tempLine.remove();
        tempLine = null;
    }
    const banner = document.getElementById('interactive-link-banner');
    if (banner) banner.remove();
}
window.cancelInteractiveLinkMode = cancelInteractiveLinkMode;

function completeInteractiveLinkToNode(targetNode) {
    if (!interactiveLinkSourceNode || !targetNode) return false;
    const s = interactiveLinkSourceNode.id;
    const t = targetNode.id;
    cancelInteractiveLinkMode();
    if (s && t && s !== t) {
        const existing = rawLinks.find(l => {
            const ls = typeof l.source === 'object' ? l.source.id : l.source;
            const lt = typeof l.target === 'object' ? l.target.id : l.target;
            return (ls === s && lt === t) || (ls === t && lt === s);
        });
        if (!existing) {
            captureUndoSnapshot();
            rawLinks.push({ source: s, target: t, weight: 2 });
            updateAllViews();
            showNotification(currentLang === 'ja' ? `リンクを追加しました: ${s} ↔ ${t}` : `Added link: ${s} ↔ ${t}`, 'success');
        } else {
            showNotification(currentLang === 'ja' ? 'すでにリンクが存在します' : 'Link already exists', 'info');
        }
    }
    return true;
}

function duplicateNodesFromCanvas(nodeIds) {
    if (!nodeIds || nodeIds.length === 0) return;
    if (!window.isPremiumUser && (rawNodes.length + nodeIds.length) > 7) {
        showNotification(currentLang === 'ja' ? '複製すると無料版のノード数上限（7個）を超えるため実行できません。' : 'Duplication exceeds the Free Version limit of 7 nodes.', 'warning');
        return;
    }
    captureUndoSnapshot();
    const newIds = [];
    const activeProj = projects[activeProjectIdx];
    const currentGraph = activeProj && activeProj.graphs ? activeProj.graphs[activeProj.activeGraphIdx] : null;

    nodeIds.forEach(id => {
        const original = rawNodes.find(n => n.id === id);
        if (!original) return;
        let baseCopyName = currentLang === 'ja' ? `${original.id} - コピー` : `${original.id} (Copy)`;
        let copyName = baseCopyName;
        let c = 1;
        while (rawNodes.some(n => n.id === copyName)) {
            copyName = `${baseCopyName} ${c++}`;
        }
        const copyAxesValues = {};
        if (original.axesValues) {
            Object.keys(original.axesValues).forEach(axId => {
                const val = original.axesValues[axId];
                copyAxesValues[axId] = (val && typeof val === 'object') ? { ...val } : val;
            });
        }
        const dup = {
            id: copyName,
            axesValues: copyAxesValues,
            sizePercent: original.sizePercent !== undefined ? original.sizePercent : 100,
            imageScale: original.imageScale !== undefined ? original.imageScale : 1.0,
            imageX: original.imageX !== undefined ? original.imageX : 0,
            imageY: original.imageY !== undefined ? original.imageY : 0,
            image: original.image,
            memo: original.memo,
            x: (original.x || 200) + 32,
            y: (original.y || 200) + 32
        };
        if (currentGraph && currentGraph.nodePositions && currentGraph.nodePositions[original.id]) {
            const origPos = currentGraph.nodePositions[original.id];
            currentGraph.nodePositions[copyName] = {
                x: origPos.x !== undefined ? origPos.x + 32 : undefined,
                y: origPos.y !== undefined ? origPos.y + 32 : undefined
            };
        }
        rawNodes.push(dup);
        newIds.push(copyName);
    });

    if (newIds.length > 0) {
        selectedNodeIds = newIds;
        selectedNodeId = newIds[0];
        saveCurrentState();
        updateAllViews();
        if (newIds.length === 1) {
            selectNode(newIds[0]);
        }
        showNotification(currentLang === 'ja' ? `${newIds.length}個のノードを複製しました` : `Duplicated ${newIds.length} node(s)`, 'success');
    }
}

function showNodeContextMenu(e, d) {
    hideCanvasContextMenu();
    if (!selectedNodeIds.includes(d.id)) {
        selectedNodeIds = [d.id];
        selectedNodeId = d.id;
        updateSelectionStyles();
        selectNode(d.id);
        hideBulkEditPanel();
    }

    const targets = selectedNodeIds.length > 0 ? [...selectedNodeIds] : [d.id];
    const isMulti = targets.length > 1;
    const menu = document.createElement('div');
    menu.id = 'canvas-context-menu';
    menu.className = 'canvas-context-menu';
    menu.addEventListener('click', ev => ev.stopPropagation());

    const headerTitle = isMulti
        ? (currentLang === 'ja' ? `${targets.length}個のノードを選択中` : `${targets.length} Nodes Selected`)
        : d.id;
    let html = `<div class="ctx-menu-header"><span>🔵</span><span>${escapeHtml(headerTitle)}</span></div>`;

    if (!isMulti) {
        html += `<button type="button" class="ctx-menu-item" id="ctx-btn-rename"><span>✏️</span><span>${currentLang === 'ja' ? '名前を変更' : 'Rename Node'}</span></button>`;
        html += `<button type="button" class="ctx-menu-item" id="ctx-btn-draw-link"><span>🔗</span><span>${currentLang === 'ja' ? 'このノードからリンクを作成' : 'Draw Link from Here'}</span></button>`;
    }
    const pathInfo = computeDependencyPathState(targets);
    if (pathInfo.distMap.size > targets.length) {
        const pathLabel = currentLang === 'ja'
            ? `関連経路のノードを一括選択 (${pathInfo.distMap.size}個)`
            : `Select Connected Path (${pathInfo.distMap.size} nodes)`;
        html += `<button type="button" class="ctx-menu-item" id="ctx-btn-select-path"><span>🧭</span><span>${escapeHtml(pathLabel)}</span></button>`;
    }
    html += `<button type="button" class="ctx-menu-item" id="ctx-btn-duplicate"><span>📋</span><span>${currentLang === 'ja' ? '複製' : 'Duplicate'}</span></button>`;

    // Quick category switcher for active select axes (Color, X, or Y)
    const quickAxisIds = [];
    ['color', 'x', 'y'].forEach(k => {
        const aid = currentSelections[k];
        if (aid && aid !== 'none' && !quickAxisIds.includes(aid)) {
            const ax = axesMaster.find(a => a.id === aid);
            if (ax && getAxisType(ax) === 'select') quickAxisIds.push(aid);
        }
    });

    if (quickAxisIds.length > 0) {
        const qAx = axesMaster.find(a => a.id === quickAxisIds[0]);
        if (qAx) {
            const curVal = d.axesValues[qAx.id] || '未設定';
            html += `<div class="ctx-menu-divider"></div>`;
            html += `<div class="ctx-menu-section-label">${escapeHtml(t(qAx.name))}</div>`;
            html += `<div class="ctx-menu-pills">`;
            [...(qAx.items || []), '未設定'].forEach(item => {
                const disp = item === '未設定' ? t('unset') : t(item);
                const activeCls = (!isMulti && curVal === item) ? 'active' : '';
                html += `<button type="button" class="ctx-pill-btn ${activeCls}" data-qax="${escapeHtml(qAx.id)}" data-qval="${escapeHtml(item)}" title="${escapeHtml(disp)}">${escapeHtml(disp)}</button>`;
            });
            html += `</div>`;
        }
    }

    html += `<div class="ctx-menu-divider"></div>`;
    html += `<button type="button" class="ctx-menu-item ctx-danger" id="ctx-btn-delete"><span>🗑️</span><span>${currentLang === 'ja' ? '削除' : 'Delete'}</span></button>`;

    menu.innerHTML = html;
    positionContextMenuElement(menu, e.clientX, e.clientY);

    const btnRename = menu.querySelector('#ctx-btn-rename');
    if (btnRename) {
        btnRename.onclick = () => {
            hideCanvasContextMenu();
            if (!panelVisibilities['node-detail-panel']) {
                togglePanelVisibility('node-detail-panel');
            }
            selectNode(d.id);
            setTimeout(() => {
                const nameInp = document.getElementById('node-detail-name');
                if (nameInp) { nameInp.focus(); nameInp.select(); }
            }, 40);
        };
    }

    const btnLink = menu.querySelector('#ctx-btn-draw-link');
    if (btnLink) {
        btnLink.onclick = () => startInteractiveLinkFromNode(d);
    }

    const btnSelectPath = menu.querySelector('#ctx-btn-select-path');
    if (btnSelectPath) {
        btnSelectPath.onclick = () => {
            hideCanvasContextMenu();
            selectedNodeIds = Array.from(pathInfo.distMap.keys());
            selectedNodeId = selectedNodeIds[0] || null;
            updateSelectionStyles();
            const detailPanel = document.getElementById('node-detail-panel');
            if (detailPanel) detailPanel.style.display = 'none';
            updatePanelVisibilityState('node-detail-panel', false);
            showBulkEditPanel();
            showNotification(
                currentLang === 'ja'
                    ? `🧭 関連経路上の ${selectedNodeIds.length} 個のノードを選択しました`
                    : `🧭 Selected ${selectedNodeIds.length} nodes along the connected path`,
                'info',
                2200
            );
        };
    }

    const btnDup = menu.querySelector('#ctx-btn-duplicate');
    if (btnDup) {
        btnDup.onclick = () => {
            hideCanvasContextMenu();
            duplicateNodesFromCanvas(targets);
        };
    }

    menu.querySelectorAll('.ctx-pill-btn[data-qax]').forEach(btn => {
        btn.onclick = () => {
            const axId = btn.getAttribute('data-qax');
            const newVal = btn.getAttribute('data-qval');
            hideCanvasContextMenu();
            captureUndoSnapshot();
            targets.forEach(nid => {
                const nd = rawNodes.find(n => n.id === nid);
                if (nd) {
                    nd.axesValues[axId] = newVal;
                    if (currentSelections.x === axId || currentSelections.y === axId) {
                        clearManualPosition(nid);
                    }
                }
            });
            saveCurrentState();
            updateAllViews();
            if (!isMulti) selectNode(d.id);
        };
    });

    const btnDel = menu.querySelector('#ctx-btn-delete');
    if (btnDel) {
        btnDel.onclick = () => {
            hideCanvasContextMenu();
            if (isMulti) {
                deleteBulkNodes();
            } else {
                selectedNodeId = d.id;
                deleteCurrentTaskDetail();
            }
        };
    }
}

function showLinkContextMenu(e, d) {
    hideCanvasContextMenu();
    const s = typeof d.source === 'object' ? d.source.id : d.source;
    const tNode = typeof d.target === 'object' ? d.target.id : d.target;
    const rawLink = rawLinks.find(l => {
        const ls = typeof l.source === 'object' ? l.source.id : l.source;
        const lt = typeof l.target === 'object' ? l.target.id : l.target;
        return (ls === s && lt === tNode) || (ls === tNode && lt === s);
    });
    const curWeight = (rawLink && rawLink.weight) ? rawLink.weight : (d.weight || 2);

    const menu = document.createElement('div');
    menu.id = 'canvas-context-menu';
    menu.className = 'canvas-context-menu';
    menu.addEventListener('click', ev => ev.stopPropagation());

    let html = `<div class="ctx-menu-header"><span>🔗</span><span>${escapeHtml(s)} ↔ ${escapeHtml(tNode)}</span></div>`;
    html += `<div class="ctx-menu-section-label">${currentLang === 'ja' ? 'リンクの太さ (Weight)' : 'Link Weight'}</div>`;
    html += `<div class="ctx-menu-pills">`;
    [1, 2, 3, 4, 5].forEach(w => {
        html += `<button type="button" class="ctx-pill-btn ${curWeight === w ? 'active' : ''}" data-weight="${w}">${w}</button>`;
    });
    html += `</div>`;
    html += `<div class="ctx-menu-divider"></div>`;
    html += `<button type="button" class="ctx-menu-item ctx-danger" id="ctx-btn-del-link"><span>🗑️</span><span>${currentLang === 'ja' ? 'リンクを削除' : 'Delete Link'}</span></button>`;

    menu.innerHTML = html;
    positionContextMenuElement(menu, e.clientX, e.clientY);

    menu.querySelectorAll('.ctx-pill-btn[data-weight]').forEach(btn => {
        btn.onclick = () => {
            const w = parseInt(btn.getAttribute('data-weight')) || 2;
            hideCanvasContextMenu();
            if (rawLink) {
                captureUndoSnapshot();
                rawLink.weight = w;
                d.weight = w;
                saveCurrentState();
                updateAllViews();
            }
        };
    });

    const btnDelLink = menu.querySelector('#ctx-btn-del-link');
    if (btnDelLink) {
        btnDelLink.onclick = () => {
            hideCanvasContextMenu();
            removeLink(s, tNode);
        };
    }
}

function showCanvasBackgroundContextMenu(e, mx, my, resetZoomFn) {
    hideCanvasContextMenu();
    const menu = document.createElement('div');
    menu.id = 'canvas-context-menu';
    menu.className = 'canvas-context-menu';
    menu.addEventListener('click', ev => ev.stopPropagation());

    let html = `<div class="ctx-menu-header"><span>✨</span><span>${currentLang === 'ja' ? 'キャンバス操作' : 'Canvas Actions'}</span></div>`;
    html += `<button type="button" class="ctx-menu-item" id="ctx-btn-add-here"><span>➕</span><span>${currentLang === 'ja' ? 'ここに新規ノードを追加' : 'Add New Node Here'}</span></button>`;
    html += `<button type="button" class="ctx-menu-item" id="ctx-btn-reset-zoom"><span>🎯</span><span>${currentLang === 'ja' ? '全体を表示 (ズームリセット)' : 'Reset Zoom'}</span></button>`;
    html += `<button type="button" class="ctx-menu-item" id="ctx-btn-reset-pos"><span>📐</span><span>${currentLang === 'ja' ? '手動配置オフセットをリセット' : 'Reset Manual Positions'}</span></button>`;

    menu.innerHTML = html;
    positionContextMenuElement(menu, e.clientX, e.clientY);

    menu.querySelector('#ctx-btn-add-here').onclick = () => {
        hideCanvasContextMenu();
        createNodeAtCanvasPoint(mx, my);
    };
    menu.querySelector('#ctx-btn-reset-zoom').onclick = () => {
        hideCanvasContextMenu();
        if (typeof resetZoomFn === 'function') resetZoomFn();
    };
    menu.querySelector('#ctx-btn-reset-pos').onclick = () => {
        hideCanvasContextMenu();
        captureUndoSnapshot();
        rawNodes.forEach(n => clearManualPosition(n.id));
        saveCurrentState();
        updateAllViews();
        showNotification(currentLang === 'ja' ? 'ノード配置を軸に合わせて整列しました' : 'Aligned nodes to axes', 'info');
    };
}

document.addEventListener('click', () => hideCanvasContextMenu());
document.addEventListener('mousedown', (e) => {
    const menu = document.getElementById('canvas-context-menu');
    if (menu && !menu.contains(e.target)) hideCanvasContextMenu();
});
window.addEventListener('wheel', () => hideCanvasContextMenu(), { passive: true });
window.addEventListener('resize', () => hideCanvasContextMenu());
window.addEventListener('blur', () => hideCanvasContextMenu());
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        hideCanvasContextMenu();
        if (interactiveLinkSourceNode) cancelInteractiveLinkMode();
    }
});

let activeNodeAnimFrameIds = new Map();
function cancelAllNodeAnimations() {
    activeNodeAnimFrameIds.forEach(rafId => cancelAnimationFrame(rafId));
    activeNodeAnimFrameIds.clear();
}

function dragstarted(e, d) {
    cancelAllNodeAnimations();
    if (!e.active) simulation.alphaTarget(0.3).restart();
    
    if (!selectedNodeIds.includes(d.id)) {
        selectedNodeIds = [d.id];
        selectedNodeId = d.id;
        updateSelectionStyles();
        selectNode(d.id);
        hideBulkEditPanel();
    }
    
    selectedNodeIds.forEach(nodeId => {
        const nd = rawNodes.find(n => n.id === nodeId);
        if (nd) {
            nd._dragStartX = nd.x;
            nd._dragStartY = nd.y;
            nd._didDrag = false;
            nd._lastValidFx = nd.fx !== null && nd.fx !== undefined ? nd.fx : nd.x;
            nd._lastValidFy = nd.fy !== null && nd.fy !== undefined ? nd.fy : nd.y;
        }
    });
    
    const [mx, my] = d3.pointer(e, d3.select(".graph-layer").node());
    const layerNode = d3.select(".graph-layer").node();
    if (layerNode) {
        layerNode._dragMouseStartX = mx;
        layerNode._dragMouseStartY = my;
    }
}

function dragged(e, d) {
    const [mx, my] = d3.pointer(e, d3.select(".graph-layer").node());
    const layerNode = d3.select(".graph-layer").node();
    if (!layerNode) return;
    const dx = mx - (layerNode._dragMouseStartX || mx);
    const dy = my - (layerNode._dragMouseStartY || my);
    const moved = Math.hypot(dx, dy) >= 2;
    
    selectedNodeIds.forEach(nodeId => {
        const nd = rawNodes.find(n => n.id === nodeId);
        if (nd && nd._dragStartX !== undefined && nd._dragStartY !== undefined) {
            if (moved) nd._didDrag = true;
            let targetX = nd._dragStartX + dx;
            let targetY = nd._dragStartY + dy;

            nd.fx = targetX;
            nd.fy = targetY;
        }
    });

    updateDragDropLaneHighlight(d);
}

function dragended(e, d) {
    if (!e.active) simulation.alphaTarget(0);
    clearDragDropLaneHighlight();

    const anyMoved = selectedNodeIds.some(nodeId => {
        const nd = rawNodes.find(n => n.id === nodeId);
        return nd && nd._didDrag;
    });
    if (!anyMoved) {
        selectedNodeIds.forEach(nodeId => {
            const nd = rawNodes.find(n => n.id === nodeId);
            if (nd) {
                nd._dragStartX = undefined;
                nd._dragStartY = undefined;
                nd._didDrag = false;
            }
        });
        return;
    }

        const axXd = currentSelections.x && currentSelections.x !== 'none' ? axesMaster.find(a => a.id === currentSelections.x) : null;
        const axYd = currentSelections.y && currentSelections.y !== 'none' ? axesMaster.find(a => a.id === currentSelections.y) : null;
        const isGanttModeX = axXd && getAxisType(axXd) === 'date_period';
        const isGanttModeY = axYd && getAxisType(axYd) === 'date_period';

        const currentGraph = projects[activeProjectIdx] && projects[activeProjectIdx].graphs[projects[activeProjectIdx].activeGraphIdx];
        
        captureUndoSnapshot();
        let anyGanttUpdated = false;
        let anyAttributeUpdated = false;
        const updatedAttrSummary = [];

        selectedNodeIds.forEach(nodeId => {
            const nd = rawNodes.find(n => n.id === nodeId);
            if (!nd) return;

            let ignoreX = false;
            let ignoreY = false;
            let ganttDateUpdated = false;
            let nodeAttrUpdated = false;

            const curFx = nd.fx !== null && nd.fx !== undefined ? nd.fx : nd.x;
            const curFy = nd.fy !== null && nd.fy !== undefined ? nd.fy : nd.y;

            if (isGanttModeX) {
                const hasDate = getNodeDateRange(nd, axXd.id) != null;
                if (hasDate) {
                    ignoreX = true;
                    if (nd._dragStartX !== undefined && currentXScale) {
                        const dx = curFx - nd._dragStartX;
                        if (Math.abs(dx) >= 2) {
                            const r = getNodeDateRange(nd, axXd.id);
                            const tStart = currentXScale.invert(nd._dragStartX).getTime();
                            const tEnd = currentXScale.invert(curFx).getTime();
                            const dt = tEnd - tStart;
                            const newStart = new Date(r.start.getTime() + dt);
                            const newEnd = new Date(r.end.getTime() + dt);
                            nd.axesValues[axXd.id] = {
                                start: formatDateISO(newStart),
                                end: formatDateISO(newEnd)
                            };
                            ganttDateUpdated = true;
                            anyGanttUpdated = true;
                        }
                    }
                } else {
                    nd.manualX = curFx;
                }
            } else if (isGanttModeY) {
                const hasDate = getNodeDateRange(nd, axYd.id) != null;
                if (hasDate) {
                    ignoreY = true;
                    if (nd._dragStartY !== undefined && currentYScale) {
                        const dy = curFy - nd._dragStartY;
                        if (Math.abs(dy) >= 2) {
                            const r = getNodeDateRange(nd, axYd.id);
                            const tStart = currentYScale.invert(nd._dragStartY).getTime();
                            const tEnd = currentYScale.invert(curFy).getTime();
                            const dt = tEnd - tStart;
                            const newStart = new Date(r.start.getTime() + dt);
                            const newEnd = new Date(r.end.getTime() + dt);
                            nd.axesValues[axYd.id] = {
                                start: formatDateISO(newStart),
                                end: formatDateISO(newEnd)
                            };
                            ganttDateUpdated = true;
                            anyGanttUpdated = true;
                        }
                    }
                } else {
                    nd.manualY = curFy;
                }
            }

            const startDragX = nd._dragStartX;
            const startDragY = nd._dragStartY;
            nd._dragStartX = undefined;
            nd._dragStartY = undefined;
            nd._didDrag = false;

            const xType = axXd ? getAxisType(axXd) : null;
            const yType = axYd ? getAxisType(axYd) : null;
            let outOfRangeX = false;
            let outOfRangeY = false;
            let forceSnapX = false;
            let forceSnapY = false;

            let checkX = curFx;
            let checkY = curFy;

            let snapTargetX = nd._lastValidFx !== undefined ? nd._lastValidFx : checkX;
            let snapTargetY = nd._lastValidFy !== undefined ? nd._lastValidFy : checkY;

            let boundsX = null;
            let boundsY = null;

            if (!ignoreX && axXd) {
                if (xType === 'number' || xType === 'currency') {
                    if (currentXScale && typeof currentXScale.invert === 'function' && startDragX !== undefined && Math.abs(checkX - startDragX) >= 5) {
                        const newNumVal = roundAxisNumericValue(axXd, currentXScale.invert(checkX), currentXScale);
                        if (newNumVal !== null) {
                            nd.axesValues[axXd.id] = newNumVal;
                            snapTargetX = currentXScale(newNumVal);
                            forceSnapX = true;
                            anyAttributeUpdated = true;
                            nodeAttrUpdated = true;
                            if (currentGraph && currentGraph.nodePositions && currentGraph.nodePositions[nd.id]) {
                                delete currentGraph.nodePositions[nd.id].x;
                            }
                            const sym = xType === 'currency' ? getCurrencySymbol(axXd.currency) : '';
                            updatedAttrSummary.push(`${t(axXd.name)}: ${sym}${newNumVal.toLocaleString()}`);
                        }
                    } else {
                        const val = nd.axesValues[axXd.id];
                        if (val !== null && val !== undefined && val !== '' && !isNaN(val) && currentXScale) {
                            snapTargetX = currentXScale(Number(val));
                            forceSnapX = true;
                        }
                    }
                } else if (xType === 'date_period') {
                    const r = getNodeDateRange(nd, axXd.id);
                    if (r && currentXScale) {
                        const midDate = new Date((r.start.getTime() + r.end.getTime()) / 2);
                        snapTargetX = currentXScale(midDate);
                        forceSnapX = true;
                    }
                } else if (xType === 'select' && currentXScale) {
                    const val = nd.axesValues[axXd.id] || '未設定';
                    boundsX = getAxisBoundaries(currentXScale, val);
                    const bMin = Math.min(boundsX.minPos, boundsX.maxPos);
                    const bMax = Math.max(boundsX.minPos, boundsX.maxPos);
                    if (checkX < bMin || checkX > bMax) {
                        const targetCat = findCategoryAtPos(currentXScale, checkX);
                        if (targetCat && targetCat !== val) {
                            nd.axesValues[axXd.id] = targetCat;
                            anyAttributeUpdated = true;
                            nodeAttrUpdated = true;
                            const dispCat = targetCat === '未設定' ? t('unset') : t(targetCat);
                            updatedAttrSummary.push(`${t(axXd.name)}: ${dispCat}`);
                            const newBounds = getAxisBoundaries(currentXScale, targetCat);
                            const nbMin = Math.min(newBounds.minPos, newBounds.maxPos);
                            const nbMax = Math.max(newBounds.minPos, newBounds.maxPos);
                            const padX = Math.min(12, Math.max(0, (nbMax - nbMin) / 4));
                            const clampedX = Math.max(nbMin + padX, Math.min(nbMax - padX, checkX));
                            checkX = isFinite(clampedX) ? clampedX : currentXScale(targetCat);
                            nd.x = checkX;
                            nd.fx = checkX;
                            nd._lastValidFx = checkX;
                            if (currentGraph) {
                                if (!currentGraph.nodePositions) currentGraph.nodePositions = {};
                                if (!currentGraph.nodePositions[nd.id]) currentGraph.nodePositions[nd.id] = {};
                                currentGraph.nodePositions[nd.id].x = checkX;
                            }
                        } else {
                            outOfRangeX = true;
                            snapTargetX = Math.max(bMin, Math.min(bMax, snapTargetX));
                        }
                    }
                }
            }

            if (!ignoreY && axYd) {
                if (yType === 'number' || yType === 'currency') {
                    if (currentYScale && typeof currentYScale.invert === 'function' && startDragY !== undefined && Math.abs(checkY - startDragY) >= 5) {
                        const newNumVal = roundAxisNumericValue(axYd, currentYScale.invert(checkY), currentYScale);
                        if (newNumVal !== null) {
                            nd.axesValues[axYd.id] = newNumVal;
                            snapTargetY = currentYScale(newNumVal);
                            forceSnapY = true;
                            anyAttributeUpdated = true;
                            nodeAttrUpdated = true;
                            if (currentGraph && currentGraph.nodePositions && currentGraph.nodePositions[nd.id]) {
                                delete currentGraph.nodePositions[nd.id].y;
                            }
                            const sym = yType === 'currency' ? getCurrencySymbol(axYd.currency) : '';
                            updatedAttrSummary.push(`${t(axYd.name)}: ${sym}${newNumVal.toLocaleString()}`);
                        }
                    } else {
                        const val = nd.axesValues[axYd.id];
                        if (val !== null && val !== undefined && val !== '' && !isNaN(val) && currentYScale) {
                            snapTargetY = currentYScale(Number(val));
                            forceSnapY = true;
                        }
                    }
                } else if (yType === 'date_period') {
                    const r = getNodeDateRange(nd, axYd.id);
                    if (r && currentYScale) {
                        const midDate = new Date((r.start.getTime() + r.end.getTime()) / 2);
                        snapTargetY = currentYScale(midDate);
                        forceSnapY = true;
                    }
                } else if (yType === 'select' && currentYScale) {
                    const val = nd.axesValues[axYd.id] || '未設定';
                    boundsY = getAxisBoundaries(currentYScale, val);
                    const bMin = Math.min(boundsY.minPos, boundsY.maxPos);
                    const bMax = Math.max(boundsY.minPos, boundsY.maxPos);
                    if (checkY < bMin || checkY > bMax) {
                        const targetCat = findCategoryAtPos(currentYScale, checkY);
                        if (targetCat && targetCat !== val) {
                            nd.axesValues[axYd.id] = targetCat;
                            anyAttributeUpdated = true;
                            nodeAttrUpdated = true;
                            const dispCat = targetCat === '未設定' ? t('unset') : t(targetCat);
                            updatedAttrSummary.push(`${t(axYd.name)}: ${dispCat}`);
                            const newBounds = getAxisBoundaries(currentYScale, targetCat);
                            const nbMin = Math.min(newBounds.minPos, newBounds.maxPos);
                            const nbMax = Math.max(newBounds.minPos, newBounds.maxPos);
                            const padY = Math.min(12, Math.max(0, (nbMax - nbMin) / 4));
                            const clampedY = Math.max(nbMin + padY, Math.min(nbMax - padY, checkY));
                            checkY = isFinite(clampedY) ? clampedY : currentYScale(targetCat);
                            nd.y = checkY;
                            nd.fy = checkY;
                            nd._lastValidFy = checkY;
                            if (currentGraph) {
                                if (!currentGraph.nodePositions) currentGraph.nodePositions = {};
                                if (!currentGraph.nodePositions[nd.id]) currentGraph.nodePositions[nd.id] = {};
                                currentGraph.nodePositions[nd.id].y = checkY;
                            }
                        } else {
                            outOfRangeY = true;
                            snapTargetY = Math.max(bMin, Math.min(bMax, snapTargetY));
                        }
                    }
                }
            }

            if (ganttDateUpdated || nodeAttrUpdated) {
                if (nodeAttrUpdated && currentGraph) {
                    if (!currentGraph.nodePositions) currentGraph.nodePositions = {};
                    if (!currentGraph.nodePositions[nd.id]) currentGraph.nodePositions[nd.id] = {};
                    if (!ignoreX && (!axXd || xType === 'select')) {
                        const finalX = outOfRangeX ? snapTargetX : checkX;
                        nd.x = finalX;
                        currentGraph.nodePositions[nd.id].x = finalX;
                    }
                    if (!ignoreY && (!axYd || yType === 'select')) {
                        const finalY = outOfRangeY ? snapTargetY : checkY;
                        nd.y = finalY;
                        currentGraph.nodePositions[nd.id].y = finalY;
                    }
                }
                return;
            }

            const persistX = !ignoreX && (!axXd || xType === 'select');
            const persistY = !ignoreY && (!axYd || yType === 'select');

            if (outOfRangeX || outOfRangeY || forceSnapX || forceSnapY) {
                const snapStartX = checkX;
                const snapStartY = checkY;
                if (!ignoreX) nd.fx = snapStartX;
                if (!ignoreY) nd.fy = snapStartY;
                if (simulation) simulation.alpha(0.05).restart();

                const DURATION = 900;
                const OVERSHOOT = 1.5;
                const t0 = performance.now();
                function easeBackOut(t) { return 1 + (OVERSHOOT + 1) * Math.pow(t - 1, 3) + OVERSHOOT * Math.pow(t - 1, 2); }

                function animateSnap(now) {
                    const raw = Math.min((now - t0) / DURATION, 1);
                    const te  = easeBackOut(raw);
                    if (!ignoreX) nd.fx = snapStartX + (snapTargetX - snapStartX) * te;
                    if (!ignoreY) nd.fy = snapStartY + (snapTargetY - snapStartY) * te;
                    if (raw < 1) {
                        activeNodeAnimFrameIds.set(nd.id, requestAnimationFrame(animateSnap));
                    } else {
                        activeNodeAnimFrameIds.delete(nd.id);
                        if (!ignoreX) nd.fx = snapTargetX;
                        if (!ignoreY) nd.fy = snapTargetY;
                        if (currentGraph && (persistX || persistY)) {
                            if (!currentGraph.nodePositions) currentGraph.nodePositions = {};
                            if (!currentGraph.nodePositions[nd.id]) currentGraph.nodePositions[nd.id] = {};
                            if (persistX) currentGraph.nodePositions[nd.id].x = snapTargetX;
                            if (persistY) currentGraph.nodePositions[nd.id].y = snapTargetY;
                        }
                        saveCurrentState();
                    }
                }
                activeNodeAnimFrameIds.set(nd.id, requestAnimationFrame(animateSnap));
            } else {
                const dropX = checkX;
                const dropY = checkY;
                const origX = nd._lastValidFx !== undefined ? nd._lastValidFx : dropX;
                const origY = nd._lastValidFy !== undefined ? nd._lastValidFy : dropY;
                const settleX = dropX + (origX - dropX) * 0.3;
                const settleY = dropY + (origY - dropY) * 0.3;

                if (currentGraph && (persistX || persistY)) {
                    if (!currentGraph.nodePositions) currentGraph.nodePositions = {};
                    if (!currentGraph.nodePositions[nd.id]) currentGraph.nodePositions[nd.id] = {};
                    if (persistX) currentGraph.nodePositions[nd.id].x = settleX;
                    if (persistY) currentGraph.nodePositions[nd.id].y = settleY;
                }

                const FLOAT_DURATION = 600;
                const t0 = performance.now();
                if (simulation) simulation.alpha(0.05).restart();

                function animateFloat(now) {
                    const raw = Math.min((now - t0) / FLOAT_DURATION, 1);
                    const ease = 1 - Math.pow(1 - raw, 3);
                    if (!ignoreX) nd.fx = dropX + (settleX - dropX) * ease;
                    if (!ignoreY) nd.fy = dropY + (settleY - dropY) * ease;
                    if (raw < 1) {
                        activeNodeAnimFrameIds.set(nd.id, requestAnimationFrame(animateFloat));
                    } else {
                        activeNodeAnimFrameIds.delete(nd.id);
                        if (!ignoreX) nd.fx = settleX;
                        if (!ignoreY) nd.fy = settleY;
                        saveCurrentState();
                    }
                }
                activeNodeAnimFrameIds.set(nd.id, requestAnimationFrame(animateFloat));
            }
        });

        if (anyGanttUpdated) {
            updateAllViews();
        } else if (anyAttributeUpdated) {
            saveCurrentState();
            updateAllViews();
            if (selectedNodeId && selectedNodeIds.length === 1) {
                selectNode(selectedNodeId);
            }
            const uniqueSummary = [...new Set(updatedAttrSummary)].join(' / ');
            if (uniqueSummary) {
                showNotification(`✨ ${uniqueSummary}`, 'info');
            }
        } else {
            saveCurrentState();
        }
    }

function renderGraph() {
    cancelAllNodeAnimations();
    if (interactiveLinkSourceNode) cancelInteractiveLinkMode();
    if (simulation) simulation.stop();
    const container = document.getElementById("graph-container");
    if (!container) return;
    container.querySelectorAll(":scope > svg").forEach(el => el.remove());
    
    const svg = d3.select("#graph-container").append("svg").attr("width", "100%").attr("height", "100%");
    svg.node().style.background = currentTheme === 'dark' ? '#0d1117' : '#f8fafc';
    

    
    const defs = svg.append("defs");
    const containerG = svg.append("g").attr("class", "graph-layer");

    // Restore saved zoom transform from current graph
    const activeProj = projects[activeProjectIdx];
    const currentGraph = activeProj && activeProj.graphs ? activeProj.graphs[activeProj.activeGraphIdx] : null;
    let savedTransform = d3.zoomIdentity;
    if (currentGraph && currentGraph.zoomTransform) {
        const t = currentGraph.zoomTransform;
        savedTransform = d3.zoomIdentity.translate(t.x || 0, t.y || 0).scale(t.k || 1);
    }

    let isMarqueeActive = false;
    let marqueeStartMouse = [0, 0];
    let marqueeRectEl = null;

    const zoomBehavior = d3.zoom()
        .scaleExtent([0.1, 3])
        .filter((e) => {
            if (e.type === 'mousedown' && e.shiftKey) return false;
            return (!e.ctrlKey || e.type === 'wheel') && !e.button;
        })
        .on("zoom", e => {
            if (currentGraph) {
                currentGraph.zoomTransform = { x: e.transform.x, y: e.transform.y, k: e.transform.k };
            }
            containerG.attr("transform", e.transform);
        });

    svg.call(zoomBehavior);
    svg.call(zoomBehavior.transform, savedTransform);

    // Disable default double-click zooming so we can handle custom double click resets
    svg.on("dblclick.zoom", null);

    svg.on("mousemove", (e) => {
        if (interactiveLinkSourceNode && tempLine) {
            const [px, py] = d3.pointer(e, containerG.node());
            tempLine.attr("x2", px).attr("y2", py);
        }
        if (!isMarqueeActive || !marqueeRectEl) return;
        const [cmx, cmy] = d3.pointer(e, svg.node());
        const x = Math.min(marqueeStartMouse[0], cmx);
        const y = Math.min(marqueeStartMouse[1], cmy);
        const w = Math.abs(marqueeStartMouse[0] - cmx);
        const h = Math.abs(marqueeStartMouse[1] - cmy);
        
        marqueeRectEl
            .attr("x", x)
            .attr("y", y)
            .attr("width", w)
            .attr("height", h);
            
        e.preventDefault();
        e.stopPropagation();
    });

    const finishMarqueeSelection = (e) => {
        if (!isMarqueeActive) return;
        isMarqueeActive = false;
        if (marqueeRectEl) {
            const x = parseFloat(marqueeRectEl.attr("x"));
            const y = parseFloat(marqueeRectEl.attr("y"));
            const w = parseFloat(marqueeRectEl.attr("width"));
            const h = parseFloat(marqueeRectEl.attr("height"));
            marqueeRectEl.remove();
            marqueeRectEl = null;

            const svgNode = svg.node();
            if (!svgNode) return;
            const transform = d3.zoomTransform(svgNode);
            const selected = [];
            
            nodes.forEach(nd => {
                const sx = transform.applyX(nd.x);
                const sy = transform.applyY(nd.y);
                if (sx >= x && sx <= x + w && sy >= y && sy <= y + h) {
                    selected.push(nd.id);
                }
            });

            if (selected.length > 0) {
                if (e.ctrlKey || e.metaKey || e.shiftKey) {
                    selected.forEach(id => {
                        if (!selectedNodeIds.includes(id)) selectedNodeIds.push(id);
                    });
                } else {
                    selectedNodeIds = selected;
                }
                selectedNodeId = selectedNodeIds[0] || null;
                updateSelectionStyles();
                
                if (selectedNodeIds.length === 1) {
                    selectNode(selectedNodeId);
                    hideBulkEditPanel();
                } else if (selectedNodeIds.length > 1) {
                    const detailPanel = document.getElementById('node-detail-panel');
                    if (detailPanel) detailPanel.style.display = 'none';
                    updatePanelVisibilityState('node-detail-panel', false);
                    showBulkEditPanel();
                }
            } else {
                if (!e.ctrlKey && !e.metaKey && !e.shiftKey) {
                    resetForm();
                }
            }
        }
    };
    if (window._activeMarqueeMouseupHandler) {
        window.removeEventListener('mouseup', window._activeMarqueeMouseupHandler);
    }
    window._activeMarqueeMouseupHandler = finishMarqueeSelection;
    window.addEventListener('mouseup', finishMarqueeSelection);

    // Double-click on background (empty area, swimlane, or grid cell) to create a node with inferred attributes
    svg.on("dblclick", (e) => {
        try {
            if (!e || !e.target) return;
            const target = e.target;
            if (target.closest && (target.closest('.node-group') || target.closest('.link-group') || target.closest('.axis-tick-group') || target.closest('.axis-capsule-group') || target.closest('.reset-btn-x') || target.closest('.reset-btn-y'))) {
                return;
            }
            e.preventDefault();
            hideCanvasContextMenu();
            const [mx, my] = d3.pointer(e, containerG.node());
            createNodeAtCanvasPoint(mx, my);
        } catch (err) {
            console.log("[DBLCLICK ERROR] " + err.message + "\nStack: " + err.stack);
            showNotification(currentLang === 'ja' ? 'ノードを作成できませんでした。' : 'Failed to create node.', 'error');
        }
    });

    // Right-click on background to open canvas context menu
    svg.on("contextmenu", (e) => {
        if (!e || !e.target) return;
        if (interactiveLinkSourceNode) {
            e.preventDefault();
            cancelInteractiveLinkMode();
            return;
        }
        const target = e.target;
        if (target.closest && (target.closest('.node-group') || target.closest('.link-group') || target.closest('.axis-tick-group') || target.closest('.axis-capsule-group') || target.closest('.reset-btn-x') || target.closest('.reset-btn-y'))) {
            return;
        }
        e.preventDefault();
        const [mx, my] = d3.pointer(e, containerG.node());
        showCanvasBackgroundContextMenu(e, mx, my, resetZoom);
    });

    // Double-click on wheel (middle button) to reset zoom
    let lastMiddleClickTime = 0;
    svg.on("mousedown", (e) => {
        if (e.button === 1) { // Middle click
            const now = Date.now();
            if (now - lastMiddleClickTime < 300) {
                e.preventDefault();
                resetZoom();
            }
            lastMiddleClickTime = now;
            return;
        }
        
        const isBg = e.target.tagName === 'svg' || e.target.classList.contains('bg-layer') || e.target.getAttribute('class') === 'graph-layer';
        if (e.shiftKey && isBg) {
            isMarqueeActive = true;
            const [smx, smy] = d3.pointer(e, svg.node());
            marqueeStartMouse = [smx, smy];
            
            marqueeRectEl = svg.append("rect")
                .attr("class", "marquee-select-rect")
                .attr("x", smx)
                .attr("y", smy)
                .attr("width", 0)
                .attr("height", 0)
                .attr("fill", "rgba(59, 130, 246, 0.15)")
                .attr("stroke", "#3b82f6")
                .attr("stroke-width", 1.5)
                .attr("stroke-dasharray", "4,4");
                
            e.preventDefault();
            e.stopPropagation();
        }
    });

    function resetZoom() {
        if (currentGraph) {
            currentGraph.zoomTransform = { x: 0, y: 0, k: 1 };
        }
        svg.transition().duration(500).call(zoomBehavior.transform, d3.zoomIdentity);
    }

    svg.on("click", (e) => {
        if (e.defaultPrevented) return;
        if (interactiveLinkSourceNode) {
            cancelInteractiveLinkMode();
            return;
        }
        // Only reset details panel if clicking empty background
        if (e.target.tagName === 'svg' || e.target.classList.contains('bg-layer') || e.target.getAttribute('class') === 'graph-layer') {
            resetForm();
        }
    });

    const nodes = getFilteredNodes();
    const links = rawLinks.filter(l => nodes.some(n=>n.id===(l.source.id||l.source)) && nodes.some(n=>n.id===(l.target.id||l.target)));

    const viewHeight = container.clientHeight || 600;
    let width = container.clientWidth;
    let height = viewHeight;
    
    // Subtract 280px from container width to avoid overlapping with right-stacked control panels
    width = width - 280;
    
    if (currentGraph && currentGraph.customWidth) width = currentGraph.customWidth;
    if (currentGraph && currentGraph.customHeight) height = currentGraph.customHeight;
 
    if (!width || width < 100) width = 800;
    if (!height || height < 100) height = 600;
 
    const bgLayer = containerG.append("g").attr("class", "bg-layer");
    
    const margin = { top: 60, right: 60, bottom: 95, left: 138 };
 
    const axX = currentSelections.x && currentSelections.x !== 'none' ? axesMaster.find(a => a.id === currentSelections.x) : null;
    const axY = currentSelections.y && currentSelections.y !== 'none' ? axesMaster.find(a => a.id === currentSelections.y) : null;
    const isGanttModeX = axX && getAxisType(axX) === 'date_period';
    const isGanttModeY = axY && getAxisType(axY) === 'date_period';

    // Sub-lane variables (computed after xScale is created below)
    const isYSelect = axY && getAxisType(axY) === 'select';
    const categoryMaxLanes = {};
    nodes.forEach(d => { d.ganttLane = 0; });
 
    // Height calculations to anchor the bottom-edge at screen bottom and grow upwards
    const h_span = height - margin.top - margin.bottom;
    const yEnd_target = viewHeight - margin.bottom;
    const yStart_target = yEnd_target - h_span;
 
    let xRange = [margin.left + 50, width - margin.right - 50];
 
    let yRange = [yStart_target + 50, yEnd_target - 50];
    if (axY) {
        const axYType = getAxisType(axY);
        if (axYType === 'number' || axYType === 'currency' || axYType === 'date_period') {
            yRange = [yEnd_target - 50, yStart_target + 50];
        }
    }

    const xScale = createAxisScale(currentSelections.x, xRange);
    const yScale = createAxisScale(currentSelections.y, yRange);
    
    currentXScale = xScale;
    currentYScale = yScale;

    // ------------------------------------------------------------
    // Gantt bar collision avoidance layout logic (Sub-lane assignment)
    // Must run AFTER xScale is created so pixel coordinates are valid.
    // ------------------------------------------------------------
    if (isGanttModeX && isYSelect) {
        const categories = [...axY.items, "未設定"];
        categories.forEach(cat => {
            categoryMaxLanes[cat] = 1;
        });
        
        // Group nodes by Y category
        const nodesByCategory = {};
        categories.forEach(cat => {
            nodesByCategory[cat] = [];
        });
        
        nodes.forEach(d => {
            const cat = d.axesValues[axY.id] || "未設定";
            if (nodesByCategory[cat]) {
                nodesByCategory[cat].push(d);
            }
        });
        
        // Process each Y category to allocate sub-lanes for overlapping Gantt bars
        categories.forEach(cat => {
            const list = nodesByCategory[cat];
            const timedNodes = [];
            const untimedNodes = [];
            
            list.forEach(d => {
                const r = getNodeDateRange(d, axX.id);
                if (r) {
                    const pxStart = xScale(r.start);
                    const pxEnd = xScale(r.end);
                    let minW = 35;
                    if (currentDateScale === 'quarter') minW = 15;
                    else if (currentDateScale === 'year') minW = 8;
                    
                    const w = Math.max(minW, Math.abs(pxEnd - pxStart));
                    const midX = (pxStart + pxEnd) / 2;
                    
                    // Calculate pixel bounds on the screen
                    const xLeft = midX - w / 2;
                    const xRight = midX + w / 2;
                    
                    timedNodes.push({ node: d, xLeft: xLeft, xRight: xRight });
                } else {
                    untimedNodes.push(d);
                }
            });
            
            // Sort by left pixel bound (earliest visual start position)
            timedNodes.sort((a, b) => a.xLeft - b.xLeft);
            
            // Greedy sub-lane allocation based on screen pixel overlapping
            const lanes = []; // stores the last right pixel coordinate (xRight) for each lane
            const pixelBuffer = 15; // 15px gap buffer between adjacent bars in the same lane
            
            timedNodes.forEach(item => {
                let assignedLane = -1;
                for (let i = 0; i < lanes.length; i++) {
                    if (lanes[i] + pixelBuffer <= item.xLeft) {
                        assignedLane = i;
                        lanes[i] = item.xRight;
                        break;
                    }
                }
                
                if (assignedLane === -1) {
                    assignedLane = lanes.length;
                    lanes.push(item.xRight);
                }
                
                item.node.ganttLane = assignedLane;
            });
            
            // Untimed nodes are placed in lane 0
            untimedNodes.forEach(d => {
                d.ganttLane = 0;
            });
            
            categoryMaxLanes[cat] = Math.max(1, lanes.length);
        });
    } else if (isGanttModeX && !axY) {
        // Y-axis is unset — treat all nodes as a single category for collision avoidance
        const timedNodes = [];
        nodes.forEach(d => {
            const r = getNodeDateRange(d, axX.id);
            if (r) {
                const pxStart = xScale(r.start);
                const pxEnd = xScale(r.end);
                let minW = 35;
                if (currentDateScale === 'quarter') minW = 15;
                else if (currentDateScale === 'year') minW = 8;
                
                const w = Math.max(minW, Math.abs(pxEnd - pxStart));
                const midX = (pxStart + pxEnd) / 2;
                const xLeft = midX - w / 2;
                const xRight = midX + w / 2;
                
                timedNodes.push({ node: d, xLeft, xRight });
            }
        });
        
        timedNodes.sort((a, b) => a.xLeft - b.xLeft);
        
        const lanes = [];
        const pixelBuffer = 15;
        
        timedNodes.forEach(item => {
            let assignedLane = -1;
            for (let i = 0; i < lanes.length; i++) {
                if (lanes[i] + pixelBuffer <= item.xLeft) {
                    assignedLane = i;
                    lanes[i] = item.xRight;
                    break;
                }
            }
            if (assignedLane === -1) {
                assignedLane = lanes.length;
                lanes.push(item.xRight);
            }
            item.node.ganttLane = assignedLane;
        });
        
        categoryMaxLanes["__unset__"] = Math.max(1, lanes.length);
    }

    // 日付スケール選択UIの表示・非表示と状態連動
    const scaleSelector = document.getElementById("date-scale-selector-container");
    if (scaleSelector) {
        scaleSelector.style.display = (isGanttModeX || isGanttModeY) ? 'flex' : 'none';
        scaleSelector.querySelectorAll(".scale-btn").forEach(btn => {
            const act = btn.getAttribute("data-scale") === currentDateScale;
            btn.classList.toggle("active", act);
            btn.style.background = act ? "var(--primary)" : "none";
            btn.style.color = act ? "#ffffff" : "var(--text)";
        });
    }

    // Reset all pins first
    nodes.forEach(d => { d.fx = null; d.fy = null; });

    // Pin continuous/numeric scale positions (Gantt, Numbers, Currency)
    if (axX) {
        const axXType = getAxisType(axX);
        if (axXType === 'date_period') {
            nodes.forEach(d => {
                const r = getNodeDateRange(d, axX.id);
                if (r) {
                    const midDate = new Date((r.start.getTime() + r.end.getTime()) / 2);
                    d.fx = xScale(midDate);
                } else if (d.manualX !== undefined && d.manualX !== null) {
                    d.fx = d.manualX;
                }
            });
        } else if (axXType === 'number' || axXType === 'currency') {
            nodes.forEach(d => {
                const val = d.axesValues[axX.id];
                if (val !== null && val !== undefined && val !== '' && !isNaN(val)) {
                    d.fx = xScale(Number(val));
                } else if (d.manualX !== undefined && d.manualX !== null) {
                    d.fx = d.manualX;
                }
            });
        }
    }
    if (axY) {
        const axYType = getAxisType(axY);
        if (axYType === 'date_period') {
            nodes.forEach(d => {
                const r = getNodeDateRange(d, axY.id);
                if (r) {
                    const midDate = new Date((r.start.getTime() + r.end.getTime()) / 2);
                    d.fy = yScale(midDate);
                } else if (d.manualY !== undefined && d.manualY !== null) {
                    d.fy = d.manualY;
                }
            });
        } else if (axYType === 'number' || axYType === 'currency') {
            nodes.forEach(d => {
                const val = d.axesValues[axY.id];
                if (val !== null && val !== undefined && val !== '' && !isNaN(val)) {
                    d.fy = yScale(Number(val));
                } else if (d.manualY !== undefined && d.manualY !== null) {
                    d.fy = d.manualY;
                }
            });
        } else if (axYType === 'select') {
            // X軸がタイムラインかつY軸が単一選択のとき、Y座標も完全にピン留め（固定）し、力学モデルでの重なりを排除する
            if (isGanttModeX && isYSelect) {
                nodes.forEach(d => {
                    const val = d.axesValues[axY.id] || "未設定";
                    const basePos = yScale(val);
                    if (d.ganttLane !== undefined) {
                        const maxL = categoryMaxLanes[val] || 1;
                        const laneSpacing = 32;
                        const offset = (d.ganttLane - (maxL - 1) / 2) * laneSpacing;
                        d.fy = basePos + offset;
                    } else {
                        d.fy = basePos;
                    }
                });
            }
        }
    }
    
    // When Y-axis is unset but X is timeline, apply vertical offsets to avoid overlap
    if (isGanttModeX && !axY) {
        const maxL = categoryMaxLanes["__unset__"] || 1;
        const laneSpacing = 32;
        const centerY = (yStart_target + 50 + yEnd_target - 50) / 2;
        nodes.forEach(d => {
            if (d.ganttLane !== undefined) {
                const offset = (d.ganttLane - (maxL - 1) / 2) * laneSpacing;
                d.fy = centerY + offset;
            }
        });
    }
    // For select-type axes, do NOT pin except in timeline mode — let forceX/forceY attract nodes softly

    // For all nodes, if their x or y is not initialized (e.g. newly loaded from tab switch),
    // set them directly to their target force positions so they don't explode/fly from center.
    nodes.forEach(d => {
        if (d.x === undefined || d.x === null || isNaN(d.x)) {
            let tx = width / 2;
            const savedPos = currentGraph && currentGraph.nodePositions ? currentGraph.nodePositions[d.id] : null;
            if (savedPos && savedPos.x !== undefined) {
                tx = savedPos.x;
            } else if (!axX && !axY) {
                // 軸アンセットのときは画面中央付近にランダムに散りばめて初期化し、衝突を避ける
                tx = width / 2 + (Math.random() - 0.5) * 80;
            } else if (isGanttModeX) {
                const r = getNodeDateRange(d, axX.id);
                if (r) {
                    tx = xScale(new Date((r.start.getTime() + r.end.getTime()) / 2));
                } else if (d.manualX !== undefined && d.manualX !== null) {
                    tx = d.manualX;
                }
            } else if (axX) {
                const type = getAxisType(axX);
                if (type === 'select') {
                    tx = xScale(d.axesValues[axX.id] || "未設定");
                } else if (type === 'number' || type === 'currency') {
                    const val = d.axesValues[axX.id];
                    if (val !== null && !isNaN(val)) tx = xScale(val);
                } else if (type === 'date_period') {
                    const r = getNodeDateRange(d, axX.id);
                    if (r) tx = xScale(new Date((r.start.getTime() + r.end.getTime()) / 2));
                }
            }
            d.x = tx;
        }

        if (d.y === undefined || d.y === null || isNaN(d.y)) {
            let ty = height / 2;
            const savedPos = currentGraph && currentGraph.nodePositions ? currentGraph.nodePositions[d.id] : null;
            if (savedPos && savedPos.y !== undefined) {
                ty = savedPos.y;
            } else if (!axX && !axY) {
                // 軸アンセットのときは画面中央付近にランダムに散りばめて初期化し、衝突を避ける
                ty = height / 2 + (Math.random() - 0.5) * 80;
            } else if (isGanttModeY) {
                const r = getNodeDateRange(d, axY.id);
                if (r) {
                    ty = yScale(new Date((r.start.getTime() + r.end.getTime()) / 2));
                } else if (d.manualY !== undefined && d.manualY !== null) {
                    ty = d.manualY;
                }
            } else if (axY) {
                const type = getAxisType(axY);
                if (type === 'select') {
                    const val = d.axesValues[axY.id] || "未設定";
                    let basePos = yScale(val);
                    if (isGanttModeX && isYSelect && d.ganttLane !== undefined) {
                        const maxL = categoryMaxLanes[val] || 1;
                        const laneSpacing = 32;
                        const offset = (d.ganttLane - (maxL - 1) / 2) * laneSpacing;
                        basePos += offset;
                    }
                    ty = basePos;
                } else if (type === 'number' || type === 'currency') {
                    const val = d.axesValues[axY.id];
                    if (val !== null && !isNaN(val)) ty = yScale(val);
                } else if (type === 'date_period') {
                    const r = getNodeDateRange(d, axY.id);
                    if (r) ty = yScale(new Date((r.start.getTime() + r.end.getTime()) / 2));
                }
            }
            d.y = ty;
        }
    });

    // Pin nodes that have manually saved positions (d.fx/d.fy) so that
    // charge/link/collide forces cannot displace them during re-render.
    // This is the same mechanism that keeps Gantt bars stable.
    // Drag handlers (dragstarted) will re-acquire fx/fy naturally.
    if (currentGraph && currentGraph.nodePositions) {
        nodes.forEach(d => {
            const savedPos = currentGraph.nodePositions[d.id];
            if (savedPos) {
                if (savedPos.x !== undefined && (d.fx === null || d.fx === undefined)) {
                    d.x = savedPos.x;
                    d.fx = savedPos.x;
                }
                if (savedPos.y !== undefined && (d.fy === null || d.fy === undefined)) {
                    d.y = savedPos.y;
                    d.fy = savedPos.y;
                }
            }
        });
    }

    // Dynamic boundary calculations to support automatic frame extension during axis scaling
    const xStart = margin.left;
    const xEnd = axX ? Math.max(xScale.range()[0], xScale.range()[1], width - margin.right) : (width - margin.right);
    const yStart = axY ? Math.min(yScale.range()[0], yScale.range()[1], yStart_target) : yStart_target;
    const yEnd = axY ? Math.max(yScale.range()[0], yScale.range()[1], yEnd_target) : yEnd_target;

    if (axX || axY) {
        bgLayer.append("rect")
            .attr("x", xStart)
            .attr("y", yStart)
            .attr("width", xEnd - xStart)
            .attr("height", yEnd - yStart)
            .attr("fill", "none")
            .attr("stroke", currentTheme === 'dark' ? '#334155' : '#cbd5e1')
            .attr("stroke-width", 1);
            
        // Resize handle (positioned at Top-Right of the dynamic frame)
        let ghostRect;
        let startYEnd;
        bgLayer.append("polygon")
            .attr("points", `${xEnd},${yStart} ${xEnd - 16},${yStart} ${xEnd},${yStart + 16}`)
            .attr("fill", "var(--primary)")
            .style("cursor", "nesw-resize")
            .append("title").text("Drag to resize frame. Double-click to reset to screen size.");
 
        bgLayer.select("polygon:last-of-type")
            .on("dblclick", function(e) {
                e.stopPropagation();
                if (currentGraph) {
                    currentGraph.customWidth = undefined;
                    currentGraph.customHeight = undefined;
                    saveCurrentState();
                    updateAllViews();
                }
            })
            .call(d3.drag()
                .on("start", function() {
                    if (simulation) simulation.alphaTarget(0).stop();
                    startYEnd = yEnd;
                    ghostRect = containerG.append("rect")
                        .attr("class", "ghost-frame")
                        .attr("x", xStart)
                        .attr("y", yStart)
                        .attr("width", xEnd - xStart)
                        .attr("height", yEnd - yStart)
                        .attr("fill", "none")
                        .attr("stroke", "var(--primary)")
                        .attr("stroke-width", 2)
                        .attr("stroke-dasharray", "4,4");
                })
                .on("drag", function(e) {
                    const nx = Math.max(xStart + 200, e.x);
                    const ny = Math.min(startYEnd - 200, e.y);
                    if (ghostRect) {
                        ghostRect
                            .attr("x", xStart)
                            .attr("y", ny)
                            .attr("width", nx - xStart)
                            .attr("height", startYEnd - ny);
                    }
                })
                .on("end", function(e) {
                    if (ghostRect) ghostRect.remove();
                    const nx = Math.max(xStart + 200, e.x);
                    const ny = Math.min(startYEnd - 200, e.y);
                     
                    const w_span = nx - xStart;
                    const h_span = startYEnd - ny;
                    
                    let newWidth = w_span + margin.left + margin.right;
                    let newHeight = h_span + margin.top + margin.bottom;
                     
                    if (currentGraph) {
                        // Scale factor preservation to keep absolute tick spacing constant during frame resize
                        if (axX && (getAxisType(axX) === 'number' || getAxisType(axX) === 'currency' || getAxisType(axX) === 'date_period')) {
                            if (currentCustomAxisPositions[axX.id] && currentCustomAxisPositions[axX.id]._scaleFactor !== undefined) {
                                const R_span_old = width - margin.left - margin.right - 100;
                                const R_span_new = newWidth - margin.left - margin.right - 100;
                                if (R_span_old > 0 && R_span_new > 0) {
                                    currentCustomAxisPositions[axX.id]._scaleFactor *= (R_span_old / R_span_new);
                                }
                            }
                        }
                        if (axY && (getAxisType(axY) === 'number' || getAxisType(axY) === 'currency' || getAxisType(axY) === 'date_period')) {
                            if (currentCustomAxisPositions[axY.id] && currentCustomAxisPositions[axY.id]._scaleFactor !== undefined) {
                                const R_span_old = height - margin.top - margin.bottom - 100;
                                const R_span_new = newHeight - margin.top - margin.bottom - 100;
                                if (R_span_old > 0 && R_span_new > 0) {
                                    currentCustomAxisPositions[axY.id]._scaleFactor *= (R_span_old / R_span_new);
                                }
                            }
                        }

                        currentGraph.customWidth = newWidth;
                        currentGraph.customHeight = newHeight;
                        saveCurrentState();
                        updateAllViews();
                    }
                })
            );
    }

    if (axX) {
        let ticks = [];
        const type = getAxisType(axX);
        if (type === 'select') {
            ticks = [...axX.items, "未設定"];
        } else if (type === 'number' || type === 'currency' || type === 'date_period') {
            if (type === 'date_period') {
                const domX = xScale.domain();
                const minD = domX[0] <= domX[1] ? domX[0] : domX[1];
                const maxD = domX[0] <= domX[1] ? domX[1] : domX[0];
                if (currentDateScale === 'day') {
                    ticks = d3.timeDay.range(minD, maxD, 1);
                } else if (currentDateScale === 'week') {
                    ticks = d3.timeSunday.range(minD, maxD, 1);
                } else if (currentDateScale === 'month') {
                    ticks = d3.timeMonth.range(minD, maxD, 1);
                } else if (currentDateScale === 'quarter') {
                    ticks = d3.timeMonth.range(minD, maxD, 1).filter(d => d.getMonth() % 3 === 0);
                } else if (currentDateScale === 'year') {
                    ticks = d3.timeYear.range(minD, maxD, 1);
                }
                if (!ticks || ticks.length === 0) {
                    ticks = xScale.ticks(10);
                }
            } else {
                if (axX.interval && axX.interval > 0) {
                    const d0 = xScale.domain()[0];
                    const d1 = xScale.domain()[1];
                    const minD = Math.min(d0, d1);
                    const maxD = Math.max(d0, d1);
                    const start = Math.floor(minD / axX.interval) * axX.interval;
                    if ((maxD - start) / axX.interval > 200) {
                        ticks = xScale.ticks(8);
                    } else {
                        ticks = d3.range(start, maxD + axX.interval, axX.interval);
                    }
                } else {
                    ticks = xScale.ticks(8);
                }
            }
        }
        
        ticks.forEach((tVal, i) => {
            const xPos = xScale(tVal);
            if (xPos >= xStart && xPos <= xEnd) {
                const gTick = bgLayer.append("g")
                    .attr("class", "axis-tick-group")
                    .datum({ val: tVal, index: i, type: type, isX: true, id: axX.id })
                    .attr("transform", `translate(${xPos}, 0)`);
                
                if (type === 'select' || type === 'number' || type === 'currency' || type === 'date_period') {
                    gTick.style("cursor", "ew-resize")
                         .call(d3.drag()
                            .on("start", dragAxisStart)
                            .on("drag", dragAxis)
                            .on("end", dragAxisEnd));
                    
                    // Invisible hit area
                    gTick.append("line")
                        .attr("x1", 0).attr("y1", yStart)
                        .attr("x2", 0).attr("y2", yEnd)
                        .attr("stroke", "transparent")
                        .attr("stroke-width", 16);
                }
 
                gTick.append("line")
                    .attr("class", "visible-axis-line")
                    .attr("x1", 0).attr("y1", yStart)
                    .attr("x2", 0).attr("y2", yEnd)
                    .attr("stroke", currentTheme === 'dark' ? '#334155' : '#e2e8f0')
                    .attr("stroke-width", 1)
                    .attr("stroke-dasharray", "4,4")
                    .style("pointer-events", "none");
                    
                let labelStr = "";
                if (type === 'select') {
                    labelStr = t(tVal);
                } else if (type === 'number') {
                    labelStr = tVal.toLocaleString(currentLang);
                } else if (type === 'currency') {
                    labelStr = getCurrencySymbol(axX.currency) + tVal.toLocaleString(currentLang);
                } else if (type === 'date_period') {
                    const dateVal = new Date(tVal);
                    if (isNaN(dateVal.getTime())) {
                        labelStr = tVal ? escapeHtml(String(tVal)) : "";
                    } else {
                        if (currentDateScale === 'day') {
                            labelStr = dateVal.toLocaleDateString(currentLang === 'ja' ? 'ja-JP' : 'en-US', {
                                month: 'numeric',
                                day: 'numeric'
                            });
                        } else if (currentDateScale === 'week') {
                            const daysJa = ['日', '月', '火', '水', '木', '金', '土'];
                            const daysEn = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
                            const dayOfWeekStr = currentLang === 'ja' ? `(${daysJa[dateVal.getDay()]})` : `(${daysEn[dateVal.getDay()]})`;
                            labelStr = `${dateVal.getMonth() + 1}/${dateVal.getDate()} ${dayOfWeekStr}`;
                        } else if (currentDateScale === 'month') {
                            labelStr = dateVal.toLocaleDateString(currentLang === 'ja' ? 'ja-JP' : 'en-US', {
                                year: 'numeric',
                                month: 'short'
                            });
                        } else if (currentDateScale === 'quarter') {
                            const q = Math.floor(dateVal.getMonth() / 3) + 1;
                            labelStr = currentLang === 'ja' ? `${dateVal.getFullYear()}年 Q${q}` : `${dateVal.getFullYear()} Q${q}`;
                        } else if (currentDateScale === 'year') {
                            labelStr = dateVal.toLocaleDateString(currentLang === 'ja' ? 'ja-JP' : 'en-US', {
                                year: 'numeric'
                            });
                        }
                    }
                }
                
                const textY = yEnd + 20;
                const textNode = gTick.append("text")
                    .attr("font-size", "11px")
                    .attr("font-weight", "600")
                    .attr("fill", currentTheme === 'dark' ? '#94a3b8' : '#475569')
                    .style("pointer-events", "none")
                    .text(labelStr);

                if (type === 'date_period' && currentDateScale === 'day') {
                    textNode
                        .attr("text-anchor", "end")
                        .attr("transform", `translate(-5, ${textY}) rotate(-35)`);
                } else {
                    textNode
                        .attr("x", 0)
                        .attr("y", textY)
                        .attr("text-anchor", "middle");
                }
            }
        });
    }
        
    // === SELECTOR GRIP DRAG (bound directly to grip handles, moves parent G) ===
    let gripDragOffset = { x: 0, y: 0 };
    const gripDrag = d3.drag()
        .on("start", function(event) {
            if (event && event.sourceEvent) {
                event.sourceEvent.stopPropagation();
                event.sourceEvent.preventDefault();
            }
            const parentG = d3.select(this.parentNode);
            parentG.raise();
            const panelId = parentG.attr("data-panel-id");
            const m = d3.pointer(event, bgLayer.node());
            
            let currX = 0, currY = 0;
            const transformStr = parentG.attr("transform") || "";
            const match = transformStr.match(/translate\(([-\d.]+),\s*([-\d.]+)\)/);
            if (match) {
                currX = parseFloat(match[1]);
                currY = parseFloat(match[2]);
            } else if (currentGraph && currentGraph.panelPositions && currentGraph.panelPositions[panelId]) {
                currX = currentGraph.panelPositions[panelId].x;
                currY = currentGraph.panelPositions[panelId].y;
            } else {
                if (panelId === 'group') { currX = gPosX; currY = gPosY; }
                else if (panelId === 'x') { currX = xPosX; currY = xPosY; }
                else if (panelId === 'y') { currX = yPosX; currY = yPosY; }
            }
            gripDragOffset.x = m[0] - currX;
            gripDragOffset.y = m[1] - currY;
        })
        .on("drag", function(event) {
            if (event && event.sourceEvent) {
                event.sourceEvent.stopPropagation();
                event.sourceEvent.preventDefault();
            }
            const parentG = d3.select(this.parentNode);
            const panelId = parentG.attr("data-panel-id");
            if (!currentGraph) return;
            
            const m = d3.pointer(event, bgLayer.node());
            let newX = m[0] - gripDragOffset.x;
            let newY = m[1] - gripDragOffset.y;
            
            newX = Math.max(22, Math.min(width - 30, newX));
            newY = Math.max(30, Math.min(height - 30, newY));
            
            if (!currentGraph.panelPositions) currentGraph.panelPositions = {};
            currentGraph.panelPositions[panelId] = { x: newX, y: newY };
            
            if (panelId === 'y') {
                parentG.attr("transform", `translate(${newX}, ${newY}) rotate(-90)`);
                bgLayer.select(".reset-btn-y").attr("transform", `translate(${newX}, ${newY - yArrowOffset - 45}) rotate(-90)`);
            } else {
                parentG.attr("transform", `translate(${newX}, ${newY})`);
                if (panelId === 'x') {
                    bgLayer.select(".reset-btn-x").attr("transform", `translate(${newX + xArrowOffset + 45}, ${newY})`);
                }
            }
        })
        .on("end", function(event) {
            if (event && event.sourceEvent) {
                event.sourceEvent.stopPropagation();
            }
            captureUndoSnapshot();
        });

    // === LEFT-TOP GROUPING CAPSULE SELECTOR ===
    const groupActiveId = currentSelections.group || 'none';
    const groupActiveName = groupActiveId !== 'none' ? (axesMaster.find(a => a.id === groupActiveId)?.name || 'unset') : 'unset';
    
    // Measure dynamic text width for Grouping
    const gTextDummy = bgLayer.append("text")
        .attr("font-size", "12px")
        .style("visibility", "hidden")
        .text(t(groupActiveName));
    const gTextWidth = Math.max(70, gTextDummy.node().getBBox().width);
    gTextDummy.remove();
    
    const gCapWidth = gTextWidth + 50; // Inner space for encapsulated arrows
    const gCapHeight = 24;
    const gCenterX = 16 + gCapWidth / 2; // Keep left-aligned at x: 16px
    
    let gPosX = (currentGraph && currentGraph.panelPositions && currentGraph.panelPositions.group && currentGraph.panelPositions.group.x !== undefined) ? currentGraph.panelPositions.group.x : gCenterX;
    let gPosY = (currentGraph && currentGraph.panelPositions && currentGraph.panelPositions.group && currentGraph.panelPositions.group.y !== undefined) ? currentGraph.panelPositions.group.y : (viewHeight - 25);

    const groupTitleG = bgLayer.append("g")
        .attr("class", "axis-capsule-group")
        .attr("data-panel-id", "group")
        .attr("data-cap-width", gCapWidth)
        .attr("transform", `translate(${gPosX}, ${gPosY})`);

    // Define unique clip-path for this capsule's center text
    const clipIdGroup = "clip-group";
    bgLayer.select(`#${clipIdGroup}`).remove(); // Ensure no duplicates
    bgLayer.append("clipPath")
        .attr("id", clipIdGroup)
        .append("rect")
        .attr("x", -gCapWidth / 2 + 22)
        .attr("y", -gCapHeight / 2)
        .attr("width", gCapWidth - 44)
        .attr("height", gCapHeight);

    // Dynamic Grab Handle on the Bottom Center
    const gGrip = groupTitleG.append("g")
        .attr("class", "drag-handle")
        .style("cursor", "move")
        .call(gripDrag);
        
    gGrip.append("rect")
        .attr("class", "drag-handle-grip")
        .attr("x", -12)
        .attr("y", 12)
        .attr("width", 24)
        .attr("height", 8)
        .attr("rx", 3)
        .attr("fill", currentTheme === 'dark' ? '#334155' : '#cbd5e1')
        .attr("stroke", currentTheme === 'dark' ? '#475569' : '#94a3b8')
        .attr("stroke-width", 1);
        
    gGrip.append("line")
        .attr("x1", -6)
        .attr("y1", 14)
        .attr("x2", 6)
        .attr("y2", 14)
        .attr("stroke", currentTheme === 'dark' ? '#94a3b8' : '#475569')
        .attr("stroke-width", 1.2);
        
    gGrip.append("line")
        .attr("x1", -6)
        .attr("y1", 17)
        .attr("x2", 6)
        .attr("y2", 17)
        .attr("stroke", currentTheme === 'dark' ? '#94a3b8' : '#475569')
        .attr("stroke-width", 1.2);
        
    // Grouping Small Title Label above Capsule
    groupTitleG.append("text")
        .attr("x", 0)
        .attr("y", -16)
        .attr("text-anchor", "middle")
        .attr("font-size", "10px")
        .attr("font-weight", "bold")
        .attr("fill", currentTheme === 'dark' ? '#94a3b8' : '#64748b')
        .text(currentLang === 'ja' ? "枠囲み" : "Grouping");
        
    // Grouping Capsule Rect
    groupTitleG.append("rect")
        .attr("x", -gCapWidth / 2)
        .attr("y", -gCapHeight / 2)
        .attr("width", gCapWidth)
        .attr("height", gCapHeight)
        .attr("rx", gCapHeight / 2)
        .attr("ry", gCapHeight / 2)
        .attr("fill", currentTheme === 'dark' ? '#1e293b' : '#ffffff')
        .attr("stroke", currentTheme === 'dark' ? '#475569' : '#0f172a')
        .attr("stroke-width", 1.2)
        .style("cursor", "default");
        
    // Grouping Center Text (wrapped in text-slider-g with clip-path)
    const gTextSlider = groupTitleG.append("g")
        .attr("class", "text-slider-g")
        .attr("clip-path", `url(#${clipIdGroup})`);

    gTextSlider.append("text")
        .attr("class", "capsule-center-text")
        .attr("x", 0)
        .attr("y", 4)
        .attr("text-anchor", "middle")
        .attr("font-size", "12px")
        .attr("font-weight", "600")
        .attr("fill", currentTheme === 'dark' ? '#cbd5e1' : '#1e293b')
        .style("cursor", "default")
        .style("user-select", "none")
        .text(t(groupActiveName));

    // Left Arrow (Inside Capsule)
    groupTitleG.append("text")
        .attr("x", -gCapWidth / 2 + 14)
        .attr("y", 5)
        .attr("text-anchor", "middle")
        .attr("font-size", "12px")
        .attr("font-weight", "bold")
        .attr("fill", currentTheme === 'dark' ? '#cbd5e1' : '#0f172a')
        .style("cursor", "pointer")
        .style("user-select", "none")
        .text("◀")
        .on("click", (e) => {
            if (e) e.stopPropagation();
            shiftAxis('group', -1);
        });

    // Right Arrow (Inside Capsule)
    groupTitleG.append("text")
        .attr("x", gCapWidth / 2 - 14)
        .attr("y", 5)
        .attr("text-anchor", "middle")
        .attr("font-size", "12px")
        .attr("font-weight", "bold")
        .attr("fill", currentTheme === 'dark' ? '#cbd5e1' : '#0f172a')
        .style("cursor", "pointer")
        .style("user-select", "none")
        .text("▶")
        .on("click", (e) => {
            if (e) e.stopPropagation();
            shiftAxis('group', 1);
        });

    // === X-AXIS CAPSULE SELECTOR (IN-CAPSULE ARROWS) ===
    const xActiveId = currentSelections.x || 'none';
    const xActiveName = xActiveId !== 'none' ? (axesMaster.find(a => a.id === xActiveId)?.name || 'unset') : 'unset';
    
    // Measure dynamic text width for X-Axis
    const xTextDummy = bgLayer.append("text")
        .attr("font-size", "12px")
        .style("visibility", "hidden")
        .text(t(xActiveName));
    const xTextWidth = Math.max(80, xTextDummy.node().getBBox().width);
    xTextDummy.remove();
    
    const xCapWidth = xTextWidth + 50; // Inner space for encapsulated arrows
    const xCapHeight = 24;
    
    let xPosX = (currentGraph && currentGraph.panelPositions && currentGraph.panelPositions.x && currentGraph.panelPositions.x !== undefined) ? currentGraph.panelPositions.x.x : (width / 2);
    let xPosY = (currentGraph && currentGraph.panelPositions && currentGraph.panelPositions.x && currentGraph.panelPositions.x !== undefined) ? currentGraph.panelPositions.x.y : (viewHeight - 25);

    const xAxisTitleG = bgLayer.append("g")
        .attr("class", "axis-capsule-group")
        .attr("data-panel-id", "x")
        .attr("data-cap-width", xCapWidth)
        .attr("transform", `translate(${xPosX}, ${xPosY})`);

    // Define unique clip-path for this capsule's center text
    const clipIdX = "clip-x";
    bgLayer.select(`#${clipIdX}`).remove(); // Ensure no duplicates
    bgLayer.append("clipPath")
        .attr("id", clipIdX)
        .append("rect")
        .attr("x", -xCapWidth / 2 + 22)
        .attr("y", -xCapHeight / 2)
        .attr("width", xCapWidth - 44)
        .attr("height", xCapHeight);

    // Dynamic Grab Handle on the Bottom Center
    const xGrip = xAxisTitleG.append("g")
        .attr("class", "drag-handle")
        .style("cursor", "move")
        .call(gripDrag);
        
    xGrip.append("rect")
        .attr("class", "drag-handle-grip")
        .attr("x", -12)
        .attr("y", 12)
        .attr("width", 24)
        .attr("height", 8)
        .attr("rx", 3)
        .attr("fill", currentTheme === 'dark' ? '#334155' : '#cbd5e1')
        .attr("stroke", currentTheme === 'dark' ? '#475569' : '#94a3b8')
        .attr("stroke-width", 1);
        
    xGrip.append("line")
        .attr("x1", -6)
        .attr("y1", 14)
        .attr("x2", 6)
        .attr("y2", 14)
        .attr("stroke", currentTheme === 'dark' ? '#94a3b8' : '#475569')
        .attr("stroke-width", 1.2);
        
    xGrip.append("line")
        .attr("x1", -6)
        .attr("y1", 17)
        .attr("x2", 6)
        .attr("y2", 17)
        .attr("stroke", currentTheme === 'dark' ? '#94a3b8' : '#475569')
        .attr("stroke-width", 1.2);
        
    // X-Axis Small Title Label above Capsule
    xAxisTitleG.append("text")
        .attr("x", 0)
        .attr("y", -16)
        .attr("text-anchor", "middle")
        .attr("font-size", "10px")
        .attr("font-weight", "bold")
        .attr("fill", currentTheme === 'dark' ? '#94a3b8' : '#64748b')
        .text(currentLang === 'ja' ? "X軸" : "X-Axis");

    // X-Axis Capsule Rect
    xAxisTitleG.append("rect")
        .attr("x", -xCapWidth / 2)
        .attr("y", -xCapHeight / 2)
        .attr("width", xCapWidth)
        .attr("height", xCapHeight)
        .attr("rx", xCapHeight / 2)
        .attr("ry", xCapHeight / 2)
        .attr("fill", currentTheme === 'dark' ? '#1e293b' : '#ffffff')
        .attr("stroke", currentTheme === 'dark' ? '#475569' : '#0f172a')
        .attr("stroke-width", 1.2)
        .style("cursor", "default");
        
    // X-Axis Center Text (wrapped in text-slider-g with clip-path)
    const xTextSlider = xAxisTitleG.append("g")
        .attr("class", "text-slider-g")
        .attr("clip-path", `url(#${clipIdX})`);

    xTextSlider.append("text")
        .attr("class", "capsule-center-text")
        .attr("x", 0)
        .attr("y", 4)
        .attr("text-anchor", "middle")
        .attr("font-size", "12px")
        .attr("font-weight", "600")
        .attr("fill", currentTheme === 'dark' ? '#cbd5e1' : '#1e293b')
        .style("cursor", "default")
        .style("user-select", "none")
        .text(t(xActiveName));

    // Left Arrow (Inside Capsule)
    xAxisTitleG.append("text")
        .attr("x", -xCapWidth / 2 + 14)
        .attr("y", 5)
        .attr("text-anchor", "middle")
        .attr("font-size", "12px")
        .attr("font-weight", "bold")
        .attr("fill", currentTheme === 'dark' ? '#cbd5e1' : '#0f172a')
        .style("cursor", "pointer")
        .style("user-select", "none")
        .text("◀")
        .on("click", (e) => {
            if (e) e.stopPropagation();
            shiftAxis('x', -1);
        });

    // Right Arrow (Inside Capsule)
    xAxisTitleG.append("text")
        .attr("x", xCapWidth / 2 - 14)
        .attr("y", 5)
        .attr("text-anchor", "middle")
        .attr("font-size", "12px")
        .attr("font-weight", "bold")
        .attr("fill", currentTheme === 'dark' ? '#cbd5e1' : '#0f172a')
        .style("cursor", "pointer")
        .style("user-select", "none")
        .text("▶")
        .on("click", (e) => {
            if (e) e.stopPropagation();
            shiftAxis('x', 1);
        });

    const xRevBtn = xAxisTitleG.append("g")
        .attr("class", "btn-reverse-svg")
        .style("cursor", "pointer")
        .on("click", (e) => {
            if (e) e.stopPropagation();
            reverseAxis(currentSelections.x);
        })
        .on("mouseover", function() {
            d3.select(this).select("circle")
                .attr("fill", "var(--primary)")
                .attr("stroke", "var(--primary)");
            d3.select(this).select("text")
                .attr("fill", "#ffffff");
        })
        .on("mouseout", function() {
            d3.select(this).select("circle")
                .attr("fill", currentTheme === 'dark' ? '#1e293b' : '#ffffff')
                .attr("stroke", currentTheme === 'dark' ? '#475569' : '#cbd5e1');
            d3.select(this).select("text")
                .attr("fill", currentTheme === 'dark' ? '#cbd5e1' : '#475569');
        });
        
    xRevBtn.append("circle")
        .attr("cx", -xCapWidth / 2 - 18)
        .attr("cy", 0)
        .attr("r", 9)
        .attr("fill", currentTheme === 'dark' ? '#1e293b' : '#ffffff')
        .attr("stroke", currentTheme === 'dark' ? '#475569' : '#cbd5e1')
        .attr("stroke-width", 1);
        
    xRevBtn.append("text")
        .attr("x", -xCapWidth / 2 - 18)
        .attr("y", 3.5)
        .attr("text-anchor", "middle")
        .attr("font-size", "10px")
        .attr("font-weight", "bold")
        .attr("fill", currentTheme === 'dark' ? '#cbd5e1' : '#475569')
        .style("user-select", "none")
        .text("⇆");

    const xArrowOffset = xCapWidth / 2;

    if (axX && (getAxisType(axX) === 'select' || getAxisType(axX) === 'number' || getAxisType(axX) === 'currency')) {
        const resetBtn = bgLayer.append("g")
            .attr("class", "reset-btn-x")
            .style("cursor", "pointer")
            .attr("transform", `translate(${xPosX + xArrowOffset + 45}, ${xPosY})`)
            .on("click", () => {
                delete currentCustomAxisPositions[axX.id];
                captureUndoSnapshot();
                updateAllViews();
            });
            
        resetBtn.append("rect")
            .attr("x", -25)
            .attr("y", -10)
            .attr("width", 50)
            .attr("height", 20)
            .attr("rx", 4)
            .attr("fill", currentTheme === 'dark' ? '#334155' : '#e2e8f0')
            .on("mouseover", function() { d3.select(this).attr("fill", currentTheme === 'dark' ? '#475569' : '#cbd5e1'); })
            .on("mouseout", function() { d3.select(this).attr("fill", currentTheme === 'dark' ? '#334155' : '#e2e8f0'); });
            
        resetBtn.append("text")
            .attr("x", 0)
            .attr("y", 3)
            .attr("text-anchor", "middle")
            .attr("font-size", "10px")
            .attr("font-weight", "bold")
            .attr("fill", currentTheme === 'dark' ? '#cbd5e1' : '#475569')
            .style("pointer-events", "none")
            .text(currentLang === 'ja' ? "解除" : "Reset");
    }

    if (axY) {
        let ticks = [];
        const type = getAxisType(axY);
        if (type === 'select') {
            ticks = [...axY.items, "未設定"];
        } else if (type === 'number' || type === 'currency') {
            if (axY.interval && axY.interval > 0) {
                const d0 = yScale.domain()[0];
                const d1 = yScale.domain()[1];
                const minD = Math.min(d0, d1);
                const maxD = Math.max(d0, d1);
                const start = Math.floor(minD / axY.interval) * axY.interval;
                if ((maxD - start) / axY.interval > 200) {
                    ticks = yScale.ticks(8);
                } else {
                    ticks = d3.range(start, maxD + axY.interval, axY.interval);
                }
            } else {
                ticks = yScale.ticks(8);
            }
        } else if (type === 'date_period') {
            const domY = yScale.domain();
            const minD = domY[0] <= domY[1] ? domY[0] : domY[1];
            const maxD = domY[0] <= domY[1] ? domY[1] : domY[0];
            if (currentDateScale === 'day') ticks = d3.timeDay.range(minD, maxD, 1);
            else if (currentDateScale === 'week') ticks = d3.timeSunday.range(minD, maxD, 1);
            else if (currentDateScale === 'month') ticks = d3.timeMonth.range(minD, maxD, 1);
            else if (currentDateScale === 'quarter') ticks = d3.timeMonth.range(minD, maxD, 1).filter(d => d.getMonth() % 3 === 0);
            else if (currentDateScale === 'year') ticks = d3.timeYear.range(minD, maxD, 1);
            if (!ticks || ticks.length === 0) ticks = yScale.ticks(8);
        }
        
        const xMaxY = xEnd;
 
        ticks.forEach((tVal, i) => {
            const yPos = yScale(tVal);
            if (yPos >= yStart && yPos <= yEnd) {
                const gTick = bgLayer.append("g")
                    .attr("class", "axis-tick-group")
                    .datum({ val: tVal, index: i, type: type, isX: false, id: axY.id })
                    .attr("transform", `translate(0, ${yPos})`);
 
                if (type === 'select' || type === 'number' || type === 'currency' || type === 'date_period') {
                    gTick.style("cursor", "ns-resize")
                         .call(d3.drag()
                            .on("start", dragAxisStart)
                            .on("drag", dragAxis)
                            .on("end", dragAxisEnd));
                    
                    gTick.append("line")
                        .attr("x1", xStart).attr("y1", 0)
                        .attr("x2", xMaxY).attr("y2", 0)
                        .attr("stroke", "transparent")
                        .attr("stroke-width", 16);
                }
 
                gTick.append("line")
                    .attr("class", "visible-axis-line")
                    .attr("x1", xStart).attr("y1", 0)
                    .attr("x2", xMaxY).attr("y2", 0)
                    .attr("stroke", currentTheme === 'dark' ? '#334155' : '#e2e8f0')
                    .attr("stroke-width", 1)
                    .attr("stroke-dasharray", "4,4")
                    .style("pointer-events", "none");
                    
                let labelStr = "";
                if (type === 'select') {
                    labelStr = t(tVal);
                } else if (type === 'number') {
                    labelStr = tVal.toLocaleString(currentLang);
                } else if (type === 'currency') {
                    labelStr = getCurrencySymbol(axY.currency) + tVal.toLocaleString(currentLang);
                } else if (type === 'date_period') {
                    const dateVal = new Date(tVal);
                    if (isNaN(dateVal.getTime())) {
                        labelStr = tVal ? escapeHtml(String(tVal)) : "";
                    } else {
                        if (currentDateScale === 'day') {
                            labelStr = dateVal.toLocaleDateString(currentLang === 'ja' ? 'ja-JP' : 'en-US', {
                                month: 'numeric',
                                day: 'numeric'
                            });
                        } else if (currentDateScale === 'week') {
                            const daysJa = ['日', '月', '火', '水', '木', '金', '土'];
                            const daysEn = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
                            const dayOfWeekStr = currentLang === 'ja' ? `(${daysJa[dateVal.getDay()]})` : `(${daysEn[dateVal.getDay()]})`;
                            labelStr = `${dateVal.getMonth() + 1}/${dateVal.getDate()} ${dayOfWeekStr}`;
                        } else if (currentDateScale === 'month') {
                            labelStr = dateVal.toLocaleDateString(currentLang === 'ja' ? 'ja-JP' : 'en-US', {
                                year: 'numeric',
                                month: 'short'
                            });
                        } else if (currentDateScale === 'quarter') {
                            const q = Math.floor(dateVal.getMonth() / 3) + 1;
                            labelStr = currentLang === 'ja' ? `${dateVal.getFullYear()}年 Q${q}` : `${dateVal.getFullYear()} Q${q}`;
                        } else if (currentDateScale === 'year') {
                            labelStr = dateVal.toLocaleDateString(currentLang === 'ja' ? 'ja-JP' : 'en-US', {
                                year: 'numeric'
                            });
                        }
                    }
                }
                
                gTick.append("text")
                    .attr("x", margin.left - 10)
                    .attr("y", 0)
                    .attr("text-anchor", "end")
                    .attr("dominant-baseline", "middle")
                    .attr("font-size", "11px")
                    .attr("font-weight", "600")
                    .attr("fill", currentTheme === 'dark' ? '#94a3b8' : '#475569')
                    .style("pointer-events", "none")
                    .text(labelStr);
            }
        });
    }
        
    // === Y-AXIS CAPSULE SELECTOR (IN-CAPSULE ARROWS) ===
    const yActiveId = currentSelections.y || 'none';
    const yActiveName = yActiveId !== 'none' ? (axesMaster.find(a => a.id === yActiveId)?.name || 'unset') : 'unset';
    
    // Measure dynamic text width for Y-Axis
    const yTextDummy = bgLayer.append("text")
        .attr("font-size", "12px")
        .style("visibility", "hidden")
        .text(t(yActiveName));
    const yTextWidth = Math.max(80, yTextDummy.node().getBBox().width);
    yTextDummy.remove();
    
    const yCapWidth = yTextWidth + 50; // Inner space for encapsulated arrows
    const yCapHeight = 24;
    
    let yPosX = (currentGraph && currentGraph.panelPositions && currentGraph.panelPositions.y && currentGraph.panelPositions.y.x !== undefined) ? currentGraph.panelPositions.y.x : 26;
    let yPosY = (currentGraph && currentGraph.panelPositions && currentGraph.panelPositions.y && currentGraph.panelPositions.y.y !== undefined) ? currentGraph.panelPositions.y.y : (viewHeight / 2);

    const yAxisTitleG = bgLayer.append("g")
        .attr("class", "axis-capsule-group")
        .attr("data-panel-id", "y")
        .attr("data-cap-width", yCapWidth)
        .attr("transform", `translate(${yPosX}, ${yPosY}) rotate(-90)`);

    // Define unique clip-path for this capsule's center text
    const clipIdY = "clip-y";
    bgLayer.select(`#${clipIdY}`).remove(); // Ensure no duplicates
    bgLayer.append("clipPath")
        .attr("id", clipIdY)
        .append("rect")
        .attr("x", -yCapWidth / 2 + 22)
        .attr("y", -yCapHeight / 2)
        .attr("width", yCapWidth - 44)
        .attr("height", yCapHeight);

    // Dynamic Grab Handle on the Bottom Center
    const yGrip = yAxisTitleG.append("g")
        .attr("class", "drag-handle")
        .style("cursor", "move")
        .call(gripDrag);
        
    yGrip.append("rect")
        .attr("class", "drag-handle-grip")
        .attr("x", -12)
        .attr("y", 12)
        .attr("width", 24)
        .attr("height", 8)
        .attr("rx", 3)
        .attr("fill", currentTheme === 'dark' ? '#334155' : '#cbd5e1')
        .attr("stroke", currentTheme === 'dark' ? '#475569' : '#94a3b8')
        .attr("stroke-width", 1);
        
    yGrip.append("line")
        .attr("x1", -6)
        .attr("y1", 14)
        .attr("x2", 6)
        .attr("y2", 14)
        .attr("stroke", currentTheme === 'dark' ? '#94a3b8' : '#475569')
        .attr("stroke-width", 1.2);
        
    yGrip.append("line")
        .attr("x1", -6)
        .attr("y1", 17)
        .attr("x2", 6)
        .attr("y2", 17)
        .attr("stroke", currentTheme === 'dark' ? '#94a3b8' : '#475569')
        .attr("stroke-width", 1.2);
        
    // Y-Axis Small Title Label above Capsule
    yAxisTitleG.append("text")
        .attr("x", 0)
        .attr("y", -16)
        .attr("text-anchor", "middle")
        .attr("font-size", "10px")
        .attr("font-weight", "bold")
        .attr("fill", currentTheme === 'dark' ? '#94a3b8' : '#64748b')
        .text(currentLang === 'ja' ? "Y軸" : "Y-Axis");

    // Y-Axis Capsule Rect
    yAxisTitleG.append("rect")
        .attr("x", -yCapWidth / 2)
        .attr("y", -yCapHeight / 2)
        .attr("width", yCapWidth)
        .attr("height", yCapHeight)
        .attr("rx", yCapHeight / 2)
        .attr("ry", yCapHeight / 2)
        .attr("fill", currentTheme === 'dark' ? '#1e293b' : '#ffffff')
        .attr("stroke", currentTheme === 'dark' ? '#475569' : '#0f172a')
        .attr("stroke-width", 1.2)
        .style("cursor", "default");
        
    // Y-Axis Center Text (wrapped in text-slider-g with clip-path)
    const yTextSlider = yAxisTitleG.append("g")
        .attr("class", "text-slider-g")
        .attr("clip-path", `url(#${clipIdY})`);

    yTextSlider.append("text")
        .attr("class", "capsule-center-text")
        .attr("x", 0)
        .attr("y", 4)
        .attr("text-anchor", "middle")
        .attr("font-size", "12px")
        .attr("font-weight", "600")
        .attr("fill", currentTheme === 'dark' ? '#cbd5e1' : '#1e293b')
        .style("cursor", "default")
        .style("user-select", "none")
        .text(t(yActiveName));

    // Left Arrow (Inside Capsule)
    yAxisTitleG.append("text")
        .attr("x", -yCapWidth / 2 + 14)
        .attr("y", 5)
        .attr("text-anchor", "middle")
        .attr("font-size", "12px")
        .attr("font-weight", "bold")
        .attr("fill", currentTheme === 'dark' ? '#cbd5e1' : '#0f172a')
        .style("cursor", "pointer")
        .style("user-select", "none")
        .text("◀")
        .on("click", (e) => {
            if (e) e.stopPropagation();
            shiftAxis('y', -1);
        });

    // Right Arrow (Inside Capsule)
    yAxisTitleG.append("text")
        .attr("x", yCapWidth / 2 - 14)
        .attr("y", 5)
        .attr("text-anchor", "middle")
        .attr("font-size", "12px")
        .attr("font-weight", "bold")
        .attr("fill", currentTheme === 'dark' ? '#cbd5e1' : '#0f172a')
        .style("cursor", "pointer")
        .style("user-select", "none")
        .text("▶")
        .on("click", (e) => {
            if (e) e.stopPropagation();
            shiftAxis('y', 1);
        });

    const yRevBtn = yAxisTitleG.append("g")
        .attr("class", "btn-reverse-svg")
        .style("pointer-events", "all")
        .style("cursor", "pointer")
        .on("click", (e) => {
            if (e) e.stopPropagation();
            reverseAxis(currentSelections.y);
        })
        .on("mouseover", function() {
            d3.select(this).select("circle")
                .attr("fill", "var(--primary)")
                .attr("stroke", "var(--primary)");
            d3.select(this).select("text")
                .attr("fill", "#ffffff");
        })
        .on("mouseout", function() {
            d3.select(this).select("circle")
                .attr("fill", currentTheme === 'dark' ? '#1e293b' : '#ffffff')
                .attr("stroke", currentTheme === 'dark' ? '#475569' : '#cbd5e1');
            d3.select(this).select("text")
                .attr("fill", currentTheme === 'dark' ? '#cbd5e1' : '#475569');
        });
        
    yRevBtn.append("circle")
        .attr("cx", -yCapWidth / 2 - 18)
        .attr("cy", 0)
        .attr("r", 9)
        .attr("fill", currentTheme === 'dark' ? '#1e293b' : '#ffffff')
        .attr("stroke", currentTheme === 'dark' ? '#475569' : '#cbd5e1')
        .attr("stroke-width", 1);
        
    yRevBtn.append("text")
        .attr("x", -yCapWidth / 2 - 18)
        .attr("y", 3.5)
        .attr("text-anchor", "middle")
        .attr("font-size", "10px")
        .attr("font-weight", "bold")
        .attr("fill", currentTheme === 'dark' ? '#cbd5e1' : '#475569')
        .style("user-select", "none")
        .text("⇆");

    const yArrowOffset = yCapWidth / 2;

    if (axY && (getAxisType(axY) === 'select' || getAxisType(axY) === 'number' || getAxisType(axY) === 'currency')) {
        const resetBtn = bgLayer.append("g")
            .attr("class", "reset-btn-y")
            .style("cursor", "pointer")
            .attr("transform", `translate(${yPosX}, ${yPosY - yArrowOffset - 45}) rotate(-90)`)
            .on("click", () => {
                delete currentCustomAxisPositions[axY.id];
                captureUndoSnapshot();
                updateAllViews();
            });
            
        resetBtn.append("rect")
            .attr("x", -25)
            .attr("y", -10)
            .attr("width", 50)
            .attr("height", 20)
            .attr("rx", 4)
            .attr("fill", currentTheme === 'dark' ? '#334155' : '#e2e8f0')
            .on("mouseover", function() { d3.select(this).attr("fill", currentTheme === 'dark' ? '#475569' : '#cbd5e1'); })
            .on("mouseout", function() { d3.select(this).attr("fill", currentTheme === 'dark' ? '#334155' : '#e2e8f0'); });
            
        resetBtn.append("text")
            .attr("x", 0)
            .attr("y", 3)
            .attr("text-anchor", "middle")
            .attr("font-size", "10px")
            .attr("font-weight", "bold")
            .attr("fill", currentTheme === 'dark' ? '#cbd5e1' : '#475569')
            .style("pointer-events", "none")
            .text(currentLang === 'ja' ? "解除" : "Reset");
    }

    let forceX = d3.forceX(d => {
        if (currentGraph && currentGraph.nodePositions && currentGraph.nodePositions[d.id] && currentGraph.nodePositions[d.id].x !== undefined) {
            return currentGraph.nodePositions[d.id].x;
        }
        if (axX) {
            const type = getAxisType(axX);
            if (type === 'select') {
                const val = d.axesValues[axX.id] || "未設定";
                return xScale(val);
            } else if (type === 'number' || type === 'currency') {
                const val = d.axesValues[axX.id];
                if (val !== null && !isNaN(val)) return xScale(val);
                return (margin.left + width - margin.right) / 2;
            } else if (type === 'date_period') {
                const r = getNodeDateRange(d, axX.id);
                if (r) {
                    const midDate = new Date((r.start.getTime() + r.end.getTime()) / 2);
                    return xScale(midDate);
                }
                return (margin.left + width - margin.right) / 2;
            }
        }
        return width / 2;
    // Select-type: strength 0.15 — gentler pull for super smooth and slow dynamic repositioning
    }).strength(d => {
        if (currentGraph && currentGraph.nodePositions && currentGraph.nodePositions[d.id] && currentGraph.nodePositions[d.id].x !== undefined) {
            return 0.7;
        }
        if (!axX) return 0.05;
        const t = getAxisType(axX);
        if (t === 'select') return 0.15;
        return 0.15;
    });

    let forceY = d3.forceY(d => {
        if (currentGraph && currentGraph.nodePositions && currentGraph.nodePositions[d.id] && currentGraph.nodePositions[d.id].y !== undefined) {
            return currentGraph.nodePositions[d.id].y;
        }
        if (axY) {
            const type = getAxisType(axY);
            if (type === 'select') {
                const val = d.axesValues[axY.id] || "未設定";
                const basePos = yScale(val);
                if (isGanttModeX && isYSelect && d.ganttLane !== undefined) {
                    const maxL = categoryMaxLanes[val] || 1;
                    const laneSpacing = 32;
                    const offset = (d.ganttLane - (maxL - 1) / 2) * laneSpacing;
                    return basePos + offset;
                }
                return basePos;
            } else if (type === 'number' || type === 'currency') {
                const val = d.axesValues[axY.id];
                if (val !== null && !isNaN(val)) return yScale(val);
                return (margin.top + height - margin.bottom) / 2;
            } else if (type === 'date_period') {
                const r = getNodeDateRange(d, axY.id);
                if (r) {
                    const midDate = new Date((r.start.getTime() + r.end.getTime()) / 2);
                    return yScale(midDate);
                }
                return (margin.top + height - margin.bottom) / 2;
            }
        }
        // Y axis unset + X is timeline: apply lane offsets
        if (isGanttModeX && d.ganttLane !== undefined) {
            const maxL = categoryMaxLanes["__unset__"] || 1;
            const laneSpacing = 32;
            const centerY = (yStart_target + 50 + yEnd_target - 50) / 2;
            return centerY + (d.ganttLane - (maxL - 1) / 2) * laneSpacing;
        }
        return height / 2;
    // Select-type: strength 0.15 — gentler pull for super smooth and slow dynamic repositioning
    }).strength(d => {
        if (currentGraph && currentGraph.nodePositions && currentGraph.nodePositions[d.id] && currentGraph.nodePositions[d.id].y !== undefined) {
            return 0.7;
        }
        if (!axY) return 0.05;
        const t = getAxisType(axY);
        if (t === 'select') return 0.15;
        return 0.15;
    });

    simulation = d3.forceSimulation(nodes)
        .velocityDecay(0.58) // High friction for heavy, majestic gliding motion
        .alphaDecay(0.015)   // Slower alpha cooling so nodes glide gracefully to a halt
        .force("link", d3.forceLink(links).id(d => d.id).distance(100))
        .force("charge", d3.forceManyBody().strength(d => {
            if (!axX && !axY) return -500; // 軸アンセット時はより強い反発力で広げる
            return -300;
        }))
        .force("x", forceX)
        .force("y", forceY)
        .force("collide", d3.forceCollide().radius(d => {
            const dateRangeX = isGanttModeX ? getNodeDateRange(d, axX.id) : null;
            const dateRangeY = isGanttModeY ? getNodeDateRange(d, axY.id) : null;
            if (dateRangeX || dateRangeY) return 25;
            if (!axX && !axY) return getRadius(d) + 25; // 軸アンセット時は広めの余白を確保して衝突を防ぐ
            return getRadius(d) + 15;
        }));

    const groupLayer = containerG.append("g").attr("class", "group-layer").style("pointer-events", "none");
    const linkLayer = containerG.append("g");
    const nodeLayer = containerG.append("g").classed("graph-plump-active", true);
    const labelLayer = containerG.append("g").classed("graph-plump-active", true);

    const degreeMap = {};
    nodes.forEach(n => { degreeMap[n.id] = 0; });
    links.forEach(l => {
        const sId = l.source.id || l.source;
        const tId = l.target.id || l.target;
        if (degreeMap[sId] !== undefined) degreeMap[sId]++;
        if (degreeMap[tId] !== undefined) degreeMap[tId]++;
    });

    const linkGroup = linkLayer.selectAll("g.link-group").data(links).enter().append("g")
        .attr("class", "link-group")
        .on("contextmenu", (e, d) => {
            e.preventDefault();
            e.stopPropagation();
            showLinkContextMenu(e, d);
        });

    const linkLine = linkGroup.append("line")
        .attr("class", "link")
        .attr("stroke", "#cbd5e1")
        .attr("stroke-width", d => {
            if (d.weight && d.weight !== 2) {
                return Math.max(1.5, Math.min(8, d.weight * 1.4));
            }
            const sId = d.source.id || d.source;
            const tId = d.target.id || d.target;
            const sDeg = degreeMap[sId] || 0;
            const tDeg = degreeMap[tId] || 0;
            const avgDeg = (sDeg + tDeg) / 2;
            return Math.max(1.5, Math.min(6, 1.2 + avgDeg * 0.8));
        });

    const linkInteraction = linkGroup.append("line")
        .attr("stroke", "transparent")
        .attr("stroke-width", 14)
        .style("cursor", "pointer")
        .on("click", (e, d) => {
            const s = d.source.id || d.source;
            const t = d.target.id || d.target;
            removeLink(s, t);
        });

    const linkDeleteBtn = linkGroup.append("g")
        .attr("class", "link-delete-btn")
        .style("cursor", "pointer")
        .on("click", (e, d) => {
            e.stopPropagation();
            const s = d.source.id || d.source;
            const t = d.target.id || d.target;
            removeLink(s, t);
        });

    linkDeleteBtn.append("circle")
        .attr("r", 9)
        .style("fill", "#ffffff")
        .style("stroke", "#ef4444")
        .style("stroke-width", "1.5px");

    linkDeleteBtn.append("text")
        .attr("text-anchor", "middle")
        .attr("dy", "3.5")
        .style("font-size", "10px")
        .style("font-weight", "bold")
        .style("fill", "#ef4444")
        .text("×");

    const nodeGroup = nodeLayer.selectAll("g").data(nodes).enter().append("g").attr("class", "node-group")
        .call(d3.drag()
            .on("start", dragstarted)
            .on("drag", dragged)
            .on("end", dragended))
        .on("mouseenter", (e, d) => {
            if (!tempLine) applyFocusState(d.id);
        })
        .on("mouseleave", () => {
            if (!tempLine) applyFocusState(null);
        })
        .on("contextmenu", (e, d) => {
            e.preventDefault();
            e.stopPropagation();
            showNodeContextMenu(e, d);
        })
        .on("click", (e, d) => {
            e.stopPropagation();
            hideCanvasContextMenu();
            if (interactiveLinkSourceNode) {
                completeInteractiveLinkToNode(d);
                return;
            }
            
            const isMultiKey = e.shiftKey || e.ctrlKey || e.metaKey;
            
            if (isMultiKey) {
                if (selectedNodeIds.includes(d.id)) {
                    selectedNodeIds = selectedNodeIds.filter(id => id !== d.id);
                } else {
                    selectedNodeIds.push(d.id);
                }
                
                selectedNodeId = selectedNodeIds[0] || null;
                updateSelectionStyles();
                
                if (selectedNodeIds.length === 1) {
                    selectNode(selectedNodeId);
                    hideBulkEditPanel();
                } else if (selectedNodeIds.length > 1) {
                    const detailPanel = document.getElementById('node-detail-panel');
                    if (detailPanel) detailPanel.style.display = 'none';
                    updatePanelVisibilityState('node-detail-panel', false);
                    showBulkEditPanel();
                } else {
                    resetForm();
                }
            } else {
                if (selectedNodeIds.length > 1 && selectedNodeIds.includes(d.id)) {
                    selectedNodeIds = [d.id];
                    selectedNodeId = d.id;
                    updateSelectionStyles();
                    selectNode(d.id);
                    hideBulkEditPanel();
                } else {
                    selectNode(d.id);
                    hideBulkEditPanel();
                }
            }
        })
        .on("mousemove mouseover", function(event, d) {
            if (tempLine) return;
            const [mx, my] = d3.pointer(event, this);
            const handle = d3.select(this).select(".connect-handle");
            if (handle.empty()) return;
            
            const axX = currentSelections.x && currentSelections.x !== 'none' ? axesMaster.find(a => a.id === currentSelections.x) : null;
            const axY = currentSelections.y && currentSelections.y !== 'none' ? axesMaster.find(a => a.id === currentSelections.y) : null;
            const isGanttModeX = axX && getAxisType(axX) === 'date_period';
            const isGanttModeY = axY && getAxisType(axY) === 'date_period';
            
            let cx = 0;
            let cy = 0;
            
            if (isGanttModeX) {
                const dateRangeX = getNodeDateRange(d, axX.id);
                if (dateRangeX) {
                    let minW = 35;
                    if (currentDateScale === 'quarter') minW = 15;
                    else if (currentDateScale === 'year') minW = 8;
                    const w = Math.max(minW, Math.abs(xScale(dateRangeX.end) - xScale(dateRangeX.start)));
                    const h = 28;
                    const halfW = w / 2 + 8;
                    const halfH = h / 2 + 8;
                    
                    const distL = Math.abs(mx - (-halfW));
                    const distR = Math.abs(mx - halfW);
                    const distT = Math.abs(my - (-halfH));
                    const distB = Math.abs(my - halfH);
                    
                    const minDist = Math.min(distL, distR, distT, distB);
                    if (minDist === distL) {
                        cx = -halfW;
                        cy = Math.max(-halfH, Math.min(halfH, my));
                    } else if (minDist === distR) {
                        cx = halfW;
                        cy = Math.max(-halfH, Math.min(halfH, my));
                    } else if (minDist === distT) {
                        cx = Math.max(-halfW, Math.min(halfW, mx));
                        cy = -halfH;
                    } else {
                        cx = Math.max(-halfW, Math.min(halfW, mx));
                        cy = halfH;
                    }
                }
            } else if (isGanttModeY) {
                const dateRangeY = getNodeDateRange(d, axY.id);
                if (dateRangeY) {
                    let minH = 35;
                    if (currentDateScale === 'quarter') minH = 15;
                    else if (currentDateScale === 'year') minH = 8;
                    const h = Math.max(minH, Math.abs(yScale(dateRangeY.end) - yScale(dateRangeY.start)));
                    const w = 28;
                    const halfW = w / 2 + 8;
                    const halfH = h / 2 + 8;
                    
                    const distL = Math.abs(mx - (-halfW));
                    const distR = Math.abs(mx - halfW);
                    const distT = Math.abs(my - (-halfH));
                    const distB = Math.abs(my - halfH);
                    
                    const minDist = Math.min(distL, distR, distT, distB);
                    if (minDist === distL) {
                        cx = -halfW;
                        cy = Math.max(-halfH, Math.min(halfH, my));
                    } else if (minDist === distR) {
                        cx = halfW;
                        cy = Math.max(-halfH, Math.min(halfH, my));
                    } else if (minDist === distT) {
                        cx = Math.max(-halfW, Math.min(halfW, mx));
                        cy = -halfH;
                    } else {
                        cx = Math.max(-halfW, Math.min(halfW, mx));
                        cy = halfH;
                    }
                }
            } else {
                const r = getRadius(d) + 8;
                const angle = Math.atan2(my, mx);
                cx = Math.cos(angle) * r;
                cy = Math.sin(angle) * r;
            }
            
            handle.attr("cx", cx).attr("cy", cy);
        });

    const colorAx = axesMaster.find(a => a.id === currentSelections.color);
    const shapeAx = axesMaster.find(a => a.id === currentSelections.shape);

    nodeGroup.each(function(d, nodeIdx) {
        let nodeColor = "#94a3b8";
        if (colorAx) {
            nodeColor = getNodeColor(d, colorAx);
        }
        
        let nodeShape = "circle";
        if (shapeAx) {
            const val = d.axesValues[shapeAx.id] || "未設定";
            if (shapeAx.customShapes && shapeAx.customShapes[val]) {
                nodeShape = shapeAx.customShapes[val];
            } else if (shapeAx.items) {
                const idx = shapeAx.items.indexOf(val);
                if (idx !== -1) {
                    nodeShape = shapeList[idx % shapeList.length];
                }
            }
        }

        const dateRangeX = isGanttModeX ? getNodeDateRange(d, axX.id) : null;
        const dateRangeY = isGanttModeY ? getNodeDateRange(d, axY.id) : null;
        
        if (isGanttModeX && dateRangeX) {
            let minW = 35;
            if (currentDateScale === 'quarter') minW = 15;
            else if (currentDateScale === 'year') minW = 8;
            const w = Math.max(minW, Math.abs(xScale(dateRangeX.end) - xScale(dateRangeX.start)));
            const h = 28;
            
            d3.select(this).append("rect")
                .attr("class", "node-path gantt-bar")
                .attr("x", -w / 2)
                .attr("y", -h / 2)
                .attr("width", w)
                .attr("height", h)
                .attr("rx", 6)
                .attr("ry", 6)
                .style("fill", nodeColor)
                .style("stroke", d.id === selectedNodeId ? "#ef4444" : "#ffffff")
                .style("stroke-width", d.id === selectedNodeId ? "3px" : "1.5px");
                
            d3.select(this).append("text")
                .attr("class", "gantt-bar-label")
                .attr("text-anchor", "middle")
                .attr("dominant-baseline", "middle")
                .attr("font-size", "10px")
                .attr("font-weight", "bold")
                .attr("fill", "#ffffff")
                .style("pointer-events", "none")
                .text(d.id.length > Math.floor(w / 7) ? d.id.substring(0, Math.max(3, Math.floor(w / 7) - 2)) + ".." : d.id);
                
            // Left resize handle
            d3.select(this).append("rect")
                .attr("class", "gantt-resize-handle left-handle")
                .attr("x", -w / 2)
                .attr("y", -h / 2)
                .attr("width", 6)
                .attr("height", h)
                .attr("rx", 3)
                .attr("ry", 3)
                .style("fill", "rgba(255,255,255,0.85)")
                .style("stroke", "var(--primary)")
                .style("stroke-width", "1px")
                .style("cursor", "ew-resize")
                .style("opacity", 0.4)
                .on("mouseover", function() { d3.select(this).style("opacity", 0.9); })
                .on("mouseout", function() { d3.select(this).style("opacity", 0.4); })
                .call(d3.drag()
                    .on("start", dragResizeStart)
                    .on("drag", function(e) { dragResizeLeft(e, d, this); })
                    .on("end", dragResizeEnd));

            // Right resize handle
            d3.select(this).append("rect")
                .attr("class", "gantt-resize-handle right-handle")
                .attr("x", w / 2 - 6)
                .attr("y", -h / 2)
                .attr("width", 6)
                .attr("height", h)
                .attr("rx", 3)
                .attr("ry", 3)
                .style("fill", "rgba(255,255,255,0.85)")
                .style("stroke", "var(--primary)")
                .style("stroke-width", "1px")
                .style("cursor", "ew-resize")
                .style("opacity", 0.4)
                .on("mouseover", function() { d3.select(this).style("opacity", 0.9); })
                .on("mouseout", function() { d3.select(this).style("opacity", 0.4); })
                .call(d3.drag()
                    .on("start", dragResizeStart)
                    .on("drag", function(e) { dragResizeRight(e, d, this); })
                    .on("end", dragResizeEnd));
            
            if (d.image) {
                const imgSize = 22;
                const imgX = -w / 2 + 3;
                const imgY = -imgSize / 2;
                
                const clipId = `clip-gantt-x-${nodeIdx}`;
                defs.append("clipPath").attr("id", clipId)
                    .append("circle")
                    .attr("cx", imgX + imgSize / 2)
                    .attr("cy", imgY + imgSize / 2)
                    .attr("r", imgSize / 2);
                    
                d3.select(this).append("image")
                    .attr("href", d.image)
                    .attr("x", imgX)
                    .attr("y", imgY)
                    .attr("width", imgSize)
                    .attr("height", imgSize)
                    .attr("clip-path", `url(#${clipId})`);
            }

            // Connection handle at the right end
            d3.select(this).append("circle")
                .attr("class", "connect-handle")
                .attr("cx", w / 2 + 8)
                .attr("cy", 0)
                .attr("r", 5)
                .style("fill", "#ffffff")
                .style("stroke", "var(--primary)")
                .style("stroke-width", "1.5px")
                .call(d3.drag()
                    .on("start", dragLinkStart)
                    .on("drag", dragLinkDrag)
                    .on("end", dragLinkEnd));
        } else if (isGanttModeY && dateRangeY) {
            let minH = 35;
            if (currentDateScale === 'quarter') minH = 15;
            else if (currentDateScale === 'year') minH = 8;
            // Note: Y-axis is inverted (top is smaller y)
            const h = Math.max(minH, Math.abs(yScale(dateRangeY.end) - yScale(dateRangeY.start)));
            const w = 28;
            
            d3.select(this).append("rect")
                .attr("class", "node-path gantt-bar-vertical")
                .attr("x", -w / 2)
                .attr("y", -h / 2)
                .attr("width", w)
                .attr("height", h)
                .attr("rx", 6)
                .attr("ry", 6)
                .style("fill", nodeColor)
                .style("stroke", d.id === selectedNodeId ? "#ef4444" : "#ffffff")
                .style("stroke-width", d.id === selectedNodeId ? "3px" : "1.5px");
                
            d3.select(this).append("text")
                .attr("class", "gantt-bar-label")
                .attr("text-anchor", "middle")
                .attr("dominant-baseline", "middle")
                .attr("font-size", "10px")
                .attr("font-weight", "bold")
                .attr("fill", "#ffffff")
                .attr("transform", "rotate(-90)")
                .style("pointer-events", "none")
                .text(d.id.length > Math.floor(h / 7) ? d.id.substring(0, Math.max(3, Math.floor(h / 7) - 2)) + ".." : d.id);
                
            // Top resize handle
            d3.select(this).append("rect")
                .attr("class", "gantt-resize-handle top-handle")
                .attr("x", -w / 2)
                .attr("y", -h / 2)
                .attr("width", w)
                .attr("height", 6)
                .attr("rx", 3)
                .attr("ry", 3)
                .style("fill", "rgba(255,255,255,0.85)")
                .style("stroke", "var(--primary)")
                .style("stroke-width", "1px")
                .style("cursor", "ns-resize")
                .style("opacity", 0.4)
                .on("mouseover", function() { d3.select(this).style("opacity", 0.9); })
                .on("mouseout", function() { d3.select(this).style("opacity", 0.4); })
                .call(d3.drag()
                    .on("start", dragResizeStart)
                    .on("drag", function(e) { dragResizeTop(e, d, this); })
                    .on("end", dragResizeEnd));

            // Bottom resize handle
            d3.select(this).append("rect")
                .attr("class", "gantt-resize-handle bottom-handle")
                .attr("x", -w / 2)
                .attr("y", h / 2 - 6)
                .attr("width", w)
                .attr("height", 6)
                .attr("rx", 3)
                .attr("ry", 3)
                .style("fill", "rgba(255,255,255,0.85)")
                .style("stroke", "var(--primary)")
                .style("stroke-width", "1px")
                .style("cursor", "ns-resize")
                .style("opacity", 0.4)
                .on("mouseover", function() { d3.select(this).style("opacity", 0.9); })
                .on("mouseout", function() { d3.select(this).style("opacity", 0.4); })
                .call(d3.drag()
                    .on("start", dragResizeStart)
                    .on("drag", function(e) { dragResizeBottom(e, d, this); })
                    .on("end", dragResizeEnd));
                
            if (d.image) {
                const imgSize = 22;
                const imgX = -imgSize / 2;
                const imgY = -h / 2 + 3;
                
                const scale = d.imageScale != null ? d.imageScale : 1.0;
                const dx = (d.imageX != null ? d.imageX : 0) * (imgSize / 30.0);
                const dy = (d.imageY != null ? d.imageY : 0) * (imgSize / 30.0);
                
                const clipId = `clip-gantt-x-${nodeIdx}`;
                defs.append("clipPath").attr("id", clipId)
                    .append("circle")
                    .attr("cx", imgX + imgSize / 2)
                    .attr("cy", imgY + imgSize / 2)
                    .attr("r", imgSize / 2);
                    
                d3.select(this).append("image")
                    .attr("href", d.image)
                    .attr("x", imgX - (imgSize * (scale - 1)) / 2 + dx)
                    .attr("y", imgY - (imgSize * (scale - 1)) / 2 + dy)
                    .attr("width", imgSize * scale)
                    .attr("height", imgSize * scale)
                    .attr("preserveAspectRatio", "xMidYMid slice")
                    .attr("clip-path", `url(#${clipId})`);
            }

            // Connection handle at the bottom end
            d3.select(this).append("circle")
                .attr("class", "connect-handle")
                .attr("cx", 0)
                .attr("cy", h / 2 + 8)
                .attr("r", 5)
                .style("fill", "#ffffff")
                .style("stroke", "var(--primary)")
                .style("stroke-width", "1.5px")
                .call(d3.drag()
                    .on("start", dragLinkStart)
                    .on("drag", dragLinkDrag)
                    .on("end", dragLinkEnd));
        } else {
            const shapePathStr = getShapePath(nodeShape, getRadius(d));
            const shapeId = `clip-shape-${nodeIdx}`;
            defs.append("clipPath").attr("id", shapeId)
                .append("path").attr("d", shapePathStr);
            
            // 1. Draw base shape with fill
            d3.select(this).append("path").attr("class", "node-path")
                .attr("d", shapePathStr)
                .style("fill", nodeColor)
                .style("fill-rule", "evenodd")
                .style("stroke", d.image ? "none" : (d.id === selectedNodeId ? "#ef4444" : "#ffffff"))
                .style("stroke-width", d.image ? "0px" : (d.id === selectedNodeId ? "4px" : "2px"));
                
            if (d.image) {
                const r = getRadius(d);
                const scale = d.imageScale != null ? d.imageScale : 1.0;
                const dx = d.imageX != null ? d.imageX : 0;
                const dy = d.imageY != null ? d.imageY : 0;
                
                // Determine clean base shape for clipping (ignore double- prefix)
                const imgShape = nodeShape.startsWith("double-") ? nodeShape.replace("double-", "") : nodeShape;
                const imgShapePathStr = getShapePath(imgShape, r);
                const imgClipId = `clip-img-${nodeIdx}`;
                
                // Add clip path for image outer boundary
                defs.append("clipPath").attr("id", imgClipId)
                    .append("path").attr("d", imgShapePathStr);
                
                // 2. Draw image on top of fill
                d3.select(this).append("image")
                    .attr("href", d.image)
                    .attr("x", -r * scale + dx)
                    .attr("y", -r * scale + dy)
                    .attr("width", r * 2 * scale)
                    .attr("height", r * 2 * scale)
                    .attr("preserveAspectRatio", "xMidYMid slice")
                    .attr("clip-path", `url(#${imgClipId})`);
                    
                // 3. Draw outlines (borders, double borders) on top of image
                d3.select(this).append("path").attr("class", "node-border-path")
                    .attr("d", shapePathStr)
                    .style("fill", "none")
                    .style("fill-rule", "evenodd")
                    .style("stroke", d.id === selectedNodeId ? "#ef4444" : "#ffffff")
                    .style("stroke-width", d.id === selectedNodeId ? "4px" : "2px");
            }

            // Connection handle at the right end of normal shapes
            d3.select(this).append("circle")
                .attr("class", "connect-handle")
                .attr("cx", getRadius(d) + 8)
                .attr("cy", 0)
                .attr("r", 5)
                .style("fill", "#ffffff")
                .style("stroke", "var(--primary)")
                .style("stroke-width", "1.5px")
                .call(d3.drag()
                    .on("start", dragLinkStart)
                    .on("drag", dragLinkDrag)
                    .on("end", dragLinkEnd));
        }
    });

    const labelPos = currentSelections.labelPos || 'bottom';
    const label = labelLayer.selectAll("text").data(nodes).enter().append("text")
        .attr("class", "node-label")
        .attr("dy", d => {
            if (labelPos === 'top') return -getRadius(d) - 10;
            if (labelPos === 'center') return 4;
            return getRadius(d) + 15;
        })
        .attr("text-anchor", "middle").attr("font-size", "11px")
        .text(d => {
            if (isGanttModeX && getNodeDateRange(d, axX.id)) return "";
            if (isGanttModeY && getNodeDateRange(d, axY.id)) return "";
            return d.id;
        });

    simulation.on("tick", () => {
        // Clamp node coordinates within select axis boundaries to enforce correct positions real-time
        if (axX && getAxisType(axX) === 'select' && currentXScale) {
            nodes.forEach(d => {
                if (d.fx === null || d.fx === undefined) {
                    const val = d.axesValues[axX.id] || "未設定";
                    const bounds = getAxisBoundaries(currentXScale, val);
                    const bMin = Math.min(bounds.minPos, bounds.maxPos);
                    const bMax = Math.max(bounds.minPos, bounds.maxPos);
                    if (d.x < bMin) d.x = bMin;
                    if (d.x > bMax) d.x = bMax;
                }
            });
        }
        if (axY && getAxisType(axY) === 'select' && currentYScale) {
            nodes.forEach(d => {
                if (d.fy === null || d.fy === undefined) {
                    const val = d.axesValues[axY.id] || "未設定";
                    const bounds = getAxisBoundaries(currentYScale, val);
                    const bMin = Math.min(bounds.minPos, bounds.maxPos);
                    const bMax = Math.max(bounds.minPos, bounds.maxPos);
                    if (d.y < bMin) d.y = bMin;
                    if (d.y > bMax) d.y = bMax;
                }
            });
        }

        linkLine.attr("x1", d => d.source.x).attr("y1", d => d.source.y).attr("x2", d => d.target.x).attr("y2", d => d.target.y);
        linkInteraction.attr("x1", d => d.source.x).attr("y1", d => d.source.y).attr("x2", d => d.target.x).attr("y2", d => d.target.y);
        linkDeleteBtn.attr("transform", d => {
            const sx = typeof d.source === 'object' ? (d.source.x || 0) : 0;
            const sy = typeof d.source === 'object' ? (d.source.y || 0) : 0;
            const tx = typeof d.target === 'object' ? (d.target.x || 0) : 0;
            const ty = typeof d.target === 'object' ? (d.target.y || 0) : 0;
            return `translate(${(sx + tx) / 2}, ${(sy + ty) / 2})`;
        });
        nodeGroup.attr("transform", d => `translate(${d.x}, ${d.y})`);
        label.attr("x", d => d.x).attr("y", d => d.y);

        groupLayer.selectAll("*").remove();
        if (currentSelections.group && currentSelections.group !== 'none') {
            const ax = axesMaster.find(a => a.id === currentSelections.group);
            if (ax) {
                const groups = d3.group(nodes, d => d.axesValues[currentSelections.group] || "未設定");
                for (let [key, groupNodes] of groups) {
                    if (key === "未設定") continue;
                    const color = (ax.customColors && ax.customColors[key]) ? ax.customColors[key] : (typeof ax.colorScale === 'function' ? ax.colorScale(key) : "#6366f1");
                    if (groupNodes.length === 1) {
                        groupLayer.append("circle")
                            .attr("cx", groupNodes[0].x).attr("cy", groupNodes[0].y)
                            .attr("r", getRadius(groupNodes[0]) + 25)
                            .attr("fill", color).attr("fill-opacity", 0.15)
                            .attr("stroke", color).attr("stroke-width", 2).attr("stroke-dasharray", "4,4");
                    } else if (groupNodes.length === 2) {
                        const cx = (groupNodes[0].x + groupNodes[1].x) / 2;
                        const cy = (groupNodes[0].y + groupNodes[1].y) / 2;
                        const dx = Math.abs(groupNodes[0].x - groupNodes[1].x);
                        const dy = Math.abs(groupNodes[0].y - groupNodes[1].y);
                        const pad = 40;
                        groupLayer.append("ellipse")
                            .attr("cx", cx).attr("cy", cy)
                            .attr("rx", dx / 2 + pad).attr("ry", dy / 2 + pad)
                            .attr("fill", color).attr("fill-opacity", 0.12)
                            .attr("stroke", color).attr("stroke-width", 2).attr("stroke-dasharray", "4,4");
                    } else {
                        const pad = 30;
                        const points = groupNodes.map(d => [d.x, d.y]);
                        const paddedPoints = [];
                        points.forEach(p => {
                            paddedPoints.push([p[0]-pad, p[1]-pad]);
                            paddedPoints.push([p[0]+pad, p[1]-pad]);
                            paddedPoints.push([p[0]-pad, p[1]+pad]);
                            paddedPoints.push([p[0]+pad, p[1]+pad]);
                        });
                        const hull = d3.polygonHull(paddedPoints);
                        if (hull) {
                            groupLayer.append("path")
                                .attr("d", "M" + hull.join("L") + "Z")
                                .attr("fill", color).attr("fill-opacity", 0.12)
                                .attr("stroke", color).attr("stroke-width", 2)
                                .attr("stroke-linejoin", "round").attr("stroke-dasharray", "4,4");
                        }
                    }
                    // Group label
                    const avgX = d3.mean(groupNodes, d => d.x);
                    const minY = d3.min(groupNodes, d => d.y) - getRadius(groupNodes[0]) - 35;
                    groupLayer.append("text")
                        .attr("x", avgX).attr("y", minY)
                        .attr("text-anchor", "middle").attr("font-size", "12px")
                        .attr("font-weight", "bold").attr("fill", color)
                        .text(key);
                }
            }
        }
    });

    applyFocusState();
}

function handleAxisChange(id) {
    const el = document.getElementById(id);
    if (el) {
        const val = el.value;
        const key = id === 'axis-x' ? 'x' : 'y';
        if (val !== undefined && val !== null && val !== "") {
            if (currentSelections[key] !== val) {
                const currentGraph = projects[activeProjectIdx] && projects[activeProjectIdx].graphs[projects[activeProjectIdx].activeGraphIdx];
                if (currentGraph) {
                    currentGraph.nodePositions = {};
                }
                // Clear memory coordinates so they snap to the new axis scale immediately
                rawNodes.forEach(n => {
                    n.fx = null;
                    n.fy = null;
                    n.manualX = undefined;
                    n.manualY = undefined;
                });
            }
        }
    }
    saveSelectionAndRender(id);
}
window.handleAxisChange = handleAxisChange;

function saveSelectionAndRender(changedId = null) {
    const map = {'axis-x':'x','axis-y':'y','axis-color':'color','axis-shape':'shape','axis-group':'group','label-position':'labelPos'};

    if (changedId && map[changedId]) {
        const el = document.getElementById(changedId);
        if (el) {
            const val = el.value;
            // Prevent clearing positions on temporary empty or undefined states
            if (val !== undefined && val !== null && val !== "") {
                const key = map[changedId];
                currentSelections[key] = val;
            }
        }
    } else {
        // Fallback for full sync
        Object.keys(map).forEach(id => {
            const el = document.getElementById(id);
            if (el) {
                const val = el.value;
                if (val !== undefined && val !== null && val !== "") {
                    currentSelections[map[id]] = val;
                }
            }
        });
    }

    // Check mutual exclusion for date_period
    const axX = axesMaster.find(a => a.id === currentSelections.x);
    const axY = axesMaster.find(a => a.id === currentSelections.y);
    if (axX && axY && getAxisType(axX) === 'date_period' && getAxisType(axY) === 'date_period') {
        showAlert(currentLang === 'ja' ? "X軸とY軸に同時に日付（期間）を設定することはできません。" : "Cannot set date (period) on both X and Y axes simultaneously.", 'warning');
        currentSelections.y = 'none';
        const elY = document.getElementById('axis-y');
        if (elY) elY.value = 'none';
        const currentGraph = projects[activeProjectIdx] && projects[activeProjectIdx].graphs[projects[activeProjectIdx].activeGraphIdx];
        if (currentGraph) {
            currentGraph.nodePositions = {};
        }
        rawNodes.forEach(n => {
            n.fx = null;
            n.fy = null;
            n.manualX = undefined;
            n.manualY = undefined;
        });
    }

    renderGraphSelectors();
    renderLegend();
    renderStats();
    renderGraph();
}

// Table View Functions
function renderTaskTable() {
    isEditingUI = true;
    try {
        const thead = document.getElementById("task-table-header");
        const tbody = document.getElementById("task-table-body");
        if(!thead || !tbody) return;
        
        const nameLabel = currentLang === 'ja' ? 'ノード名 <span style="font-size: 10px; font-weight: normal; color: var(--text-light); opacity: 0.8; display: block; margin-top: 2px;">(システム既定)</span>' : 'Node Name <span style="font-size: 10px; font-weight: normal; color: var(--text-light); opacity: 0.8; display: block; margin-top: 2px;">(System Default)</span>';
        const memoLabel = currentLang === 'ja' ? 'メモ <span style="font-size: 10px; font-weight: normal; color: var(--text-light); opacity: 0.8; display: block; margin-top: 2px;">(システム既定)</span>' : 'Memo <span style="font-size: 10px; font-weight: normal; color: var(--text-light); opacity: 0.8; display: block; margin-top: 2px;">(System Default)</span>';

        let thHtml = `<th style="width: 30px; text-align: center;"></th>`;
        thHtml += `<th style="width: 40px; text-align: center;"><input type="checkbox" id="task-table-select-all" onclick="toggleSelectAllTasks(this.checked)" style="width: 16px; height: 16px; cursor: pointer;"></th>`;
        thHtml += `<th data-col-id="name" style="width: ${tableColWidths.name || '180px'}; position: relative;">${nameLabel}<div class="resizer"></div></th>`;
        thHtml += `<th data-col-id="size" style="width: ${tableColWidths.size || '80px'}; position: relative;">${currentLang === 'ja' ? 'サイズ (%)' : 'Size (%)'}<div class="resizer"></div></th>`;
        thHtml += `<th data-col-id="links" style="width: ${tableColWidths.links || '300px'}; position: relative;">${currentLang === 'ja' ? '関連ノード (リンク先)' : 'Related Nodes (Links)'}<div class="resizer"></div></th>`;
        axesMaster.forEach(axis => { 
            const w = tableColWidths['task_' + axis.id] || "130px";
            thHtml += `<th data-col-id="task_${axis.id}" style="width: ${w}; position: relative;">${escapeHtml(axis.name)}<div class="resizer"></div></th>`; 
        });
        thHtml += `<th data-col-id="memo" style="width: ${tableColWidths.memo || '200px'}; position: relative;">${memoLabel}<div class="resizer"></div></th>`;
        thead.innerHTML = thHtml;
        
        tbody.innerHTML = "";
        const dispNodes = getFilteredNodes();
        
        dispNodes.forEach(node => {
            const tr = document.createElement("tr");
            if (node.id === newlyAddedNodeId) {
                tr.dataset.newlyAdded = "true";
            }
            
            tr.innerHTML = `<td class="row-drag-handle" style="text-align: center; cursor: grab; color: #94a3b8; user-select: none;" title="${currentLang==='ja'?'ドラッグして行順を移動':'Drag to reorder row'}">⋮⋮</td>`;
            tr.innerHTML += `<td style="text-align: center;"><input type="checkbox" class="task-table-row-cb" data-id="${escapeHtml(node.id)}" style="width: 16px; height: 16px; cursor: pointer;" onchange="updateSelectAllTasksState()"></td>`;
            tr.innerHTML += `<td><input type="text" class="task-name-input" data-id="${escapeHtml(node.id)}" value="${escapeHtml(node.id)}" style="width:100%; box-sizing:border-box; padding:6px; border:1px solid #cbd5e1; border-radius:4px;"></td>`;
            
            const sizeVal = node.sizePercent != null ? node.sizePercent : 100;
            tr.innerHTML += `<td><input type="number" class="task-size-input" data-id="${escapeHtml(node.id)}" value="${sizeVal}" min="10" max="300" style="width:100%; box-sizing:border-box; padding:6px; border:1px solid #cbd5e1; border-radius:4px; text-align:right;"></td>`;
            
            const tdLinks = document.createElement("td");
            rawLinks.filter(l => {
                const src = typeof l.source === 'object' ? l.source.id : l.source;
                const tgt = typeof l.target === 'object' ? l.target.id : l.target;
                return src === node.id || tgt === node.id;
            }).forEach(l => {
                const src = typeof l.source === 'object' ? l.source.id : l.source;
                const tgt = typeof l.target === 'object' ? l.target.id : l.target;
                const other = src === node.id ? tgt : src;
                const badge = document.createElement("span");
                badge.className = "link-badge";
                badge.appendChild(document.createTextNode(other));
                const btn = document.createElement("button");
                btn.type = "button";
                btn.textContent = "×";
                btn.addEventListener("click", () => removeLinkInTable(src, tgt));
                badge.appendChild(btn);
                tdLinks.appendChild(badge);
            });
            const sel = document.createElement("select"); 
            sel.innerHTML = `<option value="">${currentLang === 'ja' ? '-- 追加 --' : '-- Add --'}</option>` + rawNodes.filter(n=>n.id!==node.id && !rawLinks.some(l=> {
                const ls = typeof l.source === 'object' ? l.source.id : l.source;
                const lt = typeof l.target === 'object' ? l.target.id : l.target;
                return (ls===node.id && lt===n.id) || (ls===n.id && lt===node.id);
            })).map(n=>`<option value="${escapeHtml(n.id)}">${escapeHtml(n.id)}</option>`).join('');
            sel.onchange = () => { 
                if(sel.value) {
                    const idMap = saveTaskTableChanges(true); 
                    if(idMap === null) { sel.value = ""; return; }
                    const currentId = idMap[node.id] || node.id;
                    addLinkInTable(currentId, sel.value); 
                }
            }; 
            tdLinks.appendChild(sel); 
            tr.appendChild(tdLinks);
            
            axesMaster.forEach(ax => {
                const td = document.createElement("td");
                const axType = getAxisType(ax);
                const currentVal = node.axesValues[ax.id];
                
                const isError = !!(node.validationErrors && node.validationErrors[ax.id]);
                const errStyle = isError ? 'border:1px solid #ef4444 !important; background-color:#fee2e2 !important;' : '';
                const errTitle = isError ? `title="${escapeHtml(node.validationErrors[ax.id].message)}"` : '';
                
                if (axType === 'select') {
                    const dispVal = currentVal || "未設定";
                    let sHtml = `<select class="task-axis-select" data-id="${escapeHtml(node.id)}" data-axis="${ax.id}" ${errTitle} style="width:100%; padding:6px; border:1px solid #cbd5e1; border-radius:4px; ${errStyle}">`;
                    sHtml += ax.items.map(it => `<option value="${escapeHtml(it)}" ${dispVal===it?'selected':''}>${escapeHtml(t(it))}</option>`).join('');
                    sHtml += `<option value="未設定" ${dispVal==='未設定'?'selected':''}>${t('unset')}</option></select>`;
                    td.innerHTML = sHtml;
                } else if (axType === 'number') {
                    td.innerHTML = `<input type="number" step="any" class="task-axis-number" data-id="${escapeHtml(node.id)}" data-axis="${ax.id}" ${errTitle} value="${currentVal != null ? escapeHtml(String(currentVal)) : ''}" style="width:100%; padding:6px; border:1px solid #cbd5e1; border-radius:4px; box-sizing:border-box; ${errStyle}">`;
                } else if (axType === 'currency') {
                    const sym = getCurrencySymbol(ax.currency);
                    td.innerHTML = `<div style="display:flex; align-items:center; gap:4px;"><span>${escapeHtml(sym)}</span><input type="number" step="1" class="task-axis-number" data-id="${escapeHtml(node.id)}" data-axis="${ax.id}" ${errTitle} value="${currentVal != null ? escapeHtml(String(currentVal)) : ''}" style="flex:1; padding:6px; border:1px solid #cbd5e1; border-radius:4px; box-sizing:border-box; ${errStyle}"></div>`;
                } else if (axType === 'date_period') {
                    const endVal = (currentVal && currentVal.end) ? currentVal.end : '';
                    const startVal = (currentVal && currentVal.start) ? currentVal.start : '';
                    td.innerHTML = `<div style="display:flex; flex-direction:column; gap:2px;"><input type="date" class="task-axis-date-start" data-id="${escapeHtml(node.id)}" data-axis="${ax.id}" ${errTitle} value="${escapeHtml(startVal)}" title="${currentLang === 'ja' ? '開始日 (任意)' : 'Start Date (Optional)'}" placeholder="${currentLang === 'ja' ? '開始日' : 'Start Date'}" style="width:100%; padding:4px; border:1px solid #cbd5e1; border-radius:4px; box-sizing:border-box; ${errStyle}"><input type="date" class="task-axis-date-end" data-id="${escapeHtml(node.id)}" data-axis="${ax.id}" ${errTitle} value="${escapeHtml(endVal)}" title="${currentLang === 'ja' ? '終了日' : 'End Date'}" style="width:100%; padding:4px; border:1px solid #cbd5e1; border-radius:4px; box-sizing:border-box; ${errStyle}"></div>`;
                }
                tr.appendChild(td);
            });

            const tdMemo = document.createElement("td");
            tdMemo.innerHTML = `<input type="text" class="task-memo-input" data-id="${escapeHtml(node.id)}" value="${escapeHtml(node.memo || '')}" placeholder="${currentLang === 'ja' ? 'メモ...' : 'Memo...'}" style="width:100%; box-sizing:border-box; padding:6px; border:1px solid #cbd5e1; border-radius:4px; font-size:12px; color:#64748b;">`;
            tr.appendChild(tdMemo);

            // Setup row drag-and-drop event handlers
            const handle = tr.querySelector('.row-drag-handle');
            if (handle) {
                handle.addEventListener('mousedown', () => {
                    tr.setAttribute('draggable', 'true');
                });
                handle.addEventListener('mouseup', () => {
                    tr.setAttribute('draggable', 'false');
                });
            }
            
            tr.addEventListener('dragstart', (e) => {
                e.dataTransfer.setData("text/plain", node.id);
                tr.classList.add('row-dragging');
            });
            tr.addEventListener('dragend', () => {
                tr.classList.remove('row-dragging');
                tr.setAttribute('draggable', 'false');
            });
            tr.addEventListener('dragover', (e) => {
                e.preventDefault();
                tr.classList.add('row-drag-over');
            });
            tr.addEventListener('dragleave', () => {
                tr.classList.remove('row-drag-over');
            });
            tr.addEventListener('drop', (e) => {
                e.preventDefault();
                tr.classList.remove('row-drag-over');
                const srcId = e.dataTransfer.getData("text/plain");
                const tgtId = node.id;
                if (srcId && srcId !== tgtId) {
                    // Drag changes must be snapshotted
                    const idMap = saveTaskTableChanges(true);
                    const currentSrcId = (idMap && idMap[srcId]) || srcId;
                    const currentTgtId = (idMap && idMap[tgtId]) || tgtId;
                    
                    captureUndoSnapshot();
                    const srcIdx = rawNodes.findIndex(n => n.id === currentSrcId);
                    const tgtIdx = rawNodes.findIndex(n => n.id === currentTgtId);
                    if (srcIdx > -1 && tgtIdx > -1) {
                        const [dragged] = rawNodes.splice(srcIdx, 1);
                        rawNodes.splice(tgtIdx, 0, dragged);
                        updateAllViews();
                    }
                }
            });

            tbody.appendChild(tr);
        });
        
        updateSelectAllTasksState();
        
        initTableResizing('.task-table');
        
        if (newlyAddedNodeId) {
            const targetRow = tbody.querySelector('tr[data-newly-added="true"]');
            if (targetRow) {
                setTimeout(() => {
                    const container = document.getElementById('node-list-table-scroll-container');
                    if (container) {
                        const rowTop = targetRow.getBoundingClientRect().top - container.getBoundingClientRect().top + container.scrollTop;
                        const rowHeight = targetRow.offsetHeight;
                        const containerHeight = container.clientHeight;
                        if (rowTop < container.scrollTop || (rowTop + rowHeight) > (container.scrollTop + containerHeight)) {
                            container.scrollTop = rowTop - containerHeight + rowHeight + 10;
                        }
                    }
                }, 50);
            }
            newlyAddedNodeId = null;
        }
        
        const taskTable = document.querySelector('.task-table');
        if (taskTable && !taskTable.dataset.listenerAttached) {
            taskTable.dataset.listenerAttached = 'true';
            taskTable.addEventListener('change', function(e) {
                if (e.target.classList.contains('task-name-input') || 
                    e.target.classList.contains('task-memo-input') || 
                    e.target.classList.contains('task-size-input') || 
                    e.target.classList.contains('task-axis-select') || 
                    e.target.classList.contains('task-axis-number') || 
                    e.target.classList.contains('task-axis-date-start') || 
                    e.target.classList.contains('task-axis-date-end')) {
                    captureUndoSnapshot();
                    const res = saveTaskTableChanges(true, true);
                    if (res !== null) {
                        updateAllViews();
                    } else {
                        renderTaskTable();
                    }
                }
            });
        }
    } finally {
        isEditingUI = false;
    }
}

function renderMasterTable() {
    const thead = document.getElementById("master-grid-head");
    const tbody = document.getElementById("master-grid-body");
    if(!thead || !tbody) return;
    
    let trHead = document.createElement("tr");
    axesMaster.forEach(axis => {
        let th = document.createElement("th");
        if (axis.id === newlyAddedAxisId) {
            th.dataset.newlyAdded = "true";
        }
        th.setAttribute("draggable", "true");
        const colWidth = tableColWidths['master_' + axis.id] || "250px";
        th.style.width = colWidth;
        th.style.minWidth = "180px"; 
        th.style.position = "relative";
        th.setAttribute("data-col-id", 'master_' + axis.id);
        
        const axType = getAxisType(axis);
        let currencySelectorHtml = "";
        let intervalInputHtml = "";
        
        if (axType === 'currency' || axType === 'number') {
            intervalInputHtml = `
                <div style="display:flex; align-items:center; gap:4px; margin-top:2px;">
                    <span style="font-size:10px; font-weight:bold; color:var(--text-light); white-space:nowrap;">間隔:</span>
                    <input type="number" class="axis-interval-input" placeholder="自動" value="${axis.interval || ''}" onchange="changeAxisInterval('${axis.id}', this.value)" style="flex:1; padding:3px 6px; font-size:11px; border-radius:3px; border:1px solid #cbd5e1; background:var(--bg); color:var(--text); outline:none;">
                </div>
            `;
        }
        
        if (axType === 'currency') {
            currencySelectorHtml = `
                <select class="currency-select" onchange="changeAxisCurrency('${axis.id}', this.value)" style="padding:4px 6px; font-size:12px; border-radius:3px; background:var(--bg); border:1px solid #cbd5e1; color:var(--text); max-width:80px;">
                    <option value="JPY" ${axis.currency==='JPY'?'selected':''}>JPY (¥)</option>
                    <option value="USD" ${axis.currency==='USD'?'selected':''}>USD ($)</option>
                    <option value="EUR" ${axis.currency==='EUR'?'selected':''}>EUR (€)</option>
                </select>
            `;
        }
        
        th.innerHTML = `
            <div style="display:flex; flex-direction:column; gap:6px; margin-right:10px;">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:5px;">
                    <div style="display:flex; align-items:center; gap:4px; flex:1;">
                        <span class="field-drag-handle" style="cursor:grab; font-size:12px; color:var(--text-light); user-select:none; padding-right:2px;" title="${currentLang==='ja'?'ドラッグして列順を移動':'Drag to reorder column'}">⋮⋮</span>
                        <input type="checkbox" class="axis-header-cb" data-axis-id="${axis.id}" title="${currentLang === 'ja' ? 'フィールドを選択' : 'Select Field'}" style="width: 16px; height: 16px; cursor: pointer;">
                        <input type="text" value="${escapeHtml(axis.name)}" style="font-weight:bold; flex:1; min-width:0;" onchange="updateAxisName('${axis.id}', this.value)">
                    </div>
                </div>
                <div style="display:flex; gap:6px; align-items:center;">
                    <select onchange="changeAxisType('${axis.id}', this.value)" style="flex:1; padding:4px 6px; font-size:12px; border-radius:3px; background:var(--bg); border:1px solid #cbd5e1; color:var(--text); outline:none; cursor:pointer;">
                        <option value="select" ${axType==='select'?'selected':''}>${t('type_select')}</option>
                        <option value="number" ${axType==='number'?'selected':''}>${t('type_number')}</option>
                        <option value="currency" ${axType==='currency'?'selected':''}>${t('type_currency')}</option>
                        <option value="date_period" ${axType==='date_period'?'selected':''}>${t('type_date_period')}</option>
                    </select>
                    ${currencySelectorHtml}
                </div>
                ${intervalInputHtml}
            </div>
            <div class="resizer"></div>
        `;

        // Column drag-and-drop listeners
        th.addEventListener('dragstart', (e) => {
            e.dataTransfer.setData("text/plain", axis.id);
            th.classList.add('dragging');
        });
        th.addEventListener('dragend', () => {
            th.classList.remove('dragging');
            th.classList.remove('field-drag-over');
        });
        th.addEventListener('dragover', (e) => {
            e.preventDefault();
            th.classList.add('field-drag-over');
        });
        th.addEventListener('dragleave', () => {
            th.classList.remove('field-drag-over');
        });
        th.addEventListener('drop', (e) => {
            e.preventDefault();
            th.classList.remove('field-drag-over');
            const srcId = e.dataTransfer.getData("text/plain");
            const tgtId = axis.id;
            if (srcId && srcId !== tgtId) {
                captureUndoSnapshot();
                const srcIdx = axesMaster.findIndex(a => a.id === srcId);
                const tgtIdx = axesMaster.findIndex(a => a.id === tgtId);
                if (srcIdx > -1 && tgtIdx > -1) {
                    const [dragged] = axesMaster.splice(srcIdx, 1);
                    axesMaster.splice(tgtIdx, 0, dragged);
                    updateAllViews();
                }
            }
        });

        trHead.appendChild(th);
    });
    
    thead.innerHTML = ""; 
    thead.appendChild(trHead);
    
    let trBody = document.createElement("tr");
    axesMaster.forEach(axis => {
        let td = document.createElement("td");
        if (axis.id === newlyAddedAxisId) {
            td.dataset.newlyAdded = "true";
        }
        td.style.verticalAlign = "top"; 
        
        const axType = getAxisType(axis);
        if (axType !== 'select') {
            let sizeToggleHtml = '';
            if (axType === 'number' || axType === 'currency') {
                const isEnabled = axis.sizeEnabled ? 'checked' : '';
                sizeToggleHtml = `
                    <div style="margin-top:8px; padding:8px 12px; background:rgba(99,102,241,0.06); border-radius:6px; border:1px solid rgba(99,102,241,0.15);">
                        <label style="display:flex; align-items:center; gap:6px; cursor:pointer; font-size:11px; font-weight:600; color:var(--text);">
                            <input type="checkbox" ${isEnabled} onchange="toggleSizeScaling('${axis.id}', this.checked)" style="width:15px; height:15px; cursor:pointer; accent-color:#6366f1;">
                            <span>🔷 ${t('size_scaling')}</span>
                        </label>
                        <div style="font-size:9px; color:var(--text-light); margin-top:4px; line-height:1.4;">${currentLang === 'ja' ? '値の大きさに応じてノードサイズが変化します (50%〜200%)' : 'Node size scales with value (50%-200%)'}</div>
                    </div>
                `;
            }
            td.innerHTML = `
                <div style="padding:24px 16px; text-align:center; color:var(--text-light); font-size:13px; font-weight:500; display:flex; flex-direction:column; align-items:center; gap:12px; height:100%; justify-content:center;">
                    <span style="font-size:28px; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.1));">📊</span>
                    <span style="line-height:1.5; color:var(--text-light);">${t('type_info_' + axType)}</span>
                    ${sizeToggleHtml}
                </div>
            `;
        } else {
            let itemsCont = document.createElement("div");
            itemsCont.className = "master-col-list";
            
            let orderIdx = 1;
            axis.items.forEach((item, idx) => {
                const isFree = axis.freeItems && axis.freeItems.indexOf(item) !== -1;
                const numStr = isFree ? "🆓" : `${orderIdx++}.`;

                const customCol = (axis.customColors && axis.customColors[item]) ? axis.customColors[item] : axis.colorScale(item);
                const defaultShape = shapeList[idx % shapeList.length];
                const customShp = (axis.customShapes && axis.customShapes[item]) ? axis.customShapes[item] : defaultShape;
                const itemSizePct = (axis.customSizes && axis.customSizes[item] != null) ? axis.customSizes[item] : 100;
                
                let shapeSelectHtml = `<select class="item-shape-select" onchange="updateItemShape('${axis.id}', ${idx}, this.value)" style="padding:2px 4px; font-size:11px; border-radius:3px; border:1px solid #cbd5e1; background:var(--bg); color:var(--text); width:70px; cursor:pointer; outline:none; height:22px;">`;
                shapeList.forEach(sh => {
                    shapeSelectHtml += `<option value="${sh}" ${customShp===sh?'selected':''}>${t('shape_' + sh) || sh}</option>`;
                });
                shapeSelectHtml += `</select>`;

                const pill = document.createElement("div"); 
                pill.className = "master-item-pill";
                pill.draggable = true;
                pill.style.cssText = "display:flex; align-items:center; gap:4px; padding:6px 8px; margin-bottom:6px;";
                pill.innerHTML = `
                    <span class="drag-handle" style="cursor:move; color:#94a3b8; font-weight:bold;">≡</span>
                    <span class="item-index" style="font-size:11px; color:#94a3b8; min-width:18px;">${numStr}</span>
                    <input type="text" value="${escapeHtml(item)}" onchange="updateMasterItemName('${axis.id}', ${idx}, this.value)" style="flex:1; min-width:60px; font-size:13px; padding:2px 4px; border-radius:3px; border:1px solid #cbd5e1; background:var(--bg); color:var(--text);">
                    <div style="display:flex; align-items:center; gap:4px; flex-shrink:0;">
                        <input type="color" value="${customCol}" onchange="updateItemColor('${axis.id}', ${idx}, this.value)" style="width:20px; height:20px; border:none; padding:0; background:none; cursor:pointer; min-width:20px;" title="色を変更">
                        ${shapeSelectHtml}
                    </div>
                    <div style="display:flex; align-items:center; gap:2px; flex-shrink:0;" title="${t('item_size_title')}">
                        <input type="number" class="item-size-input" value="${itemSizePct}" min="10" max="500" step="10" onchange="updateItemSize('${axis.id}', ${idx}, this.value)" style="width:42px; padding:2px 3px; font-size:10px; border-radius:3px; border:1px solid #cbd5e1; background:var(--bg); color:var(--text); text-align:right;">
                        <span style="font-size:9px; color:#94a3b8;">%</span>
                    </div>
                    <input type="checkbox" class="master-item-cb" data-axis-id="${axis.id}" data-item-value="${escapeHtml(item)}" title="${currentLang === 'ja' ? '項目を選択' : 'Select Item'}" style="width: 16px; height: 16px; cursor: pointer; margin-left: 4px;">
                `;
                itemsCont.appendChild(pill);
            });
            
            const addBox = document.createElement("div"); 
            addBox.className = "add-master-item-box";
            addBox.innerHTML = `<input type="text" id="add-item-table-${axis.id}" placeholder="${t('new_item_ph')}"><button onclick="addMasterItem('${axis.id}', 'add-item-table-${axis.id}')">${t('btn_add')}</button>`;
            
            td.appendChild(itemsCont); 
            td.appendChild(addBox); 
        }
        trBody.appendChild(td);
    });
    tbody.innerHTML = ""; 
    tbody.appendChild(trBody);
    initTableResizing('#master-grid-table');
    
    if (newlyAddedAxisId) {
        const targetCell = trBody.querySelector('td[data-newly-added="true"]') || trHead.querySelector('th[data-newly-added="true"]');
        if (targetCell) {
            setTimeout(() => {
                const container = document.getElementById('field-list-table-scroll-container');
                if (container) {
                    const cellLeft = targetCell.getBoundingClientRect().left - container.getBoundingClientRect().left + container.scrollLeft;
                    const cellWidth = targetCell.offsetWidth;
                    const containerWidth = container.clientWidth;
                    if (cellLeft < container.scrollLeft || (cellLeft + cellWidth) > (container.scrollLeft + containerWidth)) {
                        container.scrollLeft = cellLeft - containerWidth + cellWidth + 20;
                    }
                }
            }, 50);
        }
        newlyAddedAxisId = null;
    }
}

function initTableResizing(selector) {
    const table = document.querySelector(selector);
    if (!table) return;
    const resizers = table.querySelectorAll('.resizer');
    resizers.forEach(resizer => {
        resizer.addEventListener('mousedown', function(e) {
            e.preventDefault();
            const th = resizer.parentElement;
            const startX = e.pageX;
            const startWidth = th.offsetWidth;
            const colId = th.getAttribute('data-col-id');
            
            resizer.classList.add('resizing');
            document.body.style.cursor = 'col-resize';
            
            function onMouseMove(e) {
                const width = startWidth + (e.pageX - startX);
                const finalWidth = Math.max(80, width);
                th.style.width = finalWidth + 'px';
                
                if (colId) {
                    tableColWidths[colId] = finalWidth + 'px';
                }
            }
            
            function onMouseUp() {
                resizer.classList.remove('resizing');
                document.body.style.cursor = '';
                document.removeEventListener('mousemove', onMouseMove);
                document.removeEventListener('mouseup', onMouseUp);
            }
            
            document.addEventListener('mousemove', onMouseMove);
            document.addEventListener('mouseup', onMouseUp);
        });
    });
}

function saveTaskTableChanges(silent = false, showErrors = !silent) {
    if(!silent) captureUndoSnapshot();
    const nameInputs = document.querySelectorAll('.task-name-input');
    if (nameInputs.length === 0) return {};

    const changedNodeIds = new Set();
    let idMap = {};
    const errors = [];
    const newNames = new Set();

    nameInputs.forEach(inp => {
        const oldId = inp.getAttribute('data-id');
        const newName = inp.value.trim();
        
        if (!newName) {
            errors.push(`タスク「${oldId}」の名前が空です`);
            return;
        }
        
        if (newName !== oldId) {
            if (newNames.has(newName)) {
                errors.push(`タスク名「${newName}」が重複しています`);
            } else if (rawNodes.some(n => n.id === newName)) {
                errors.push(`タスク名「${newName}」は既に存在します`);
            }
        }
        
        newNames.add(newName);
        idMap[oldId] = newName;
    });

    if (errors.length > 0) {
        if (showErrors) showNotification((currentLang === 'ja' ? '保存エラー:\n' : 'Save Error:\n') + errors.join('\n'), 'error', 5000);
        return null;
    }

    rawNodes.forEach(n => {
        if (idMap[n.id]) n.id = idMap[n.id];
    });
    
    rawLinks.forEach(l => {
        const s = typeof l.source === 'object' ? l.source.id : l.source;
        const t = typeof l.target === 'object' ? l.target.id : l.target;
        if (idMap[s]) l.source = idMap[s];
        if (idMap[t]) l.target = idMap[t];
    });

    // Sync nodePositions keys only in the active project's graphs
    const activeProjForPos = projects[activeProjectIdx];
    if (activeProjForPos && activeProjForPos.graphs) {
        activeProjForPos.graphs.forEach(g => {
            if (g.nodePositions) {
                const newPositions = {};
                Object.keys(g.nodePositions).forEach(oldKey => {
                    const newKey = idMap[oldKey] || oldKey;
                    newPositions[newKey] = g.nodePositions[oldKey];
                });
                g.nodePositions = newPositions;
            }
        });
    }
    if (selectedNodeId && idMap[selectedNodeId]) {
        selectedNodeId = idMap[selectedNodeId];
    }
    if (Array.isArray(selectedNodeIds) && selectedNodeIds.length > 0) {
        selectedNodeIds = selectedNodeIds.map(id => idMap[id] || id);
    }
    if (activeFilters && activeFilters.tasks instanceof Set) {
        activeFilters.tasks = new Set(Array.from(activeFilters.tasks).map(id => idMap[id] || id));
    }

    const selects = document.querySelectorAll('.task-axis-select');
    selects.forEach(sel => {
        const oldId = sel.getAttribute('data-id');
        const axId = sel.getAttribute('data-axis');
        const newId = idMap[oldId];
        const node = rawNodes.find(n => n.id === newId);
        if (node) {
            if (node.axesValues[axId] !== sel.value) {
                node.axesValues[axId] = sel.value;
                changedNodeIds.add(newId);
            }
            // Validate changes
            const axis = axesMaster.find(a => a.id === axId);
            if (axis) {
                const type = getAxisType(axis);
                const res = validateFieldValue(type, sel.value, axis);
                if (!res.error) {
                    if (node.validationErrors) {
                        delete node.validationErrors[axId];
                        if (Object.keys(node.validationErrors).length === 0) {
                            delete node.validationErrors;
                        }
                    }
                } else {
                    if (!node.validationErrors) node.validationErrors = {};
                    node.validationErrors[axId] = { value: sel.value, message: res.message };
                }
            }
        }
    });

    const numInputs = document.querySelectorAll('.task-axis-number');
    numInputs.forEach(inp => {
        const oldId = inp.getAttribute('data-id');
        const axId = inp.getAttribute('data-axis');
        const newId = idMap[oldId];
        const node = rawNodes.find(n => n.id === newId);
        if (node) {
            const val = inp.value !== '' ? Number(inp.value) : null;
            if (node.axesValues[axId] !== val) {
                node.axesValues[axId] = val;
                changedNodeIds.add(newId);
            }
            // Validate changes
            const axis = axesMaster.find(a => a.id === axId);
            if (axis) {
                const type = getAxisType(axis);
                const res = validateFieldValue(type, inp.value, axis);
                if (!res.error) {
                    if (node.validationErrors) {
                        delete node.validationErrors[axId];
                        if (Object.keys(node.validationErrors).length === 0) {
                            delete node.validationErrors;
                        }
                    }
                } else {
                    if (!node.validationErrors) node.validationErrors = {};
                    node.validationErrors[axId] = { value: inp.value, message: res.message };
                }
            }
        }
    });

    const dateEndInputs = document.querySelectorAll('.task-axis-date-end');
    dateEndInputs.forEach(inp => {
        const oldId = inp.getAttribute('data-id');
        const axId = inp.getAttribute('data-axis');
        const newId = idMap[oldId];
        const node = rawNodes.find(n => n.id === newId);
        if (node) {
            if (!node.axesValues[axId] || typeof node.axesValues[axId] !== 'object') {
                node.axesValues[axId] = { start: '', end: '' };
            }
            const oldEnd = node.axesValues[axId].end || '';
            const newEnd = inp.value || '';
            if (oldEnd !== newEnd) {
                node.axesValues[axId].end = newEnd;
                changedNodeIds.add(newId);
            }
        }
    });

    const dateStartInputs = document.querySelectorAll('.task-axis-date-start');
    dateStartInputs.forEach(inp => {
        const oldId = inp.getAttribute('data-id');
        const axId = inp.getAttribute('data-axis');
        const newId = idMap[oldId];
        const node = rawNodes.find(n => n.id === newId);
        if (node) {
            if (!node.axesValues[axId] || typeof node.axesValues[axId] !== 'object') {
                node.axesValues[axId] = { start: '', end: '' };
            }
            const oldStart = node.axesValues[axId].start || '';
            const newStart = inp.value || '';
            if (oldStart !== newStart) {
                node.axesValues[axId].start = newStart;
                changedNodeIds.add(newId);
            }
            // Validate changes (both start and end are updated)
            const axis = axesMaster.find(a => a.id === axId);
            if (axis) {
                const type = getAxisType(axis);
                const valObj = node.axesValues[axId];
                let valStr = '';
                if (valObj) {
                    if (valObj.start && valObj.end) {
                        valStr = `${valObj.start} ~ ${valObj.end}`;
                    } else if (valObj.end) {
                        valStr = valObj.end;
                    } else if (valObj.start) {
                        valStr = valObj.start;
                    }
                }
                const res = validateFieldValue(type, valStr, axis);
                if (!res.error) {
                    if (node.validationErrors) {
                        delete node.validationErrors[axId];
                        if (Object.keys(node.validationErrors).length === 0) {
                            delete node.validationErrors;
                        }
                    }
                } else {
                    if (!node.validationErrors) node.validationErrors = {};
                    node.validationErrors[axId] = { value: valStr, message: res.message };
                }
            }
        }
    });

    const memoInputs = document.querySelectorAll('.task-memo-input');
    memoInputs.forEach(inp => {
        const oldId = inp.getAttribute('data-id');
        const newId = idMap[oldId];
        const node = rawNodes.find(n => n.id === newId);
        if (node) node.memo = inp.value;
    });

    const sizeInputs = document.querySelectorAll('.task-size-input');
    sizeInputs.forEach(inp => {
        const oldId = inp.getAttribute('data-id');
        const newId = idMap[oldId];
        const node = rawNodes.find(n => n.id === newId);
        if (node) {
            const val = Math.max(10, Math.min(300, parseInt(inp.value) || 100));
            node.sizePercent = val;
        }
    });

    changedNodeIds.forEach(nId => {
        clearManualPosition(nId);
        const node = rawNodes.find(n => n.id === nId);
        if (node) {
            node.x = undefined;
            node.y = undefined;
        }
    });

    isDirty = true;

    if (!silent) {
        updateAllViews();
        showNotification(currentLang === 'ja' ? 'ノード一覧を保存しました' : 'Node list saved', 'success');
        window.closeNodeTableModal();
    }
    return idMap;
}
function addNewEmptyTaskFromTable() {
    if (!window.isPremiumUser && rawNodes.length >= 7) {
        showNotification(currentLang === 'ja' ? '無料版ではプロジェクト内のノード数は7個までに制限されています。' : 'Free Version is limited to 7 nodes per project.', 'warning');
        showPremiumModal();
        return;
    }
    captureUndoSnapshot();
    saveTaskTableChanges(true);
    let name = currentLang === 'ja' ? "新規ノード" : "New Node", c = 1; 
    while(rawNodes.some(n => n.id === name)) { 
        name = (currentLang === 'ja' ? "新規ノード" : "New Node") + ` ${c++}`; 
    }
    const axesValues = {}; 
    axesMaster.forEach(a => {
        const type = getAxisType(a);
        if (type === 'select') axesValues[a.id] = "未設定";
        else axesValues[a.id] = null;
    });
    rawNodes.push({ id: name, axesValues: axesValues }); 
    newlyAddedNodeId = name;
    updateAllViews();
}

function addNewNodeFromGraph() {
    if (!window.isPremiumUser && rawNodes.length >= 7) {
        showNotification(currentLang === 'ja' ? '無料版ではプロジェクト内のノード数は7個までに制限されています。' : 'Free Version is limited to 7 nodes per project.', 'warning');
        showPremiumModal();
        return;
    }
    captureUndoSnapshot();
    let name = currentLang === 'ja' ? "新規ノード" : "New Node", c = 1; 
    while(rawNodes.some(n => n.id === name)) { 
        name = (currentLang === 'ja' ? "新規ノード" : "New Node") + ` ${c++}`; 
    }
    const axesValues = {}; 
    axesMaster.forEach(a => {
        const type = getAxisType(a);
        if (type === 'select') axesValues[a.id] = "未設定";
        else axesValues[a.id] = null;
    });
    rawNodes.push({ id: name, axesValues: axesValues, x: 400, y: 300 }); 
    updateAllViews();
    selectNode(name);
}
window.addNewNodeFromGraph = addNewNodeFromGraph;


function addLinkInTable(s, t) {
    captureUndoSnapshot(); 
    rawLinks.push({ source: s, target: t, weight: 2 }); 
    updateAllViews(); 
}

function removeLinkInTable(s, t) {
    captureUndoSnapshot(); 
    const idMap = saveTaskTableChanges(true);
    if(idMap === null) return;
    const newS = idMap[s] || s;
    const newT = idMap[t] || t;
    rawLinks = rawLinks.filter(l => { 
        const ls = typeof l.source === 'object' ? l.source.id : l.source;
        const lt = typeof l.target === 'object' ? l.target.id : l.target;
        return !((ls === newS && lt === newT) || (ls === newT && lt === newS)); 
    }); 
    updateAllViews(); 
}

async function deleteTaskInTable(id) {
    if(await showConfirm(currentLang === 'ja' ? `このノードを削除しますか？` : `Delete this node?`)) { 
        captureUndoSnapshot(); 
        const idMap = saveTaskTableChanges(true);
        if(idMap === null) return;
        const newId = idMap[id] || id;
        rawNodes = rawNodes.filter(n => n.id !== newId);
        rawLinks = rawLinks.filter(l => {
            const ls = typeof l.source === 'object' ? l.source.id : l.source;
            const lt = typeof l.target === 'object' ? l.target.id : l.target;
            return ls !== newId && lt !== newId;
        });
        selectedNodeIds = selectedNodeIds.filter(sid => sid !== newId);
        if (selectedNodeId === newId) selectedNodeId = selectedNodeIds[0] || null;
        updateAllViews(); 
    } 
}

function updateAxisName(id, val) { 
    if(val.trim()) { 
        captureUndoSnapshot();
        axesMaster.find(a=>a.id===id).name=val.trim(); 
        updateAllViews(); 
    } 
}

async function deleteAxis(id) {
    if(await showConfirm(currentLang === 'ja' ? "フィールドを完全に削除しますか？\nタスクの属性データも消去されます。" : "Completely delete this field?\nTask attribute data for this field will also be erased.")) { 
        captureUndoSnapshot(); 
        axesMaster = axesMaster.filter(a=>a.id!==id); 
        rawNodes.forEach(n=>delete n.axesValues[id]); 
        updateAllViews(); 
    } 
}

function addNewAxis() {
    captureUndoSnapshot();
    if (!window.isPremiumUser && axesMaster.length >= 3) {
        showNotification(currentLang === 'ja' ? '無料版ではプロジェクト内のフィールド種類（軸定義）は3個までに制限されています。' : 'Free Version is limited to 3 custom fields per project.', 'warning');
        return;
    }
    const newId = "axis_"+(nextAxisId++);
    let name = currentLang === 'ja' ? "新規フィールド" : "New Field";
    let c = 1;
    while(axesMaster.some(a => a.name === name)) {
        name = (currentLang === 'ja' ? "新規フィールド" : "New Field") + ` ${c++}`;
    }
    axesMaster.push({ 
        id: newId, 
        name: name, 
        type: "select",
        items: [], 
        freeItems: [], 
        currency: "JPY",
        colorScale: d3.scaleOrdinal(palettes[paletteIdx++ % palettes.length]) 
    }); 
    newlyAddedAxisId = newId;
    updateAllViews();
}

function updateMasterItemName(aId, idx, val) {
    val = val.trim(); 
    if(!val) return;
    const axis = axesMaster.find(a => a.id === aId); 
    const oldVal = axis.items[idx];
    if(oldVal !== val) { 
        axis.items[idx] = val; 
        if (axis.customColors && axis.customColors[oldVal]) {
            axis.customColors[val] = axis.customColors[oldVal];
            delete axis.customColors[oldVal];
        }
        if (axis.customShapes && axis.customShapes[oldVal]) {
            axis.customShapes[val] = axis.customShapes[oldVal];
            delete axis.customShapes[oldVal];
        }
        rawNodes.forEach(n => { 
            if(n.axesValues[aId] === oldVal) n.axesValues[aId] = val; 
        }); 
        updateAllViews(); 
    }
}

async function deleteMasterItem(aId, idx) {
    if(await showConfirm(currentLang === 'ja' ? `項目を削除しますか？` : `Delete this item?`)) {
        captureUndoSnapshot();
        const axis = axesMaster.find(a => a.id === aId); 
        const delVal = axis.items.splice(idx, 1)[0];
        if (axis.customColors) delete axis.customColors[delVal];
        if (axis.customShapes) delete axis.customShapes[delVal];
        rawNodes.forEach(n => { 
            if(n.axesValues[aId] === delVal) n.axesValues[aId] = "未設定"; 
        }); 
        updateAllViews();
    }
}

function toggleSelectAllTasks(checked) {
    const checkboxes = document.querySelectorAll('.task-table-row-cb');
    checkboxes.forEach(cb => cb.checked = checked);
}

function updateSelectAllTasksState() {
    const selectAllCb = document.getElementById('task-table-select-all');
    if (!selectAllCb) return;
    const checkboxes = document.querySelectorAll('.task-table-row-cb');
    if (checkboxes.length === 0) {
        selectAllCb.checked = false;
        return;
    }
    const allChecked = Array.from(checkboxes).every(cb => cb.checked);
    selectAllCb.checked = allChecked;
}

async function deleteSelectedTasks() {
    const checkboxes = document.querySelectorAll('.task-table-row-cb:checked');
    if (checkboxes.length === 0) {
        showNotification(t('msg_no_nodes_selected'), "warning");
        return;
    }
    
    const selectedIds = Array.from(checkboxes).map(cb => cb.getAttribute('data-id'));
    const confirmMsg = t('confirm_delete_selected_nodes').replace('{0}', selectedIds.length);
    
    if (await showConfirm(confirmMsg)) {
        captureUndoSnapshot();
        const idMap = saveTaskTableChanges(true);
        const finalIds = idMap ? selectedIds.map(id => idMap[id] || id) : selectedIds;
        
        rawNodes = rawNodes.filter(n => !finalIds.includes(n.id));
        rawLinks = rawLinks.filter(l => {
            const ls = typeof l.source === 'object' ? l.source.id : l.source;
            const lt = typeof l.target === 'object' ? l.target.id : l.target;
            return !finalIds.includes(ls) && !finalIds.includes(lt);
        });
        
        if (selectedNodeId && finalIds.includes(selectedNodeId)) {
            resetForm();
        }
        if (selectedNodeIds && selectedNodeIds.length > 0) {
            selectedNodeIds = selectedNodeIds.filter(id => !finalIds.includes(id));
            if (selectedNodeIds.length <= 1) {
                hideBulkEditPanel();
            }
        }
        
        updateAllViews();
        showNotification(currentLang === 'ja' ? `${finalIds.length}個のノードを削除しました` : `Deleted ${finalIds.length} nodes`);
    }
}

async function deleteSelectedMaster() {
    const axisCbs = document.querySelectorAll('.axis-header-cb:checked');
    const itemCbs = document.querySelectorAll('.master-item-cb:checked');
    
    if (axisCbs.length === 0 && itemCbs.length === 0) {
        showNotification(t('msg_no_master_selected'), "warning");
        return;
    }
    
    const confirmMsg = t('confirm_delete_selected_master')
        .replace('{0}', axisCbs.length)
        .replace('{1}', itemCbs.length);
        
    if (await showConfirm(confirmMsg)) {
        captureUndoSnapshot();
        // 1. フィールドの削除処理
        if (axisCbs.length > 0) {
            const selectedAxisIds = Array.from(axisCbs).map(cb => cb.getAttribute('data-axis-id'));
            axesMaster = axesMaster.filter(a => !selectedAxisIds.includes(a.id));
            rawNodes.forEach(n => {
                selectedAxisIds.forEach(axId => {
                    delete n.axesValues[axId];
                });
            });
        }
        
        // 2. 選択肢の削除処理
        if (itemCbs.length > 0) {
            const itemsByAxis = {};
            itemCbs.forEach(cb => {
                const axisId = cb.getAttribute('data-axis-id');
                const itemVal = cb.getAttribute('data-item-value');
                if (!itemsByAxis[axisId]) {
                    itemsByAxis[axisId] = [];
                }
                itemsByAxis[axisId].push(itemVal);
            });
            
            for (const axisId in itemsByAxis) {
                const axis = axesMaster.find(a => a.id === axisId);
                if (!axis) continue;
                
                const delVals = itemsByAxis[axisId];
                axis.items = axis.items.filter(it => !delVals.includes(it));
                
                delVals.forEach(delVal => {
                    if (axis.customColors) delete axis.customColors[delVal];
                    if (axis.customShapes) delete axis.customShapes[delVal];
                    
                    rawNodes.forEach(n => {
                        if (n.axesValues[axisId] === delVal) {
                            n.axesValues[axisId] = "未設定";
                        }
                    });
                });
            }
        }
        
        updateAllViews();
        showNotification(currentLang === 'ja' ? "選択したフィールド項目を削除しました" : "Deleted selected field items");
    }
}

function duplicateSelectedTasks() {
    const checkboxes = document.querySelectorAll('.task-table-row-cb:checked');
    if (checkboxes.length === 0) {
        showNotification(currentLang === 'ja' ? "複製するノードを選択してください" : "Please select nodes to duplicate", "warning");
        return;
    }
    
    const selectedIds = Array.from(checkboxes).map(cb => cb.getAttribute('data-id'));
    if (!window.isPremiumUser && (rawNodes.length + selectedIds.length) > 7) {
        showNotification(currentLang === 'ja' ? '複製すると無料版のノード数上限（7個）を超えるため実行できません。' : 'Duplication exceeds the Free Version limit of 7 nodes.', 'warning');
        return;
    }
    
    captureUndoSnapshot();
    const idMap = saveTaskTableChanges(true);
    
    const finalIds = idMap ? selectedIds.map(id => idMap[id] || id) : selectedIds;
    
    let lastDuplicatedId = null;
    let duplicatedCount = 0;
    
    finalIds.forEach(id => {
        const original = rawNodes.find(n => n.id === id);
        if (!original) return;
        
        let baseCopyName = currentLang === 'ja' ? `${original.id} - コピー` : `${original.id} (Copy)`;
        let copyName = baseCopyName;
        let c = 1;
        while (rawNodes.some(n => n.id === copyName)) {
            copyName = `${baseCopyName} ${c++}`;
        }
        
        const copyAxesValues = {};
        if (original.axesValues) {
            Object.keys(original.axesValues).forEach(axId => {
                const val = original.axesValues[axId];
                copyAxesValues[axId] = (val && typeof val === 'object') ? { ...val } : val;
            });
        }
        
        const duplicate = {
            id: copyName,
            axesValues: copyAxesValues,
            sizePercent: original.sizePercent !== undefined ? original.sizePercent : 100,
            imageScale: original.imageScale !== undefined ? original.imageScale : 1.0,
            imageX: original.imageX !== undefined ? original.imageX : 0,
            imageY: original.imageY !== undefined ? original.imageY : 0,
            image: original.image !== undefined ? original.image : undefined,
            memo: original.memo !== undefined ? original.memo : undefined
        };
        
        if (original.x !== undefined && original.x !== null) duplicate.x = original.x + 30;
        if (original.y !== undefined && original.y !== null) duplicate.y = original.y + 30;
        if (original.fx !== undefined && original.fx !== null) duplicate.fx = original.fx + 30;
        if (original.fy !== undefined && original.fy !== null) duplicate.fy = original.fy + 30;
        if (original.manualX !== undefined && original.manualX !== null) duplicate.manualX = original.manualX + 30;
        if (original.manualY !== undefined && original.manualY !== null) duplicate.manualY = original.manualY + 30;
        
        rawNodes.push(duplicate);
        lastDuplicatedId = copyName;
        duplicatedCount++;
    });
    
    if (lastDuplicatedId) {
        newlyAddedNodeId = lastDuplicatedId;
    }
    
    updateAllViews();
    
    const successMsg = currentLang === 'ja' ? 
        `${duplicatedCount}個のノードを複製しました` : 
        `Duplicated ${duplicatedCount} nodes`;
    showNotification(successMsg);
}

function duplicateSelectedMaster() {
    const axisCbs = document.querySelectorAll('.axis-header-cb:checked');
    const itemCbs = document.querySelectorAll('.master-item-cb:checked');
    
    if (axisCbs.length === 0 && itemCbs.length === 0) {
        showNotification(currentLang === 'ja' ? "複製する項目を選択してください" : "Please select items to duplicate", "warning");
        return;
    }
    
    if (axisCbs.length > 0) {
        const selectedAxisIds = Array.from(axisCbs).map(cb => cb.getAttribute('data-axis-id'));
        if (!window.isPremiumUser && (axesMaster.length + selectedAxisIds.length) > 3) {
            showNotification(currentLang === 'ja' ? '複製すると無料版のフィールド種類の上限（3個）を超えるため実行できません。' : 'Duplication exceeds the Free Version limit of 3 custom fields.', 'warning');
            return;
        }
    }
    
    captureUndoSnapshot();
    
    let duplicatedFieldsCount = 0;
    if (axisCbs.length > 0) {
        const selectedAxisIds = Array.from(axisCbs).map(cb => cb.getAttribute('data-axis-id'));
        
        selectedAxisIds.forEach(axId => {
            const original = axesMaster.find(a => a.id === axId);
            if (!original) return;
            
            const newId = 'axis_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
            const copyName = currentLang === 'ja' ? `${original.name} - コピー` : `${original.name} (Copy)`;
            const duplicate = {
                id: newId,
                name: copyName,
                type: original.type,
                items: original.items ? [...original.items] : [],
                freeItems: original.freeItems ? [...original.freeItems] : [],
                customColors: original.customColors ? { ...original.customColors } : {},
                customShapes: original.customShapes ? { ...original.customShapes } : {},
                customSizes: original.customSizes ? { ...original.customSizes } : {},
                currency: original.currency,
                interval: original.interval,
                sizeEnabled: original.sizeEnabled
            };
            
            axesMaster.push(duplicate);
            newlyAddedAxisId = newId;
            duplicatedFieldsCount++;
            
            rawNodes.forEach(n => {
                if (n.axesValues && n.axesValues[axId] !== undefined) {
                    const val = n.axesValues[axId];
                    n.axesValues[newId] = (val && typeof val === 'object') ? { ...val } : val;
                }
            });
        });
    }
    
    let duplicatedItemsCount = 0;
    if (itemCbs.length > 0) {
        itemCbs.forEach(cb => {
            const axisId = cb.getAttribute('data-axis-id');
            const itemVal = cb.getAttribute('data-item-value');
            
            const axis = axesMaster.find(a => a.id === axisId);
            if (!axis) return;
            
            const copyVal = currentLang === 'ja' ? `${itemVal} - コピー` : `${itemVal} (Copy)`;
            if (!axis.items.includes(copyVal)) {
                if (!window.isPremiumUser && axis.items.length >= 5) {
                    showNotification(currentLang === 'ja' ? `フィールド「${axis.name}」の項目数が上限（5個）に達しているため、複製できません。` : `Cannot duplicate, field '${axis.name}' reached the limit of 5 items.`, 'warning');
                    return;
                }
                axis.items.push(copyVal);
                duplicatedItemsCount++;
                
                if (axis.customColors && axis.customColors[itemVal] !== undefined) {
                    axis.customColors[copyVal] = axis.customColors[itemVal];
                }
                if (axis.customShapes && axis.customShapes[itemVal] !== undefined) {
                    axis.customShapes[copyVal] = axis.customShapes[itemVal];
                }
                if (axis.customSizes && axis.customSizes[itemVal] !== undefined) {
                    axis.customSizes[copyVal] = axis.customSizes[itemVal];
                }
            }
        });
    }
    
    updateAllViews();
    
    let msg = "";
    if (currentLang === 'ja') {
        msg = `選択した項目を複製しました (フィールド: ${duplicatedFieldsCount}個, 選択肢: ${duplicatedItemsCount}個)`;
    } else {
        msg = `Duplicated selected items (Fields: ${duplicatedFieldsCount}, Options: ${duplicatedItemsCount})`;
    }
    showNotification(msg);
}

window.toggleSelectAllTasks = toggleSelectAllTasks;
window.updateSelectAllTasksState = updateSelectAllTasksState;
window.deleteSelectedTasks = deleteSelectedTasks;
window.deleteSelectedMaster = deleteSelectedMaster;
window.duplicateSelectedTasks = duplicateSelectedTasks;
window.duplicateSelectedMaster = duplicateSelectedMaster;


function addMasterItem(aId, inpId) {
    const val = document.getElementById(inpId).value.trim(); 
    if(!val) return;
    const axis = axesMaster.find(a => a.id === aId); 
    if (!window.isPremiumUser && axis.items.length >= 5) {
        showNotification(currentLang === 'ja' ? '無料版では各フィールド内の項目数は5個までに制限されています。' : 'Free Version is limited to 5 items per custom field.', 'warning');
        return;
    }
    if(axis.items.indexOf(val) !== -1) { 
        showNotification(t('msg_already_exists'), "warning"); 
        return; 
    }
    captureUndoSnapshot();
    axis.items.push(val); 
    document.getElementById(inpId).value = ""; 
    updateAllViews();
}

// ---- Missing UI functions ----


function updateUndoRedoButtons() {
    const btnUndo = document.getElementById('btn-undo');
    const btnRedo = document.getElementById('btn-redo');
    if (btnUndo) btnUndo.disabled = undoStack.length === 0;
    if (btnRedo) btnRedo.disabled = redoStack.length === 0;
}
function captureUndoSnapshot() {
    if (projects.length === 0) return;
    saveCurrentState();
    try {
        const snapshotStr = JSON.stringify(projects[activeProjectIdx]);
        if (undoStack.length === 0 || undoStack[undoStack.length - 1] !== snapshotStr) {
            undoStack.push(snapshotStr);
            if (undoStack.length > 50) undoStack.shift();
            redoStack = [];
            updateUndoRedoButtons();
            isDirty = true;
        }
    } catch (e) {
        console.error("Failed to capture undo snapshot:", e);
    }
}
window.undo = function() {
    if (undoStack.length === 0) return;
    saveCurrentState();
    redoStack.push(JSON.stringify(projects[activeProjectIdx]));
    projects[activeProjectIdx] = JSON.parse(undoStack.pop());
    loadProjectAndGraph(activeProjectIdx, projects[activeProjectIdx].activeGraphIdx || 0, true);
    updateUndoRedoButtons();
    isDirty = true;
};
window.redo = function() {
    if (redoStack.length === 0) return;
    saveCurrentState();
    undoStack.push(JSON.stringify(projects[activeProjectIdx]));
    projects[activeProjectIdx] = JSON.parse(redoStack.pop());
    loadProjectAndGraph(activeProjectIdx, projects[activeProjectIdx].activeGraphIdx || 0, true);
    updateUndoRedoButtons();
    isDirty = true;
};
document.addEventListener('keydown', e => {
    const key = (e.key || '').toLowerCase();
    const mod = e.ctrlKey || e.metaKey;
    const tag = e.target ? e.target.tagName : '';
    const isEditable = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target && e.target.isContentEditable);
    const hasOpenModal = !!document.querySelector('.modal-overlay.show');

    // Block browser default behavior for save/open/new keys inside WebView2
    if (mod && !e.altKey && (key === 's' || key === 'o' || key === 'n')) {
        e.preventDefault();
    }

    if (!isEditable) {
        if (mod && !e.altKey && key === 'z') {
            e.preventDefault();
            if (e.shiftKey) window.redo();
            else window.undo();
        }
        if (mod && !e.altKey && key === 'y') { e.preventDefault(); window.redo(); }
        if (mod && !e.altKey && key === 'f') {
            e.preventDefault();
            const searchInput = document.getElementById('graph-search-input');
            if (searchInput) {
                searchInput.focus();
                searchInput.select();
            }
        }
        if (!hasOpenModal && currentView === 'graph') {
            if (mod && !e.altKey && key === 'a') {
                e.preventDefault();
                if (rawNodes && rawNodes.length > 0) {
                    const visible = getFilteredNodes();
                    selectedNodeIds = visible.map(n => n.id);
                    selectedNodeId = selectedNodeIds[0] || null;
                    updateSelectionStyles();
                    if (selectedNodeIds.length === 1) {
                        selectNode(selectedNodeId);
                        hideBulkEditPanel();
                    } else if (selectedNodeIds.length > 1) {
                        const detailPanel = document.getElementById('node-detail-panel');
                        if (detailPanel) detailPanel.style.display = 'none';
                        updatePanelVisibilityState('node-detail-panel', false);
                        showBulkEditPanel();
                    }
                }
            }
            if (e.key === 'Delete' || e.key === 'Del') {
                e.preventDefault();
                if (selectedNodeIds && selectedNodeIds.length > 0) {
                    deleteBulkNodes();
                } else if (selectedNodeId) {
                    deleteCurrentTaskDetail();
                }
            }
        }
    }
});

function saveCurrentState() {
    if (projects.length === 0) return;
    const p = projects[activeProjectIdx];
    p.axesMaster = JSON.parse(JSON.stringify(axesMaster));
    p.rawNodes = rawNodes.map(n => {
        const rawVals = (n.axesValues && n.axesValues.rawAxesValues) ? n.axesValues.rawAxesValues : (n.axesValues || {});
        const copiedVals = JSON.parse(JSON.stringify(rawVals));
        const savedNode = {
            id: n.id,
            axesValues: copiedVals,
            memo: n.memo,
            image: n.image,
            sizePercent: n.sizePercent != null ? n.sizePercent : 100,
            imageScale: n.imageScale != null ? n.imageScale : 1.0,
            imageX: n.imageX != null ? n.imageX : 0,
            imageY: n.imageY != null ? n.imageY : 0,
            x: n.x,
            y: n.y,
            vx: n.vx,
            vy: n.vy,
            fx: n.fx,
            fy: n.fy,
            manualX: n.manualX,
            manualY: n.manualY
        };
        if (n.validationErrors && Object.keys(n.validationErrors).length > 0) {
            savedNode.validationErrors = JSON.parse(JSON.stringify(n.validationErrors));
        }
        return savedNode;
    });
    p.rawLinks = rawLinks.map(l => ({
        source: typeof l.source === 'object' ? l.source.id : l.source,
        target: typeof l.target === 'object' ? l.target.id : l.target,
        weight: l.weight || 2
    }));
    p.nextAxisId = nextAxisId;
    const sharedProjectAxes = JSON.parse(JSON.stringify(projectAxesMaster || []));
    const sharedNextProjAxisId = nextProjectAxisId || 1;
    projects.forEach(proj => {
        proj.projectAxesMaster = JSON.parse(JSON.stringify(sharedProjectAxes));
        proj.nextProjectAxisId = sharedNextProjAxisId;
    });
    p.projectAxesValues = p.projectAxesValues || {};
    p.memo = p.memo || '';
    // Save current graph selections & chart config
    if (p.graphs && p.graphs[p.activeGraphIdx]) {
        p.graphs[p.activeGraphIdx].selections = {...currentSelections};
        p.graphs[p.activeGraphIdx].customAxisPositions = JSON.parse(JSON.stringify(currentCustomAxisPositions));
        p.graphs[p.activeGraphIdx].activeFilters = serializeFilters(activeFilters);
        p.graphs[p.activeGraphIdx].viewType = currentView === 'chart' ? 'chart' : 'graph';
        const selType = document.getElementById("stats-chart-type");
        const selDir = document.getElementById("stats-chart-direction");
        const selGb = document.getElementById("stats-chart-groupby");
        const selMet = document.getElementById("stats-chart-metric");
        p.graphs[p.activeGraphIdx].chartConfig = {
            type: selType ? selType.value : 'bar',
            direction: selDir ? selDir.value : 'horizontal',
            groupBy: selGb ? selGb.value : '',
            metric: selMet ? selMet.value : ''
        };
    }
}

function loadProjectAndGraph(pIdx, gIdx, isHistoryAction = false) {
    if (!isHistoryAction) { undoStack = []; redoStack = []; updateUndoRedoButtons(); }
    if (pIdx < 0 || pIdx >= projects.length) return;
    activeProjectIdx = pIdx;
    const p = projects[pIdx];
    if (!p.graphs) p.graphs = [{ id: 1, name: 'グラフ 1', selections: {x:'none',y:'none',color:'none',shape:'none',labelPos:'bottom',group:'none'} }];
    if (gIdx < 0 || gIdx >= p.graphs.length) gIdx = 0;
    p.activeGraphIdx = gIdx;
    // Load shared project data
    axesMaster = JSON.parse(JSON.stringify(p.axesMaster || []));
    axesMaster.forEach((ax, i) => {
        if (!ax.type) ax.type = 'select';
        if (getAxisType(ax) === 'select' && !Array.isArray(ax.items)) ax.items = [];
        ax.colorScale = d3.scaleOrdinal(palettes[(paletteIdx + i) % palettes.length]);
        if (getAxisType(ax) === 'select') {
            ax.colorScale.domain([...(ax.items || []), '未設定']);
        }
    });
    rawNodes = (p.rawNodes || []).map(n => ({
        ...n,
        axesValues: JSON.parse(JSON.stringify((n.axesValues && n.axesValues.rawAxesValues) ? n.axesValues.rawAxesValues : (n.axesValues || {}))),
        x: n.x,
        y: n.y,
        vx: n.vx,
        vy: n.vy,
        fx: n.fx,
        fy: n.fy,
        manualX: n.manualX,
        manualY: n.manualY
    }));
    rawLinks = (p.rawLinks || []).map(l => ({...l}));
    nextAxisId = p.nextAxisId || 3;
    if (p.projectAxesMaster && p.projectAxesMaster.length > 0) {
        projectAxesMaster = JSON.parse(JSON.stringify(p.projectAxesMaster));
        nextProjectAxisId = p.nextProjectAxisId || (projectAxesMaster.length + 1);
    } else if (!projectAxesMaster || projectAxesMaster.length === 0) {
        const projWithFields = projects.find(proj => proj.projectAxesMaster && proj.projectAxesMaster.length > 0);
        if (projWithFields) {
            projectAxesMaster = JSON.parse(JSON.stringify(projWithFields.projectAxesMaster));
            nextProjectAxisId = projWithFields.nextProjectAxisId || (projectAxesMaster.length + 1);
        } else {
            projectAxesMaster = [];
            nextProjectAxisId = 1;
        }
    }
    // Load graph-specific selections
    const g = p.graphs[gIdx];
    currentSelections = g.selections ? {...g.selections} : {x:'none',y:'none',color:'none',shape:'none',labelPos:'bottom',group:'none'};
    currentCustomAxisPositions = g.customAxisPositions ? JSON.parse(JSON.stringify(g.customAxisPositions)) : {};
    selectedNodeId = null;
    selectedNodeIds = [];
    hideBulkEditPanel();
    const detailPanel = document.getElementById('node-detail-panel');
    if (detailPanel) detailPanel.style.display = 'none';
    updatePanelVisibilityState('node-detail-panel', false);
    activeFilters = g.activeFilters ? deserializeFilters(g.activeFilters) : { tasks: null, axes: {} };
    renderProjectTabs();

    // Restore saved chart configuration if present
    if (g.chartConfig) {
        initStatsChartControls();
        const selType = document.getElementById("stats-chart-type");
        const selDir = document.getElementById("stats-chart-direction");
        const selGb = document.getElementById("stats-chart-groupby");
        const selMet = document.getElementById("stats-chart-metric");
        if (selType && g.chartConfig.type) selType.value = g.chartConfig.type;
        if (selDir && g.chartConfig.direction) selDir.value = g.chartConfig.direction;
        if (selGb && g.chartConfig.groupBy && [...selGb.options].some(o => o.value === g.chartConfig.groupBy)) selGb.value = g.chartConfig.groupBy;
        if (selMet && g.chartConfig.metric && [...selMet.options].some(o => o.value === g.chartConfig.metric)) selMet.value = g.chartConfig.metric;
    }

    // Restore saved view type (chart or graph)
    const savedView = g.viewType || 'graph';
    switchView(savedView);
    if (typeof syncDocumentStatusUI === 'function') {
        syncDocumentStatusUI(true);
    }
}

function createProject() {
    saveCurrentState();
    const pid = nextProjectId++;
    const gid = nextGraphId++;
    projects.push({
        id: pid, name: 'Project ' + pid,
        memo: '',
        projectAxesValues: {},
        projectAxesMaster: [],
        nextProjectAxisId: 1,
        axesMaster: [{ id: 'ax1', name: 'Status', type: 'select', items: ['To Do','In Progress','Done'], freeItems: [] }],
        rawNodes: [], rawLinks: [], nextAxisId: 2,
        graphs: [{ id: gid, name: 'Graph 1', selections: {x:'none',y:'none',color:'none',shape:'none',labelPos:'bottom',group:'none'} }],
        activeGraphIdx: 0
    });
    loadProjectAndGraph(projects.length - 1, 0);
    renderProjectListTable();
    showNotification(currentLang === 'ja' ? '新しいプロジェクトを作成しました' : 'Created a new project', 'success');
}
window.createProject = createProject;

function createGraph(pIdx) {
    saveCurrentState();
    const p = projects[pIdx];
    const gid = nextGraphId++;
    // Copy current graph selections as a starting point for the new graph
    const currentG = p.graphs[p.activeGraphIdx];
    const newSel = currentG ? {...currentG.selections} : {x:'none',y:'none',color:'none',shape:'none',labelPos:'bottom',group:'none'};
    const newViewType = currentG ? (currentG.viewType || 'graph') : 'graph';
    p.graphs.push({ id: gid, name: 'Graph ' + (p.graphs.length + 1), selections: newSel, viewType: newViewType });
    loadProjectAndGraph(pIdx, p.graphs.length - 1);
    showNotification(currentLang === 'ja' ? '新しいグラフタブを追加しました' : 'Created a new graph tab', 'success');
}
window.createGraph = createGraph;

function switchGraph(pIdx, gIdx) {
    saveCurrentState();
    loadProjectAndGraph(pIdx, gIdx);
}
window.switchGraph = switchGraph;

async function deleteGraph(pIdx, gIdx) {
    const p = projects[pIdx];
    if (p.graphs.length <= 1) { showNotification(currentLang === 'ja' ? '最後のグラフは削除できません' : 'Cannot delete the last graph tab', 'warning'); return; }
    if (!await showConfirm(currentLang === 'ja' ? 'このグラフタブを削除しますか？' : 'Delete this graph tab?')) return;
    saveCurrentState();
    p.graphs.splice(gIdx, 1);
    if (gIdx < p.activeGraphIdx) p.activeGraphIdx--;
    if (p.activeGraphIdx >= p.graphs.length) p.activeGraphIdx = p.graphs.length - 1;
    isDirty = true;
    loadProjectAndGraph(pIdx, p.activeGraphIdx);
}
window.deleteGraph = deleteGraph;

async function deleteProject(pIdx) {
    if (projects.length <= 1) { showNotification(currentLang === 'ja' ? '最後のプロジェクトは削除できません' : 'Cannot delete the last project', 'warning'); return; }
    if (!await showConfirm(currentLang === 'ja' ? 'このプロジェクトとその全グラフを削除しますか？' : 'Delete this project and all its graphs?')) return;
    saveCurrentState();
    projects.splice(pIdx, 1);
    if (pIdx < activeProjectIdx) activeProjectIdx--;
    if (activeProjectIdx >= projects.length) activeProjectIdx = projects.length - 1;
    isDirty = true;
    loadProjectAndGraph(activeProjectIdx, 0);
}
window.deleteProject = deleteProject;

function renameProject(pIdx) {
    const label = currentLang === 'ja' ? 'プロジェクト名を入力:' : 'Enter project name:';
    const name = prompt(label, projects[pIdx].name);
    if (name && name.trim()) {
        projects[pIdx].name = name.trim();
        isDirty = true;
        renderProjectTabs();
        syncDocumentStatusUI(true);
    }
}
window.renameProject = renameProject;

function renameGraph(pIdx, gIdx) {
    const label = currentLang === 'ja' ? 'グラフ名を入力:' : 'Enter graph name:';
    const name = prompt(label, projects[pIdx].graphs[gIdx].name);
    if (name && name.trim()) {
        projects[pIdx].graphs[gIdx].name = name.trim();
        isDirty = true;
        renderProjectTabs();
        syncDocumentStatusUI(true);
    }
}
window.renameGraph = renameGraph;

function renderProjectTabs() {
    const projCont = document.getElementById('project-tabs-container');
    const graphCont = document.getElementById('graph-tabs-container');
    if (!projCont || !graphCont) return;

    projCont.innerHTML = '';
    graphCont.innerHTML = '';

    // === UPPER ROW: Projects selection and management ===
    // 📁 Manage Projects button at the very left
    const mgmtP = document.createElement('button');
    mgmtP.className = 'project-tab-add';
    mgmtP.style.cssText = 'padding:6px 12px; margin-right:6px; font-size:12px; font-weight:bold; background: var(--primary); color: white; border: none; border-radius: 6px 6px 0 0; display:flex; align-items:center; gap:4px; transition:0.2s; cursor:pointer;';
    mgmtP.setAttribute('data-i18n', 'btn_project_mgmt');
    mgmtP.innerHTML = t('btn_project_mgmt');
    mgmtP.onclick = () => openProjectManagerModal();
    mgmtP.onmouseover = () => { mgmtP.style.opacity = '0.9'; };
    mgmtP.onmouseout = () => { mgmtP.style.opacity = '1.0'; };
    projCont.appendChild(mgmtP);

    // Render each Project as a simple tab on the Upper Row
    projects.forEach((p, pi) => {
        const isActiveProject = (pi === activeProjectIdx);
        
        const projLabel = document.createElement('div');
        projLabel.className = 'project-tab proj-label' + (isActiveProject ? ' active' : '');
        projLabel.style.cssText = 'padding:6px 12px; font-size:12px; font-weight:bold; cursor:pointer; display:flex; align-items:center; gap:4px; border-radius:6px 6px 0 0; user-select:none; margin-right:2px;';
        
        // Drag and Drop
        projLabel.draggable = true;
        projLabel.addEventListener('dragstart', (e) => {
            e.dataTransfer.setData('text/plain', JSON.stringify({ type: 'project', index: pi }));
            projLabel.style.opacity = '0.5';
        });
        projLabel.addEventListener('dragend', () => {
            projLabel.style.opacity = '1.0';
        });
        projLabel.addEventListener('dragover', (e) => {
            e.preventDefault();
        });
        projLabel.addEventListener('drop', (e) => {
            e.preventDefault();
            try {
                const data = JSON.parse(e.dataTransfer.getData('text/plain'));
                if (data && data.type === 'project' && data.index !== pi) {
                    const fromIdx = data.index;
                    const toIdx = pi;
                    
                    const targetProj = projects[fromIdx];
                    projects.splice(fromIdx, 1);
                    projects.splice(toIdx, 0, targetProj);
                    
                    if (activeProjectIdx === fromIdx) {
                        activeProjectIdx = toIdx;
                    } else if (activeProjectIdx > fromIdx && activeProjectIdx <= toIdx) {
                        activeProjectIdx--;
                    } else if (activeProjectIdx < fromIdx && activeProjectIdx >= toIdx) {
                        activeProjectIdx++;
                    }
                    
                    saveCurrentState();
                    renderProjectTabs();
                }
            } catch (err) {}
        });

        if (isActiveProject) {
            projLabel.innerHTML = `<span style="font-size:13px">📁</span><span ondblclick="renameProject(${pi})">${escapeHtml(p.name)}</span><span class="project-settings-trigger" style="margin-left:6px; cursor:pointer; font-size:12px; transition:0.2s; opacity:0.6;" onmouseover="this.style.opacity='1'" onmouseout="this.style.opacity='0.6'" onclick="event.stopPropagation(); openProjectSettingsModal(${pi})">☰</span>`;
        } else {
            projLabel.innerHTML = `<span style="font-size:13px">📁</span><span ondblclick="renameProject(${pi})">${escapeHtml(p.name)}</span>`;
        }
        
        if (projects.length > 1) {
            const delP = document.createElement('button');
            delP.className = 'project-tab-menu-btn';
            delP.textContent = '×'; delP.title = 'プロジェクト削除';
            delP.onclick = (e) => { e.stopPropagation(); deleteProject(pi); };
            projLabel.appendChild(delP);
        }
        
        projLabel.onclick = (e) => { 
            if(e.target.tagName !== 'BUTTON' && !isActiveProject && !e.target.classList.contains('project-settings-trigger')) {
                switchGraph(pi, p.activeGraphIdx || 0); 
            }
        };
        projCont.appendChild(projLabel);
    });

    // + New Project button placed at the right end of project tabs (simplified to '+' representation)
    const addP = document.createElement('button');
    addP.className = 'project-tab-add';
    addP.style.cssText = 'padding:4px 8px; font-size:14px; min-width:auto; margin-left:4px;';
    addP.textContent = '+';
    addP.title = t('btn_new_project');
    addP.onclick = () => createProject();
    projCont.appendChild(addP);

    // === LOWER ROW: Active Project's Graphs ===
    if (projects.length > 0) {
        const p = projects[activeProjectIdx];
        
        // Render graph tabs for the active project
        (p.graphs || []).forEach((g, gi) => {
            const isActive = gi === (p.activeGraphIdx || 0);
            const tab = document.createElement('div');
            tab.className = 'project-tab' + (isActive ? ' active' : '');
            tab.style.cssText = 'padding:4px 10px; font-size:11px;';
            tab.innerHTML = `<span ondblclick="renameGraph(${activeProjectIdx},${gi})">${escapeHtml(g.name)}</span>`;
            
            // Drag and Drop
            tab.draggable = true;
            tab.addEventListener('dragstart', (e) => {
                e.dataTransfer.setData('text/plain', JSON.stringify({ type: 'graph', index: gi }));
                tab.style.opacity = '0.5';
            });
            tab.addEventListener('dragend', () => {
                tab.style.opacity = '1.0';
            });
            tab.addEventListener('dragover', (e) => {
                e.preventDefault();
            });
            tab.addEventListener('drop', (e) => {
                e.preventDefault();
                try {
                    const data = JSON.parse(e.dataTransfer.getData('text/plain'));
                    if (data && data.type === 'graph' && data.index !== gi) {
                        const fromIdx = data.index;
                        const toIdx = gi;
                        
                        const targetGraph = p.graphs[fromIdx];
                        p.graphs.splice(fromIdx, 1);
                        p.graphs.splice(toIdx, 0, targetGraph);
                        
                        if (p.activeGraphIdx === fromIdx) {
                            p.activeGraphIdx = toIdx;
                        } else if (p.activeGraphIdx > fromIdx && p.activeGraphIdx <= toIdx) {
                            p.activeGraphIdx--;
                        } else if (p.activeGraphIdx < fromIdx && p.activeGraphIdx >= toIdx) {
                            p.activeGraphIdx++;
                        }
                        
                        saveCurrentState();
                        renderProjectTabs();
                    }
                } catch (err) {}
            });

            tab.onclick = (e) => { if(e.target.tagName !== 'BUTTON') switchGraph(activeProjectIdx, gi); };
            
            if (p.graphs.length > 1) {
                const closeBtn = document.createElement('button');
                closeBtn.className = 'project-tab-menu-btn';
                closeBtn.textContent = '×'; closeBtn.title = t('title_delete_graph');
                closeBtn.onclick = (e) => { e.stopPropagation(); deleteGraph(activeProjectIdx, gi); };
                tab.appendChild(closeBtn);
            }
            graphCont.appendChild(tab);
        });

        // + button to add a new graph inside the active project
        const addG = document.createElement('button');
        addG.className = 'project-tab-add';
        addG.style.cssText = 'padding:2px 8px; font-size:12px; min-width:auto; margin-left: 2px;';
        addG.textContent = '+'; addG.title = t('title_new_graph');
        addG.onclick = () => createGraph(activeProjectIdx);
        graphCont.appendChild(addG);
    }
    if (typeof syncDocumentStatusUI === 'function') {
        syncDocumentStatusUI(true);
    }
}

function changeAxisType(axId, newType) {
    captureUndoSnapshot();
    const ax = axesMaster.find(a => a.id === axId);
    if (!ax) return;
    ax.type = newType;
    if (newType === 'select' && !Array.isArray(ax.items)) {
        ax.items = [];
    }
    if (activeFilters && activeFilters.axes && activeFilters.axes[axId]) {
        delete activeFilters.axes[axId];
    }
    if (currentCustomAxisPositions && currentCustomAxisPositions[axId]) {
        delete currentCustomAxisPositions[axId];
    }
    // Reset node values & stale validation errors when type changes
    rawNodes.forEach(n => {
        if (newType === 'select') {
            n.axesValues[axId] = '未設定';
        } else {
            n.axesValues[axId] = null;
        }
        if (n.validationErrors && n.validationErrors[axId]) {
            delete n.validationErrors[axId];
            if (Object.keys(n.validationErrors).length === 0) delete n.validationErrors;
        }
    });
    updateAllViews();
}
window.changeAxisType = changeAxisType;

function changeAxisCurrency(axId, currency) {
    const ax = axesMaster.find(a => a.id === axId);
    if (ax) {
        captureUndoSnapshot();
        ax.currency = currency;
        updateAllViews();
    }
}
window.changeAxisCurrency = changeAxisCurrency;

function changeAxisInterval(axId, intervalStr) {
    const ax = axesMaster.find(a => a.id === axId);
    if (ax) {
        captureUndoSnapshot();
        const val = parseFloat(intervalStr);
        ax.interval = isNaN(val) || val <= 0 ? null : val;
        updateAllViews();
    }
}
window.changeAxisInterval = changeAxisInterval;

// ---- Export/Import ----

function showExportFormatDialog() {
    let svg;
    if (typeof currentView !== 'undefined' && currentView === 'chart') {
        svg = document.querySelector('#main-stats-chart-drawing-area svg');
    } else {
        svg = document.querySelector('#graph-container > svg');
    }
    if(!svg) { showNotification('グラフがありません','warning'); return; }

    const overlay = document.createElement('div');
    overlay.style.position = 'fixed';
    overlay.style.top = '0'; overlay.style.left = '0';
    overlay.style.width = '100%'; overlay.style.height = '100%';
    overlay.style.backgroundColor = 'rgba(0,0,0,0.5)';
    overlay.style.zIndex = '9999';
    overlay.style.display = 'flex';
    overlay.style.alignItems = 'center'; overlay.style.justifyContent = 'center';
    
    const dialog = document.createElement('div');
    dialog.style.backgroundColor = 'var(--panel-bg, #ffffff)';
    dialog.style.border = '1px solid var(--sidebar-border, #cbd5e1)';
    dialog.style.padding = '20px';
    dialog.style.borderRadius = '8px';
    dialog.style.boxShadow = '0 4px 6px rgba(0,0,0,0.1)';
    dialog.style.textAlign = 'center';
    
    const title = document.createElement('h3');
    title.innerText = t('export_title');
    title.style.color = 'var(--text, #1e293b)';
    title.style.marginTop = '0';
    title.style.marginBottom = '20px';
    
    const btnPng = document.createElement('button');
    btnPng.innerText = t('export_png');
    btnPng.style.marginRight = '10px';
    btnPng.style.padding = '8px 16px';
    btnPng.style.cursor = 'pointer';
    btnPng.className = 'btn-primary';
    
    const btnSvg = document.createElement('button');
    btnSvg.innerText = t('export_svg');
    btnSvg.style.padding = '8px 16px';
    btnSvg.style.cursor = 'pointer';
    btnSvg.className = 'btn-primary';
    
    const btnCancel = document.createElement('button');
    btnCancel.innerText = t('export_cancel');
    btnCancel.style.marginTop = '15px';
    btnCancel.style.display = 'block';
    btnCancel.style.width = '100%';
    btnCancel.style.padding = '8px 16px';
    btnCancel.style.cursor = 'pointer';
    btnCancel.className = 'btn-secondary';
    
    const closeDialog = () => document.body.removeChild(overlay);
    btnCancel.onclick = closeDialog;
    btnSvg.onclick = () => { closeDialog(); exportAsSVG(svg); };
    btnPng.onclick = () => { closeDialog(); exportAsPNG(svg); };
    
    dialog.appendChild(title);
    dialog.appendChild(btnPng);
    dialog.appendChild(btnSvg);
    dialog.appendChild(btnCancel);
    overlay.appendChild(dialog);
    document.body.appendChild(overlay);
}

function getExportFileName() {
    const p = projects[activeProjectIdx];
    const g = p ? p.graphs[p.activeGraphIdx] : null;
    let pName = p ? p.name.replace(/[^a-zA-Z0-9ー-龠ぁ-んァ-ヶ_]/g, '') : 'Project';
    let gName = g ? g.name.replace(/[^a-zA-Z0-9ー-龠ぁ-んァ-ヶ_]/g, '') : 'Graph';
    if (!pName) pName = 'Project';
    if (!gName) gName = 'Graph';
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    const hh = String(now.getHours()).padStart(2, '0');
    const min = String(now.getMinutes()).padStart(2, '0');
    const ss = String(now.getSeconds()).padStart(2, '0');
    return `${pName}_${gName}_${yyyy}${mm}${dd}_${hh}${min}${ss}`;
}

function cleanSvgForExport(originalSvg) {
    // 1. Clone the SVG
    const clone = originalSvg.cloneNode(true);
    
    // 2. Remove unnecessary editing elements from the cloned SVG
    const selectors = [
        '.connect-handle',
        '.link-delete-btn',
        '.gantt-resize-handle',
        '.temp-line',
        '.interactive-link-temp-line',
        '.marquee-select-rect',
        '.ghost-frame',
        '.drag-lane-highlight-rect',
        '.drag-value-badge-group'
    ];
    if (typeof currentView === 'undefined' || currentView !== 'chart') {
        selectors.push('.grid');
    }
    selectors.forEach(selector => {
        clone.querySelectorAll(selector).forEach(el => el.remove());
    });
    
    // 3. Set up explicit color maps based on the current active theme
    const isDark = typeof currentTheme !== 'undefined' && currentTheme === 'dark';
    const colors = isDark ? {
        bg: '#0d1117',
        nodeLabel: '#e6edf3',
        axisTitle: '#8b949e',
        axisLabel: '#6e7681',
        axisLine: '#30363d',
        ganttTimelineTick: '#30363d',
        ganttTimelineLabel: '#6e7681',
        ganttHeaderLabel: '#8b949e',
        ganttBarLabel: '#ffffff',
        link: '#484f58',
        groupLabel: '#e6edf3'
    } : {
        bg: '#ffffff',
        nodeLabel: '#1e293b',
        axisTitle: '#475569',
        axisLabel: '#94a3b8',
        axisLine: '#e2e8f0',
        ganttTimelineTick: '#e2e8f0',
        ganttTimelineLabel: '#94a3b8',
        ganttHeaderLabel: '#475569',
        ganttBarLabel: '#ffffff',
        link: '#cbd5e1',
        groupLabel: '#1e293b'
    };

    // 4. Resolve CSS variables and force explicit export colors so standalone SVG/PNG never loses styles
    const rootStyle = getComputedStyle(document.documentElement);
    const resolveCssVar = (val) => {
        if (!val || typeof val !== 'string' || !val.includes('var(')) return val;
        return val.replace(/var\(\s*(--[^,\s)]+)(?:\s*,\s*([^)]+))?\s*\)/g, (_, name, fallback) => {
            const resolved = rootStyle.getPropertyValue(name).trim();
            return resolved || (fallback ? fallback.trim() : '#6366f1');
        });
    };

    clone.querySelectorAll('*').forEach(el => {
        const tagName = el.tagName.toLowerCase();

        // Resolve CSS var() inside attributes & inline styles
        ['fill', 'stroke', 'color'].forEach(attr => {
            const av = el.getAttribute(attr);
            if (av && av.includes('var(')) el.setAttribute(attr, resolveCssVar(av));
            if (el.style && el.style[attr] && el.style[attr].includes('var(')) {
                el.style[attr] = resolveCssVar(el.style[attr]);
            }
        });

        // Fix D3 axis domain/tick lines using currentColor in standalone SVG (especially Dark Mode)
        if ((tagName === 'path' && el.classList.contains('domain')) ||
            (tagName === 'line' && el.parentElement && el.parentElement.classList.contains('tick'))) {
            if (!el.getAttribute('stroke') || el.getAttribute('stroke') === 'currentColor') {
                el.setAttribute('stroke', colors.axisLine);
            }
        }
        
        // Match specific classes and force colors
        if (el.classList.contains('node-label')) {
            el.style.fill = colors.nodeLabel;
        } else if (el.classList.contains('axis-title')) {
            el.style.fill = colors.axisTitle;
        } else if (el.classList.contains('axis-label')) {
            el.style.fill = colors.axisLabel;
        } else if (el.classList.contains('axis-line')) {
            el.style.stroke = colors.axisLine;
        } else if (el.classList.contains('gantt-timeline-tick')) {
            el.style.stroke = colors.ganttTimelineTick;
        } else if (el.classList.contains('gantt-timeline-label')) {
            el.style.fill = colors.ganttTimelineLabel;
        } else if (el.classList.contains('gantt-header-label')) {
            el.style.fill = colors.ganttHeaderLabel;
        } else if (el.classList.contains('gantt-bar-label')) {
            el.style.fill = colors.ganttBarLabel;
        } else if (el.classList.contains('link')) {
            el.style.stroke = colors.link;
        } else if (tagName === 'text') {
            const explicitFill = el.getAttribute('fill') || el.style.fill;
            if (!explicitFill || explicitFill === 'currentColor') {
                el.style.fill = isDark ? '#e6edf3' : '#1f2937';
            }
        }
    });

    // 5. If exporting a Pie/Donut chart with sibling HTML legend, append legend into SVG so it isn't lost
    if (typeof currentView !== 'undefined' && currentView === 'chart') {
        const legendItems = document.querySelectorAll('#main-stats-chart-drawing-area [id^="stats-pie-legend-item-"]');
        if (legendItems.length > 0) {
            const origW = parseFloat(clone.getAttribute('width')) || originalSvg.getBoundingClientRect().width || 450;
            const origH = parseFloat(clone.getAttribute('height')) || originalSvg.getBoundingClientRect().height || 450;
            const legendW = 260;
            const newW = origW + legendW + 24;
            const newH = Math.max(origH, legendItems.length * 24 + 40);
            clone.setAttribute('width', String(newW));
            clone.setAttribute('height', String(newH));
            clone.setAttribute('viewBox', `0 0 ${newW} ${newH}`);

            const legendG = document.createElementNS('http://www.w3.org/2000/svg', 'g');
            legendG.setAttribute('transform', `translate(${origW + 16}, 24)`);
            legendItems.forEach((itemEl, idx) => {
                const swatch = itemEl.children[0];
                const lbl = itemEl.children[1];
                const val = itemEl.children[2];
                const rowG = document.createElementNS('http://www.w3.org/2000/svg', 'g');
                rowG.setAttribute('transform', `translate(0, ${idx * 24})`);

                const rectEl = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
                rectEl.setAttribute('width', '12');
                rectEl.setAttribute('height', '12');
                rectEl.setAttribute('rx', '3');
                rectEl.setAttribute('fill', swatch ? (swatch.style.backgroundColor || '#6366f1') : '#6366f1');
                rowG.appendChild(rectEl);

                const txtEl = document.createElementNS('http://www.w3.org/2000/svg', 'text');
                txtEl.setAttribute('x', '18');
                txtEl.setAttribute('y', '10');
                txtEl.setAttribute('font-size', '12');
                txtEl.setAttribute('font-family', 'Inter, Segoe UI, sans-serif');
                txtEl.setAttribute('fill', isDark ? '#e6edf3' : '#1e293b');
                const labelTxt = lbl ? lbl.textContent : '';
                const valTxt = val ? val.textContent : '';
                txtEl.textContent = `${labelTxt}  ${valTxt}`;
                rowG.appendChild(txtEl);
                legendG.appendChild(rowG);
            });
            clone.appendChild(legendG);
        }
    }

    // 6. Insert background color rect to the cloned SVG to ensure contrast
    const bgRect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    bgRect.setAttribute('width', '100%');
    bgRect.setAttribute('height', '100%');
    bgRect.style.fill = colors.bg;
    clone.insertBefore(bgRect, clone.firstChild);
    
    return clone;
}

function exportAsSVG(svg) {
    const cleanSvg = cleanSvgForExport(svg);
    const serializer = new XMLSerializer();
    const svgStr = serializer.serializeToString(cleanSvg);
    sendMessageToHost({ type: 'SaveGraphImage', format: 'svg', data: svgStr, filename: getExportFileName() });
    showNotification(t('msg_saving'), 'info');
    if (typeof trackPositiveActionForReview === 'function') trackPositiveActionForReview();
}

function exportAsPNG(svg) {
    const cleanSvg = cleanSvgForExport(svg);
    const serializer = new XMLSerializer();
    let svgStr = serializer.serializeToString(cleanSvg);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const rect = svg.getBoundingClientRect();
    const baseW = parseFloat(cleanSvg.getAttribute('width')) || rect.width || 800;
    const baseH = parseFloat(cleanSvg.getAttribute('height')) || rect.height || 600;
    const scale = 2; // Crisp 2x HiDPI export
    canvas.width = Math.round(baseW * scale);
    canvas.height = Math.round(baseH * scale);
    
    // Apply background color corresponding to the theme
    const bgColor = typeof currentTheme !== 'undefined' && currentTheme === 'dark' ? '#0d1117' : '#ffffff';
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    const img = new Image();
    const svgBlob = new Blob([svgStr], {type: 'image/svg+xml;charset=utf-8'});
    const url = URL.createObjectURL(svgBlob);
    img.onload = function() {
        try {
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            const dataUrl = canvas.toDataURL('image/png');
            sendMessageToHost({ type: 'SaveGraphImage', format: 'png', data: dataUrl, filename: getExportFileName() });
            showNotification(t('msg_saving'), 'info');
            if (typeof trackPositiveActionForReview === 'function') trackPositiveActionForReview();
        } catch (err) {
            showNotification(currentLang === 'ja' ? 'PNGの書き出しに失敗しました' : 'Failed to export PNG', 'error');
        } finally {
            URL.revokeObjectURL(url);
        }
    };
    img.onerror = function() {
        URL.revokeObjectURL(url);
        showNotification(currentLang === 'ja' ? 'PNGの書き出しに失敗しました' : 'Failed to export PNG', 'error');
    };
    img.src = url;
}
function formatDateISO(date) {
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
}

function dragResizeStart(e, d) {
    e.sourceEvent.stopPropagation();
    captureUndoSnapshot();

    // Create floating date tooltip on the SVG
    const svg = d3.select(".graph-layer").node().closest("svg");
    d3.select(svg).select(".gantt-drag-tooltip").remove();
    const tip = d3.select(svg).append("g")
        .attr("class", "gantt-drag-tooltip")
        .style("pointer-events", "none");
    tip.append("rect")
        .attr("rx", 8).attr("ry", 8)
        .attr("height", 26)
        .style("fill", "var(--primary, #6366f1)")
        .style("opacity", 0.92);
    tip.append("text")
        .attr("class", "gantt-drag-tooltip-text")
        .attr("dominant-baseline", "middle")
        .attr("text-anchor", "middle")
        .attr("font-size", "12px")
        .attr("font-weight", "bold")
        .attr("fill", "#ffffff");
}

function getMinGanttSize() {
    if (currentDateScale === 'quarter') return 15;
    if (currentDateScale === 'year') return 8;
    return 35;
}

function dragResizeTop(e, d, handleEl) {
    e.sourceEvent.stopPropagation();
    const axY = currentSelections.y && currentSelections.y !== 'none' ? axesMaster.find(a => a.id === currentSelections.y) : null;
    if (!axY || !currentYScale) return;
    
    const [_, my] = d3.pointer(e, d3.select(".graph-layer").node());
    const draggedDate = currentYScale.invert(my);
    
    const r = getNodeDateRange(d, axY.id);
    if (!r) return;
    // Determine whether top edge corresponds to start or end based on scale direction
    const topIsStart = currentYScale(r.start) <= currentYScale(r.end);
    let newStart = r.start;
    let newEnd = r.end;
    if (topIsStart) {
        if (!(draggedDate < r.end)) return;
        newStart = draggedDate;
        d.axesValues[axY.id].start = formatDateISO(newStart);
    } else {
        if (!(draggedDate > r.start)) return;
        newEnd = draggedDate;
        d.axesValues[axY.id].end = formatDateISO(newEnd);
    }
    const newH = Math.max(getMinGanttSize(), Math.abs(currentYScale(newEnd) - currentYScale(newStart)));
    const newMid = (newStart.getTime() + newEnd.getTime()) / 2;
    d.fy = currentYScale(new Date(newMid));
    
    const nodeG = d3.select(handleEl.parentNode);
    nodeG.select(".gantt-bar-vertical").attr("y", -newH / 2).attr("height", newH);
    nodeG.select(".top-handle").attr("y", -newH / 2);
    nodeG.select(".bottom-handle").attr("y", newH / 2 - 6);
    nodeG.select(".gantt-bar-label").text(d.id.length > Math.floor(newH / 7) ? d.id.substring(0, Math.max(3, Math.floor(newH / 7) - 2)) + ".." : d.id);
    updateDragTooltip(e, draggedDate, handleEl, 'top');
    if (simulation) simulation.alpha(0.1).restart();
}

function dragResizeBottom(e, d, handleEl) {
    e.sourceEvent.stopPropagation();
    const axY = currentSelections.y && currentSelections.y !== 'none' ? axesMaster.find(a => a.id === currentSelections.y) : null;
    if (!axY || !currentYScale) return;
    
    const [_, my] = d3.pointer(e, d3.select(".graph-layer").node());
    const draggedDate = currentYScale.invert(my);
    
    const r = getNodeDateRange(d, axY.id);
    if (!r) return;
    const bottomIsEnd = currentYScale(r.start) <= currentYScale(r.end);
    let newStart = r.start;
    let newEnd = r.end;
    if (bottomIsEnd) {
        if (!(draggedDate > r.start)) return;
        newEnd = draggedDate;
        d.axesValues[axY.id].end = formatDateISO(newEnd);
    } else {
        if (!(draggedDate < r.end)) return;
        newStart = draggedDate;
        d.axesValues[axY.id].start = formatDateISO(newStart);
    }
    const newH = Math.max(getMinGanttSize(), Math.abs(currentYScale(newEnd) - currentYScale(newStart)));
    const newMid = (newStart.getTime() + newEnd.getTime()) / 2;
    d.fy = currentYScale(new Date(newMid));
    
    const nodeG = d3.select(handleEl.parentNode);
    nodeG.select(".gantt-bar-vertical").attr("y", -newH / 2).attr("height", newH);
    nodeG.select(".top-handle").attr("y", -newH / 2);
    nodeG.select(".bottom-handle").attr("y", newH / 2 - 6);
    nodeG.select(".gantt-bar-label").text(d.id.length > Math.floor(newH / 7) ? d.id.substring(0, Math.max(3, Math.floor(newH / 7) - 2)) + ".." : d.id);
    updateDragTooltip(e, draggedDate, handleEl, 'bottom');
    if (simulation) simulation.alpha(0.1).restart();
}

function dragResizeLeft(e, d, handleEl) {
    e.sourceEvent.stopPropagation();
    const axX = currentSelections.x && currentSelections.x !== 'none' ? axesMaster.find(a => a.id === currentSelections.x) : null;
    if (!axX || !currentXScale) return;
    
    const [mx] = d3.pointer(e, d3.select(".graph-layer").node());
    const draggedDate = currentXScale.invert(mx);
    
    const r = getNodeDateRange(d, axX.id);
    if (!r) return;
    const leftIsStart = currentXScale(r.start) <= currentXScale(r.end);
    let newStart = r.start;
    let newEnd = r.end;
    if (leftIsStart) {
        if (!(draggedDate < r.end)) return;
        newStart = draggedDate;
        d.axesValues[axX.id].start = formatDateISO(newStart);
    } else {
        if (!(draggedDate > r.start)) return;
        newEnd = draggedDate;
        d.axesValues[axX.id].end = formatDateISO(newEnd);
    }
    const newW = Math.max(getMinGanttSize(), Math.abs(currentXScale(newEnd) - currentXScale(newStart)));
    const newMid = (newStart.getTime() + newEnd.getTime()) / 2;
    d.fx = currentXScale(new Date(newMid));
    
    const nodeG = d3.select(handleEl.parentNode);
    nodeG.select(".gantt-bar").attr("x", -newW / 2).attr("width", newW);
    nodeG.select(".left-handle").attr("x", -newW / 2);
    nodeG.select(".right-handle").attr("x", newW / 2 - 6);
    nodeG.select(".gantt-bar-label").text(d.id.length > Math.floor(newW / 7) ? d.id.substring(0, Math.max(3, Math.floor(newW / 7) - 2)) + ".." : d.id);
    updateDragTooltip(e, draggedDate, handleEl, 'left');
    if (simulation) simulation.alpha(0.1).restart();
}

function dragResizeRight(e, d, handleEl) {
    e.sourceEvent.stopPropagation();
    const axX = currentSelections.x && currentSelections.x !== 'none' ? axesMaster.find(a => a.id === currentSelections.x) : null;
    if (!axX || !currentXScale) return;
    
    const [mx] = d3.pointer(e, d3.select(".graph-layer").node());
    const draggedDate = currentXScale.invert(mx);
    
    const r = getNodeDateRange(d, axX.id);
    if (!r) return;
    const rightIsEnd = currentXScale(r.start) <= currentXScale(r.end);
    let newStart = r.start;
    let newEnd = r.end;
    if (rightIsEnd) {
        if (!(draggedDate > r.start)) return;
        newEnd = draggedDate;
        d.axesValues[axX.id].end = formatDateISO(newEnd);
    } else {
        if (!(draggedDate < r.end)) return;
        newStart = draggedDate;
        d.axesValues[axX.id].start = formatDateISO(newStart);
    }
    const newW = Math.max(getMinGanttSize(), Math.abs(currentXScale(newEnd) - currentXScale(newStart)));
    const newMid = (newStart.getTime() + newEnd.getTime()) / 2;
    d.fx = currentXScale(new Date(newMid));
    
    const nodeG = d3.select(handleEl.parentNode);
    nodeG.select(".gantt-bar").attr("x", -newW / 2).attr("width", newW);
    nodeG.select(".left-handle").attr("x", -newW / 2);
    nodeG.select(".right-handle").attr("x", newW / 2 - 6);
    nodeG.select(".gantt-bar-label").text(d.id.length > Math.floor(newW / 7) ? d.id.substring(0, Math.max(3, Math.floor(newW / 7) - 2)) + ".." : d.id);
    updateDragTooltip(e, draggedDate, handleEl, 'right');
    if (simulation) simulation.alpha(0.1).restart();
}

function dragResizeEnd(e, d) {
    // Remove floating date tooltip
    if (e && e.sourceEvent) {
        const svg = d3.select(".graph-layer").node().closest("svg");
        d3.select(svg).select(".gantt-drag-tooltip").remove();
    }
    saveCurrentState();
    updateAllViews();
}

function updateDragTooltip(e, date, handleEl, side) {
    const svg = d3.select(".graph-layer").node().closest("svg");
    const tip = d3.select(svg).select(".gantt-drag-tooltip");
    if (tip.empty()) return;

    // Format date based on current scale
    const yyyy = date.getFullYear();
    const mm   = String(date.getMonth() + 1).padStart(2, '0');
    const dd   = String(date.getDate()).padStart(2, '0');
    const q    = Math.floor(date.getMonth() / 3) + 1;
    let label;
    switch (currentDateScale) {
        case 'year':
            // Year scale: year only
            label = `${yyyy}`;
            break;
        case 'quarter':
            // Quarter scale: full date + quarter
            label = `${yyyy}-${mm}-${dd}  (Q${q})`;
            break;
        case 'month':
            // Month scale: month + day
            label = `${yyyy}-${mm}-${dd}`;
            break;
        default: // day
            label = `${yyyy}-${mm}-${dd}`;
            break;
    }

    const textEl = tip.select(".gantt-drag-tooltip-text");
    textEl.text(label);

    // Measure text width
    const textNode = textEl.node();
    const textW = textNode ? textNode.getBBox().width : label.length * 8;
    const padX = 14;
    const boxW = textW + padX * 2;
    const boxH = 26;

    // Get mouse position in SVG coordinates
    const [px, py] = d3.pointer(e, svg);
    const tipX = px - boxW / 2;
    let tipY = py - boxH - 10; // float above cursor
    if (side === 'bottom') tipY = py + 20; // float below

    tip.attr("transform", `translate(${tipX},${tipY})`);
    tip.select("rect")
        .attr("width", boxW)
        .attr("x", 0)
        .attr("y", 0);
    textEl
        .attr("x", boxW / 2)
        .attr("y", boxH / 2);
}

function parseCSV(text) {
    const clean = (text || '').replace(/^\uFEFF/, '');
    const rows = [];
    let row = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < clean.length; i++) {
        const ch = clean[i];
        if (ch === '"') {
            if (inQuotes && clean[i + 1] === '"') {
                current += '"';
                i++;
            } else {
                inQuotes = !inQuotes;
            }
        } else if (ch === ',' && !inQuotes) {
            row.push(current.trim());
            current = '';
        } else if ((ch === '\r' || ch === '\n') && !inQuotes) {
            if (ch === '\r' && clean[i + 1] === '\n') i++;
            row.push(current.trim());
            if (row.some(cell => cell !== '')) {
                rows.push(row);
            }
            row = [];
            current = '';
        } else {
            current += ch;
        }
    }
    if (current !== '' || row.length > 0) {
        row.push(current.trim());
        if (row.some(cell => cell !== '')) {
            rows.push(row);
        }
    }
    return rows;
}

function parseCSVLine(line) {
    const result = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === '"') {
            if (inQuotes && line[i + 1] === '"') {
                current += '"';
                i++;
            } else {
                inQuotes = !inQuotes;
            }
        } else if (char === ',' && !inQuotes) {
            result.push(current);
            current = '';
        } else {
            current += char;
        }
    }
    result.push(current);
    return result.map(v => v.trim());
}

function exportTasksCSV() {
    let cols = ['タスク名','メモ'];
    axesMaster.forEach(a => cols.push(a.name));
    let csv = cols.map(c => `"${c.replace(/"/g, '""')}"`).join(',') + '\n';
    rawNodes.forEach(n => {
        let row = [`"${n.id.replace(/"/g, '""')}"`,`"${(n.memo||'').replace(/"/g,'""')}"`];
        axesMaster.forEach(a => {
            const v = n.axesValues[a.id];
            const type = getAxisType(a);
            if (type === 'select') {
                row.push(`"${(v || '未設定').replace(/"/g, '""')}"`);
            } else if (type === 'number' || type === 'currency') {
                if (v === null || v === undefined || v === '') {
                    row.push('""');
                } else {
                    row.push(`"${String(v).replace(/"/g, '""')}"`);
                }
            } else if (type === 'date_period') {
                if (v && (v.start || v.end)) {
                    row.push(`"${(v.start || '')}~${v.end || ''}"`);
                } else {
                    row.push('""');
                }
            } else {
                row.push('""');
            }
        });
        csv += row.join(',') + '\n';
    });
    const blob = new Blob([new Uint8Array([0xEF,0xBB,0xBF]), csv], {type:'text/csv;charset=utf-8;'});
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'tasks.csv'; a.click();
    showNotification(t('msg_csv_export') || 'CSV書き出し完了','success');
}
window.exportTasksCSV = exportTasksCSV;

function exportMastersCSV() {
    let maxItems = Math.max(...axesMaster.map(a => a.items ? a.items.length : 0), 0);
    let csv = axesMaster.map(a => `"${a.name.replace(/"/g, '""')}"`).join(',') + '\n';
    for(let i = 0; i < maxItems; i++) {
        csv += axesMaster.map(a => {
            const items = a.items || [];
            const item = items[i] || '';
            return `"${item.replace(/"/g, '""')}"`;
        }).join(',') + '\n';
    }
    const blob = new Blob([new Uint8Array([0xEF,0xBB,0xBF]), csv], {type:'text/csv;charset=utf-8;'});
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'masters.csv'; a.click();
    showNotification(t('msg_csv_master_export') || 'フィールドCSV書き出し完了','success');
}
window.exportMastersCSV = exportMastersCSV;

function validateFieldValue(type, value, axis) {
    if (value === null || value === undefined || value === '' || value === '未設定' || value === 'unset') {
        return { error: false };
    }
    
    if (type === 'select') {
        if (!axis.items.includes(value)) {
            return {
                error: true,
                message: t('err_invalid_select', axis.items.join(', '))
            };
        }
    } else if (type === 'number' || type === 'currency') {
        const parsed = parseFloat(value);
        if (isNaN(parsed) || !/^-?\d+(\.\d+)?$/.test(String(value).trim())) {
            return {
                error: true,
                message: t('err_invalid_number')
            };
        }
    } else if (type === 'date_period') {
        const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
        if (value.includes('~')) {
            const parts = value.split('~');
            const start = parts[0].trim();
            const end = parts[1] ? parts[1].trim() : '';
            
            if (!end || !dateRegex.test(end) || isNaN(Date.parse(end))) {
                return {
                    error: true,
                    message: t('err_invalid_date')
                };
            }
            if (start) {
                if (!dateRegex.test(start) || isNaN(Date.parse(start))) {
                    return {
                        error: true,
                        message: t('err_invalid_date')
                    };
                }
                if (new Date(start) > new Date(end)) {
                    return {
                        error: true,
                        message: t('err_date_order')
                    };
                }
            }
        } else {
            const trimmed = value.trim();
            if (!dateRegex.test(trimmed) || isNaN(Date.parse(trimmed))) {
                return {
                    error: true,
                    message: t('err_invalid_date')
                };
            }
        }
    }
    return { error: false };
}

function validateAllNodesData() {
    const errorList = [];
    if (!Array.isArray(rawNodes) || !Array.isArray(axesMaster)) return errorList;

    rawNodes.forEach(node => {
        node.validationErrors = {};

        axesMaster.forEach(a => {
            if (!node.axesValues) return;
            const rawAxesValues = node.axesValues.rawAxesValues || node.axesValues;
            const rawValObj = rawAxesValues[a.id];
            
            let rawVal = '';
            const type = getAxisType(a);
            
            if (type === 'select') {
                rawVal = (rawValObj === undefined || rawValObj === null) ? '未設定' : String(rawValObj);
            } else if (type === 'number' || type === 'currency') {
                rawVal = (rawValObj === undefined || rawValObj === null || rawValObj === '') ? '' : String(rawValObj);
            } else if (type === 'date_period') {
                if (rawValObj && typeof rawValObj === 'object') {
                    const start = rawValObj.start || '';
                    const end = rawValObj.end || '';
                    if (start && end) {
                        rawVal = `${start} ~ ${end}`;
                    } else if (end) {
                        rawVal = end;
                    } else if (start) {
                        rawVal = start;
                    } else {
                        rawVal = '';
                    }
                } else {
                    rawVal = rawValObj ? String(rawValObj) : '';
                }
            }

            const validationResult = validateFieldValue(type, rawVal, a);
            if (validationResult.error) {
                node.validationErrors[a.id] = {
                    value: rawVal,
                    message: validationResult.message
                };
                errorList.push({
                    nodeId: node.id,
                    axisName: a.name,
                    value: rawVal,
                    message: validationResult.message
                });
            }
        });

        if (Object.keys(node.validationErrors).length === 0) {
            delete node.validationErrors;
        }
    });

    return errorList;
}
window.validateAllNodesData = validateAllNodesData;

function showCsvErrorModal(errors) {
    const tbody = document.getElementById('csv-error-modal-table-body');
    if (!tbody) return;
    
    tbody.innerHTML = errors.map(err => {
        return `<tr style="border-bottom: 1px solid var(--panel-divider);">
            <td style="padding: 8px; font-weight: 600; color: var(--panel-text);">${escapeHtml(err.nodeId)}</td>
            <td style="padding: 8px; color: var(--panel-muted);">${escapeHtml(err.axisName)}</td>
            <td style="padding: 8px; color: #ef4444; font-family: monospace;">${escapeHtml(err.value)}</td>
            <td style="padding: 8px; color: #ef4444;">${escapeHtml(err.message)}</td>
        </tr>`;
    }).join('');
    
    openModal('csv-error-modal');
}

function closeCsvErrorModal() {
    closeModal('csv-error-modal');
    switchView('table');
}
window.closeCsvErrorModal = closeCsvErrorModal;

function closeCsvErrorModalOnOverlay(event) {
    if (event.target.id === 'csv-error-modal') {
        closeCsvErrorModal();
    }
}
window.closeCsvErrorModalOnOverlay = closeCsvErrorModalOnOverlay;

function decodeArrayBufferAutoEncoding(arrayBuffer) {
    if (typeof arrayBuffer === 'string') return arrayBuffer;
    try {
        const utf8Decoder = new TextDecoder('utf-8', { fatal: true });
        return utf8Decoder.decode(arrayBuffer);
    } catch (err) {
        const sjisDecoder = new TextDecoder('shift-jis');
        return sjisDecoder.decode(arrayBuffer);
    }
}

function readFileAsTextAutoEncoding(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = e => resolve(decodeArrayBufferAutoEncoding(e.target.result));
        reader.onerror = err => reject(err);
        reader.readAsArrayBuffer(file);
    });
}

function processTasksCSVText(csvText) {
    const rows = parseCSV(csvText);
    if (rows.length < 2) return;
    const headers = rows[0];
    const errorList = [];

    captureUndoSnapshot(); // インポート前の状態をUndo履歴に保存
    let importedCount = 0;
    let updatedCount = 0;

    for (let i = 1; i < rows.length; i++) {
        const vals = rows[i];
        if (!vals || vals.length < 1) continue;
        const name = vals[0];
        if (!name) continue;

        // 既存ノードがあるか確認
        let nodeObj = rawNodes.find(n => n.id === name);
        let isNew = false;
        if (!nodeObj) {
            nodeObj = { id: name, axesValues: {}, memo: '' };
            isNew = true;
        }

        const axesValues = nodeObj.axesValues.rawAxesValues || nodeObj.axesValues;
        const validationErrors = {};

        axesMaster.forEach(a => {
            const col = headers.indexOf(a.name);
            if (col < 0) return; // CSVにその軸の列がない場合はスキップ (既存の値を維持)

            const rawVal = (col < vals.length) ? vals[col] : '';
            const type = getAxisType(a);

            // バリデーション
            const validationResult = validateFieldValue(type, rawVal, a);
            if (validationResult.error) {
                validationErrors[a.id] = {
                    value: rawVal,
                    message: validationResult.message
                };
                errorList.push({
                    nodeId: name,
                    axisName: a.name,
                    value: rawVal,
                    message: validationResult.message
                });
            } else {
                if (nodeObj.validationErrors) {
                    delete nodeObj.validationErrors[a.id];
                }
            }

            if (type === 'select') {
                axesValues[a.id] = rawVal ? rawVal : '未設定';
            } else if (type === 'number' || type === 'currency') {
                if (rawVal === null || rawVal === undefined || rawVal === '' || rawVal === '未設定') {
                    axesValues[a.id] = null;
                } else {
                    const parsed = parseFloat(rawVal);
                    axesValues[a.id] = isNaN(parsed) ? null : parsed;
                }
            } else if (type === 'date_period') {
                if (rawVal.includes('~')) {
                    const parts = rawVal.split('~');
                    const start = parts[0].trim() || null;
                    const end = parts[1] ? parts[1].trim() : null;
                    if (end) {
                        axesValues[a.id] = { start, end };
                    } else {
                        axesValues[a.id] = null;
                    }
                } else if (rawVal && rawVal !== '未設定') {
                    axesValues[a.id] = { start: null, end: rawVal.trim() };
                } else {
                    axesValues[a.id] = null;
                }
            } else {
                axesValues[a.id] = null;
            }
        });

        if (Object.keys(validationErrors).length > 0) {
            nodeObj.validationErrors = { ...(nodeObj.validationErrors || {}), ...validationErrors };
        } else if (nodeObj.validationErrors && Object.keys(nodeObj.validationErrors).length === 0) {
            delete nodeObj.validationErrors;
        }

        // メモ列があれば更新
        const memoCol = headers.indexOf('メモ') >= 0 ? headers.indexOf('メモ') : headers.indexOf('Memo');
        if (memoCol >= 0 && memoCol < vals.length) {
            nodeObj.memo = vals[memoCol] || '';
        }

        if (isNew) {
            rawNodes.push(nodeObj);
            importedCount++;
        } else {
            updatedCount++;
        }
    }

    if (importedCount > 0 || updatedCount > 0) {
        isDirty = true;
        saveCurrentState(); // プロジェクトの現在の状態に同期
    }

    updateAllViews();

    if (errorList.length > 0) {
        showCsvErrorModal(errorList);
    } else {
        const msg = currentLang === 'ja'
            ? `CSVインポート完了 (新規: ${importedCount}件, 更新: ${updatedCount}件)`
            : `CSV Import completed (New: ${importedCount}, Updated: ${updatedCount})`;
        showNotification(msg, 'success');
    }
}

function processMastersCSVText(csvText) {
    const rows = parseCSV(csvText);
    if (rows.length < 1) return;
    captureUndoSnapshot();
    const headers = rows[0];
    headers.forEach((name, col) => {
        if (!name) return;
        let ax = axesMaster.find(a => a.name === name);
        if (!ax) {
            ax = { id: 'axis_' + (nextAxisId++), name, type: 'select', items: [], freeItems: [], colorScale: d3.scaleOrdinal(palettes[paletteIdx++ % palettes.length]) };
            axesMaster.push(ax);
        }
        const type = getAxisType(ax);
        if (type === 'select') {
            for (let i = 1; i < rows.length; i++) {
                const vals = rows[i];
                const val = (col < vals.length) ? vals[col] : '';
                if (val && !ax.items.includes(val)) ax.items.push(val);
            }
        }
    });
    isDirty = true;
    saveCurrentState();
    updateAllViews();
    showNotification(t('msg_csv_master_import') || 'フィールドCSVインポート完了', 'success');
}

function importTasksCSV(event) {
    const file = event.target.files[0];
    if (!file) return;
    readFileAsTextAutoEncoding(file).then(csvText => {
        processTasksCSVText(csvText);
    });
    event.target.value = '';
}
window.importTasksCSV = importTasksCSV;

function importMastersCSV(event) {
    const file = event.target.files[0];
    if (!file) return;
    readFileAsTextAutoEncoding(file).then(csvText => {
        processMastersCSVText(csvText);
    });
    event.target.value = '';
}
window.importMastersCSV = importMastersCSV;

window.handleDroppedCsvFromHost = function(csvText, fileName = '') {
    checkPremiumAndExecute('ImportCSV', () => {
        const rows = parseCSV(csvText);
        if (rows.length < 1) return;
        const headers = rows[0];
        const firstCol = (headers[0] || '').toLowerCase();
        const secondCol = (headers[1] || '').toLowerCase();
        const lowerFile = (fileName || '').toLowerCase();
        const isTaskHeader = ['タスク名', 'ノード名', 'task', 'task name', 'node', 'node name', 'name', 'id'].includes(firstCol) ||
            secondCol === 'メモ' || secondCol === 'memo';
        const isMasterCsv = !isTaskHeader && (
            (typeof currentView !== 'undefined' && currentView === 'master') ||
            lowerFile.includes('master') ||
            lowerFile.includes('field') ||
            true
        );

        if (isMasterCsv) {
            processMastersCSVText(csvText);
        } else {
            processTasksCSVText(csvText);
        }
    });
};

let pendingDroppedMnsbFile = null;

window.fallbackLoadDroppedMnsbInJs = async function() {
    const file = pendingDroppedMnsbFile;
    pendingDroppedMnsbFile = null;
    if (!file) return;
    try {
        const text = await readFileAsTextAutoEncoding(file);
        const parsed = JSON.parse(text);
        if (parsed && parsed.encrypted === true && parsed.ciphertext && parsed.salt && parsed.iv) {
            window.promptPasswordToDecrypt(file.name, parsed.ciphertext, parsed.salt, parsed.iv);
        } else {
            const loaded = window.loadProjectDataFromJson(text, file.name);
            if (loaded) {
                currentActiveFilePath = file.name;
                sendMessageToHost({
                    type: 'DocumentStatusChanged',
                    isDirty: false,
                    droppedFileName: file.name
                });
            }
        }
    } catch (err) {
        showNotification(currentLang === 'ja' ? 'プロジェクトファイルの読み込みに失敗しました' : 'Failed to load dropped project file', 'error');
    }
};

function setupGlobalFileDragAndDrop() {
    let dragCounter = 0;
    const isFileDrag = (e) => {
        if (!e.dataTransfer || !e.dataTransfer.types) return false;
        return Array.from(e.dataTransfer.types).includes('Files');
    };
    const updateOverlayText = () => {
        const titleEl = document.getElementById('file-drop-overlay-title');
        const subEl = document.getElementById('file-drop-overlay-sub');
        if (titleEl && subEl) {
            if (currentLang === 'ja') {
                titleEl.textContent = 'ファイルをドロップして読み込む';
                subEl.textContent = '.mnsb (プロジェクトファイル) または .csv (ノード / フィールドデータ) に対応';
            } else {
                titleEl.textContent = 'Drop File Here to Load';
                subEl.textContent = 'Supports .mnsb (Project File) or .csv (Nodes / Fields Data)';
            }
        }
    };

    window.addEventListener('dragenter', (e) => {
        if (!isFileDrag(e)) return;
        e.preventDefault();
        dragCounter++;
        updateOverlayText();
        const ov = document.getElementById('file-drop-overlay');
        if (ov) ov.classList.add('active');
    });

    window.addEventListener('dragover', (e) => {
        if (!isFileDrag(e)) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = 'copy';
    });

    window.addEventListener('dragleave', (e) => {
        if (!isFileDrag(e)) return;
        e.preventDefault();
        dragCounter = Math.max(0, dragCounter - 1);
        if (dragCounter === 0) {
            const ov = document.getElementById('file-drop-overlay');
            if (ov) ov.classList.remove('active');
        }
    });

    window.addEventListener('drop', async (e) => {
        if (!isFileDrag(e)) return;
        e.preventDefault();
        dragCounter = 0;
        const ov = document.getElementById('file-drop-overlay');
        if (ov) ov.classList.remove('active');

        const files = e.dataTransfer ? e.dataTransfer.files : null;
        if (!files || files.length === 0) return;
        const file = files[0];
        const ext = (file.name.split('.').pop() || '').toLowerCase();

        if (ext === 'mnsb') {
            if (isDirty) {
                const ok = await showConfirm(currentLang === 'ja'
                    ? `未保存の変更があります。破棄して「${file.name}」を開きますか？`
                    : `You have unsaved changes. Discard them and open "${file.name}"?`);
                if (!ok) return;
            }
            pendingDroppedMnsbFile = file;
            if (window.chrome && window.chrome.webview && typeof window.chrome.webview.postMessageWithAdditionalObjects === 'function') {
                try {
                    window.chrome.webview.postMessageWithAdditionalObjects({ type: 'FileDroppedFromWebView' }, [file]);
                    return;
                } catch (err) {
                    console.warn('postMessageWithAdditionalObjects fallback:', err);
                }
            }
            await window.fallbackLoadDroppedMnsbInJs();
        } else if (ext === 'csv') {
            const csvText = await readFileAsTextAutoEncoding(file);
            window.handleDroppedCsvFromHost(csvText, file.name);
        } else {
            showNotification(currentLang === 'ja' ? '対応しているファイル形式は .mnsb または .csv です' : 'Supported file formats are .mnsb or .csv', 'warning');
        }
    });
}
setupGlobalFileDragAndDrop();

// ---- WebView2 bridge callbacks ----

window.applyImageToBase64 = function(taskId, dataUri) {
    const node = rawNodes.find(n => n.id === taskId);
    if(node) {
        node.image = dataUri;
        if(selectedNodeId === taskId) {
            const detailImgBase64 = document.getElementById('node-detail-image-base64');
            if (detailImgBase64) {
                detailImgBase64.value = dataUri;
                document.getElementById('node-detail-image-preview').src = dataUri;
                document.getElementById('node-detail-image-preview').style.display = 'block';
                document.getElementById('btn-clear-image-detail').style.display = 'block';
                document.getElementById('btn-edit-image-detail').style.display = 'block';
            }
        }
        updateAllViews();
    }
};

function runDataValidation() {
    const issues = [];
    rawNodes.forEach(n => {
        axesMaster.forEach(ax => {
            const v = n.axesValues[ax.id];
            const type = getAxisType(ax);
            let isUnset = false;
            if (type === 'select') {
                isUnset = !v || v === '未設定';
            } else if (type === 'number' || type === 'currency') {
                isUnset = v === null || v === undefined || v === '';
            } else if (type === 'date_period') {
                isUnset = !v || !v.end;
            }
            if (isUnset) {
                issues.push(t('validate_unset', n.id, ax.name));
            }
        });
    });
    const orphans = rawNodes.filter(n => !rawLinks.some(l => {
        const s = typeof l.source === 'object' ? l.source.id : l.source;
        const t = typeof l.target === 'object' ? l.target.id : l.target;
        return s === n.id || t === n.id;
    }));
    orphans.forEach(n => issues.push(t('validate_orphan', n.id)));
    if(issues.length === 0) {
        showAlert(t('validate_ok'), 'success', t('title_validate'));
    } else {
        showAlert(issues.join('\n'), 'warning', t('title_validate'));
    }
}
window.runDataValidation = runDataValidation;

async function clearData() {
    if(!await showConfirm(currentLang === 'ja' ? 'すべてのデータをリセットしますか？\nこの操作は元に戻せません。' : 'Reset all data?\nThis action cannot be undone.')) return;
    captureUndoSnapshot();
    rawNodes = []; rawLinks = []; selectedNodeId = null;
    updateAllViews();
    showNotification(currentLang === 'ja' ? 'データをリセットしました' : 'Data reset successfully','info');
}
window.clearData = clearData;

// ---- Graph Search ----
(function() {
    const inp = document.getElementById('graph-search-input');
    const res = document.getElementById('graph-search-results');
    if(!inp || !res) return;
    inp.addEventListener('input', function() {
        const q = this.value.toLowerCase().trim();
        if(!q) { res.classList.remove('visible'); res.innerHTML=''; return; }
        const matches = rawNodes.filter(n => n.id.toLowerCase().includes(q)).slice(0,10);
        if(matches.length === 0) { res.classList.remove('visible'); return; }
        res.innerHTML = matches.map(n => `<div class="search-result-item" data-id="${escapeHtml(n.id)}">${escapeHtml(n.id)}</div>`).join('');
        res.classList.add('visible');
        res.querySelectorAll('.search-result-item').forEach(el => {
            el.addEventListener('click', function() {
                selectNode(this.getAttribute('data-id'));
                inp.value = ''; res.classList.remove('visible');
            });
        });
    });
    inp.addEventListener('blur', () => setTimeout(() => res.classList.remove('visible'), 200));
})();

// Initial Mock Data & Project Setup
projects = [];

setTimeout(() => {
    const linkModeToggle = document.getElementById('link-mode-toggle');
    if (linkModeToggle) {
        linkModeToggle.addEventListener('change', function(e) {
            isDrawLinkMode = e.target.checked;
            // Re-render so that resize handles are added/removed immediately
            if (currentView === 'graph') {
                renderGraph();
            }
        });
    }
    let initialLang = 'en';
    try {
        const stored = localStorage.getItem('lang');
        if (stored === 'en' || stored === 'ja') {
            initialLang = stored;
        } else {
            const navLang = (typeof navigator !== 'undefined') ? (navigator.language || navigator.userLanguage) : 'en';
            if (navLang && navLang.startsWith('ja')) {
                initialLang = 'ja';
            }
        }
    } catch (e) {
        console.warn("Could not read language from localStorage, using default:", e);
    }
    setLanguage(initialLang);
    applyTheme(currentTheme);
    showStartupDashboard();
}, 100);

window.addEventListener('resize', () => {
    if (currentView === 'graph') {
        renderGraph();
    } else if (currentView === 'chart') {
        if (typeof updateStatsChart === 'function') {
            if (window.statsResizeTimer) clearTimeout(window.statsResizeTimer);
            window.statsResizeTimer = setTimeout(() => {
                updateStatsChart();
            }, 100);
        }
    }
});

function updateItemColor(axId, idx, newColor) {
    captureUndoSnapshot();
    const ax = axesMaster.find(a => a.id === axId);
    if (!ax) return;
    const item = ax.items[idx];
    if (!item) return;
    if (!ax.customColors) ax.customColors = {};
    ax.customColors[item] = newColor;
    updateAllViews();
}
window.updateItemColor = updateItemColor;

function updateItemShape(axId, idx, newShape) {
    captureUndoSnapshot();
    const ax = axesMaster.find(a => a.id === axId);
    if (!ax) return;
    const item = ax.items[idx];
    if (!item) return;
    if (!ax.customShapes) ax.customShapes = {};
    ax.customShapes[item] = newShape;
    updateAllViews();
}
window.updateItemShape = updateItemShape;

function updateItemSize(axId, idx, newSize) {
    captureUndoSnapshot();
    const ax = axesMaster.find(a => a.id === axId);
    if (!ax) return;
    const item = ax.items[idx];
    if (!item) return;
    if (!ax.customSizes) ax.customSizes = {};
    const pct = Math.max(10, Math.min(500, parseInt(newSize) || 100));
    ax.customSizes[item] = pct;
    updateAllViews();
}
window.updateItemSize = updateItemSize;

function toggleSizeScaling(axId, enabled) {
    captureUndoSnapshot();
    const ax = axesMaster.find(a => a.id === axId);
    if (!ax) return;
    ax.sizeEnabled = !!enabled;
    updateAllViews();
}
window.toggleSizeScaling = toggleSizeScaling;

function changeDateScale(scale) {
    currentDateScale = scale;
    currentScaleZoom = 1.0;
    const slider = document.getElementById("scale-zoom-slider");
    if (slider) {
        if (scale === 'day') {
            slider.min = "0.05";
            slider.step = "0.01";
        } else if (scale === 'week') {
            slider.min = "0.1";
            slider.step = "0.02";
        } else {
            slider.min = "0.2";
            slider.step = "0.05";
        }
        slider.value = 1.0;
    }
    const valText = document.getElementById("scale-zoom-value");
    if (valText) valText.textContent = "100%";
    renderGraph();
}
window.changeDateScale = changeDateScale;

function changeScaleZoom(val) {
    currentScaleZoom = parseFloat(val);
    const valText = document.getElementById("scale-zoom-value");
    if (valText) valText.textContent = Math.round(currentScaleZoom * 100) + "%";
    renderGraph();
}
window.changeScaleZoom = changeScaleZoom;

function toggleToolsDropdown(event) {
    event.stopPropagation();
    const dropdown = document.getElementById("tools-dropdown");
    if (!dropdown) return;
    const isVisible = dropdown.style.display === "block";
    dropdown.style.display = isVisible ? "none" : "block";
    closeTemplatesDropdown();
    if (typeof closeViewDropdown === 'function') closeViewDropdown();
}

function closeToolsDropdown() {
    const dropdown = document.getElementById("tools-dropdown");
    if (dropdown) dropdown.style.display = "none";
}

function toggleTemplatesDropdown(event) {
    event.stopPropagation();
    const dropdown = document.getElementById("templates-dropdown");
    if (!dropdown) return;
    const isVisible = dropdown.style.display === "block";
    dropdown.style.display = isVisible ? "none" : "block";
    closeToolsDropdown();
    if (typeof closeViewDropdown === 'function') closeViewDropdown();
}

function closeTemplatesDropdown() {
    const dropdown = document.getElementById("templates-dropdown");
    if (dropdown) dropdown.style.display = "none";
}

document.addEventListener("click", function(event) {
    const dropdown = document.getElementById("tools-dropdown");
    const trigger = document.getElementById("btn-tools-trigger");
    if (dropdown && dropdown.style.display === "block") {
        if (!dropdown.contains(event.target) && event.target !== trigger) {
            closeToolsDropdown();
        }
    }
    const tDropdown = document.getElementById("templates-dropdown");
    const tTrigger = document.getElementById("btn-templates-trigger");
    if (tDropdown && tDropdown.style.display === "block") {
        if (!tDropdown.contains(event.target) && event.target !== tTrigger) {
            closeTemplatesDropdown();
        }
    }
});

window.toggleToolsDropdown = toggleToolsDropdown;
window.closeToolsDropdown = closeToolsDropdown;
window.toggleTemplatesDropdown = toggleTemplatesDropdown;
window.closeTemplatesDropdown = closeTemplatesDropdown;

// === Templates Data ===
const templatesData = {
    gantt_kanban: {
        name: 'Gantt & Kanban Timeline / かんばんタイムライン',
        axesMaster: [
            { id: "ax1", name: "Status", type: "select", items: ["Backlog", "To Do", "In Progress", "Code Review", "QA Testing", "Released"], freeItems: [] },
            { 
                id: "ax2", 
                name: "Priority", 
                type: "select", 
                items: ["Critical", "High", "Medium", "Low"], 
                freeItems: [],
                customSizes: {
                    "Critical": 200,
                    "High": 150,
                    "Medium": 100,
                    "Low": 60
                }
            },
            { id: "ax3", name: "Timeline", type: "date_period" },
            { id: "ax4", name: "Progress (%)", type: "number" },
            { id: "ax5", name: "Budget ($)", type: "currency" },
            { id: "ax6", name: "Assignee", type: "select", items: ["Alice", "Bob", "Charlie", "Diana", "Evan", "None"], freeItems: [] }
        ],
        rawNodes: [
            { id: "Task 1: Design Mockups", axesValues: { ax1: "Released", ax2: "High", ax3: { start: "2026-05-01", end: "2026-05-05" }, ax4: 100, ax5: 1500, ax6: "Alice" } },
            { id: "Task 2: Setup Database", axesValues: { ax1: "Released", ax2: "High", ax3: { start: "2026-05-06", end: "2026-05-10" }, ax4: 100, ax5: 2000, ax6: "Bob" } },
            { id: "Task 3: Implement APIs", axesValues: { ax1: "In Progress", ax2: "High", ax3: { start: "2026-05-11", end: "2026-05-20" }, ax4: 40, ax5: 4500, ax6: "Bob" } },
            { id: "Task 4: Frontend Auth", axesValues: { ax1: "In Progress", ax2: "Medium", ax3: { start: "2026-05-12", end: "2026-05-18" }, ax4: 75, ax5: 3500, ax6: "Alice" } },
            { id: "Task 5: Code Review Auth", axesValues: { ax1: "Code Review", ax2: "High", ax3: { start: "2026-05-19", end: "2026-05-21" }, ax4: 90, ax5: 1200, ax6: "Charlie" } },
            { id: "Task 6: QA Test Auth", axesValues: { ax1: "QA Testing", ax2: "Medium", ax3: { start: "2026-05-22", end: "2026-05-24" }, ax4: 10, ax5: 1000, ax6: "Diana" } },
            { id: "Task 7: Bug: Login Crash", axesValues: { ax1: "To Do", ax2: "Critical", ax3: { start: "2026-05-15", end: "2026-05-16" }, ax4: 0, ax5: 800, ax6: "Bob" } },
            { id: "Task 8: Write Unit Tests", axesValues: { ax1: "To Do", ax2: "Medium", ax3: { start: "2026-05-21", end: "2026-05-25" }, ax4: 0, ax5: 1500, ax6: "Charlie" } },
            { id: "Task 9: API Gateway Config", axesValues: { ax1: "To Do", ax2: "High", ax3: { start: "2026-05-22", end: "2026-05-25" }, ax4: 0, ax5: 1800, ax6: "Evan" } },
            { id: "Task 10: Setup CI/CD", axesValues: { ax1: "Backlog", ax2: "Low", ax3: { start: "2026-05-26", end: "2026-05-28" }, ax4: 0, ax5: 2200, ax6: "Bob" } },
            { id: "Task 11: User Acceptance Test", axesValues: { ax1: "Backlog", ax2: "Medium", ax3: { start: "2026-05-29", end: "2026-06-03" }, ax4: 0, ax5: 2500, ax6: "None" } },
            { id: "Task 12: Production Deploy", axesValues: { ax1: "Backlog", ax2: "High", ax3: { start: "2026-06-04", end: "2026-06-05" }, ax4: 0, ax5: 1200, ax6: "None" } }
        ],
        rawLinks: [
            { source: "Task 1: Design Mockups", target: "Task 4: Frontend Auth", weight: 2 },
            { source: "Task 2: Setup Database", target: "Task 3: Implement APIs", weight: 2 },
            { source: "Task 3: Implement APIs", target: "Task 5: Code Review Auth", weight: 2 },
            { source: "Task 4: Frontend Auth", target: "Task 5: Code Review Auth", weight: 2 },
            { source: "Task 5: Code Review Auth", target: "Task 6: QA Test Auth", weight: 2 },
            { source: "Task 6: QA Test Auth", target: "Task 11: User Acceptance Test", weight: 2 },
            { source: "Task 7: Bug: Login Crash", target: "Task 6: QA Test Auth", weight: 2 },
            { source: "Task 3: Implement APIs", target: "Task 9: API Gateway Config", weight: 2 },
            { source: "Task 9: API Gateway Config", target: "Task 12: Production Deploy", weight: 2 }
        ],
        nextAxisId: 7,
        selections: { x: "ax3", y: "ax1", color: "ax2", shape: "none", labelPos: "bottom", group: "none" }
    },
    risk_matrix: {
        name: 'Risk Assessment Matrix / リスク評価マトリクス',
        axesMaster: [
            { id: "ax1", name: "Probability", type: "select", items: ["1-Rare", "2-Unlikely", "3-Possible", "4-Likely", "5-Almost Certain"], freeItems: [] },
            { 
                id: "ax2", 
                name: "Impact", 
                type: "select", 
                items: ["1-Insignificant", "2-Minor", "3-Moderate", "4-Major", "5-Catastrophic"], 
                freeItems: [],
                customSizes: {
                    "1-Insignificant": 50,
                    "2-Minor": 80,
                    "3-Moderate": 110,
                    "4-Major": 150,
                    "5-Catastrophic": 200
                }
            },
            { id: "ax3", name: "Risk Level", type: "select", items: ["Low", "Medium", "High", "Critical"], freeItems: [] },
            { id: "ax4", name: "Financial Exposure ($)", type: "currency" },
            { id: "ax5", name: "Mitigation Status", type: "select", items: ["Unmitigated", "In Progress", "Fully Mitigated", "Transferred", "Accepted"], freeItems: [] },
            { id: "ax6", name: "Risk Category", type: "select", items: ["Security", "Operational", "Financial", "Legal/Compliance", "Reputation"], freeItems: [] }
        ],
        rawNodes: [
            { id: "Risk A: Data Leakage", axesValues: { ax1: "2-Unlikely", ax2: "5-Catastrophic", ax3: "High", ax4: 250000, ax5: "In Progress", ax6: "Security" } },
            { id: "Risk B: Server Outage", axesValues: { ax1: "3-Possible", ax2: "4-Major", ax3: "High", ax4: 80000, ax5: "Fully Mitigated", ax6: "Operational" } },
            { id: "Risk C: Minor Bug in UI", axesValues: { ax1: "5-Almost Certain", ax2: "1-Insignificant", ax3: "Low", ax4: 2000, ax5: "Accepted", ax6: "Reputation" } },
            { id: "Risk D: Compliance Violation", axesValues: { ax1: "1-Rare", ax2: "5-Catastrophic", ax3: "Medium", ax4: 150000, ax5: "In Progress", ax6: "Legal/Compliance" } },
            { id: "Risk E: Key Person Departure", axesValues: { ax1: "3-Possible", ax2: "3-Moderate", ax3: "Medium", ax4: 45000, ax5: "In Progress", ax6: "Operational" } },
            { id: "Risk F: Third-Party API Down", axesValues: { ax1: "4-Likely", ax2: "3-Moderate", ax3: "High", ax4: 30000, ax5: "Transferred", ax6: "Operational" } },
            { id: "Risk G: IP Infringement Suit", axesValues: { ax1: "1-Rare", ax2: "4-Major", ax3: "Medium", ax4: 500000, ax5: "Unmitigated", ax6: "Legal/Compliance" } },
            { id: "Risk H: Database Corruption", axesValues: { ax1: "2-Unlikely", ax2: "4-Major", ax3: "High", ax4: 120000, ax5: "Fully Mitigated", ax6: "Operational" } },
            { id: "Risk I: Phishing Attack", axesValues: { ax1: "4-Likely", ax2: "4-Major", ax3: "Critical", ax4: 95000, ax5: "In Progress", ax6: "Security" } },
            { id: "Risk J: Project Budget Overrun", axesValues: { ax1: "4-Likely", ax2: "2-Minor", ax3: "Medium", ax4: 25000, ax5: "In Progress", ax6: "Financial" } }
        ],
        rawLinks: [
            { source: "Risk B: Server Outage", target: "Risk A: Data Leakage", weight: 3 },
            { source: "Risk I: Phishing Attack", target: "Risk A: Data Leakage", weight: 4 },
            { source: "Risk F: Third-Party API Down", target: "Risk B: Server Outage", weight: 2 },
            { source: "Risk H: Database Corruption", target: "Risk B: Server Outage", weight: 2 }
        ],
        nextAxisId: 7,
        selections: { x: "ax1", y: "ax2", color: "ax3", shape: "none", labelPos: "bottom", group: "ax6" }
    },
    value_effort: {
        name: 'Value vs Effort Prioritization / 機能優先順位付け',
        axesMaster: [
            { id: "ax1", name: "Effort", type: "number" },
            { id: "ax2", name: "User Value", type: "number" },
            { id: "ax3", name: "Release Block", type: "select", items: ["Sprint 1", "Sprint 2", "Sprint 3", "Sprint 4", "Backlog"], freeItems: [] },
            { id: "ax4", name: "Category", type: "select", items: ["Core Feature", "UI/UX", "Refactoring", "Marketing", "DevOps", "Docs"], freeItems: [] },
            { id: "ax5", name: "Target Market", type: "select", items: ["Enterprise", "SMB", "Consumer", "Internal", "All"], freeItems: [] }
        ],
        rawNodes: [
            { id: "Feature 1: Dark Mode", axesValues: { ax1: 3, ax2: 8, ax3: "Sprint 1", ax4: "UI/UX", ax5: "All" } },
            { id: "Feature 2: Advanced Search", axesValues: { ax1: 8, ax2: 9, ax3: "Sprint 2", ax4: "Core Feature", ax5: "SMB" } },
            { id: "Feature 3: CSS Cleanup", axesValues: { ax1: 4, ax2: 2, ax3: "Backlog", ax4: "Refactoring", ax5: "Internal" } },
            { id: "Feature 4: Referral Link", axesValues: { ax1: 2, ax2: 6, ax3: "Sprint 1", ax4: "Marketing", ax5: "Consumer" } },
            { id: "Feature 5: MFA Security", axesValues: { ax1: 6, ax2: 9, ax3: "Sprint 1", ax4: "Core Feature", ax5: "Enterprise" } },
            { id: "Feature 6: CSV Import/Export", axesValues: { ax1: 4, ax2: 7, ax3: "Sprint 2", ax4: "Core Feature", ax5: "SMB" } },
            { id: "Feature 7: Help Docs Portal", axesValues: { ax1: 2, ax2: 5, ax3: "Sprint 3", ax4: "Docs", ax5: "All" } },
            { id: "Feature 8: Slack Integration", axesValues: { ax1: 5, ax2: 6, ax3: "Sprint 3", ax4: "Core Feature", ax5: "SMB" } },
            { id: "Feature 9: Mobile Responsive", axesValues: { ax1: 7, ax2: 9, ax3: "Sprint 2", ax4: "UI/UX", ax5: "Consumer" } },
            { id: "Feature 10: Query Speed Optimize", axesValues: { ax1: 5, ax2: 8, ax3: "Sprint 2", ax4: "DevOps", ax5: "All" } },
            { id: "Feature 11: Feedback Widget", axesValues: { ax1: 2, ax2: 4, ax3: "Sprint 4", ax4: "UI/UX", ax5: "Consumer" } }
        ],
        rawLinks: [
            { source: "Feature 4: Referral Link", target: "Feature 2: Advanced Search", weight: 1 },
            { source: "Feature 5: MFA Security", target: "Feature 2: Advanced Search", weight: 2 },
            { source: "Feature 9: Mobile Responsive", target: "Feature 11: Feedback Widget", weight: 1 }
        ],
        nextAxisId: 6,
        selections: { x: "ax1", y: "ax2", color: "ax3", shape: "none", labelPos: "bottom", group: "ax4" }
    },
    nine_box: {
        name: '9-Box Talent Grid / 人材評価・9ボックス',
        axesMaster: [
            { id: "ax1", name: "Performance / \u696d\u7e3e\u8a55\u4fa1", type: "select", items: ["Low", "Medium", "High"], freeItems: [] },
            { id: "ax2", name: "Potential / \u30dd\u30c6\u30f3\u30b7\u30e3\u30eb", type: "select", items: ["Low", "Medium", "High"], freeItems: [] },
            { id: "ax3", name: "Department / \u6240\u5c5e\u90e8\u7f72", type: "select", items: ["Engineering", "Sales", "Design", "QA", "HR", "Support", "Finance"], freeItems: [] },
            { id: "ax4", name: "Leadership Track / \u6b21\u4e16\u4ee3\u30ea\u30fc\u30c0\u30fc\u5019\u88dc", type: "select", items: ["Yes", "No"], freeItems: [] },
            { 
                id: "ax5", 
                name: "Job Title / \u5f79\u8077", 
                type: "select", 
                items: ["VP", "Director", "Manager", "Architect", "Senior Lead", "Staff Specialist", "Associate", "Intern"], 
                freeItems: [],
                customSizes: {
                    "VP": 300,
                    "Director": 250,
                    "Manager": 200,
                    "Architect": 170,
                    "Senior Lead": 140,
                    "Staff Specialist": 110,
                    "Associate": 80,
                    "Intern": 50
                }
            },
            { id: "ax6", name: "Salary (Annual) / \u5e74\u53ce", type: "currency", currency: "JPY" }
        ],
        rawNodes: [
            { id: "David Miller", image: "./Person_images/Man_20s202606131553.jpeg", axesValues: { ax1: "Medium", ax2: "High", ax3: "Engineering", ax4: "No", ax5: "Associate", ax6: 4500000 } },
            { id: "Lucas Silva", image: "./Person_images/Man_20s_202606131650.jpeg", axesValues: { ax1: "Low", ax2: "Medium", ax3: "Sales", ax4: "No", ax5: "Associate", ax6: 4200000 } },
            { id: "Alex Chen", image: "./Person_images/Man_30s_202606131553.jpeg", axesValues: { ax1: "High", ax2: "High", ax3: "Engineering", ax4: "Yes", ax5: "Senior Lead", ax6: 7200000 } },
            { id: "Marcus Dupont", image: "./Person_images/Man_30s_202606131648.jpeg", axesValues: { ax1: "Medium", ax2: "Medium", ax3: "Sales", ax4: "Yes", ax5: "Manager", ax6: 6800000 } },
            { id: "Robert Johansson", image: "./Person_images/Man_40s_202606131553.jpeg", axesValues: { ax1: "High", ax2: "Medium", ax3: "Engineering", ax4: "Yes", ax5: "Director", ax6: 9500000 } },
            { id: "Michael Smith", image: "./Person_images/Man_50s_202606131553.jpeg", axesValues: { ax1: "High", ax2: "Medium", ax3: "Sales", ax4: "Yes", ax5: "VP", ax6: 13000000 } },
            { id: "Thomas Muller", image: "./Person_images/Man_50s_2026061315534.jpeg", axesValues: { ax1: "Medium", ax2: "Medium", ax3: "Finance", ax4: "No", ax5: "Director", ax6: 10500000 } },
            { id: "Arthur Pendelton", image: "./Person_images/Man_50s_202606131648.jpeg", axesValues: { ax1: "High", ax2: "Low", ax3: "Support", ax4: "No", ax5: "Staff Specialist", ax6: 8000000 } },
            { id: "Emily Watson", image: "./Person_images/Woman_20s_202606131552.jpeg", axesValues: { ax1: "High", ax2: "High", ax3: "Design", ax4: "No", ax5: "Associate", ax6: 4600000 } },
            { id: "Chloe Kim", image: "./Person_images/Woman_20s_202606131553.jpeg", axesValues: { ax1: "Medium", ax2: "High", ax3: "QA", ax4: "No", ax5: "Intern", ax6: 2500000 } },
            { id: "Sofia Rodriguez", image: "./Person_images/Woman_30s_202606131554.jpeg", axesValues: { ax1: "High", ax2: "High", ax3: "Design", ax4: "Yes", ax5: "Senior Lead", ax6: 7000000 } },
            { id: "Sarah Jenkins", image: "./Person_images/Woman_30s_202606131555.jpeg", axesValues: { ax1: "Medium", ax2: "High", ax3: "Engineering", ax4: "Yes", ax5: "Architect", ax6: 8500000 } },
            { id: "Emma Davis", image: "./Person_images/Woman_30s_202606131648.jpeg", axesValues: { ax1: "Medium", ax2: "Medium", ax3: "HR", ax4: "Yes", ax5: "Manager", ax6: 6500000 } },
            { id: "Aisha Rahman", image: "./Person_images/Woman_30s_202606131649.jpeg", axesValues: { ax1: "Low", ax2: "Medium", ax3: "Support", ax4: "No", ax5: "Associate", ax6: 4800000 } },
            { id: "Helena Carter", image: "./Person_images/Woman_50s_202606131558.jpeg", axesValues: { ax1: "High", ax2: "High", ax3: "HR", ax4: "Yes", ax5: "VP", ax6: 12500000 } }
        ],
        rawLinks: [
            { source: "Michael Smith", target: "Robert Johansson", weight: 3 },
            { source: "Michael Smith", target: "Thomas Muller", weight: 3 },
            { source: "Michael Smith", target: "Helena Carter", weight: 3 },
            { source: "Robert Johansson", target: "Alex Chen", weight: 2 },
            { source: "Robert Johansson", target: "Sarah Jenkins", weight: 2 },
            { source: "Alex Chen", target: "David Miller", weight: 1 },
            { source: "Sarah Jenkins", target: "Chloe Kim", weight: 1 },
            { source: "Helena Carter", target: "Emma Davis", weight: 2 },
            { source: "Helena Carter", target: "Marcus Dupont", weight: 2 },
            { source: "Helena Carter", target: "Sofia Rodriguez", weight: 2 },
            { source: "Emma Davis", target: "Aisha Rahman", weight: 1 },
            { source: "Marcus Dupont", target: "Lucas Silva", weight: 1 },
            { source: "Sofia Rodriguez", target: "Emily Watson", weight: 1 }
        ],
        nextAxisId: 7,
        selections: { x: "ax1", y: "ax2", color: "ax3", shape: "ax4", labelPos: "bottom", group: "none" }
    },
    journey_map: {
        name: 'Customer Journey Map / \u30ab\u30b9\u30bf\u30de\u30fc\u30b8\u30e3\u30fc\u30cb\u30fc\u30de\u30c3\u30d7',
        axesMaster: [
            { id: "ax1", name: "Journey Stage", type: "select", items: ["1-Awareness", "2-Consideration", "3-Purchase", "4-Onboarding", "5-Retention", "6-Advocacy"], freeItems: [] },
            { id: "ax2", name: "Satisfaction Score (1-5)", type: "number" },
            { id: "ax3", name: "Channel", type: "select", items: ["Google Ads", "Organic Search", "Social Media", "App Store", "Email Notification", "Customer Support"], freeItems: [] },
            { id: "ax4", name: "Touchpoint Type", type: "select", items: ["Digital UI", "Email Notification", "Support Staff Interaction", "Phone Call"], freeItems: [] },
            { id: "ax5", name: "Device", type: "select", items: ["Desktop Web", "Mobile Web", "iOS App", "Android App", "Omni"], freeItems: [] },
            { id: "ax6", name: "Improvement Priority", type: "select", items: ["Immediate Action", "High", "Medium", "Low"], freeItems: [] }
        ],
        rawNodes: [
            { id: "Step 1: Ad Click", axesValues: { ax1: "1-Awareness", ax2: 4, ax3: "Google Ads", ax4: "Digital UI", ax5: "Mobile Web", ax6: "Low" } },
            { id: "Step 2: Sign-up Trial", axesValues: { ax1: "2-Consideration", ax2: 5, ax3: "Organic Search", ax4: "Digital UI", ax5: "Desktop Web", ax6: "Low" } },
            { id: "Step 3: Checkout Error", axesValues: { ax1: "3-Purchase", ax2: 2, ax3: "App Store", ax4: "Digital UI", ax5: "iOS App", ax6: "Immediate Action" } },
            { id: "Step 4: Support Chat", axesValues: { ax1: "3-Purchase", ax2: 4, ax3: "Customer Support", ax4: "Support Staff Interaction", ax5: "Omni", ax6: "Medium" } },
            { id: "Step 5: Welcome Email", axesValues: { ax1: "4-Onboarding", ax2: 4, ax3: "Email Notification", ax4: "Email Notification", ax5: "Omni", ax6: "Medium" } },
            { id: "Step 6: First Value Set", axesValues: { ax1: "4-Onboarding", ax2: 5, ax3: "Organic Search", ax4: "Digital UI", ax5: "Desktop Web", ax6: "Low" } },
            { id: "Step 7: Push Reminder", axesValues: { ax1: "5-Retention", ax2: 3, ax3: "Email Notification", ax4: "Email Notification", ax5: "Android App", ax6: "High" } },
            { id: "Step 8: Monthly Bill", axesValues: { ax1: "5-Retention", ax2: 4, ax3: "Email Notification", ax4: "Email Notification", ax5: "Omni", ax6: "Low" } },
            { id: "Step 9: Help Ticket", axesValues: { ax1: "5-Retention", ax2: 3, ax3: "Customer Support", ax4: "Phone Call", ax5: "Omni", ax6: "High" } },
            { id: "Step 10: Friend Invite", axesValues: { ax1: "6-Advocacy", ax2: 5, ax3: "Social Media", ax4: "Digital UI", ax5: "iOS App", ax6: "Low" } },
            { id: "Step 11: Write App Review", axesValues: { ax1: "6-Advocacy", ax2: 5, ax3: "App Store", ax4: "Digital UI", ax5: "iOS App", ax6: "Low" } }
        ],
        rawLinks: [
            { source: "Step 1: Ad Click", target: "Step 2: Sign-up Trial", weight: 1 },
            { source: "Step 2: Sign-up Trial", target: "Step 3: Checkout Error", weight: 1 },
            { source: "Step 3: Checkout Error", target: "Step 4: Support Chat", weight: 2 },
            { source: "Step 4: Support Chat", target: "Step 5: Welcome Email", weight: 1 },
            { source: "Step 5: Welcome Email", target: "Step 6: First Value Set", weight: 1 },
            { source: "Step 6: First Value Set", target: "Step 7: Push Reminder", weight: 1 },
            { source: "Step 7: Push Reminder", target: "Step 8: Monthly Bill", weight: 1 },
            { source: "Step 8: Monthly Bill", target: "Step 9: Help Ticket", weight: 1 },
            { source: "Step 8: Monthly Bill", target: "Step 10: Friend Invite", weight: 2 },
            { source: "Step 10: Friend Invite", target: "Step 11: Write App Review", weight: 1 }
        ],
        nextAxisId: 7,
        selections: { x: "ax1", y: "ax2", color: "ax3", shape: "none", labelPos: "bottom", group: "ax6" }
    },
    system_map: {
        name: 'System Architecture Map / システム構成マップ',
        axesMaster: [
            { id: "ax1", name: "Layer / Tier", type: "select", items: ["Security/WAF", "DNS/CDN", "Frontend Web", "API/Backend", "Database/Cache", "Storage/Queue"], freeItems: [] },
            { id: "ax2", name: "Environment", type: "select", items: ["Production", "Staging", "Testing", "Development"], freeItems: [] },
            { id: "ax3", name: "AWS Service Type", type: "select", items: ["Route53/CloudFront", "EC2/Amplify", "ECS/Lambda", "RDS/ElastiCache", "S3/EFS", "SQS/SNS", "WAF/Shield"], freeItems: [] },
            { id: "ax4", name: "Security Zone", type: "select", items: ["Public Facing", "DMZ", "Private VPC", "Internal Only"], freeItems: [] },
            { id: "ax5", name: "Data Sensitivity", type: "select", items: ["Public", "Internal Only", "Confidential PII", "Highly Restricted"], freeItems: [] },
            { id: "ax6", name: "Backup Policy", type: "select", items: ["Real-time Sync", "Daily Snapshot", "Weekly Backup", "No Backup"], freeItems: [] }
        ],
        rawNodes: [
            { id: "WAF & Shield", axesValues: { ax1: "Security/WAF", ax2: "Production", ax3: "WAF/Shield", ax4: "Public Facing", ax5: "Public", ax6: "No Backup" } },
            { id: "Route 53 DNS", axesValues: { ax1: "DNS/CDN", ax2: "Production", ax3: "Route53/CloudFront", ax4: "Public Facing", ax5: "Public", ax6: "No Backup" } },
            { id: "CloudFront CDN", axesValues: { ax1: "DNS/CDN", ax2: "Production", ax3: "Route53/CloudFront", ax4: "Public Facing", ax5: "Public", ax6: "No Backup" } },
            { id: "React Web App", axesValues: { ax1: "Frontend Web", ax2: "Production", ax3: "EC2/Amplify", ax4: "DMZ", ax5: "Public", ax6: "Daily Snapshot" } },
            { id: "API Lambda Proxy", axesValues: { ax1: "API/Backend", ax2: "Production", ax3: "ECS/Lambda", ax4: "Private VPC", ax5: "Internal Only", ax6: "No Backup" } },
            { id: "Auth0 Provider", axesValues: { ax1: "Security/WAF", ax2: "Production", ax3: "WAF/Shield", ax4: "Public Facing", ax5: "Confidential PII", ax6: "Real-time Sync" } },
            { id: "S3 Static Assets", axesValues: { ax1: "Storage/Queue", ax2: "Production", ax3: "S3/EFS", ax4: "DMZ", ax5: "Public", ax6: "Daily Snapshot" } },
            { id: "ECS Task Server", axesValues: { ax1: "API/Backend", ax2: "Production", ax3: "ECS/Lambda", ax4: "Private VPC", ax5: "Internal Only", ax6: "Daily Snapshot" } },
            { id: "Redis Cache Cluster", axesValues: { ax1: "Database/Cache", ax2: "Production", ax3: "RDS/ElastiCache", ax4: "Private VPC", ax5: "Internal Only", ax6: "No Backup" } },
            { id: "PostgreSQL RDS", axesValues: { ax1: "Database/Cache", ax2: "Production", ax3: "RDS/ElastiCache", ax4: "Internal Only", ax5: "Highly Restricted", ax6: "Real-time Sync" } },
            { id: "SQS Message Queue", axesValues: { ax1: "Storage/Queue", ax2: "Production", ax3: "SQS/SNS", ax4: "Private VPC", ax5: "Internal Only", ax6: "No Backup" } },
            { id: "Cold Vault Storage", axesValues: { ax1: "Storage/Queue", ax2: "Production", ax3: "S3/EFS", ax4: "Internal Only", ax5: "Highly Restricted", ax6: "Weekly Backup" } }
        ],
        rawLinks: [
            { source: "WAF & Shield", target: "CloudFront CDN", weight: 2 },
            { source: "Route 53 DNS", target: "CloudFront CDN", weight: 2 },
            { source: "CloudFront CDN", target: "React Web App", weight: 2 },
            { source: "React Web App", target: "API Lambda Proxy", weight: 2 },
            { source: "React Web App", target: "Auth0 Provider", weight: 2 },
            { source: "API Lambda Proxy", target: "ECS Task Server", weight: 2 },
            { source: "ECS Task Server", target: "Redis Cache Cluster", weight: 1 },
            { source: "ECS Task Server", target: "PostgreSQL RDS", weight: 3 },
            { source: "ECS Task Server", target: "SQS Message Queue", weight: 2 },
            { source: "PostgreSQL RDS", target: "Cold Vault Storage", weight: 2 }
        ],
        nextAxisId: 7,
        selections: { x: "ax1", y: "ax2", color: "ax3", shape: "ax4", labelPos: "bottom", group: "none" }
    }
};

// === Templates & Startup Dashboard Functions ===
function loadTemplate(key) {
    const tData = templatesData[key];
    if (!tData) return;
    if (projects.length > 0) saveCurrentState();
    
    // Clear stacks
    undoStack = [];
    redoStack = [];
    updateUndoRedoButtons();
    
    let axesMaster = JSON.parse(JSON.stringify(tData.axesMaster));
    let rawNodes = JSON.parse(JSON.stringify(tData.rawNodes));
    let rawLinks = JSON.parse(JSON.stringify(tData.rawLinks));
    let selections = {...tData.selections};
    
    // 無料版の場合の自動スライス処理
    if (!window.isPremiumUser) {
        // 1. フィールド数を3個までに制限
        axesMaster = axesMaster.slice(0, 3);
        const allowedAxisIds = axesMaster.map(a => a.id);
        
        // 2. selectタイプ項目の項目数を5個までに制限
        const allowedItemsMap = {};
        axesMaster.forEach(a => {
            if (a.type === 'select' && a.items) {
                a.items = a.items.slice(0, 5);
                allowedItemsMap[a.id] = a.items;
            }
        });
        
        // 3. ノード数を7個までに制限
        rawNodes = rawNodes.slice(0, 7);
        const allowedNodeIds = rawNodes.map(n => n.id);
        
        // 4. ノードに紐づく値の調整（除外されたフィールドの削除、除外された選択肢の未設定化）
        rawNodes.forEach(n => {
            if (n.axesValues) {
                Object.keys(n.axesValues).forEach(axId => {
                    if (!allowedAxisIds.includes(axId)) {
                        delete n.axesValues[axId];
                    } else if (allowedItemsMap[axId]) {
                        const val = n.axesValues[axId];
                        if (!allowedItemsMap[axId].includes(val)) {
                            n.axesValues[axId] = "未設定";
                        }
                    }
                });
            }
        });
        
        // 5. リンクの絞り込み
        rawLinks = rawLinks.filter(l => {
            const s = typeof l.source === 'object' ? l.source.id : l.source;
            const t = typeof l.target === 'object' ? l.target.id : l.target;
            return allowedNodeIds.includes(s) && allowedNodeIds.includes(t);
        });
        
        // 6. x, y, color などの選択状態の調整
        const checkSelection = (field) => {
            if (selections[field] !== 'none' && !allowedAxisIds.includes(selections[field])) {
                selections[field] = 'none';
            }
        };
        checkSelection('x');
        checkSelection('y');
        checkSelection('color');
        checkSelection('shape');
        checkSelection('group');
    }
    
    const pid = nextProjectId++;
    const gid = nextGraphId++;
    const newProject = {
        id: pid,
        name: tData.name.split(' / ')[0] + ' ' + pid,
        memo: '',
        projectAxesValues: {},
        projectAxesMaster: [],
        nextProjectAxisId: 1,
        axesMaster: axesMaster,
        rawNodes: rawNodes,
        rawLinks: rawLinks,
        nextAxisId: tData.nextAxisId,
        graphs: [{ id: gid, name: 'Graph 1', selections: selections }],
        activeGraphIdx: 0
    };
    projects.push(newProject);
    loadProjectAndGraph(projects.length - 1, 0);
    renderProjectListTable();
    isPendingCloseAfterSave = false;
    
    // Request Base64 conversion for local images in template
    newProject.rawNodes.forEach(n => {
        if (n.image && !n.image.startsWith('data:')) {
            sendMessageToHost({ type: 'RequestLocalImageBase64', path: n.image, taskId: n.id });
        }
    });
    
    const loadedMsg = !window.isPremiumUser 
        ? (currentLang === 'ja' ? '無料版制限に合わせて簡易テンプレートを読み込みました' : 'Loaded simplified template (Free Version limit applied).')
        : (currentLang === 'ja' ? '詳細テンプレートを読み込みました' : 'Loaded detailed template successfully.');
    showNotification(loadedMsg, 'success');
}

function loadTemplateFromStartup(key) {
    loadTemplate(key);
    closeStartupModal();
}

function startFromScratch() {
    const hadProjects = projects.length > 0;
    if (hadProjects) saveCurrentState();
    // Clear stacks
    undoStack = [];
    redoStack = [];
    updateUndoRedoButtons();
    
    const pid = nextProjectId++;
    const gid = nextGraphId++;
    const newProject = {
        id: pid,
        name: 'Project ' + pid,
        memo: '',
        projectAxesValues: {},
        projectAxesMaster: [],
        nextProjectAxisId: 1,
        axesMaster: [
            { id: "ax1", name: "Status", type: "select", items: ["To Do", "In Progress", "Done"], freeItems: [] }
        ],
        rawNodes: [],
        rawLinks: [],
        nextAxisId: 2,
        graphs: [{ id: gid, name: 'Graph 1', selections: {x:'none',y:'none',color:'none',shape:'none',labelPos:'bottom',group:'none'} }],
        activeGraphIdx: 0
    };
    projects.push(newProject);
    loadProjectAndGraph(projects.length - 1, 0);
    renderProjectListTable();
    if (!hadProjects) {
        isDirty = false;
        currentActiveFilePath = "";
        sendMessageToHost({ type: 'DocumentStatusChanged', isDirty: false, clearFilePath: true });
    } else {
        isDirty = true;
        syncDocumentStatusUI(true);
    }
    isPendingCloseAfterSave = false;
    closeStartupModal();
}

function triggerOpenFileFromStartup() {
    sendMessageToHost({ type: 'OpenProjectRequest' });
}

function showStartupDashboard() {
    openModal('startup-dashboard-modal');
}

function closeStartupModal() {
    closeModal('startup-dashboard-modal');
}

window.loadTemplate = loadTemplate;
window.loadTemplateFromStartup = loadTemplateFromStartup;
window.startFromScratch = startFromScratch;
window.triggerOpenFileFromStartup = triggerOpenFileFromStartup;
window.showStartupDashboard = showStartupDashboard;
window.closeStartupModal = closeStartupModal;

// ==========================================
// Project Custom Fields & Manager Controls
// ==========================================

let currentManagerTab = 'list';
let activeEditingProjectIdx = null;

function openProjectManagerModal(defaultTab = 'list') {
    saveCurrentState(); // Ensure current active state is saved
    const modal = document.getElementById('project-manager-modal');
    if (!modal) return;
    modal.style.display = 'flex';
    modal.classList.add('show');
    switchProjectManagerTab(defaultTab);
}
window.openProjectManagerModal = openProjectManagerModal;

function closeProjectManagerModal() {
    const modal = document.getElementById('project-manager-modal');
    if (modal) {
        modal.classList.remove('show');
        setTimeout(() => { modal.style.display = 'none'; }, 200);
    }
}
window.closeProjectManagerModal = closeProjectManagerModal;

function closeProjectManagerModalOnOverlay(event) {
    if (event.target === document.getElementById('project-manager-modal')) {
        closeProjectManagerModal();
    }
}
window.closeProjectManagerModalOnOverlay = closeProjectManagerModalOnOverlay;

function switchProjectManagerTab(tab) {
    currentManagerTab = tab;
    const listBtn = document.getElementById('project-list-tab-btn');
    const fieldsBtn = document.getElementById('project-fields-tab-btn');
    const listTab = document.getElementById('project-list-tab');
    const fieldsTab = document.getElementById('project-fields-tab');
    
    if (tab === 'list') {
        if (listBtn) {
            listBtn.classList.add('active');
            listBtn.style.cssText = '';
        }
        if (fieldsBtn) {
            fieldsBtn.classList.remove('active');
            fieldsBtn.style.cssText = '';
        }
        if (listTab) listTab.style.setProperty('display', 'block', 'important');
        if (fieldsTab) fieldsTab.style.setProperty('display', 'none', 'important');
        renderProjectListTable();
    } else {
        if (fieldsBtn) {
            fieldsBtn.classList.add('active');
            fieldsBtn.style.cssText = '';
        }
        if (listBtn) {
            listBtn.classList.remove('active');
            listBtn.style.cssText = '';
        }
        if (fieldsTab) fieldsTab.style.setProperty('display', 'block', 'important');
        if (listTab) listTab.style.setProperty('display', 'none', 'important');
        renderProjectFieldsTable();
    }
}
window.switchProjectManagerTab = switchProjectManagerTab;

function renderProjectListTable() {
    const head = document.getElementById('project-list-grid-head');
    const body = document.getElementById('project-list-grid-body');
    if (!head || !body) return;

    // Build header – same pattern as renderTaskTable
    let headerHtml = `<th style="width: 40px; text-align: center;"><input type="checkbox" id="project-list-select-all" onchange="toggleSelectAllProjects(this.checked)" style="width: 16px; height: 16px; cursor: pointer;"></th>`;
    headerHtml += `<th style="width: 150px;">${currentLang === 'ja' ? 'プロジェクト名' : 'Project Name'}</th>`;
    headerHtml += `<th style="width: 200px;">${currentLang === 'ja' ? 'プロジェクトメモ' : 'Memo'}</th>`;

    projectAxesMaster.forEach(ax => {
        headerHtml += `<th>${escapeHtml(ax.name)}</th>`;
    });
    head.innerHTML = headerHtml;

    body.innerHTML = '';
    projects.forEach((p, pi) => {
        const tr = document.createElement('tr');
        if (pi === activeProjectIdx) {
            tr.style.background = 'rgba(59, 130, 246, 0.05)';
        }

        // Checkbox – same as renderTaskTable
        const tdCheck = document.createElement('td');
        tdCheck.style.textAlign = 'center';
        tdCheck.innerHTML = `<input type="checkbox" class="project-row-checkbox" data-pi="${pi}" style="width: 16px; height: 16px; cursor: pointer;" />`;
        tr.appendChild(tdCheck);

        // Name – solid border, matching renderTaskTable
        const tdName = document.createElement('td');
        tdName.innerHTML = `<input type="text" value="${escapeHtml(p.name)}" style="width:100%; box-sizing:border-box; padding:6px; border:1px solid #cbd5e1; border-radius:4px; font-weight:bold;" onchange="saveProjectListName(${pi}, this.value)">`;
        tr.appendChild(tdName);

        // Memo – solid border, matching renderTaskTable
        const tdMemo = document.createElement('td');
        tdMemo.innerHTML = `<input type="text" value="${escapeHtml(p.memo || '')}" placeholder="${currentLang === 'ja' ? 'メモ...' : 'Memo...'}" style="width:100%; box-sizing:border-box; padding:6px; border:1px solid #cbd5e1; border-radius:4px; font-size:12px; color:#64748b;" onchange="saveProjectListMemo(${pi}, this.value)">`;
        tr.appendChild(tdMemo);

        // Dynamic field columns
        p.projectAxesValues = p.projectAxesValues || {};
        projectAxesMaster.forEach(ax => {
            const tdVal = document.createElement('td');
            const val = p.projectAxesValues[ax.id];

            if (ax.type === 'select') {
                let optionsHtml = `<option value="未設定" ${(!val || val === '未設定') ? 'selected' : ''}>${t('unset')}</option>`;
                (ax.items || []).forEach(opt => {
                    optionsHtml += `<option value="${escapeHtml(opt)}" ${val === opt ? 'selected' : ''}>${escapeHtml(opt)}</option>`;
                });
                tdVal.innerHTML = `<select style="width:100%; padding:6px; border:1px solid #cbd5e1; border-radius:4px;" onchange="saveProjectListValue(${pi}, '${ax.id}', this.value)">${optionsHtml}</select>`;
            } else if (ax.type === 'number') {
                tdVal.innerHTML = `<input type="number" step="any" value="${val !== undefined ? escapeHtml(String(val)) : ''}" style="width:100%; padding:6px; border:1px solid #cbd5e1; border-radius:4px; box-sizing:border-box;" onchange="saveProjectListValue(${pi}, '${ax.id}', this.value ? parseFloat(this.value) : null)">`;
            } else if (ax.type === 'currency') {
                const sym = escapeHtml(ax.currency || '¥');
                tdVal.innerHTML = `<div style="display:flex; align-items:center; gap:4px;"><span>${sym}</span><input type="number" step="1" value="${val !== undefined ? escapeHtml(String(val)) : ''}" style="flex:1; padding:6px; border:1px solid #cbd5e1; border-radius:4px; box-sizing:border-box;" onchange="saveProjectListValue(${pi}, '${ax.id}', this.value ? parseFloat(this.value) : null)"></div>`;
            } else if (ax.type === 'date_period') {
                const startVal = val?.start || '';
                const endVal = val?.end || '';
                tdVal.innerHTML = `<div style="display:flex; flex-direction:column; gap:2px;"><input type="date" value="${escapeHtml(startVal)}" title="${currentLang === 'ja' ? '開始日 (任意)' : 'Start Date (Optional)'}" style="width:100%; padding:4px; border:1px solid #cbd5e1; border-radius:4px; box-sizing:border-box;" onchange="saveProjectListDateValue(${pi}, '${ax.id}', 'start', this.value)"><input type="date" value="${escapeHtml(endVal)}" title="${currentLang === 'ja' ? '終了日' : 'End Date'}" style="width:100%; padding:4px; border:1px solid #cbd5e1; border-radius:4px; box-sizing:border-box;" onchange="saveProjectListDateValue(${pi}, '${ax.id}', 'end', this.value)"></div>`;
            }
            tr.appendChild(tdVal);
        });

        body.appendChild(tr);
    });
}
window.renderProjectListTable = renderProjectListTable;


function renderProjectFieldsTable() {
    const thead = document.getElementById('project-fields-grid-head');
    const tbody = document.getElementById('project-fields-grid-body');
    if (!thead || !tbody) return;

    thead.innerHTML = "";
    tbody.innerHTML = "";

    if (projectAxesMaster.length === 0) {
        thead.innerHTML = `<tr><th>${currentLang === 'ja' ? 'フィールド設定' : 'Field Settings'}</th></tr>`;
        tbody.innerHTML = `<tr><td style="text-align:center; padding: 40px; color: var(--panel-muted); font-size:13px; font-weight:500;">
            <div style="font-size:32px; margin-bottom:12px;">⚙️</div>
            ${currentLang === 'ja' ? 'プロジェクト用フィールドがありません。「フィールドを追加」をクリックして作成してください。' : 'No project fields defined. Click "Add Field" to create one.'}
        </td></tr>`;
        return;
    }

    // Build header row
    const trHead = document.createElement("tr");
    projectAxesMaster.forEach(axis => {
        const th = document.createElement("th");
        th.setAttribute("draggable", "true");
        const colWidth = tableColWidths['proj_field_' + axis.id] || "250px";
        th.style.width = colWidth;
        th.style.minWidth = "180px";
        th.style.position = "relative";
        th.setAttribute("data-col-id", 'proj_field_' + axis.id);

        const axType = axis.type || 'select';
        
        let currencySelectorHtml = '';
        if (axType === 'currency') {
            currencySelectorHtml = `
                <select onchange="updateProjectFieldCurrency('${axis.id}', this.value)" style="padding:4px 6px; font-size:12px; border-radius:3px; background:var(--bg); border:1px solid #cbd5e1; color:var(--text); max-width:80px;">
                    <option value="¥" ${axis.currency==='¥'?'selected':''}>JPY (¥)</option>
                    <option value="$" ${axis.currency==='$'?'selected':''}>USD ($)</option>
                    <option value="€" ${axis.currency==='€'?'selected':''}>EUR (€)</option>
                </select>
            `;
        }

        th.innerHTML = `
            <div style="display:flex; flex-direction:column; gap:6px; margin-right:10px;">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:5px;">
                    <div style="display:flex; align-items:center; gap:4px; flex:1;">
                        <span class="field-drag-handle" style="cursor:grab; font-size:12px; color:var(--text-light); user-select:none; padding-right:2px;" title="${currentLang==='ja'?'ドラッグして列順を移動':'Drag to reorder column'}">⋮⋮</span>
                        <input type="checkbox" class="project-field-header-cb" data-axis-id="${axis.id}" title="${currentLang === 'ja' ? 'フィールドを選択' : 'Select Field'}" style="width: 16px; height: 16px; cursor: pointer;">
                        <input type="text" value="${escapeHtml(axis.name)}" style="font-weight:bold; flex:1; min-width:0;" onchange="updateProjectFieldName('${axis.id}', this.value)">
                    </div>
                </div>
                <div style="display:flex; gap:6px; align-items:center;">
                    <select onchange="updateProjectFieldType('${axis.id}', this.value)" style="flex:1; padding:4px 6px; font-size:12px; border-radius:3px; background:var(--bg); border:1px solid #cbd5e1; color:var(--text); outline:none; cursor:pointer;">
                        <option value="select" ${axType==='select'?'selected':''}>${t('type_select')}</option>
                        <option value="number" ${axType==='number'?'selected':''}>${t('type_number')}</option>
                        <option value="currency" ${axType==='currency'?'selected':''}>${t('type_currency')}</option>
                        <option value="date_period" ${axType==='date_period'?'selected':''}>${t('type_date_period')}</option>
                    </select>
                    ${currencySelectorHtml}
                </div>
            </div>
            <div class="resizer"></div>
        `;

        // Column drag-and-drop listeners
        th.addEventListener('dragstart', (e) => {
            e.dataTransfer.setData("text/plain", axis.id);
            th.classList.add('dragging');
        });
        th.addEventListener('dragend', () => {
            th.classList.remove('dragging');
            th.classList.remove('field-drag-over');
        });
        th.addEventListener('dragover', (e) => {
            e.preventDefault();
            th.classList.add('field-drag-over');
        });
        th.addEventListener('dragleave', () => {
            th.classList.remove('field-drag-over');
        });
        th.addEventListener('drop', (e) => {
            e.preventDefault();
            th.classList.remove('field-drag-over');
            const srcId = e.dataTransfer.getData("text/plain");
            const tgtId = axis.id;
            if (srcId && srcId !== tgtId) {
                captureUndoSnapshot();
                const srcIdx = projectAxesMaster.findIndex(a => a.id === srcId);
                const tgtIdx = projectAxesMaster.findIndex(a => a.id === tgtId);
                if (srcIdx > -1 && tgtIdx > -1) {
                    const [dragged] = projectAxesMaster.splice(srcIdx, 1);
                    projectAxesMaster.splice(tgtIdx, 0, dragged);
                    renderProjectFieldsTable();
                }
            }
        });

        trHead.appendChild(th);
    });
    thead.appendChild(trHead);

    // Build body row
    const trBody = document.createElement("tr");
    projectAxesMaster.forEach(axis => {
        const td = document.createElement("td");
        td.style.verticalAlign = "top";

        const axType = axis.type || 'select';
        if (axType !== 'select') {
            td.innerHTML = `
                <div style="padding:24px 16px; text-align:center; color:var(--text-light); font-size:13px; font-weight:500; display:flex; flex-direction:column; align-items:center; gap:12px; height:100%; justify-content:center;">
                    <span style="font-size:28px; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.1));">📊</span>
                    <span style="line-height:1.5; color:var(--text-light);">${t('type_info_' + axType)}</span>
                </div>
            `;
        } else {
            const itemsCont = document.createElement("div");
            itemsCont.className = "master-col-list";

            let orderIdx = 1;
            (axis.items || []).forEach((item, oidx) => {
                const pill = document.createElement("div");
                pill.className = "master-item-pill";
                pill.style.cssText = "display:flex; align-items:center; gap:4px; padding:6px 8px; margin-bottom:6px;";
                pill.innerHTML = `
                    <span class="item-index" style="font-size:11px; color:#94a3b8; min-width:18px;">${orderIdx++}.</span>
                    <input type="text" value="${escapeHtml(item)}" onchange="updateProjectFieldOptionName('${axis.id}', ${oidx}, this.value)" style="flex:1; min-width:60px; font-size:13px; padding:2px 4px; border-radius:3px; border:1px solid #cbd5e1; background:var(--bg); color:var(--text);">
                    <input type="checkbox" class="project-field-option-cb" data-axis-id="${axis.id}" data-item-value="${escapeHtml(item)}" title="${currentLang === 'ja' ? '項目を選択' : 'Select Item'}" style="width: 16px; height: 16px; cursor: pointer; margin-left: 4px;">
                `;
                itemsCont.appendChild(pill);
            });

            const addBox = document.createElement("div");
            addBox.className = "add-master-item-box";
            const inpId = `new-opt-proj-${axis.id}`;
            addBox.innerHTML = `<input type="text" id="${inpId}" placeholder="${t('new_item_ph')}" onkeydown="if(event.key==='Enter') addProjectFieldOption('${axis.id}', document.getElementById('${inpId}').value)"><button onclick="addProjectFieldOption('${axis.id}', document.getElementById('${inpId}').value)">${t('btn_add')}</button>`;

            td.appendChild(itemsCont);
            td.appendChild(addBox);
        }
        trBody.appendChild(td);
    });
    tbody.appendChild(trBody);
    initTableResizing('#project-fields-grid-table');
}
window.renderProjectFieldsTable = renderProjectFieldsTable;


function addNewProjectField() {
    captureUndoSnapshot();
    const newId = 'p_ax_' + nextProjectAxisId++;
    const baseName = currentLang === 'ja' ? '新規フィールド' : 'New Field';
    let name = baseName;
    let c = 1;
    while (projectAxesMaster.some(ax => ax.name === name)) {
        name = `${baseName} ${c++}`;
    }
    projectAxesMaster.push({
        id: newId,
        name: name,
        type: 'select',
        items: [],
        currency: '¥'
    });
    renderProjectFieldsTable();
}
window.addNewProjectField = addNewProjectField;

async function deleteSelectedProjectFields() {
    const checkedFields = document.querySelectorAll('.project-field-header-cb:checked');
    const checkedOptions = document.querySelectorAll('.project-field-option-cb:checked');

    if (checkedFields.length === 0 && checkedOptions.length === 0) {
        showNotification(currentLang === 'ja' ? '削除するフィールドまたは選択肢が選択されていません。' : 'No fields or options selected for deletion.', 'warning');
        return;
    }

    if (!await showConfirm(currentLang === 'ja' ? '選択した項目を削除しますか？' : 'Delete selected items?')) return;
    captureUndoSnapshot();

    const fieldIdsToDelete = Array.from(checkedFields).map(cb => cb.getAttribute('data-axis-id'));
    if (fieldIdsToDelete.length > 0) {
        projectAxesMaster = projectAxesMaster.filter(ax => !fieldIdsToDelete.includes(ax.id));
        projects.forEach(p => {
            if (p.projectAxesValues) {
                fieldIdsToDelete.forEach(id => {
                    delete p.projectAxesValues[id];
                });
            }
        });
    }

    checkedOptions.forEach(cb => {
        const axId = cb.getAttribute('data-axis-id');
        const val = cb.getAttribute('data-item-value');
        if (fieldIdsToDelete.includes(axId)) return;

        const ax = projectAxesMaster.find(a => a.id === axId);
        if (ax && ax.items) {
            const oidx = ax.items.indexOf(val);
            if (oidx !== -1) {
                ax.items.splice(oidx, 1);
                projects.forEach(p => {
                    if (p.projectAxesValues && p.projectAxesValues[axId] === val) {
                        p.projectAxesValues[axId] = '未設定';
                    }
                });
            }
        }
    });

    renderProjectFieldsTable();
    showNotification(currentLang === 'ja' ? '選択された項目を削除しました' : 'Deleted selected items successfully', 'success');
}
window.deleteSelectedProjectFields = deleteSelectedProjectFields;

function updateProjectFieldName(axId, value) {
    if (!value || !value.trim()) return;
    captureUndoSnapshot();
    const ax = projectAxesMaster.find(a => a.id === axId);
    if (ax) {
        ax.name = value.trim();
        renderProjectFieldsTable();
    }
}
window.updateProjectFieldName = updateProjectFieldName;

function updateProjectFieldType(axId, value) {
    captureUndoSnapshot();
    const ax = projectAxesMaster.find(a => a.id === axId);
    if (ax) {
        ax.type = value;
        if (value === 'select') {
            ax.items = ax.items || [];
        }
        renderProjectFieldsTable();
    }
}
window.updateProjectFieldType = updateProjectFieldType;

function updateProjectFieldCurrency(axId, value) {
    captureUndoSnapshot();
    const ax = projectAxesMaster.find(a => a.id === axId);
    if (ax) {
        ax.currency = value.trim() || '¥';
        renderProjectFieldsTable();
    }
}
window.updateProjectFieldCurrency = updateProjectFieldCurrency;

function addProjectFieldOption(axId, value) {
    if (!value || !value.trim()) return;
    captureUndoSnapshot();
    const ax = projectAxesMaster.find(a => a.id === axId);
    if (ax) {
        ax.items = ax.items || [];
        if (ax.items.includes(value.trim())) {
            showNotification(t('msg_already_exists'), 'warning');
            return;
        }
        ax.items.push(value.trim());
        renderProjectFieldsTable();
    }
}
window.addProjectFieldOption = addProjectFieldOption;

function updateProjectFieldOptionName(axId, oidx, newValue) {
    if (!newValue || !newValue.trim()) return;
    captureUndoSnapshot();
    const ax = projectAxesMaster.find(a => a.id === axId);
    if (ax && ax.items) {
        const oldVal = ax.items[oidx];
        const val = newValue.trim();
        if (ax.items.includes(val) && ax.items.indexOf(val) !== oidx) {
            showNotification(t('msg_already_exists'), 'warning');
            renderProjectFieldsTable();
            return;
        }
        ax.items[oidx] = val;
        projects.forEach(p => {
            if (p.projectAxesValues && p.projectAxesValues[axId] === oldVal) {
                p.projectAxesValues[axId] = val;
            }
        });
        renderProjectFieldsTable();
    }
}
window.updateProjectFieldOptionName = updateProjectFieldOptionName;

function deleteProjectFieldOption(axId, oidx) {
    captureUndoSnapshot();
    const ax = projectAxesMaster.find(a => a.id === axId);
    if (ax && ax.items) {
        ax.items.splice(oidx, 1);
        renderProjectFieldsTable();
    }
}
window.deleteProjectFieldOption = deleteProjectFieldOption;

function saveProjectListName(pi, name) {
    if (name && name.trim()) {
        captureUndoSnapshot();
        projects[pi].name = name.trim();
        renderProjectTabs();
    }
}
window.saveProjectListName = saveProjectListName;

function saveProjectListMemo(pi, memo) {
    captureUndoSnapshot();
    projects[pi].memo = memo;
}
window.saveProjectListMemo = saveProjectListMemo;

function saveProjectListValue(pi, axId, val) {
    captureUndoSnapshot();
    projects[pi].projectAxesValues = projects[pi].projectAxesValues || {};
    projects[pi].projectAxesValues[axId] = val;
}
window.saveProjectListValue = saveProjectListValue;

function saveProjectListDateValue(pi, axId, dateType, val) {
    captureUndoSnapshot();
    projects[pi].projectAxesValues = projects[pi].projectAxesValues || {};
    if (!projects[pi].projectAxesValues[axId] || typeof projects[pi].projectAxesValues[axId] !== 'object') {
        projects[pi].projectAxesValues[axId] = { start: '', end: '' };
    }
    projects[pi].projectAxesValues[axId][dateType] = val;
}
window.saveProjectListDateValue = saveProjectListDateValue;

function openProjectSettingsModal(pi) {
    saveCurrentState();
    activeEditingProjectIdx = pi;
    const p = projects[pi];
    if (!p) return;

    const modal = document.getElementById('project-settings-modal');
    if (!modal) return;

    modal.style.display = 'flex';
    modal.classList.add('show');

    document.getElementById('project-settings-name').value = p.name || '';
    document.getElementById('project-settings-memo').value = p.memo || '';

    const dynamicContainer = document.getElementById('project-settings-dynamic-fields');
    if (dynamicContainer) {
        dynamicContainer.innerHTML = '';
        p.projectAxesValues = p.projectAxesValues || {};
        
        const fields = (projectAxesMaster && projectAxesMaster.length > 0) ? projectAxesMaster : (p.projectAxesMaster || []);
        if (fields.length === 0) {
            dynamicContainer.innerHTML = `<div style="text-align:center; font-size:11px; color:var(--panel-muted); padding: 8px 0;">${currentLang === 'ja' ? 'プロジェクトカスタムフィールドが設定されていません。' : 'No project custom fields configured.'}</div>`;
        } else {
            fields.forEach(ax => {
                const val = p.projectAxesValues[ax.id];
                const formGroup = document.createElement('div');
                formGroup.className = 'form-group';
                formGroup.style.cssText = 'display:flex; flex-direction:column; gap:4px;';

                const label = document.createElement('label');
                label.style.cssText = 'font-weight:700; font-size:11px; color:var(--text);';
                label.textContent = ax.name;
                formGroup.appendChild(label);

                if (ax.type === 'select') {
                    const select = document.createElement('select');
                    select.className = 'form-control';
                    select.style.width = '100%';
                    select.id = `settings-field-val-${ax.id}`;
                    
                    let optionsHtml = `<option value="未設定" ${(!val || val === '未設定') ? 'selected' : ''}>--</option>`;
                    (ax.items || []).forEach(opt => {
                        optionsHtml += `<option value="${escapeHtml(opt)}" ${val === opt ? 'selected' : ''}>${escapeHtml(opt)}</option>`;
                    });
                    select.innerHTML = optionsHtml;
                    formGroup.appendChild(select);
                } else if (ax.type === 'number') {
                    const input = document.createElement('input');
                    input.type = 'number';
                    input.step = 'any';
                    input.className = 'form-control';
                    input.style.width = '100%';
                    input.id = `settings-field-val-${ax.id}`;
                    input.value = val !== undefined ? val : '';
                    formGroup.appendChild(input);
                } else if (ax.type === 'currency') {
                    const div = document.createElement('div');
                    div.style.cssText = 'display:flex; align-items:center; gap:6px;';
                    div.innerHTML = `
                        <span style="font-size:12px; font-weight:bold; color:var(--panel-muted);">${escapeHtml(ax.currency || '¥')}</span>
                        <input type="number" step="any" class="form-control" style="flex:1;" id="settings-field-val-${ax.id}" value="${val !== undefined ? val : ''}" />
                    `;
                    formGroup.appendChild(div);
                } else if (ax.type === 'date_period') {
                    const startVal = val?.start || '';
                    const endVal = val?.end || '';
                    const div = document.createElement('div');
                    div.style.cssText = 'display:flex; align-items:center; gap:6px;';
                    div.innerHTML = `
                        <input type="date" class="form-control" style="flex:1;" id="settings-field-val-${ax.id}-start" value="${startVal}" />
                        <span style="font-size:12px; color:var(--panel-muted);">~</span>
                        <input type="date" class="form-control" style="flex:1;" id="settings-field-val-${ax.id}-end" value="${endVal}" />
                    `;
                    formGroup.appendChild(div);
                }

                dynamicContainer.appendChild(formGroup);
            });
        }
    }
}
window.openProjectSettingsModal = openProjectSettingsModal;

function closeProjectSettingsModal() {
    const modal = document.getElementById('project-settings-modal');
    if (modal) {
        modal.classList.remove('show');
        setTimeout(() => { modal.style.display = 'none'; }, 200);
    }
}
window.closeProjectSettingsModal = closeProjectSettingsModal;

function closeProjectSettingsModalOnOverlay(event) {
    if (event.target === document.getElementById('project-settings-modal')) {
        closeProjectSettingsModal();
    }
}
window.closeProjectSettingsModalOnOverlay = closeProjectSettingsModalOnOverlay;

function saveProjectSettings() {
    if (activeEditingProjectIdx === null) return;
    captureUndoSnapshot();
    const p = projects[activeEditingProjectIdx];
    if (!p) return;

    const nameInp = document.getElementById('project-settings-name');
    if (nameInp && nameInp.value.trim()) {
        p.name = nameInp.value.trim();
    }

    const memoInp = document.getElementById('project-settings-memo');
    if (memoInp) {
        p.memo = memoInp.value;
    }

    p.projectAxesValues = p.projectAxesValues || {};
    const fields = (projectAxesMaster && projectAxesMaster.length > 0) ? projectAxesMaster : (p.projectAxesMaster || []);
    fields.forEach(ax => {
        if (ax.type === 'select') {
            const el = document.getElementById(`settings-field-val-${ax.id}`);
            if (el) p.projectAxesValues[ax.id] = el.value;
        } else if (ax.type === 'number') {
            const el = document.getElementById(`settings-field-val-${ax.id}`);
            if (el) p.projectAxesValues[ax.id] = el.value ? parseFloat(el.value) : null;
        } else if (ax.type === 'currency') {
            const el = document.getElementById(`settings-field-val-${ax.id}`);
            if (el) p.projectAxesValues[ax.id] = el.value ? parseFloat(el.value) : null;
        } else if (ax.type === 'date_period') {
            const elStart = document.getElementById(`settings-field-val-${ax.id}-start`);
            const elEnd = document.getElementById(`settings-field-val-${ax.id}-end`);
            p.projectAxesValues[ax.id] = {
                start: elStart ? elStart.value : '',
                end: elEnd ? elEnd.value : ''
            };
        }
    });

    closeProjectSettingsModal();
    renderProjectTabs();
    updateAllViews();
    showNotification(currentLang === 'ja' ? 'プロジェクト設定を保存しました' : 'Project settings saved', 'success');
}
window.saveProjectSettings = saveProjectSettings;

// ==========================================
// Project List Selection & Deletion Actions
// ==========================================

function toggleSelectAllProjects(checked) {
    document.querySelectorAll('.project-row-checkbox').forEach(cb => cb.checked = checked);
}
window.toggleSelectAllProjects = toggleSelectAllProjects;

async function deleteSelectedProjects() {
    const checkboxes = document.querySelectorAll('.project-row-checkbox:checked');
    if (checkboxes.length === 0) {
        showNotification(currentLang === 'ja' ? '削除するプロジェクトが選択されていません。' : 'No projects selected for deletion.', 'warning');
        return;
    }
    if (projects.length - checkboxes.length < 1) {
        showNotification(currentLang === 'ja' ? '最後のプロジェクトは削除できません' : 'Cannot delete the last project', 'warning');
        return;
    }
    if (!await showConfirm(currentLang === 'ja' ? '選択したプロジェクトを削除しますか？' : 'Delete selected projects?')) return;
    captureUndoSnapshot();
    
    const indicesToDelete = Array.from(checkboxes).map(cb => parseInt(cb.getAttribute('data-pi'))).sort((a, b) => b - a);
    
    indicesToDelete.forEach(pi => {
        projects.splice(pi, 1);
    });
    
    if (activeProjectIdx >= projects.length) activeProjectIdx = projects.length - 1;
    loadProjectAndGraph(activeProjectIdx, projects[activeProjectIdx].activeGraphIdx || 0);
    renderProjectTabs();
    renderProjectListTable();
    showNotification(currentLang === 'ja' ? 'プロジェクトを削除しました' : 'Projects deleted', 'success');
}
window.deleteSelectedProjects = deleteSelectedProjects;

// ==========================================
// Project & Project Field CSV Operations
// ==========================================

function exportProjectsCSVClick() {
    checkPremiumAndExecute('ExportCSV', exportProjectsCSV);
}
window.exportProjectsCSVClick = exportProjectsCSVClick;

function exportProjectsCSV() {
    let cols = [currentLang === 'ja' ? 'プロジェクト名' : 'Project Name', currentLang === 'ja' ? 'プロジェクトメモ' : 'Memo'];
    projectAxesMaster.forEach(a => cols.push(a.name));
    let csv = cols.map(c => `"${c.replace(/"/g, '""')}"`).join(',') + '\n';
    
    projects.forEach(p => {
        let row = [`"${p.name.replace(/"/g, '""')}"`, `"${(p.memo || '').replace(/"/g, '""')}"`];
        p.projectAxesValues = p.projectAxesValues || {};
        projectAxesMaster.forEach(a => {
            const v = p.projectAxesValues[a.id];
            if (a.type === 'select') {
                row.push(`"${(v || '未設定').replace(/"/g, '""')}"`);
            } else if (a.type === 'number' || a.type === 'currency') {
                if (v === null || v === undefined || v === '') {
                    row.push('""');
                } else {
                    row.push(`"${String(v).replace(/"/g, '""')}"`);
                }
            } else if (a.type === 'date_period') {
                if (v && (v.start || v.end)) {
                    row.push(`"${(v.start || '')}~${v.end || ''}"`);
                } else {
                    row.push('""');
                }
            } else {
                row.push('""');
            }
        });
        csv += row.join(',') + '\n';
    });
    
    const blob = new Blob([new Uint8Array([0xEF, 0xBB, 0xBF]), csv], {type: 'text/csv;charset=utf-8;'});
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'projects.csv';
    a.click();
    showNotification(currentLang === 'ja' ? 'プロジェクトCSV書き出し完了' : 'Projects CSV exported', 'success');
}
window.exportProjectsCSV = exportProjectsCSV;

function importProjectsCSVClick(event) {
    event.stopPropagation();
    checkPremiumAndExecute('ImportCSV', () => {
        const fileInput = document.getElementById('importProjectsFile');
        if (fileInput) fileInput.click();
    });
}
window.importProjectsCSVClick = importProjectsCSVClick;

function importProjectsCSV(event) {
    const file = event.target.files[0];
    if (!file) return;
    readFileAsTextAutoEncoding(file).then(csvText => {
        const rows = parseCSV(csvText);
        if (rows.length < 2) return;
        
        saveCurrentState();
        captureUndoSnapshot();
        const headers = rows[0];
        const memoCol = headers.findIndex(h => h === 'メモ' || h.toLowerCase() === 'memo');
        
        for (let i = 1; i < rows.length; i++) {
            const vals = rows[i];
            if (!vals || vals.length < 1) continue;
            const name = vals[0];
            if (!name) continue;
            
            let uniqueName = name;
            let counter = 1;
            while (projects.some(p => p.name === uniqueName)) {
                uniqueName = `${name} (${counter++})`;
            }
            
            const memo = (memoCol >= 0 && memoCol < vals.length) ? (vals[memoCol] || '') : (vals[1] || '');
            const projectAxesValues = {};
            
            projectAxesMaster.forEach(a => {
                const col = headers.indexOf(a.name);
                const rawVal = (col >= 0 && col < vals.length) ? vals[col] : '';
                if (a.type === 'select') {
                    projectAxesValues[a.id] = rawVal ? rawVal : '未設定';
                } else if (a.type === 'number' || a.type === 'currency') {
                    if (rawVal === null || rawVal === undefined || rawVal === '' || rawVal === '未設定') {
                        projectAxesValues[a.id] = null;
                    } else {
                        const parsed = parseFloat(rawVal);
                        projectAxesValues[a.id] = isNaN(parsed) ? null : parsed;
                    }
                } else if (a.type === 'date_period') {
                    if (rawVal.includes('~')) {
                        const parts = rawVal.split('~');
                        const start = parts[0].trim() || '';
                        const end = parts[1] ? parts[1].trim() : '';
                        projectAxesValues[a.id] = { start, end };
                    } else if (rawVal) {
                        projectAxesValues[a.id] = { start: '', end: rawVal.trim() };
                    } else {
                        projectAxesValues[a.id] = { start: '', end: '' };
                    }
                }
            });
            
            const pid = nextProjectId++;
            const gid = nextGraphId++;
            projects.push({
                id: pid,
                name: uniqueName,
                memo: memo,
                projectAxesValues: projectAxesValues,
                projectAxesMaster: JSON.parse(JSON.stringify(projectAxesMaster)),
                nextProjectAxisId: nextProjectAxisId,
                axesMaster: [{ id: 'ax1', name: 'Status', type: 'select', items: ['To Do','In Progress','Done'], freeItems: [] }],
                rawNodes: [],
                rawLinks: [],
                nextAxisId: 2,
                graphs: [{ id: gid, name: 'Graph 1', selections: {x:'none',y:'none',color:'none',shape:'none',labelPos:'bottom',group:'none'} }],
                activeGraphIdx: 0
            });
        }
        
        isDirty = true;
        saveCurrentState();
        renderProjectTabs();
        renderProjectListTable();
        syncDocumentStatusUI(true);
        showNotification(currentLang === 'ja' ? 'プロジェクトCSVインポート完了' : 'Projects CSV imported successfully', 'success');
    });
    event.target.value = '';
}
window.importProjectsCSV = importProjectsCSV;

function exportProjectFieldsCSVClick() {
    checkPremiumAndExecute('ExportCSV', exportProjectFieldsCSV);
}
window.exportProjectFieldsCSVClick = exportProjectFieldsCSVClick;

function exportProjectFieldsCSV() {
    let maxItems = Math.max(...projectAxesMaster.map(a => a.items ? a.items.length : 0), 0);
    let csv = projectAxesMaster.map(a => `"${a.name.replace(/"/g, '""')}"`).join(',') + '\n';
    for (let i = 0; i < maxItems; i++) {
        csv += projectAxesMaster.map(a => {
            const items = a.items || [];
            const item = items[i] || '';
            return `"${item.replace(/"/g, '""')}"`;
        }).join(',') + '\n';
    }
    
    const blob = new Blob([new Uint8Array([0xEF, 0xBB, 0xBF]), csv], {type: 'text/csv;charset=utf-8;'});
    const a = document.createElement('a');
    const url = URL.createObjectURL(blob);
    a.href = url;
    a.download = 'project_fields.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showNotification(currentLang === 'ja' ? 'プロジェクトフィールドCSV書き出し完了' : 'Project fields CSV exported', 'success');
}
window.exportProjectFieldsCSV = exportProjectFieldsCSV;

function importProjectFieldsCSVClick(event) {
    event.stopPropagation();
    checkPremiumAndExecute('ImportCSV', () => {
        const fileInput = document.getElementById('importProjectFieldsFile');
        if (fileInput) fileInput.click();
    });
}
window.importProjectFieldsCSVClick = importProjectFieldsCSVClick;

function importProjectFieldsCSV(event) {
    const file = event.target.files[0];
    if (!file) return;
    readFileAsTextAutoEncoding(file).then(csvText => {
        const rows = parseCSV(csvText);
        if (rows.length < 1) return;
        
        saveCurrentState();
        captureUndoSnapshot();
        const headers = rows[0];
        const newAxes = headers.map(h => {
            if (!h) return null;
            let name = h;
            let counter = 1;
            while (projectAxesMaster.some(a => a.name === name)) {
                name = `${h} (${counter++})`;
            }
            return {
                id: 'p_ax_' + nextProjectAxisId++,
                name: name,
                type: 'select',
                items: [],
                currency: '¥'
            };
        });
        
        for (let i = 1; i < rows.length; i++) {
            const vals = rows[i];
            if (!vals) continue;
            for (let c = 0; c < newAxes.length; c++) {
                if (newAxes[c] && c < vals.length && vals[c] && !newAxes[c].items.includes(vals[c])) {
                    newAxes[c].items.push(vals[c]);
                }
            }
        }
        newAxes.filter(Boolean).forEach(ax => projectAxesMaster.push(ax));
        isDirty = true;
        saveCurrentState();
        renderProjectFieldsTable();
        renderProjectListTable();
        syncDocumentStatusUI(true);
        showNotification(currentLang === 'ja' ? 'プロジェクトフィールドCSVインポート完了' : 'Project fields CSV imported successfully', 'success');
    });
    event.target.value = '';
}
window.importProjectFieldsCSV = importProjectFieldsCSV;

// ==========================================
// 📊 ADVANCED STATISTICAL CHART GENERATION
// ==========================================
let currentStatsTab = 'text';

window.switchStatsTab = function(tab) {
    currentStatsTab = tab;
    const tabText = document.getElementById("stats-tab-text");
    const tabChart = document.getElementById("stats-tab-chart");
    const bodyView = document.getElementById("stats-body");
    const chartView = document.getElementById("stats-chart-view");
    
    if (!tabText || !tabChart || !bodyView || !chartView) return;
    
    if (tab === 'text') {
        tabText.classList.add("active");
        tabText.style.color = "var(--primary)";
        tabText.style.borderBottomColor = "var(--primary)";
        
        tabChart.classList.remove("active");
        tabChart.style.color = "var(--panel-muted)";
        tabChart.style.borderBottomColor = "transparent";
        
        bodyView.style.display = "block";
        chartView.style.display = "none";
        renderStats(); // Update text stats
    } else {
        tabChart.classList.add("active");
        tabChart.style.color = "var(--primary)";
        tabChart.style.borderBottomColor = "var(--primary)";
        
        tabText.classList.remove("active");
        tabText.style.color = "var(--panel-muted)";
        tabText.style.borderBottomColor = "transparent";
        
        bodyView.style.display = "none";
        chartView.style.display = "flex";
        
        initStatsChartControls(); // Initialize options
        updateStatsChart(); // Render chart
    }
};

function getActiveGroupByAxes() {
    const list = [];
    if (currentSelections.x && currentSelections.x !== 'none') {
        const ax = axesMaster.find(a => a.id === currentSelections.x);
        if (ax) list.push({ id: ax.id, name: `${t("axis_x")} - ${t(ax.name)}`, type: getAxisType(ax) });
    }
    if (currentSelections.y && currentSelections.y !== 'none') {
        const ax = axesMaster.find(a => a.id === currentSelections.y);
        if (ax) list.push({ id: ax.id, name: `${t("axis_y")} - ${t(ax.name)}`, type: getAxisType(ax) });
    }
    if (currentSelections.color && currentSelections.color !== 'none') {
        const ax = axesMaster.find(a => a.id === currentSelections.color);
        if (ax) {
            const label = currentLang === 'ja' ? '色分け' : 'Color';
            list.push({ id: ax.id, name: `${label} - ${t(ax.name)}`, type: getAxisType(ax) });
        }
    }
    if (currentSelections.shape && currentSelections.shape !== 'none') {
        const ax = axesMaster.find(a => a.id === currentSelections.shape);
        if (ax) {
            const label = currentLang === 'ja' ? '形状分け' : 'Shape';
            list.push({ id: ax.id, name: `${label} - ${t(ax.name)}`, type: getAxisType(ax) });
        }
    }
    if (currentSelections.group && currentSelections.group !== 'none') {
        const ax = axesMaster.find(a => a.id === currentSelections.group);
        if (ax) {
            const label = currentLang === 'ja' ? '枠囲み' : 'Grouping';
            list.push({ id: ax.id, name: `${label} - ${t(ax.name)}`, type: getAxisType(ax) });
        }
    }
    return list;
}

function getActiveMetricOptions() {
    const list = [{ id: 'count', name: currentLang === 'ja' ? '📋 タスクの個数' : '📋 Task Count' }];
    axesMaster.forEach(ax => {
        const type = getAxisType(ax);
        if (type === 'number' || type === 'currency') {
            const sym = type === 'currency' ? ' (￥/$/€)' : '';
            const sumName = currentLang === 'ja' ? `➕ ${t(ax.name)}の合計${sym}` : `➕ Sum of ${t(ax.name)}${sym}`;
            const avgName = currentLang === 'ja' ? `📊 ${t(ax.name)}の平均${sym}` : `📊 Avg of ${t(ax.name)}${sym}`;
            list.push({ id: `sum_${ax.id}`, name: sumName });
            list.push({ id: `avg_${ax.id}`, name: avgName });
        }
    });
    return list;
}

function aggregateChartData(groupByAxId, metricId) {
    const nodes = getFilteredNodes();
    const axGroupBy = axesMaster.find(a => a.id === groupByAxId);
    if (!axGroupBy) return [];
    
    const groupByAxType = getAxisType(axGroupBy);
    
    const getGroupKey = (node) => {
        const rawVal = node.axesValues ? node.axesValues[groupByAxId] : null;
        if (rawVal === null || rawVal === undefined || rawVal === "") {
            return t("unset");
        }
        if (groupByAxType === 'date_period') {
            const dRange = getNodeDateRange(node, groupByAxId);
            if (dRange && dRange.start) {
                const yr = dRange.start.getFullYear();
                const mo = String(dRange.start.getMonth() + 1).padStart(2, '0');
                return `${yr}/${mo}`;
            }
            return t("unset");
        }
        return String(rawVal);
    };
    
    const groups = d3.group(nodes, getGroupKey);
    const result = [];
    const metricParts = metricId.split("_");
    const mType = metricParts[0];
    const mAxId = metricParts.slice(1).join("_");
    
    groups.forEach((groupNodes, key) => {
        let val = 0;
        if (mType === 'count') {
            val = groupNodes.length;
        } else {
            const numVals = groupNodes.map(n => n.axesValues ? n.axesValues[mAxId] : null)
                                      .filter(v => v !== null && v !== undefined && v !== '' && !isNaN(Number(v)))
                                      .map(Number);
            if (numVals.length > 0) {
                if (mType === 'sum') {
                    val = d3.sum(numVals);
                } else if (mType === 'avg') {
                    val = d3.mean(numVals);
                }
            }
        }
        result.push({ key: key, value: val, nodes: groupNodes });
    });
    
    if (groupByAxType === 'date_period') {
        result.sort((a, b) => a.key.localeCompare(b.key));
    } else {
        result.sort((a, b) => b.value - a.value);
    }
    
    return result;
}

window.initStatsChartControls = function() {
    const selGroupBy = document.getElementById("stats-chart-groupby");
    const selMetric = document.getElementById("stats-chart-metric");
    if (!selGroupBy || !selMetric) return;
    
    // Populate with all axes in axesMaster so the user can select any field
    const groupByAxes = axesMaster.map(ax => ({
        id: ax.id,
        name: t(ax.name),
        type: getAxisType(ax)
    }));
    
    const metrics = getActiveMetricOptions();
    
    const currentGroupByVals = [...selGroupBy.options].map(o => o.value).join(",");
    const newGroupByVals = groupByAxes.map(ax => ax.id).join(",");
    
    const currentMetricVals = [...selMetric.options].map(o => o.value).join(",");
    const newMetricVals = metrics.map(m => m.id).join(",");
    
    if (currentGroupByVals === newGroupByVals && currentMetricVals === newMetricVals) {
        return;
    }
    
    const prevGroupBy = selGroupBy.value;
    const prevMetric = selMetric.value;
    
    selGroupBy.innerHTML = "";
    selMetric.innerHTML = "";
    
    groupByAxes.forEach(ax => {
        const opt = document.createElement("option");
        opt.value = ax.id;
        opt.textContent = ax.name;
        selGroupBy.appendChild(opt);
    });
    
    metrics.forEach(m => {
        const opt = document.createElement("option");
        opt.value = m.id;
        opt.textContent = m.name;
        selMetric.appendChild(opt);
    });
    
    // Set default value based on graph view selections
    if ([...selGroupBy.options].some(o => o.value === prevGroupBy)) {
        selGroupBy.value = prevGroupBy;
    } else {
        if (currentSelections.x && currentSelections.x !== 'none' && [...selGroupBy.options].some(o => o.value === currentSelections.x)) {
            selGroupBy.value = currentSelections.x;
        } else if (currentSelections.y && currentSelections.y !== 'none' && [...selGroupBy.options].some(o => o.value === currentSelections.y)) {
            selGroupBy.value = currentSelections.y;
        } else if (selGroupBy.options.length > 0) {
            selGroupBy.value = selGroupBy.options[0].value;
        }
    }
    
    if ([...selMetric.options].some(o => o.value === prevMetric)) {
        selMetric.value = prevMetric;
    } else if (selMetric.options.length > 0) {
        selMetric.value = selMetric.options[0].value;
    }
};

window.toggleStatsChartConfigPanel = function() {
    const el = document.getElementById('stats-chart-config-panel');
    if (!el) return;
    const isHidden = el.style.display === 'none';
    el.style.display = isHidden ? 'block' : 'none';
};

window.shiftChartAxis = function(axisKey, direction) {
    if (axisKey === 'groupby') {
        const sel = document.getElementById("stats-chart-groupby");
        if (sel && sel.options.length > 1) {
            const nextIdx = (sel.selectedIndex + direction + sel.options.length) % sel.options.length;
            sel.selectedIndex = nextIdx;
            updateStatsChart();
        }
    } else if (axisKey === 'metric') {
        const sel = document.getElementById("stats-chart-metric");
        if (sel && sel.options.length > 1) {
            const nextIdx = (sel.selectedIndex + direction + sel.options.length) % sel.options.length;
            sel.selectedIndex = nextIdx;
            updateStatsChart();
        }
    } else if (axisKey === 'type') {
        const sel = document.getElementById("stats-chart-type");
        if (sel && sel.options.length > 1) {
            const nextIdx = (sel.selectedIndex + direction + sel.options.length) % sel.options.length;
            sel.selectedIndex = nextIdx;
            updateStatsChart();
        }
    } else if (axisKey === 'direction') {
        const sel = document.getElementById("stats-chart-direction");
        if (sel && sel.options.length > 1) {
            const nextIdx = (sel.selectedIndex + direction + sel.options.length) % sel.options.length;
            sel.selectedIndex = nextIdx;
            updateStatsChart();
        }
    } else if (axisKey === 'color') {
        const list = [...axesMaster.map(a => a.id), 'none'];
        const currentId = currentSelections.color || 'none';
        let idx = list.indexOf(currentId);
        if (idx === -1) idx = list.length - 1;
        const nextIdx = (idx + direction + list.length) % list.length;
        captureUndoSnapshot();
        currentSelections.color = list[nextIdx];
        saveCurrentState();
        updateStatsChart();
    }
};

window.updateStatsChart = function() {
    const selGroupBy = document.getElementById("stats-chart-groupby");
    const selMetric = document.getElementById("stats-chart-metric");
    const selType = document.getElementById("stats-chart-type");
    const selDirection = document.getElementById("stats-chart-direction");
    const directionContainer = document.getElementById("stats-chart-direction-container");
    if (!selGroupBy || !selMetric || !selType) return;
    
    const groupByAxId = selGroupBy.value;
    const metricId = selMetric.value;
    const chartType = selType.value;
    const direction = selDirection ? selDirection.value : 'horizontal';
    
    if (directionContainer) {
        directionContainer.style.display = (chartType === 'bar' || chartType === 'stacked') ? 'flex' : 'none';
    }
    
    const containerId = "main-stats-chart-drawing-area";
    
    // Update HTML capsules values
    const capGroupByVal = document.getElementById("stats-capsule-groupby-value");
    const capMetricVal = document.getElementById("stats-capsule-metric-value");
    const capColorVal = document.getElementById("stats-capsule-color-value");
    const capTypeVal = document.getElementById("stats-capsule-type-value");
    const capDirectionVal = document.getElementById("stats-capsule-direction-value");
    const capDirectionContainer = document.getElementById("stats-capsule-direction-container");
    
    if (capGroupByVal && selGroupBy) {
        capGroupByVal.textContent = selGroupBy.options[selGroupBy.selectedIndex]?.textContent || "";
    }
    if (capMetricVal && selMetric) {
        capMetricVal.textContent = selMetric.options[selMetric.selectedIndex]?.textContent || "";
    }
    if (capTypeVal && selType) {
        capTypeVal.textContent = selType.options[selType.selectedIndex]?.textContent || "";
    }
    if (capDirectionVal && selDirection) {
        capDirectionVal.textContent = selDirection.options[selDirection.selectedIndex]?.textContent || "";
    }
    if (capDirectionContainer) {
        capDirectionContainer.style.display = (chartType === 'bar' || chartType === 'stacked') ? 'flex' : 'none';
    }
    if (capColorVal) {
        const colorVal = currentSelections.color || 'none';
        if (colorVal === 'none') {
            capColorVal.textContent = t('unset');
        } else {
            const ax = axesMaster.find(a => a.id === colorVal);
            capColorVal.textContent = ax ? t(ax.name) : t('unset');
        }
    }
    
    if (!groupByAxId || !metricId) {
        d3.select("#" + containerId).html("<div style='color:#94a3b8; font-size:12px; text-align:center; margin-top:100px;'>" + (currentLang === 'ja' ? '切り口と集計値を設定してください' : 'Please select dimensions and metric') + "</div>");
        return;
    }
    
    const rawMetricText = (selMetric.selectedIndex >= 0 && selMetric.options[selMetric.selectedIndex])
        ? selMetric.options[selMetric.selectedIndex].textContent
        : '';
    const metricName = rawMetricText.replace(/^[^\w\u3000-\u9FFF]+/, '').trim() || rawMetricText;
    const chartData = aggregateChartData(groupByAxId, metricId);
    
    if (chartType === 'bar') {
        if (direction === 'vertical') {
            drawVerticalBarChart(containerId, chartData, metricName);
        } else {
            drawHorizontalBarChart(containerId, chartData, metricName);
        }
    } else if (chartType === 'stacked') {
        if (direction === 'vertical') {
            drawVerticalStackedBarChart(containerId, chartData, metricName);
        } else {
            drawStackedBarChart(containerId, chartData, metricName);
        }
    } else if (chartType === 'line') {
        drawLineChart(containerId, chartData, metricName);
    } else if (chartType === 'pie') {
        drawPieChart(containerId, chartData, metricName, false);
    } else if (chartType === 'donut') {
        drawPieChart(containerId, chartData, metricName, true);
    }
};

function drillDownFromStatsChart(groupKey, stackKey = null, matchingNodes = null) {
    hideTooltip();
    const selGroupBy = document.getElementById("stats-chart-groupby");
    const groupByAxId = selGroupBy ? selGroupBy.value : null;
    if (!groupByAxId) return;

    const axGroupBy = axesMaster.find(a => a.id === groupByAxId);
    if (!axGroupBy) return;

    const normalizeCategoryKey = (k) => {
        if (k === null || k === undefined || k === "" || k === "unset" || k === t("unset")) return "未設定";
        return String(k);
    };

    const groupType = getAxisType(axGroupBy);
    const normGroupKey = normalizeCategoryKey(groupKey);
    const filterSummaryParts = [];

    if (!activeFilters || typeof activeFilters !== 'object') {
        activeFilters = { tasks: null, axes: {} };
    }
    if (!activeFilters.axes) activeFilters.axes = {};

    if (groupType === 'select') {
        activeFilters.tasks = null;
        activeFilters.axes[groupByAxId] = new Set([normGroupKey]);
        const disp = normGroupKey === "未設定" ? t("unset") : t(normGroupKey);
        filterSummaryParts.push(`${t(axGroupBy.name)}: ${disp}`);
    } else if ((groupType === 'number' || groupType === 'currency') && normGroupKey !== "未設定" && !isNaN(Number(normGroupKey))) {
        activeFilters.tasks = null;
        const numVal = Number(normGroupKey);
        activeFilters.axes[groupByAxId] = { type: 'range', min: numVal, max: numVal };
        const sym = groupType === 'currency' ? getCurrencySymbol(axGroupBy.currency) : '';
        filterSummaryParts.push(`${t(axGroupBy.name)}: ${sym}${numVal.toLocaleString()}`);
    } else if (groupType === 'date_period' && /^\d{4}\/\d{2}$/.test(normGroupKey)) {
        activeFilters.tasks = null;
        const [yrStr, moStr] = normGroupKey.split('/');
        const yr = parseInt(yrStr, 10);
        const mo = parseInt(moStr, 10);
        const startDate = new Date(yr, mo - 1, 1);
        const endDate = new Date(yr, mo, 0, 23, 59, 59);
        activeFilters.axes[groupByAxId] = { type: 'range', min: startDate, max: endDate };
        filterSummaryParts.push(`${t(axGroupBy.name)}: ${normGroupKey}`);
    } else if (Array.isArray(matchingNodes) && matchingNodes.length > 0) {
        activeFilters.tasks = new Set(matchingNodes.map(n => n.id));
        const disp = normGroupKey === "未設定" ? t("unset") : normGroupKey;
        filterSummaryParts.push(`${t(axGroupBy.name)}: ${disp}`);
    }

    if (stackKey !== null && stackKey !== undefined) {
        const stackAxId = (currentSelections.color && currentSelections.color !== 'none') ? currentSelections.color : null;
        const stackAx = stackAxId ? axesMaster.find(a => a.id === stackAxId) : null;
        if (stackAx && getAxisType(stackAx) === 'select' && stackAxId !== groupByAxId) {
            const normStackKey = normalizeCategoryKey(stackKey);
            activeFilters.axes[stackAxId] = new Set([normStackKey]);
            const dispStack = normStackKey === "未設定" ? t("unset") : t(normStackKey);
            filterSummaryParts.push(`${t(stackAx.name)}: ${dispStack}`);
        }
    }

    handleViewSwitch('graph');
    if (filterSummaryParts.length > 0) {
        showNotification(
            currentLang === 'ja'
                ? `🔍 グラフを絞り込みました: ${filterSummaryParts.join(' / ')}`
                : `🔍 Filtered graph by: ${filterSummaryParts.join(' / ')}`,
            'info',
            2600
        );
    }
}
window.drillDownFromStatsChart = drillDownFromStatsChart;

function getStatsDrillDownHintHtml() {
    const hint = currentLang === 'ja' ? '🖱️ クリックでグラフを絞り込み表示' : '🖱️ Click to filter in Graph View';
    return `<div style="margin-top:4px; font-size:10px; opacity:0.8; color:#a5b4fc;">${hint}</div>`;
}

function resetChartContainerStyles(d3Container) {
    d3Container
        .style("display", null)
        .style("align-items", null)
        .style("justify-content", null)
        .style("gap", null)
        .style("padding", null);
}

function getSafeRainbowRange(count) {
    if (!count || count <= 1) return [d3.interpolateRainbow(0.6)];
    return d3.quantize(t => d3.interpolateRainbow(t * 0.85), count);
}

function resolveAxisColorForKey(ax, key, fallbackScale) {
    if (ax && ax.customColors && ax.customColors[key]) return ax.customColors[key];
    if (ax && ax.colorScale && getAxisType(ax) === 'select') return ax.colorScale(key);
    return fallbackScale ? fallbackScale(key) : "#6366f1";
}

function drawHorizontalBarChart(containerId, data, metricName) {
    const d3Container = d3.select(`#${containerId}`);
    resetChartContainerStyles(d3Container);
    d3Container.html("");
    if (!data.length) {
        d3Container.append("div").style("color", "#94a3b8").style("font-size", "13px").text(t("stats_chart_err_no_data"));
        return;
    }
    
    const container = document.getElementById(containerId);
    const width = (container && container.clientWidth > 0) ? container.clientWidth : 800;
    const height = (container && container.clientHeight > 0) ? container.clientHeight : 500;
    const margin = { top: 40, right: 60, bottom: 50, left: 160 };
    
    const svg = d3Container.append("svg")
        .attr("width", width)
        .attr("height", height);
        
    const zoomG = svg.append("g").attr("class", "chart-zoom-layer");
    
    const zoomBehavior = d3.zoom()
        .scaleExtent([0.5, 5])
        .on("zoom", (e) => {
            zoomG.attr("transform", e.transform);
        });
    svg.call(zoomBehavior);
    svg.on("dblclick.zoom", () => {
        svg.transition().duration(500).call(zoomBehavior.transform, d3.zoomIdentity);
    });
        
    const minVal = Math.min(0, d3.min(data, d => d.value) || 0);
    const maxVal = Math.max(0, d3.max(data, d => d.value) || 0);
    const x = d3.scaleLinear()
        .domain([minVal, maxVal === minVal ? minVal + 1 : maxVal])
        .range([margin.left, width - margin.right]);
    const zeroX = x(0);
        
    const y = d3.scaleBand()
        .domain(data.map(d => d.key))
        .range([margin.top, height - margin.bottom])
        .padding(0.25);
        
    zoomG.append("g")
        .attr("class", "grid")
        .attr("transform", `translate(0, ${height - margin.bottom})`)
        .call(d3.axisBottom(x).ticks(6).tickSize(-height + margin.top + margin.bottom).tickFormat(""))
        .selectAll("line")
        .attr("stroke", currentTheme === 'dark' ? '#21262d' : '#e2e8f0')
        .attr("stroke-dasharray", "2,2");

    const groupByAxId = document.getElementById("stats-chart-groupby")?.value || null;
    const groupByAx = groupByAxId ? axesMaster.find(a => a.id === groupByAxId) : null;
    const useAxisColor = groupByAx && getAxisType(groupByAx) === 'select';
    const getBarFill = (d) => useAxisColor ? resolveAxisColorForKey(groupByAx, d.key) : "#6366f1";

    const bars = zoomG.selectAll(".bar")
        .data(data)
        .enter()
        .append("rect")
        .attr("class", "bar")
        .attr("y", d => y(d.key))
        .attr("x", zeroX)
        .attr("height", y.bandwidth())
        .attr("width", 0)
        .attr("rx", 4)
        .attr("fill", d => getBarFill(d))
        .attr("opacity", 0.85)
        .style("cursor", "pointer")
        .on("mouseover", function(event, d) {
            d3.select(this).attr("opacity", 1.0);
            const label = d.key === "未設定" ? t("unset") : t(d.key);
            showTooltip(event, `<strong>${escapeHtml(label)}</strong><br/>${escapeHtml(metricName)}: <strong>${d.value.toLocaleString()}</strong>${getStatsDrillDownHintHtml()}`);
        })
        .on("mouseout", function() {
            d3.select(this).attr("opacity", 0.85);
            hideTooltip();
        })
        .on("click", function(event, d) {
            event.stopPropagation();
            drillDownFromStatsChart(d.key, null, d.nodes);
        });
        
    bars.transition()
        .duration(800)
        .attr("x", d => Math.min(zeroX, x(d.value)))
        .attr("width", d => Math.abs(x(d.value) - zeroX));

    zoomG.append("g")
        .attr("transform", `translate(${margin.left}, 0)`)
        .call(d3.axisLeft(y).tickSize(0))
        .call(g => g.select(".domain").remove())
        .selectAll("text")
        .attr("font-size", "12px")
        .attr("font-weight", "600")
        .attr("fill", currentTheme === 'dark' ? '#94a3b8' : '#475569')
        .each(function(d) {
            const self = d3.select(this);
            let text = self.text();
            if (text === "未設定") text = t("unset");
            else text = t(text);
            if (text.length > 20) text = text.substring(0, 19) + "..";
            self.text(text);
        });

    zoomG.append("g")
        .attr("transform", `translate(0, ${height - margin.bottom})`)
        .call(d3.axisBottom(x).ticks(6).tickFormat(d3.format("~s")))
        .selectAll("text")
        .attr("font-size", "11px")
        .attr("fill", currentTheme === 'dark' ? '#6e7681' : '#64748b');
}

function drawStackedBarChart(containerId, data, metricName) {
    const d3Container = d3.select(`#${containerId}`);
    resetChartContainerStyles(d3Container);
    d3Container.html("");
    if (!data.length) {
        d3Container.append("div").style("color", "#94a3b8").style("font-size", "13px").text(t("stats_chart_err_no_data"));
        return;
    }

    const stackAxId = (currentSelections.color && currentSelections.color !== 'none') ? currentSelections.color : null;
    const stackAx = stackAxId ? axesMaster.find(a => a.id === stackAxId) : null;
    if (!stackAxId || !stackAx || getAxisType(stackAx) !== 'select') {
        drawHorizontalBarChart(containerId, data, metricName);
        return;
    }
    
    const stackItems = [...(stackAx.items || []), "未設定"];
    
    const processedData = data.map(group => {
        const itemObj = { key: group.key, _groupNodes: group.nodes, _segmentNodes: {} };
        stackItems.forEach(si => {
            itemObj[si] = 0;
        });
        
        const stackGroups = d3.group(group.nodes, n => (n.axesValues && n.axesValues[stackAxId]) || "未設定");
        stackItems.forEach(si => {
            const siNodes = stackGroups.get(si) || [];
            itemObj._segmentNodes[si] = siNodes;
            if (siNodes.length > 0) {
                const metricId = document.getElementById("stats-chart-metric").value;
                const metricParts = metricId.split("_");
                const mType = metricParts[0];
                const mAxId = metricParts.slice(1).join("_");
                
                if (mType === 'count') {
                    itemObj[si] = siNodes.length;
                } else {
                    const numVals = siNodes.map(n => n.axesValues ? n.axesValues[mAxId] : null)
                                          .filter(v => v !== null && v !== undefined && v !== '' && !isNaN(Number(v)))
                                          .map(Number);
                    if (numVals.length > 0) {
                        if (mType === 'sum') itemObj[si] = Math.max(0, d3.sum(numVals));
                        else if (mType === 'avg') itemObj[si] = Math.max(0, d3.mean(numVals) ?? 0);
                    }
                }
            }
        });
        return itemObj;
    });

    const container = document.getElementById(containerId);
    const width = (container && container.clientWidth > 0) ? container.clientWidth : 800;
    const height = (container && container.clientHeight > 0) ? container.clientHeight : 500;
    const margin = { top: 40, right: 60, bottom: 50, left: 160 };
    
    const svg = d3Container.append("svg")
        .attr("width", width)
        .attr("height", height);

    const zoomG = svg.append("g").attr("class", "chart-zoom-layer");
    
    const zoomBehavior = d3.zoom()
        .scaleExtent([0.5, 5])
        .on("zoom", (e) => {
            zoomG.attr("transform", e.transform);
        });
    svg.call(zoomBehavior);
    svg.on("dblclick.zoom", () => {
        svg.transition().duration(500).call(zoomBehavior.transform, d3.zoomIdentity);
    });

    const stack = d3.stack().keys(stackItems);
    const stackedSeries = stack(processedData);
    
    const x = d3.scaleLinear()
        .domain([0, d3.max(processedData, d => d3.sum(stackItems, si => d[si])) || 1])
        .range([margin.left, width - margin.right]);
        
    const y = d3.scaleBand()
        .domain(processedData.map(d => d.key))
        .range([margin.top, height - margin.bottom])
        .padding(0.25);

    const fallbackColors = d3.scaleOrdinal()
        .domain(stackItems)
        .range(getSafeRainbowRange(stackItems.length));

    zoomG.append("g")
        .selectAll("g")
        .data(stackedSeries)
        .enter()
        .append("g")
        .attr("fill", d => resolveAxisColorForKey(stackAx, d.key, fallbackColors))
        .selectAll("rect")
        .data(d => d.map(item => ({ ...item, siKey: d.key })))
        .enter()
        .append("rect")
        .attr("y", d => y(d.data.key))
        .attr("x", d => x(d[0]))
        .attr("width", d => Math.max(0, x(d[1]) - x(d[0])))
        .attr("height", y.bandwidth())
        .attr("opacity", 0.85)
        .style("cursor", "pointer")
        .on("mouseover", function(event, d) {
            d3.select(this).attr("opacity", 1.0);
            const segmentVal = d.data[d.siKey] ?? 0;
            const groupLabel = d.data.key === "未設定" ? t("unset") : t(d.data.key);
            const stackLabel = d.siKey === "未設定" ? t("unset") : t(d.siKey);
            showTooltip(event, `<strong>${escapeHtml(groupLabel)}</strong><br/>${escapeHtml(stackLabel)}: <strong>${segmentVal.toLocaleString()}</strong>${getStatsDrillDownHintHtml()}`);
        })
        .on("mouseout", function() {
            d3.select(this).attr("opacity", 0.85);
            hideTooltip();
        })
        .on("click", function(event, d) {
            event.stopPropagation();
            const segNodes = (d.data._segmentNodes && d.data._segmentNodes[d.siKey]) || d.data._groupNodes || null;
            drillDownFromStatsChart(d.data.key, d.siKey, segNodes);
        });

    zoomG.append("g")
        .attr("transform", `translate(${margin.left}, 0)`)
        .call(d3.axisLeft(y).tickSize(0))
        .call(g => g.select(".domain").remove())
        .selectAll("text")
        .attr("font-size", "12px")
        .attr("font-weight", "600")
        .attr("fill", currentTheme === 'dark' ? '#94a3b8' : '#475569')
        .each(function(d) {
            const self = d3.select(this);
            let text = self.text();
            if (text === "未設定") text = t("unset");
            else text = t(text);
            if (text.length > 20) text = text.substring(0, 19) + "..";
            self.text(text);
        });

    zoomG.append("g")
        .attr("transform", `translate(0, ${height - margin.bottom})`)
        .call(d3.axisBottom(x).ticks(6).tickFormat(d3.format("~s")))
        .selectAll("text")
        .attr("font-size", "11px")
        .attr("fill", currentTheme === 'dark' ? '#6e7681' : '#64748b');
}

function drawLineChart(containerId, data, metricName) {
    const d3Container = d3.select(`#${containerId}`);
    resetChartContainerStyles(d3Container);
    d3Container.html("");
    if (!data.length) {
        d3Container.append("div").style("color", "#94a3b8").style("font-size", "13px").text(t("stats_chart_err_no_data"));
        return;
    }
    
    const container = document.getElementById(containerId);
    const width = (container && container.clientWidth > 0) ? container.clientWidth : 800;
    const height = (container && container.clientHeight > 0) ? container.clientHeight : 500;
    const margin = { top: 40, right: 60, bottom: 80, left: 80 };
    
    const svg = d3Container.append("svg")
        .attr("width", width)
        .attr("height", height);
        
    const zoomG = svg.append("g").attr("class", "chart-zoom-layer");
    
    const zoomBehavior = d3.zoom()
        .scaleExtent([0.5, 5])
        .on("zoom", (e) => {
            zoomG.attr("transform", e.transform);
        });
    svg.call(zoomBehavior);
    svg.on("dblclick.zoom", () => {
        svg.transition().duration(500).call(zoomBehavior.transform, d3.zoomIdentity);
    });
        
    const x = d3.scalePoint()
        .domain(data.map(d => d.key))
        .range([margin.left, width - margin.right])
        .padding(0.35);
        
    const minYVal = Math.min(0, d3.min(data, d => d.value) || 0);
    const maxYVal = Math.max(0, d3.max(data, d => d.value) || 0);
    const y = d3.scaleLinear()
        .domain([minYVal, maxYVal === minYVal ? minYVal + 1 : maxYVal])
        .range([height - margin.bottom, margin.top]);

    zoomG.append("g")
        .attr("class", "grid")
        .attr("transform", `translate(0, ${height - margin.bottom})`)
        .call(d3.axisBottom(x).tickSize(-height + margin.top + margin.bottom).tickFormat(""))
        .selectAll("line")
        .attr("stroke", currentTheme === 'dark' ? '#21262d' : '#e2e8f0')
        .attr("stroke-dasharray", "2,2");

    const line = d3.line()
        .x(d => x(d.key))
        .y(d => y(d.value))
        .curve(d3.curveMonotoneX);
        
    const path = zoomG.append("path")
        .datum(data)
        .attr("fill", "none")
        .attr("stroke", "#6366f1")
        .attr("stroke-width", 3)
        .attr("d", line);

    const totalLength = path.node().getTotalLength();
    path.attr("stroke-dasharray", totalLength + " " + totalLength)
        .attr("stroke-dashoffset", totalLength)
        .transition()
        .duration(1000)
        .attr("stroke-dashoffset", 0);

    zoomG.selectAll(".dot")
        .data(data)
        .enter()
        .append("circle")
        .attr("class", "dot")
        .attr("cx", d => x(d.key))
        .attr("cy", d => y(d.value))
        .attr("r", 0)
        .attr("fill", currentTheme === 'dark' ? '#0d1117' : '#ffffff')
        .attr("stroke", "#6366f1")
        .attr("stroke-width", 2)
        .style("cursor", "pointer")
        .on("mouseover", function(event, d) {
            d3.select(this).attr("r", 7).attr("fill", "#6366f1");
            const label = d.key === "未設定" ? t("unset") : t(d.key);
            showTooltip(event, `<strong>${escapeHtml(label)}</strong><br/>${escapeHtml(metricName)}: <strong>${d.value.toLocaleString()}</strong>${getStatsDrillDownHintHtml()}`);
        })
        .on("mouseout", function() {
            d3.select(this).attr("r", 5).attr("fill", currentTheme === 'dark' ? '#0d1117' : '#ffffff');
            hideTooltip();
        })
        .on("click", function(event, d) {
            event.stopPropagation();
            drillDownFromStatsChart(d.key, null, d.nodes);
        })
        .transition()
        .delay(500)
        .duration(500)
        .attr("r", 5);

    zoomG.append("g")
        .attr("transform", `translate(0, ${height - margin.bottom})`)
        .call(d3.axisBottom(x))
        .selectAll("text")
        .attr("font-size", "11px")
        .attr("fill", currentTheme === 'dark' ? '#6e7681' : '#64748b')
        .style("text-anchor", "end")
        .attr("dx", "-.8em")
        .attr("dy", ".15em")
        .attr("transform", "rotate(-35)")
        .each(function(d) {
            const self = d3.select(this);
            let text = self.text();
            if (text === "未設定") text = t("unset");
            else text = t(text);
            if (text.length > 15) text = text.substring(0, 14) + "..";
            self.text(text);
        });

    zoomG.append("g")
        .attr("transform", `translate(${margin.left}, 0)`)
        .call(d3.axisLeft(y).ticks(6).tickFormat(d3.format("~s")))
        .selectAll("text")
        .attr("font-size", "11px")
        .attr("fill", currentTheme === 'dark' ? '#6e7681' : '#64748b');
}

function drawPieChart(containerId, data, metricName, isDonut = false) {
    const d3Container = d3.select(`#${containerId}`);
    d3Container.html("");
    
    // Filter to only include positive values for pie/donut charts
    const pieData = data.filter(d => d.value > 0);
    
    if (!pieData.length) {
        d3Container.append("div")
            .style("color", "#94a3b8")
            .style("font-size", "13px")
            .text(currentLang === 'ja' ? '円グラフで表示可能な正の数値データがありません' : 'No positive numeric data available for pie chart');
        return;
    }
    
    const container = document.getElementById(containerId);
    const containerWidth = (container && container.clientWidth > 0) ? container.clientWidth : 800;
    const containerHeight = (container && container.clientHeight > 0) ? container.clientHeight : 500;
    
    // Scale size to fit the wide main area beautifully
    const chartWidth = Math.max(120, Math.min(containerWidth * 0.45, 450)); 
    const chartHeight = Math.max(120, Math.min(containerHeight * 0.8, 450));
    const radius = Math.max(20, Math.min(chartWidth, chartHeight) / 2 - 20);
    
    d3Container
        .style("display", "flex")
        .style("align-items", "center")
        .style("justify-content", "center")
        .style("gap", "60px")
        .style("width", "100%")
        .style("height", "100%")
        .style("padding", "20px");
        
    const chartWrapper = d3Container.append("div")
        .style("width", `${chartWidth}px`)
        .style("height", `${chartHeight}px`)
        .style("display", "flex")
        .style("align-items", "center")
        .style("justify-content", "center")
        .style("position", "relative");
        
    const svg = chartWrapper.append("svg")
        .attr("width", chartWidth)
        .attr("height", chartHeight);

    const zoomG = svg.append("g").attr("class", "chart-zoom-layer");
    
    const zoomBehavior = d3.zoom()
        .scaleExtent([0.5, 5])
        .on("zoom", (e) => {
            zoomG.attr("transform", e.transform);
        });
    svg.call(zoomBehavior);
    svg.on("dblclick.zoom", () => {
        svg.transition().duration(500).call(zoomBehavior.transform, d3.zoomIdentity);
    });

    const chartG = zoomG.append("g")
        .attr("transform", `translate(${chartWidth / 2}, ${chartHeight / 2})`);
        
    const groupByAxId = document.getElementById("stats-chart-groupby")?.value || null;
    const groupByAx = groupByAxId ? axesMaster.find(a => a.id === groupByAxId) : null;
    const fallbackPieScale = d3.scaleOrdinal()
        .domain(pieData.map(d => d.key))
        .range(getSafeRainbowRange(pieData.length));
    const colors = (k) => (groupByAx && getAxisType(groupByAx) === 'select')
        ? resolveAxisColorForKey(groupByAx, k, fallbackPieScale)
        : fallbackPieScale(k);
        
    const pie = d3.pie()
        .value(d => d.value)
        .sort(null);
        
    const arc = d3.arc()
        .innerRadius(isDonut ? radius * 0.55 : 0)
        .outerRadius(radius);
        
    const hoverArc = d3.arc()
        .innerRadius(isDonut ? radius * 0.55 : 0)
        .outerRadius(radius + 8);
        
    const arcs = chartG.selectAll(".arc")
        .data(pie(pieData))
        .enter()
        .append("g")
        .attr("class", "arc");
        
    const paths = arcs.append("path")
        .attr("class", (d, i) => `arc-path arc-path-${i}`)
        .attr("d", arc)
        .attr("fill", d => colors(d.data.key))
        .attr("stroke", currentTheme === 'dark' ? '#0d1117' : '#ffffff')
        .attr("stroke-width", 1.5)
        .style("cursor", "pointer")
        .on("mouseover", function(event, d) {
            d3.select(this).transition().duration(200).attr("d", hoverArc);
            const total = d3.sum(pieData, x => x.value);
            const pct = total > 0 ? ((d.data.value / total) * 100).toFixed(1) : 0;
            const label = d.data.key === "未設定" ? t("unset") : t(d.data.key);
            showTooltip(event, `<strong>${escapeHtml(label)}</strong><br/>${escapeHtml(metricName)}: <strong>${d.data.value.toLocaleString()} (${pct}%)</strong>${getStatsDrillDownHintHtml()}`);
            
            const idx = pieData.findIndex(x => x.key === d.data.key);
            d3.select(`#stats-pie-legend-item-${idx}`)
                .style("color", "var(--primary)")
                .style("opacity", "1");
        })
        .on("mouseout", function(event, d) {
            d3.select(this).transition().duration(200).attr("d", arc);
            hideTooltip();
            
            const idx = pieData.findIndex(x => x.key === d.data.key);
            d3.select(`#stats-pie-legend-item-${idx}`)
                .style("color", "var(--panel-text)")
                .style("opacity", "0.85");
        })
        .on("click", function(event, d) {
            event.stopPropagation();
            drillDownFromStatsChart(d.data.key, null, d.data.nodes);
        });

    paths.transition()
        .duration(800)
        .attrTween("d", function(d) {
            const interpolate = d3.interpolate({ startAngle: 0, endAngle: 0 }, d);
            return function(t) {
                return arc(interpolate(t));
            };
        });

    if (isDonut) {
        const total = d3.sum(pieData, x => x.value);
        
        chartG.append("text")
            .attr("text-anchor", "middle")
            .attr("y", -8)
            .attr("font-size", "12px")
            .attr("font-weight", "bold")
            .attr("fill", currentTheme === 'dark' ? '#8b949e' : '#64748b')
            .text(currentLang === 'ja' ? "合計" : "TOTAL");
            
        chartG.append("text")
            .attr("text-anchor", "middle")
            .attr("y", 12)
            .attr("font-size", "18px")
            .attr("font-weight", "800")
            .attr("fill", currentTheme === 'dark' ? '#cbd5e1' : '#1f2937')
            .text(Number(total.toFixed(1)).toLocaleString());
    }

    const legendWrapper = d3Container.append("div")
        .style("flex", "none")
        .style("width", "300px")
        .style("max-height", "80%")
        .style("overflow-y", "auto")
        .style("display", "flex")
        .style("flex-direction", "column")
        .style("gap", "8px")
        .style("padding", "6px 10px")
        .style("border", "1px solid var(--border)")
        .style("border-radius", "8px")
        .style("background", "rgba(255,255,255,0.01)");

    pieData.forEach((d, i) => {
        const total = d3.sum(pieData, x => x.value);
        const pct = total > 0 ? ((d.value / total) * 100).toFixed(1) : 0;
        const label = d.key === "未設定" ? t("unset") : t(d.key);
        
        const legendItem = legendWrapper.append("div")
            .attr("id", `stats-pie-legend-item-${i}`)
            .style("display", "flex")
            .style("align-items", "center")
            .style("gap", "10px")
            .style("font-size", "13px")
            .style("color", "var(--panel-text)")
            .style("opacity", "0.85")
            .style("cursor", "pointer")
            .style("transition", "all 0.2s")
            .on("mouseover", function(event) {
                d3.select(this)
                    .style("color", "var(--panel-text)")
                    .style("opacity", "1");
                chartG.select(`.arc-path-${i}`).transition().duration(200).attr("d", hoverArc);
                showTooltip(event, `<strong>${escapeHtml(label)}</strong><br/>${escapeHtml(metricName)}: <strong>${d.value.toLocaleString()} (${pct}%)</strong>${getStatsDrillDownHintHtml()}`);
            })
            .on("mouseout", function() {
                d3.select(this)
                    .style("color", "var(--panel-text)")
                    .style("opacity", "0.85");
                chartG.select(`.arc-path-${i}`).transition().duration(200).attr("d", arc);
                hideTooltip();
            })
            .on("click", function(event) {
                event.stopPropagation();
                drillDownFromStatsChart(d.key, null, d.nodes);
            });

        legendItem.append("div")
            .style("width", "12px")
            .style("height", "12px")
            .style("border-radius", "3px")
            .style("background", colors(d.key))
            .style("flex-shrink", "0");

        legendItem.append("div")
            .style("text-overflow", "ellipsis")
            .style("overflow", "hidden")
            .style("white-space", "nowrap")
            .style("font-weight", "600")
            .style("flex", "1")
            .text(label);

        legendItem.append("div")
            .style("color", "var(--panel-muted)")
            .style("font-size", "11px")
            .style("margin-left", "auto")
            .text(`${pct}% (${d.value.toLocaleString()})`);
    });
}

function drawVerticalBarChart(containerId, data, metricName) {
    const d3Container = d3.select(`#${containerId}`);
    resetChartContainerStyles(d3Container);
    d3Container.html("");
    if (!data.length) {
        d3Container.append("div").style("color", "#94a3b8").style("font-size", "13px").text(t("stats_chart_err_no_data"));
        return;
    }
    
    const container = document.getElementById(containerId);
    const width = (container && container.clientWidth > 0) ? container.clientWidth : 800;
    const height = (container && container.clientHeight > 0) ? container.clientHeight : 500;
    const margin = { top: 40, right: 40, bottom: 80, left: 80 };
    
    const svg = d3Container.append("svg")
        .attr("width", width)
        .attr("height", height);
        
    const zoomG = svg.append("g").attr("class", "chart-zoom-layer");
    
    const zoomBehavior = d3.zoom()
        .scaleExtent([0.5, 5])
        .on("zoom", (e) => {
            zoomG.attr("transform", e.transform);
        });
    svg.call(zoomBehavior);
    svg.on("dblclick.zoom", () => {
        svg.transition().duration(500).call(zoomBehavior.transform, d3.zoomIdentity);
    });
        
    const x = d3.scaleBand()
        .domain(data.map(d => d.key))
        .range([margin.left, width - margin.right])
        .padding(0.25);
        
    const minVal = Math.min(0, d3.min(data, d => d.value) || 0);
    const maxVal = Math.max(0, d3.max(data, d => d.value) || 0);
    const y = d3.scaleLinear()
        .domain([minVal, maxVal === minVal ? minVal + 1 : maxVal])
        .range([height - margin.bottom, margin.top]);
    const zeroY = y(0);
        
    zoomG.append("g")
        .attr("class", "grid")
        .attr("transform", `translate(${margin.left}, 0)`)
        .call(d3.axisLeft(y).ticks(6).tickSize(-width + margin.left + margin.right).tickFormat(""))
        .selectAll("line")
        .attr("stroke", currentTheme === 'dark' ? '#21262d' : '#e2e8f0')
        .attr("stroke-dasharray", "2,2");

    const groupByAxId = document.getElementById("stats-chart-groupby")?.value || null;
    const groupByAx = groupByAxId ? axesMaster.find(a => a.id === groupByAxId) : null;
    const useAxisColor = groupByAx && getAxisType(groupByAx) === 'select';
    const getBarFill = (d) => useAxisColor ? resolveAxisColorForKey(groupByAx, d.key) : "#6366f1";

    const bars = zoomG.selectAll(".bar")
        .data(data)
        .enter()
        .append("rect")
        .attr("class", "bar")
        .attr("x", d => x(d.key))
        .attr("y", zeroY)
        .attr("width", x.bandwidth())
        .attr("height", 0)
        .attr("rx", 4)
        .attr("fill", d => getBarFill(d))
        .attr("opacity", 0.85)
        .style("cursor", "pointer")
        .on("mouseover", function(event, d) {
            d3.select(this).attr("opacity", 1.0);
            const label = d.key === "未設定" ? t("unset") : t(d.key);
            showTooltip(event, `<strong>${escapeHtml(label)}</strong><br/>${escapeHtml(metricName)}: <strong>${d.value.toLocaleString()}</strong>${getStatsDrillDownHintHtml()}`);
        })
        .on("mouseout", function() {
            d3.select(this).attr("opacity", 0.85);
            hideTooltip();
        })
        .on("click", function(event, d) {
            event.stopPropagation();
            drillDownFromStatsChart(d.key, null, d.nodes);
        });
        
    bars.transition()
        .duration(800)
        .attr("y", d => Math.min(zeroY, y(d.value)))
        .attr("height", d => Math.abs(zeroY - y(d.value)));

    zoomG.append("g")
        .attr("transform", `translate(0, ${height - margin.bottom})`)
        .call(d3.axisBottom(x).tickSize(0))
        .call(g => g.select(".domain").remove())
        .selectAll("text")
        .attr("font-size", "11px")
        .attr("font-weight", "600")
        .attr("fill", currentTheme === 'dark' ? '#94a3b8' : '#475569')
        .style("text-anchor", "end")
        .attr("dx", "-.8em")
        .attr("dy", ".15em")
        .attr("transform", "rotate(-35)")
        .each(function(d) {
            const self = d3.select(this);
            let text = self.text();
            if (text === "未設定") text = t("unset");
            else text = t(text);
            if (text.length > 15) text = text.substring(0, 14) + "..";
            self.text(text);
        });

    zoomG.append("g")
        .attr("transform", `translate(${margin.left}, 0)`)
        .call(d3.axisLeft(y).ticks(6).tickFormat(d3.format("~s")))
        .selectAll("text")
        .attr("font-size", "11px")
        .attr("fill", currentTheme === 'dark' ? '#6e7681' : '#64748b');
}

function drawVerticalStackedBarChart(containerId, data, metricName) {
    const d3Container = d3.select(`#${containerId}`);
    resetChartContainerStyles(d3Container);
    d3Container.html("");
    if (!data.length) {
        d3Container.append("div").style("color", "#94a3b8").style("font-size", "13px").text(t("stats_chart_err_no_data"));
        return;
    }

    const stackAxId = (currentSelections.color && currentSelections.color !== 'none') ? currentSelections.color : null;
    const stackAx = stackAxId ? axesMaster.find(a => a.id === stackAxId) : null;
    if (!stackAxId || !stackAx || getAxisType(stackAx) !== 'select') {
        drawVerticalBarChart(containerId, data, metricName);
        return;
    }
    
    const stackItems = [...(stackAx.items || []), "未設定"];
    
    const processedData = data.map(group => {
        const itemObj = { key: group.key, _groupNodes: group.nodes, _segmentNodes: {} };
        stackItems.forEach(si => {
            itemObj[si] = 0;
        });
        
        const stackGroups = d3.group(group.nodes, n => (n.axesValues && n.axesValues[stackAxId]) || "未設定");
        stackItems.forEach(si => {
            const siNodes = stackGroups.get(si) || [];
            itemObj._segmentNodes[si] = siNodes;
            if (siNodes.length > 0) {
                const metricId = document.getElementById("stats-chart-metric").value;
                const metricParts = metricId.split("_");
                const mType = metricParts[0];
                const mAxId = metricParts.slice(1).join("_");
                
                if (mType === 'count') {
                    itemObj[si] = siNodes.length;
                } else {
                    const numVals = siNodes.map(n => n.axesValues ? n.axesValues[mAxId] : null)
                                          .filter(v => v !== null && v !== undefined && v !== '' && !isNaN(Number(v)))
                                          .map(Number);
                    if (numVals.length > 0) {
                        if (mType === 'sum') itemObj[si] = Math.max(0, d3.sum(numVals));
                        else if (mType === 'avg') itemObj[si] = Math.max(0, d3.mean(numVals) ?? 0);
                    }
                }
            }
        });
        return itemObj;
    });

    const container = document.getElementById(containerId);
    const width = (container && container.clientWidth > 0) ? container.clientWidth : 800;
    const height = (container && container.clientHeight > 0) ? container.clientHeight : 500;
    const margin = { top: 40, right: 40, bottom: 80, left: 80 };
    
    const svg = d3Container.append("svg")
        .attr("width", width)
        .attr("height", height);

    const zoomG = svg.append("g").attr("class", "chart-zoom-layer");
    
    const zoomBehavior = d3.zoom()
        .scaleExtent([0.5, 5])
        .on("zoom", (e) => {
            zoomG.attr("transform", e.transform);
        });
    svg.call(zoomBehavior);
    svg.on("dblclick.zoom", () => {
        svg.transition().duration(500).call(zoomBehavior.transform, d3.zoomIdentity);
    });

    const stack = d3.stack().keys(stackItems);
    const stackedSeries = stack(processedData);
    
    const x = d3.scaleBand()
        .domain(processedData.map(d => d.key))
        .range([margin.left, width - margin.right])
        .padding(0.25);
        
    const y = d3.scaleLinear()
        .domain([0, d3.max(processedData, d => d3.sum(stackItems, si => d[si])) || 1])
        .range([height - margin.bottom, margin.top]);

    const fallbackColors = d3.scaleOrdinal()
        .domain(stackItems)
        .range(getSafeRainbowRange(stackItems.length));

    zoomG.append("g")
        .attr("class", "grid")
        .attr("transform", `translate(${margin.left}, 0)`)
        .call(d3.axisLeft(y).ticks(6).tickSize(-width + margin.left + margin.right).tickFormat(""))
        .selectAll("line")
        .attr("stroke", currentTheme === 'dark' ? '#21262d' : '#e2e8f0')
        .attr("stroke-dasharray", "2,2");

    zoomG.append("g")
        .selectAll("g")
        .data(stackedSeries)
        .enter()
        .append("g")
        .attr("fill", d => resolveAxisColorForKey(stackAx, d.key, fallbackColors))
        .selectAll("rect")
        .data(d => d.map(item => ({ ...item, siKey: d.key })))
        .enter()
        .append("rect")
        .attr("x", d => x(d.data.key))
        .attr("y", d => y(d[1]))
        .attr("height", d => Math.max(0, y(d[0]) - y(d[1])))
        .attr("width", x.bandwidth())
        .attr("opacity", 0.85)
        .style("cursor", "pointer")
        .on("mouseover", function(event, d) {
            d3.select(this).attr("opacity", 1.0);
            const segmentVal = d.data[d.siKey] ?? 0;
            const groupLabel = d.data.key === "未設定" ? t("unset") : t(d.data.key);
            const stackLabel = d.siKey === "未設定" ? t("unset") : t(d.siKey);
            showTooltip(event, `<strong>${escapeHtml(groupLabel)}</strong><br/>${escapeHtml(stackLabel)}: <strong>${segmentVal.toLocaleString()}</strong>${getStatsDrillDownHintHtml()}`);
        })
        .on("mouseout", function() {
            d3.select(this).attr("opacity", 0.85);
            hideTooltip();
        })
        .on("click", function(event, d) {
            event.stopPropagation();
            const segNodes = (d.data._segmentNodes && d.data._segmentNodes[d.siKey]) || d.data._groupNodes || null;
            drillDownFromStatsChart(d.data.key, d.siKey, segNodes);
        });

    zoomG.append("g")
        .attr("transform", `translate(0, ${height - margin.bottom})`)
        .call(d3.axisBottom(x).tickSize(0))
        .call(g => g.select(".domain").remove())
        .selectAll("text")
        .attr("font-size", "11px")
        .attr("font-weight", "600")
        .attr("fill", currentTheme === 'dark' ? '#94a3b8' : '#475569')
        .style("text-anchor", "end")
        .attr("dx", "-.8em")
        .attr("dy", ".15em")
        .attr("transform", "rotate(-35)")
        .each(function(d) {
            const self = d3.select(this);
            let text = self.text();
            if (text === "未設定") text = t("unset");
            else text = t(text);
            if (text.length > 15) text = text.substring(0, 14) + "..";
            self.text(text);
        });

    zoomG.append("g")
        .attr("transform", `translate(${margin.left}, 0)`)
        .call(d3.axisLeft(y).ticks(6).tickFormat(d3.format("~s")))
        .selectAll("text")
        .attr("font-size", "11px")
        .attr("fill", currentTheme === 'dark' ? '#6e7681' : '#64748b');
}

// ---- Image Crop/Adjustment Modal Logic ----

function getClipPathForShape(shapeType) {
    const cleanShape = shapeType.startsWith("double-") ? shapeType.replace("double-", "") : shapeType;
    switch(cleanShape) {
        case "square": return "inset(0)";
        case "triangle": return "polygon(50% 0%, 100% 100%, 0% 100%)";
        case "diamond": return "polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)";
        case "pentagon": return "polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%)";
        case "hexagon": return "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)";
        case "star": return "polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)";
        case "circle":
        default: return "circle(50% at 50% 50%)";
    }
}

function openImageCropModal() {
    if (!selectedNodeId) return;
    const node = rawNodes.find(n => n.id === selectedNodeId);
    if (!node || !node.image) return;

    // Set preview image source
    const img = document.getElementById('image-crop-preview-img');
    img.onload = () => {
        updateCropPreview();
    };
    img.src = node.image;

    // Set sliders and input values
    const zoomVal = node.imageScale != null ? node.imageScale : 1.0;
    const offsetValX = node.imageX != null ? node.imageX : 0;
    const offsetValY = node.imageY != null ? node.imageY : 0;

    document.getElementById('image-crop-zoom').value = zoomVal;
    document.getElementById('image-crop-zoom-num').value = Math.round(zoomVal * 100);
    document.getElementById('image-crop-zoom-value').innerText = `${Math.round(zoomVal * 100)}%`;
    document.getElementById('image-crop-x').value = offsetValX;
    document.getElementById('image-crop-y').value = offsetValY;

    // Apply active node shape clip-path to crop preview container
    const shapeAx = axesMaster.find(a => a.id === currentSelections.shape);
    let nodeShape = "circle";
    if (shapeAx && node.axesValues[shapeAx.id] !== undefined) {
        const val = node.axesValues[shapeAx.id];
        if (shapeAx.customShapes && shapeAx.customShapes[val]) {
            nodeShape = shapeAx.customShapes[val];
        }
    }
    const container = document.getElementById('image-crop-preview-container');
    container.style.clipPath = getClipPathForShape(nodeShape);
    
    const cleanShape = nodeShape.startsWith("double-") ? nodeShape.replace("double-", "") : nodeShape;
    if (cleanShape === 'circle') {
        container.style.borderRadius = "50%";
    } else {
        container.style.borderRadius = "0";
    }

    // Dynamic SVG outline overlay
    const svgOverlay = document.getElementById('image-crop-preview-svg');
    if (svgOverlay) {
        svgOverlay.innerHTML = ''; // Clear previous paths
        
        // 1. Backing shadow path (white, slightly wider)
        const pathBack = document.createElementNS("http://www.w3.org/2000/svg", "path");
        pathBack.setAttribute("d", getShapePath(nodeShape, 75));
        pathBack.setAttribute("transform", "translate(75, 75)");
        pathBack.setAttribute("fill", "none");
        pathBack.setAttribute("stroke", "#ffffff");
        pathBack.setAttribute("stroke-width", "6");
        pathBack.setAttribute("style", "fill-rule: evenodd; opacity: 0.8;");
        svgOverlay.appendChild(pathBack);

        // 2. Front primary path (theme primary color)
        const pathFront = document.createElementNS("http://www.w3.org/2000/svg", "path");
        pathFront.setAttribute("d", getShapePath(nodeShape, 75));
        pathFront.setAttribute("transform", "translate(75, 75)");
        pathFront.setAttribute("fill", "none");
        pathFront.setAttribute("stroke", "#6366f1");
        pathFront.setAttribute("stroke-width", "3");
        pathFront.setAttribute("style", "fill-rule: evenodd;");
        svgOverlay.appendChild(pathFront);
    }

    // Update visual preview if complete
    if (img.complete) {
        updateCropPreview();
    }

    // Show modal
    openModal('image-crop-modal');
}

function updateCropPreview() {
    const img = document.getElementById('image-crop-preview-img');
    const scale = parseFloat(document.getElementById('image-crop-zoom').value) || 1.0;
    const dx = parseFloat(document.getElementById('image-crop-x').value) || 0;
    const dy = parseFloat(document.getElementById('image-crop-y').value) || 0;

    const natW = img.naturalWidth;
    const natH = img.naturalHeight;
    let aspect = 1.0;
    if (natW && natH) {
        aspect = natW / natH;
    }

    let w, h;
    if (aspect > 1.0) {
        w = 150 * aspect * scale;
        h = 150 * scale;
    } else {
        w = 150 * scale;
        h = 150 / aspect * scale;
    }

    // Centered alignment offset calculation
    const left = 75 - w / 2 + dx * 5;
    const top = 75 - h / 2 + dy * 5;

    img.style.width = `${w}px`;
    img.style.height = `${h}px`;
    img.style.left = `${left}px`;
    img.style.top = `${top}px`;
}

function closeImageCropModal() {
    closeModal('image-crop-modal');
}

function closeImageCropModalOnOverlay(e) {
    if (e.target.id === 'image-crop-modal') closeImageCropModal();
}

function saveImageCropSettings() {
    if (!selectedNodeId) return;
    const node = rawNodes.find(n => n.id === selectedNodeId);
    if (!node) return;

    captureUndoSnapshot();
    node.imageScale = parseFloat(document.getElementById('image-crop-zoom').value) || 1.0;
    node.imageX = parseFloat(document.getElementById('image-crop-x').value) || 0;
    node.imageY = parseFloat(document.getElementById('image-crop-y').value) || 0;

    updateAllViews();
    closeImageCropModal();
}

// Event Listeners setup for Image Crop Modal
function initImageCropModalListeners() {
    const zoomRange = document.getElementById('image-crop-zoom');
    const zoomNum = document.getElementById('image-crop-zoom-num');
    const inputX = document.getElementById('image-crop-x');
    const inputY = document.getElementById('image-crop-y');
    const previewContainer = document.getElementById('image-crop-preview-container');

    if (!zoomRange || !zoomNum || !inputX || !inputY || !previewContainer) return;

    // Zoom slider change
    zoomRange.addEventListener('input', () => {
        const val = parseFloat(zoomRange.value);
        zoomNum.value = Math.round(val * 100);
        document.getElementById('image-crop-zoom-value').innerText = `${Math.round(val * 100)}%`;
        updateCropPreview();
    });

    // Zoom number change
    zoomNum.addEventListener('input', () => {
        let val = parseInt(zoomNum.value) || 100;
        val = Math.max(20, Math.min(500, val));
        zoomRange.value = val / 100.0;
        document.getElementById('image-crop-zoom-value').innerText = `${val}%`;
        updateCropPreview();
    });

    // X and Y number input change
    inputX.addEventListener('input', updateCropPreview);
    inputY.addEventListener('input', updateCropPreview);

    // Interactive Dragging on the Preview container
    let isDragging = false;
    let startX = 0;
    let startY = 0;
    let startOffsetX = 0;
    let startOffsetY = 0;

    const dragStart = (e) => {
        isDragging = true;
        const pageX = e.touches ? e.touches[0].pageX : e.pageX;
        const pageY = e.touches ? e.touches[0].pageY : e.pageY;
        startX = pageX;
        startY = pageY;
        startOffsetX = parseFloat(inputX.value) || 0;
        startOffsetY = parseFloat(inputY.value) || 0;
        previewContainer.style.cursor = 'grabbing';
    };

    const dragMove = (e) => {
        if (!isDragging) return;
        const pageX = e.touches ? e.touches[0].pageX : e.pageX;
        const pageY = e.touches ? e.touches[0].pageY : e.pageY;
        const dxMouse = pageX - startX;
        const dyMouse = pageY - startY;

        // Visualizer scale is 5 (preview radius 75px / base radius 15px)
        const dxBase = dxMouse / 5.0;
        const dyBase = dyMouse / 5.0;

        inputX.value = Math.round(startOffsetX + dxBase);
        inputY.value = Math.round(startOffsetY + dyBase);
        updateCropPreview();
    };

    const dragEnd = () => {
        isDragging = false;
        previewContainer.style.cursor = 'move';
    };

    previewContainer.addEventListener('mousedown', dragStart);
    window.addEventListener('mousemove', dragMove);
    window.addEventListener('mouseup', dragEnd);

    // Touch events for mobile support
    previewContainer.addEventListener('touchstart', dragStart, { passive: true });
    window.addEventListener('touchmove', dragMove, { passive: true });
    window.addEventListener('touchend', dragEnd);
}

// Export modal window functions
window.openImageCropModal = openImageCropModal;
window.closeImageCropModal = closeImageCropModal;
window.closeImageCropModalOnOverlay = closeImageCropModalOnOverlay;
window.saveImageCropSettings = saveImageCropSettings;

// Initialize listeners
initImageCropModalListeners();

function initNodeDetailPanelListeners() {
    const searchInput = document.getElementById("node-detail-field-search");
    if (searchInput) {
        searchInput.addEventListener("input", function() {
            const q = this.value.toLowerCase().trim();
            const groups = document.querySelectorAll("#node-detail-axes-container .form-group");
            groups.forEach(g => {
                const label = g.querySelector("label");
                if (label) {
                    const text = label.textContent.toLowerCase();
                    if (text.includes(q)) {
                        g.style.display = "";
                    } else {
                        g.style.display = "none";
                    }
                }
            });
        });
    }

    // Set up ResizeObserver to adjust parent panel height restrictions when this container is manually resized
    const axesContainer = document.getElementById("node-detail-axes-container");
    if (axesContainer && typeof ResizeObserver !== "undefined") {
        const ro = new ResizeObserver(() => {
            const detailPanel = document.getElementById('node-detail-panel');
            if (detailPanel) {
                // updatePanelMaxHeight internally constrains the panel-body based on available vertical space
                updatePanelMaxHeight(detailPanel);
                keepPanelsInBounds();
            }
        });
        ro.observe(axesContainer);
    }
}
initNodeDetailPanelListeners();

// === Panel Visibility Control ===

function updateViewDropdownStates() {
    Object.keys(panelVisibilities).forEach(panelId => {
        const btn = document.getElementById('toggle-opt-' + panelId);
        if (btn) {
            const isVisible = panelVisibilities[panelId];
            if (isVisible) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        }
    });
}

function updatePanelVisibilityState(panelId, visible) {
    panelVisibilities[panelId] = visible;
    try {
        localStorage.setItem('panel_visibility_' + panelId, visible);
    } catch(e){}
    sendMessageToHost({
        type: "PanelVisibilityChanged",
        panelId: panelId,
        visible: visible
    });
    updateViewDropdownStates();
}

function restorePanelVisibilities() {
    Object.keys(panelVisibilities).forEach(panelId => {
        try {
            const saved = localStorage.getItem('panel_visibility_' + panelId);
            if (saved !== null) {
                panelVisibilities[panelId] = saved === 'true';
            }
        } catch(e){}
        const el = document.getElementById(panelId);
        if (el) {
            el.style.display = panelVisibilities[panelId] ? 'flex' : 'none';
        }
        sendMessageToHost({
            type: "PanelVisibilityChanged",
            panelId: panelId,
            visible: panelVisibilities[panelId]
        });
    });
    updateViewDropdownStates();
    keepPanelsInBounds();
}

function togglePanelVisibility(panelId) {
    const el = document.getElementById(panelId);
    if (!el) return;
    const isVisible = !panelVisibilities[panelId];
    updatePanelVisibilityState(panelId, isVisible);
    
    if (!isVisible && panelId === 'node-detail-panel') {
        selectedNodeId = null;
        selectedNodeIds = [];
        const bulkPanel = document.getElementById('bulk-edit-panel');
        if (bulkPanel) bulkPanel.style.display = 'none';
        renderGraph();
    }
    
    el.style.display = isVisible ? 'flex' : 'none';
    if (isVisible) keepPanelsInBounds();
}

function setPanelVisibilityFromWpf(panelId, visible) {
    const el = document.getElementById(panelId);
    if (!el) return;
    updatePanelVisibilityState(panelId, visible);
    
    if (!visible && panelId === 'node-detail-panel') {
        selectedNodeId = null;
        selectedNodeIds = [];
        const bulkPanel = document.getElementById('bulk-edit-panel');
        if (bulkPanel) bulkPanel.style.display = 'none';
        renderGraph();
    }
    
    el.style.display = visible ? 'flex' : 'none';
    if (visible) keepPanelsInBounds();
}

function keepPanelsInBounds() {
    const graphContainer = document.getElementById('graph-container');
    if (!graphContainer) return;
    const parentRect = graphContainer.getBoundingClientRect();
    let parentW = parentRect.width;
    let parentH = parentRect.height;
    if (parentW === 0 || parentH === 0) {
        parentW = window.innerWidth - 300;
        parentH = window.innerHeight - 120;
    }

    document.querySelectorAll('.draggable-panel').forEach(panel => {
        const originalDisplay = panel.style.display;
        const isHidden = (originalDisplay === 'none');
        if (isHidden) {
            panel.style.visibility = 'hidden';
            panel.style.display = 'flex';
        }
        
        const rect = panel.getBoundingClientRect();
        const w = rect.width || panel.offsetWidth || 320;
        const h = rect.height || panel.offsetHeight || 150;
        
        if (isHidden) {
            panel.style.display = 'none';
            panel.style.visibility = '';
        }

        let left = parseFloat(panel.style.left) || 0;
        let top = parseFloat(panel.style.top) || 0;
        
        let adjusted = false;
        if (left + w > parentW) {
            left = Math.max(0, parentW - w);
            panel.style.left = left + 'px';
            adjusted = true;
        }
        if (top + h > parentH) {
            top = Math.max(0, parentH - h);
            panel.style.top = top + 'px';
            adjusted = true;
        }
        
        if (left < 0) {
            panel.style.left = '0px';
            adjusted = true;
        }
        if (top < 0) {
            panel.style.top = '0px';
            adjusted = true;
        }
        
        if (adjusted && panel.id) {
            try {
                localStorage.setItem('panel_pos_' + panel.id, JSON.stringify({
                    left: panel.style.left,
                    top: panel.style.top
                }));
            } catch(e){}
        }
        
        // Update the dynamic max height constraint
        updatePanelMaxHeight(panel);
    });
}

window.togglePanelVisibility = togglePanelVisibility;
window.restorePanelVisibilities = restorePanelVisibilities;
window.setPanelVisibilityFromWpf = setPanelVisibilityFromWpf;
window.keepPanelsInBounds = keepPanelsInBounds;
window.addEventListener('resize', keepPanelsInBounds);


// === Recent Files Tracker ===
let recentFiles = [];

function loadRecentFiles() {
    try {
        const saved = localStorage.getItem('recent_files');
        if (saved) {
            recentFiles = JSON.parse(saved);
        }
    } catch (e) {}
}

function saveRecentFiles() {
    try {
        localStorage.setItem('recent_files', JSON.stringify(recentFiles));
    } catch (e) {}
}

function addToRecentFiles(path) {
    if (!path) return;
    recentFiles = recentFiles.filter(f => f !== path);
    recentFiles.unshift(path);
    if (recentFiles.length > 10) {
        recentFiles.pop();
    }
    saveRecentFiles();
    renderRecentFiles();
}

function removeFromRecentFiles(path) {
    if (!path) return;
    recentFiles = recentFiles.filter(f => f !== path);
    saveRecentFiles();
    renderRecentFiles();
}

async function openRecentFile(path) {
    if (isDirty) {
        const msg = currentLang === 'ja'
            ? '現在のプロジェクトに未保存の変更があります。破棄して開きますか？'
            : 'You have unsaved changes. Discard them and open the selected file?';
        const ok = await showConfirm(msg);
        if (!ok) return;
    }
    sendMessageToHost({
        type: "OpenRecentProject",
        path: path
    });
}

function renderRecentFiles() {
    const sectionEl = document.getElementById('recent-files-section');
    const listEl = document.getElementById('startup-recent-files') || document.getElementById('recent-files-list');
    if (!listEl) return;
    listEl.innerHTML = '';

    if (sectionEl) {
        sectionEl.style.display = recentFiles.length > 0 ? 'block' : 'none';
    }

    if (recentFiles.length === 0) {
        return;
    }

    recentFiles.forEach(path => {
        const item = document.createElement('div');
        item.className = 'recent-file-item';
        item.style.cssText = 'display:flex; align-items:center; justify-content:space-between; gap:8px; padding:8px 12px; border-radius:8px; background:var(--sidebar-input-bg); border:1px solid var(--border); cursor:pointer;';

        const textWrap = document.createElement('div');
        textWrap.style.cssText = 'display:flex; flex-direction:column; min-width:0; flex:1;';

        const fileNameSpan = document.createElement('span');
        fileNameSpan.textContent = path.split(/[\\/]/).pop() || path;
        fileNameSpan.style.cssText = 'font-size:12px; font-weight:700; color:var(--text); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;';

        const pathSpan = document.createElement('span');
        pathSpan.textContent = path;
        pathSpan.style.cssText = 'font-size:10px; color:var(--text-light); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;';

        textWrap.appendChild(fileNameSpan);
        textWrap.appendChild(pathSpan);
        item.addEventListener('click', () => openRecentFile(path));

        const removeBtn = document.createElement('button');
        removeBtn.type = 'button';
        removeBtn.textContent = '×';
        removeBtn.className = 'recent-file-remove-btn';
        removeBtn.style.cssText = 'background:transparent; border:none; color:var(--text-light); font-size:15px; cursor:pointer; padding:2px 6px; border-radius:4px;';
        removeBtn.title = currentLang === 'en' ? 'Remove from history' : '履歴から削除';
        removeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            removeFromRecentFiles(path);
        });

        item.appendChild(textWrap);
        item.appendChild(removeBtn);
        listEl.appendChild(item);
    });
}

window.addToRecentFiles = addToRecentFiles;
window.removeFromRecentFiles = removeFromRecentFiles;
window.openRecentFile = openRecentFile;
window.loadRecentFiles = loadRecentFiles;
window.renderRecentFiles = renderRecentFiles;




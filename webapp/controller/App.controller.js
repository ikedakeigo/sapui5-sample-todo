sap.ui.define([
    "./BaseController"
], function (BaseController) {
    "use strict";

    /**
     * App.controller.js - ルートコントローラー
     *
     * ルートビュー（App.view.xml）のコントローラー。
     * アプリケーション全体の初期化処理などを担当。
     */
    return BaseController.extend("com.example.todoapp.controller.App", {

        onInit: function () {
            // アプリケーション初期化時の処理
            // 必要に応じてここでグローバルなイベントハンドラーなどを設定
        }

    });
});

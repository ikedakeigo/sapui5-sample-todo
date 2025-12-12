sap.ui.define([
    "sap/ui/core/UIComponent",
    "sap/ui/model/json/JSONModel",
    "./model/TodoModel"
], function (UIComponent, JSONModel, TodoModel) {
    "use strict";

    return UIComponent.extend("com.example.todoapp.Component", {
        metadata: {
            manifest: "json"
        },

        /**
         * コンポーネント初期化
         * Reactでいうと、Appコンポーネントのマウント時に相当
         */
        init: function () {
            // 親クラスの初期化を呼び出し（必須）
            UIComponent.prototype.init.apply(this, arguments);

            // ToDoモデルを初期化してコンポーネントに設定
            // これにより、全てのビューからこのモデルにアクセス可能
            var oTodoModel = new TodoModel();
            this.setModel(oTodoModel);

            // ルーターを初期化（manifest.jsonで定義したルーティングを有効化）
            this.getRouter().initialize();

            // Content Density（コンパクトモードの適用）
            this._applyContentDensity();
        },

        /**
         * デバイスに応じたContent Densityを適用
         * デスクトップでは "sapUiSizeCompact"（コンパクト表示）
         * タッチデバイスでは "sapUiSizeCozy"（タッチ用の大きい表示）
         */
        _applyContentDensity: function () {
            var sContentDensityClass = this._getContentDensityClass();
            document.body.classList.add(sContentDensityClass);
        },

        _getContentDensityClass: function () {
            if (!sap.ui.Device.support.touch) {
                return "sapUiSizeCompact";
            }
            return "sapUiSizeCozy";
        },

        /**
         * 外部から Content Density クラスを取得するためのヘルパー
         */
        getContentDensityClass: function () {
            return this._getContentDensityClass();
        }
    });
});

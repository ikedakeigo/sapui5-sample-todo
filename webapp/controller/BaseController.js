sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/routing/History"
], function (Controller, History) {
    "use strict";

    /**
     * BaseController - 共通機能を持つ基底コントローラー
     *
     * Reactでいうと、カスタムフックの集まり、または継承パターンに近い。
     * 全てのコントローラーがこれを継承することで、共通機能を利用できる。
     */
    return Controller.extend("com.example.todoapp.controller.BaseController", {

        /**
         * コンポーネントのルーターを取得
         * @returns {sap.m.routing.Router} ルーターインスタンス
         */
        getRouter: function () {
            return this.getOwnerComponent().getRouter();
        },

        /**
         * 指定した名前のモデルを取得
         * @param {string} sName - モデル名（省略でデフォルトモデル）
         * @returns {sap.ui.model.Model} モデルインスタンス
         */
        getModel: function (sName) {
            return this.getView().getModel(sName);
        },

        /**
         * ビューにモデルを設定
         * @param {sap.ui.model.Model} oModel - モデルインスタンス
         * @param {string} sName - モデル名（省略でデフォルトモデル）
         */
        setModel: function (oModel, sName) {
            return this.getView().setModel(oModel, sName);
        },

        /**
         * i18nリソースバンドルを取得
         * @returns {sap.ui.model.resource.ResourceBundle} リソースバンドル
         */
        getResourceBundle: function () {
            return this.getOwnerComponent().getModel("i18n").getResourceBundle();
        },

        /**
         * 前のページに戻る（履歴がなければホームへ）
         */
        onNavBack: function () {
            var oHistory = History.getInstance();
            var sPreviousHash = oHistory.getPreviousHash();

            if (sPreviousHash !== undefined) {
                window.history.go(-1);
            } else {
                this.getRouter().navTo("main", {}, true);
            }
        }
    });
});

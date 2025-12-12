sap.ui.define([
    "./BaseController"
], function (BaseController) {
    "use strict";

    /**
     * About.controller.js - サンプル説明ページのコントローラー
     */
    return BaseController.extend("com.example.todoapp.controller.About", {

        onInit: function () {
            // 初期化処理（必要に応じて）
        }

        // onNavBack は BaseController から継承

    });
});

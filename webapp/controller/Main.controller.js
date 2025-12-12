sap.ui.define([
    "./BaseController",
    "sap/m/MessageToast",
    "sap/m/Dialog",
    "sap/m/Button",
    "sap/m/Input",
    "sap/m/Label",
    "sap/m/VBox",
    "sap/m/MessageBox"
], function (BaseController, MessageToast, Dialog, Button, Input, Label, VBox, MessageBox) {
    "use strict";

    /**
     * Main.controller.js - ToDo一覧画面のコントローラー
     *
     * ビューのイベントハンドラーを定義し、モデルを操作する。
     * ReactのカスタムフックやuseReducerのdispatch的な役割。
     */
    return BaseController.extend("com.example.todoapp.controller.Main", {

        /**
         * フォーマッター関数群
         * ビューからデータバインディング経由で呼び出される
         */
        formatter: {
            /**
             * 残りアイテム数のテキストをフォーマット
             * @param {number} iCount - 未完了の件数
             * @param {string} sTemplate - i18nのテンプレート文字列
             * @returns {string} フォーマットされた文字列
             */
            formatItemsLeft: function (iCount, sTemplate) {
                if (sTemplate) {
                    return sTemplate.replace("{0}", iCount);
                }
                return iCount + " items left";
            }
        },

        /**
         * コントローラー初期化
         * ビューが生成された直後に呼ばれる（ReactのuseEffectの初回実行に近い）
         */
        onInit: function () {
            // フィルター変更を監視してリストを更新
            var oModel = this.getModel();
            oModel.attachPropertyChange(this._onModelPropertyChange.bind(this));
        },

        /**
         * モデルのプロパティ変更を監視
         * フィルター変更時にリストのバインディングを更新
         * @private
         */
        _onModelPropertyChange: function (oEvent) {
            var sPath = oEvent.getParameter("path");

            // フィルターまたはToDoリストが変更されたらリストを更新
            if (sPath === "/filter" || sPath === "/todos") {
                this._applyFilter();
            }
        },

        /**
         * 現在のフィルターをリストに適用
         * @private
         */
        _applyFilter: function () {
            var oList = this.byId("todoList");
            if (!oList) {
                return;
            }

            var oBinding = oList.getBinding("items");
            if (!oBinding) {
                return;
            }

            var sFilter = this.getModel().getProperty("/filter");
            var aFilters = [];

            // フィルター条件を作成
            if (sFilter === "active") {
                aFilters.push(new sap.ui.model.Filter("completed", "EQ", false));
            } else if (sFilter === "completed") {
                aFilters.push(new sap.ui.model.Filter("completed", "EQ", true));
            }

            // フィルターを適用
            oBinding.filter(aFilters);
        },

        /**
         * ToDoを追加
         * InputのsubmitイベントとButtonのpressイベントから呼ばれる
         */
        onAddTodo: function () {
            var oModel = this.getModel();
            var sTitle = oModel.getProperty("/newTodoTitle");

            if (oModel.addTodo(sTitle)) {
                // 成功時のフィードバック
                MessageToast.show(this.getResourceBundle().getText("todoAdded"));
                // フィルターを再適用
                this._applyFilter();
            } else {
                // 空の場合はエラー表示
                MessageToast.show(this.getResourceBundle().getText("titleRequired"));
            }
        },

        /**
         * ToDoの完了状態をトグル
         * CheckBoxのselectイベントから呼ばれる
         * @param {sap.ui.base.Event} oEvent - イベントオブジェクト
         */
        onToggleTodo: function (oEvent) {
            var oSource = oEvent.getSource();
            var oContext = oSource.getBindingContext();
            var sId = oContext.getProperty("id");

            this.getModel().toggleTodo(sId);
            this._applyFilter();
        },

        /**
         * ToDoを削除
         * 削除ボタンのpressイベントから呼ばれる
         * @param {sap.ui.base.Event} oEvent - イベントオブジェクト
         */
        onDeleteTodo: function (oEvent) {
            var oSource = oEvent.getSource();
            var oContext = oSource.getBindingContext();
            var sId = oContext.getProperty("id");
            var sTitle = oContext.getProperty("title");
            var oResourceBundle = this.getResourceBundle();
            var that = this;

            // 確認ダイアログを表示
            MessageBox.confirm(
                oResourceBundle.getText("deleteConfirmMessage", [sTitle]),
                {
                    title: oResourceBundle.getText("deleteConfirmTitle"),
                    onClose: function (oAction) {
                        if (oAction === MessageBox.Action.OK) {
                            that.getModel().deleteTodo(sId);
                            MessageToast.show(oResourceBundle.getText("todoDeleted"));
                            that._applyFilter();
                        }
                    }
                }
            );
        },

        /**
         * ToDoを編集（ダイアログを表示）
         * 編集ボタンのpressイベントから呼ばれる
         * @param {sap.ui.base.Event} oEvent - イベントオブジェクト
         */
        onEditTodo: function (oEvent) {
            var oSource = oEvent.getSource();
            var oContext = oSource.getBindingContext();
            var sId = oContext.getProperty("id");
            var sCurrentTitle = oContext.getProperty("title");
            var oResourceBundle = this.getResourceBundle();
            var that = this;

            // 編集用Inputを作成
            var oInput = new Input({
                value: sCurrentTitle,
                width: "100%",
                placeholder: oResourceBundle.getText("editTodoPlaceholder")
            });

            // 編集ダイアログを作成
            var oDialog = new Dialog({
                title: oResourceBundle.getText("editDialogTitle"),
                type: "Message",
                content: new VBox({
                    items: [
                        new Label({
                            text: oResourceBundle.getText("editDialogLabel"),
                            labelFor: oInput
                        }),
                        oInput
                    ]
                }).addStyleClass("sapUiSmallMargin"),
                beginButton: new Button({
                    text: oResourceBundle.getText("saveButton"),
                    type: "Emphasized",
                    press: function () {
                        var sNewTitle = oInput.getValue();
                        if (that.getModel().updateTodoTitle(sId, sNewTitle)) {
                            MessageToast.show(oResourceBundle.getText("todoUpdated"));
                            oDialog.close();
                        } else {
                            MessageToast.show(oResourceBundle.getText("titleRequired"));
                        }
                    }
                }),
                endButton: new Button({
                    text: oResourceBundle.getText("cancelButton"),
                    press: function () {
                        oDialog.close();
                    }
                }),
                afterClose: function () {
                    oDialog.destroy();
                }
            });

            // Enterキーで保存
            oInput.attachSubmit(function () {
                oDialog.getBeginButton().firePress();
            });

            oDialog.open();
        },

        /**
         * フィルター変更
         * SegmentedButtonのselectionChangeイベントから呼ばれる
         * @param {sap.ui.base.Event} oEvent - イベントオブジェクト
         */
        onFilterChange: function (oEvent) {
            var sSelectedKey = oEvent.getParameter("item").getKey();
            this.getModel().setFilter(sSelectedKey);
        },

        /**
         * 完了済みを全削除
         */
        onClearCompleted: function () {
            var oResourceBundle = this.getResourceBundle();
            var that = this;

            MessageBox.confirm(
                oResourceBundle.getText("clearCompletedConfirmMessage"),
                {
                    title: oResourceBundle.getText("clearCompletedConfirmTitle"),
                    onClose: function (oAction) {
                        if (oAction === MessageBox.Action.OK) {
                            that.getModel().clearCompleted();
                            MessageToast.show(oResourceBundle.getText("completedCleared"));
                            that._applyFilter();
                        }
                    }
                }
            );
        },

        /**
         * Aboutページへ遷移
         */
        onNavToAbout: function () {
            this.getRouter().navTo("about");
        }
    });
});

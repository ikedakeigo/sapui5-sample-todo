sap.ui.define([
    "sap/ui/model/json/JSONModel"
], function (JSONModel) {
    "use strict";

    // localStorageのキー
    var STORAGE_KEY = "sapui5-todo-app-data";

    /**
     * ToDoモデル
     * JSONModelを拡張し、ToDo固有のロジックとlocalStorage永続化を追加
     *
     * Reactでいうと、useReducer + Context + localStorage永続化の組み合わせに近い
     */
    return JSONModel.extend("com.example.todoapp.model.TodoModel", {

        constructor: function () {
            // 親クラスのコンストラクタを呼び出し
            JSONModel.call(this);

            // 初期データ構造を設定
            this.setData({
                todos: [],
                filter: "all",           // "all" | "active" | "completed"
                newTodoTitle: "",        // 入力フィールドの値
                activeCount: 0,          // 未完了の件数
                completedCount: 0,       // 完了済みの件数
                hasCompleted: false      // 完了済みがあるかどうか
            });

            // localStorageから復元
            this._loadFromStorage();
        },

        /**
         * 新しいToDoを追加
         * @param {string} sTitle - ToDoのタイトル
         * @returns {boolean} 追加成功したかどうか
         */
        addTodo: function (sTitle) {
            var sTrimedTitle = (sTitle || "").trim();
            if (!sTrimedTitle) {
                return false;
            }

            var aTodos = this.getProperty("/todos");
            var oNewTodo = {
                id: this._generateId(),
                title: sTrimedTitle,
                completed: false,
                createdAt: new Date().toISOString()
            };

            // 先頭に追加（新しいものが上に来る）
            aTodos.unshift(oNewTodo);

            this.setProperty("/todos", aTodos);
            this.setProperty("/newTodoTitle", "");
            this._updateCounts();
            this._saveToStorage();

            return true;
        },

        /**
         * ToDoの完了状態をトグル
         * @param {string} sId - ToDoのID
         */
        toggleTodo: function (sId) {
            var aTodos = this.getProperty("/todos");
            var oTodo = aTodos.find(function (todo) {
                return todo.id === sId;
            });

            if (oTodo) {
                oTodo.completed = !oTodo.completed;
                this.setProperty("/todos", aTodos);
                this._updateCounts();
                this._saveToStorage();
            }
        },

        /**
         * ToDoを削除
         * @param {string} sId - ToDoのID
         */
        deleteTodo: function (sId) {
            var aTodos = this.getProperty("/todos");
            var aFiltered = aTodos.filter(function (todo) {
                return todo.id !== sId;
            });

            this.setProperty("/todos", aFiltered);
            this._updateCounts();
            this._saveToStorage();
        },

        /**
         * ToDoのタイトルを更新
         * @param {string} sId - ToDoのID
         * @param {string} sNewTitle - 新しいタイトル
         * @returns {boolean} 更新成功したかどうか
         */
        updateTodoTitle: function (sId, sNewTitle) {
            var sTrimedTitle = (sNewTitle || "").trim();
            if (!sTrimedTitle) {
                return false;
            }

            var aTodos = this.getProperty("/todos");
            var oTodo = aTodos.find(function (todo) {
                return todo.id === sId;
            });

            if (oTodo) {
                oTodo.title = sTrimedTitle;
                this.setProperty("/todos", aTodos);
                this._saveToStorage();
                return true;
            }

            return false;
        },

        /**
         * フィルターを設定
         * @param {string} sFilter - "all" | "active" | "completed"
         */
        setFilter: function (sFilter) {
            this.setProperty("/filter", sFilter);
        },

        /**
         * 完了済みToDoを全て削除
         */
        clearCompleted: function () {
            var aTodos = this.getProperty("/todos");
            var aActive = aTodos.filter(function (todo) {
                return !todo.completed;
            });

            this.setProperty("/todos", aActive);
            this._updateCounts();
            this._saveToStorage();
        },

        /**
         * 現在のフィルターに基づいてToDoリストを取得
         * @returns {Array} フィルタリングされたToDoリスト
         */
        getFilteredTodos: function () {
            var aTodos = this.getProperty("/todos");
            var sFilter = this.getProperty("/filter");

            switch (sFilter) {
                case "active":
                    return aTodos.filter(function (todo) {
                        return !todo.completed;
                    });
                case "completed":
                    return aTodos.filter(function (todo) {
                        return todo.completed;
                    });
                default:
                    return aTodos;
            }
        },

        /**
         * カウントを更新（内部メソッド）
         * @private
         */
        _updateCounts: function () {
            var aTodos = this.getProperty("/todos");
            var iActiveCount = aTodos.filter(function (todo) {
                return !todo.completed;
            }).length;
            var iCompletedCount = aTodos.length - iActiveCount;

            this.setProperty("/activeCount", iActiveCount);
            this.setProperty("/completedCount", iCompletedCount);
            this.setProperty("/hasCompleted", iCompletedCount > 0);
        },

        /**
         * ユニークIDを生成（内部メソッド）
         * @private
         * @returns {string}
         */
        _generateId: function () {
            return Date.now().toString(36) + Math.random().toString(36).substr(2);
        },

        /**
         * localStorageに保存（内部メソッド）
         * @private
         */
        _saveToStorage: function () {
            try {
                var oDataToSave = {
                    todos: this.getProperty("/todos"),
                    filter: this.getProperty("/filter")
                };
                localStorage.setItem(STORAGE_KEY, JSON.stringify(oDataToSave));
            } catch (e) {
                console.warn("Failed to save to localStorage:", e);
            }
        },

        /**
         * localStorageから復元（内部メソッド）
         * @private
         */
        _loadFromStorage: function () {
            try {
                var sStored = localStorage.getItem(STORAGE_KEY);
                if (sStored) {
                    var oData = JSON.parse(sStored);
                    if (oData.todos && Array.isArray(oData.todos)) {
                        this.setProperty("/todos", oData.todos);
                    }
                    if (oData.filter) {
                        this.setProperty("/filter", oData.filter);
                    }
                }
            } catch (e) {
                console.warn("Failed to load from localStorage:", e);
            }

            // カウントを更新
            this._updateCounts();
        }
    });
});

<template>
  <div class="config-page">
    <div class="header">
      <div class="title-row">
        <h2 class="title">処理構成</h2>
        <span class="page-desc">現在の処理構成の一覧</span>
      </div>
    </div>
    <nav class="breadcrumb">
      <router-link to="/">ホーム</router-link>
      <span> &gt;</span>
      <span>処理構成</span>
    </nav>
    <div class="config-table">
      <div class="table-header">
        <div class="table-controls">
          <button 
            @click="refreshData" 
            :disabled="loading"
            class="refresh-button"
            title="データを更新"
          >
            {{ loading ? '更新中...' : '🔄 更新' }}
          </button>
          <span v-if="loading" class="loading-indicator">データを読み込み中...</span>
        </div>
      </div>
      <table>
        <thead>
          <tr>
            <th>有効</th>
            <th>項番</th>
            <th>カメラ名</th>
            <th>レシピID</th>
            <th>出力タグ名</th>
            <th>最終編集日時</th>
            <th>作成日時</th>
            <th>ステータス</th>
          </tr>
        </thead>
        <tbody>
          <!-- ローディング中の表示 -->
          <tr v-if="loading">
            <td colspan="8" class="loading-cell">
              <div class="loading-content">
                <span>データを読み込み中...</span>
                <div class="loading-spinner"></div>
              </div>
            </td>
          </tr>
          
          <!-- データなしの表示 -->
          <tr v-else-if="tableDataMap.length === 0">
            <td colspan="8" class="no-data-cell">
              設定データがありません
            </td>
          </tr>
          
          <!-- 通常のデータ表示 -->
          <tr v-else v-for="(row, i) in tableDataMap" :key="row.id || i">
            <!-- <td :class="{ disabled: row.enabled === '無効' }">{{ row.enabled }}</td> -->
            <td>
              <label class="toggle-switch">
                <input
                  type="checkbox"
                  :checked="isStatusEnabled(row.status)"
                  @change="updateStatus(row, $event.target.checked)"
                />
                <span class="slider"></span>
              </label>
            </td>
            <td>{{ row.no }}</td>
            <td>
              <router-link
                :to="{ name: 'CameraInfo', params: { no: row.no, camera: encodeURIComponent(row.camera), tag: encodeURIComponent(row.tag), recipeId: encodeURIComponent(row.recipeId) } }"
              >
                {{ row.camera }}
              </router-link>
            </td>
            <td>
              <router-link
                :to="{ name: 'RecipeInfo', params: { no: row.no, recipeId: encodeURIComponent(row.recipeId), tag: encodeURIComponent(row.tag) } }"
              >
                {{ row.recipeId }}
              </router-link>
            </td>
            <td>
              <template v-if="Array.isArray(row.tag)">
                <div v-for="(t, idx) in row.tag" :key="idx">
                  <router-link
                    :to="{ name: 'TagInfo', params: { no: row.no, camera: encodeURIComponent(row.camera), tag: encodeURIComponent(row.tag), recipeId: encodeURIComponent(row.recipeId) } }"
                  >
                    {{ t }}
                  </router-link>
                </div>
              </template>
              <template v-else>
                <router-link
                  :to="{ name: 'TagInfo', params: { no: row.no, camera: encodeURIComponent(row.camera), tag: encodeURIComponent(row.tag), recipeId: encodeURIComponent(row.recipeId) } }"
                >
                  {{ row.tag }}
                </router-link>
              </template>
            </td>
            <td>{{ row.updatedAt }}</td>
            <td>{{ row.createdAt }}</td>
            <td>{{ row.status }}</td>
            <td>
              <router-link
              :to="{ name: 'ConfigEdit',
              params: { no: row.no,
              camera: encodeURIComponent(row.camera),
              tag: encodeURIComponent(row.tag),
              recipeId: encodeURIComponent(row.recipeId)
              } }">編集</router-link>
            </td>
            <td>
              <router-link :to="{ name: 'ConfigDelete',
              params: { no: row.no,
              camera: encodeURIComponent(row.camera),
              tag: encodeURIComponent(row.tag),
              recipeId: encodeURIComponent(row.recipeId)
              } }">削除</router-link>
            </td>
            <td>
              <router-link to="/configHistory">編集履歴</router-link>
            </td>
          </tr>
        </tbody>
      </table>
      <router-link to="/configAdd">
        <button>追加</button>
      </router-link>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ConfigPage',
  data() {
    return {
      tableDataMap: [],
      loading: false,
      apiBaseUrl: 'http://localhost:3000/api', // APIのベースURL（実際のURLに変更）
      refreshInterval: null
    }
  },
  async mounted() {
    // ページマウント時にデータを取得
    await this.loadConfigData();
    
    // 定期的にデータを更新（60秒間隔）
    this.refreshInterval = setInterval(() => {
      this.loadConfigData();
    }, 60000);
  },
  beforeUnmount() {
    // コンポーネント破棄時にタイマーをクリア
    if (this.refreshInterval) {
      clearInterval(this.refreshInterval);
    }
  },
  methods: {
    // 設定データをAPIから取得
    async loadConfigData() {
      try {
        this.loading = true;
        
        // APIエンドポイントを呼び出し
        const response = await fetch(`${this.apiBaseUrl}/configs`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            // 必要に応じて認証ヘッダーを追加
            // 'Authorization': `Bearer ${this.authToken}`
          }
        });
        
        if (response.ok) {
          const data = await response.json();
          this.tableDataMap = this.formatApiData(data);
        } else {
          console.error('設定データの取得に失敗:', response.status, response.statusText);
          // エラー時は現在のサンプルデータを使用
          this.loadSampleData();
        }
      } catch (error) {
        console.error('API通信エラー:', error);
        // エラー時は現在のサンプルデータを使用
        this.loadSampleData();
      } finally {
        this.loading = false;
      }
    },
    
    // APIレスポンスデータをテーブル用に変換
    formatApiData(apiData) {
      return apiData.map((item, index) => ({
        id: item.id || index + 1, // API側でIDを提供する想定
        enabled: item.enabled || '有効',
        no: item.no || index + 1,
        tag: item.tag || item.tagName || '', // APIのフィールド名に応じて調整
        recipeId: item.recipeId || item.recipe_id || '',
        camera: item.camera || item.cameraName || '',
        updatedAt: this.formatDateTime(item.updatedAt || item.updated_at),
        createdAt: this.formatDateTime(item.createdAt || item.created_at),
        status: item.status || '正常'
      }));
    },
    
    // 日時フォーマット
    formatDateTime(dateString) {
      if (!dateString) return '';
      
      try {
        const date = new Date(dateString);
        return date.toLocaleString('ja-JP', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit'
        }).replace(/\//g, '/');
      } catch (error) {
        console.warn('日時の変換に失敗:', dateString);
        return dateString;
      }
    },
    
    // サンプルデータをロード（API未対応時のフォールバック）
    loadSampleData() {
      this.tableDataMap = [
        {
          id: 1,
          enabled: '有効',
          no: 1,
          tag: 'l5_b_p3 _005 _cam001_テンター出ツレ_framesub_OS_pv',
          recipeId: 'recipe_id1',
          camera: '2SLシューターカメラDS',
          updatedAt: '2025/7/31 0:00',
          createdAt: '2025/7/30 12:00',
          status: '正常'
        },
        {
          id: 2,
          enabled: '無効',
          no: 2,
          tag: [
            'l5_b_p3 _005 _cam001_テンター入り_framesub_OS_pv'
          ],
          recipeId: 'recipe_id2',
          camera: '2SL配管カメラDS',
          updatedAt: '2025/8/1 0:00',
          createdAt: '2025/7/31 12:00',
          status: '無効'
        },
        {
          id: 3,
          enabled: '有効',
          no: 3,
          tag: 'l5_b_p3 _005 _cam001_遮断室DS_framesub_OS_pv',
          recipeId: 'recipe_id3',
          camera: '2SL配管カメラOS',
          updatedAt: '2025/8/1 0:00',
          createdAt: '2025/7/31 12:00',
          status: 'エラー'
        }
      ];
    },
    
    // 手動でデータを更新
    async refreshData() {
      await this.loadConfigData();
    },
    
    // ステータス変更をAPIに送信
    async updateStatusAPI(configId, newStatus) {
      try {
        const response = await fetch(`${this.apiBaseUrl}/configs/${configId}/status`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            status: newStatus
          })
        });
        
        if (!response.ok) {
          console.error('ステータス更新に失敗:', response.status);
          return false;
        }
        
        return true;
      } catch (error) {
        console.error('ステータス更新API通信エラー:', error);
        return false;
      }
    },

    // ステータスがON状態（有効/正常/エラー）かどうかを判定
    isStatusEnabled(status) {
      return status === '有効' || status === '正常' || status === 'エラー';
    },
    
    // トグルボタンの変更に応じてステータスを更新
    async updateStatus(row, isChecked) {
      const oldStatus = row.status;
      
      if (isChecked) {
        // トグルがONの場合
        if (row.status === '無効') {
          row.status = '正常'; // 無効から正常に変更
        }
        // 既にエラーや正常の場合はそのまま
      } else {
        // トグルがOFFの場合は無効に設定
        row.status = '無効';
      }
      
      // enabled プロパティも同期（既存コードとの互換性のため）
      row.enabled = this.isStatusEnabled(row.status) ? '有効' : '無効';
      
      // APIにステータス変更を送信
      if (row.id) {
        const success = await this.updateStatusAPI(row.id, row.status);
        if (!success) {
          // API呼び出しが失敗した場合は元に戻す
          row.status = oldStatus;
          row.enabled = this.isStatusEnabled(oldStatus) ? '有効' : '無効';
          alert('ステータスの更新に失敗しました');
        }
      }
    }
  }
}
</script>

<style scoped>
.breadcrumb {
  margin: 5px 0 0 12px;
  font-size: 1rem;
  color: #666;
  display: flex;
  align-items: center;
  gap: 4px;
}
.breadcrumb a {
  color: #666;
  text-decoration: none;
}
.breadcrumb a:hover {
  text-decoration: underline;
}
.config-page {
  min-height: 100vh;
  background: #f7f7f7;
  display: flex;
  flex-direction: column;
  width: 100%;
}

.header {
  margin: 0;
  padding: 0;
  width: 100%;
}

.title-row {
  display: flex;
  align-items: center;
  width: 100%;
  background: #fff86a;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  padding: 18px 0 18px 24px;
  border-radius: 0;
  box-sizing: border-box;
}

.title {
  margin: 0;
  font-size: 2rem;
  font-weight: bold;
  color: #222;
  background: transparent;
  box-shadow: none;
  padding: 0;
  border-radius: 0;
  flex-shrink: 0;
}

.page-desc {
  margin-left: 32px;
  font-size: 1.1rem;
  color: #555;
  white-space: nowrap;
}

button {
  padding: 4px 10px;
  font-size: 1rem;
  cursor: pointer;
}

.config-table {
  margin-top: 40px;
  margin-left: 10px;
  margin-right: 10px;
}

.config-table a,
.config-table a:visited {
  color: #1976d2;
  text-decoration: underline;
}
.config-table a:hover {
  text-decoration: underline;
  color: #1256a0;
}

table {
  border-collapse: collapse;
  width: 100%;
}

th, td {
  border: 1px solid #888;
  padding: 8px;
  text-align: center;
  background: #fff;
  font-size: 0.9rem;
}

.disabled {
  color: #aaa;
}

.toggle-switch {
  position: relative;
  display: inline-block;
  width: 38px;
  height: 22px;
  vertical-align: middle;
}

.toggle-switch input {
  opacity: 0;
  width: 0;
  height: 0;
}

.toggle-switch .slider {
  position: absolute;
  cursor: pointer;
  top: 0; left: 0; right: 0; bottom: 0;
  background-color: #ccc;
  border-radius: 22px;
  transition: .3s;
}

.toggle-switch .slider:before {
  position: absolute;
  content: "";
  height: 16px;
  width: 16px;
  left: 3px;
  bottom: 3px;
  background-color: white;
  border-radius: 50%;
  transition: .3s;
}

.toggle-switch input:checked + .slider {
  background-color: #4caf50;
}

.toggle-switch input:checked + .slider:before {
  transform: translateX(16px);
}

/* 新しく追加したコンポーネントのスタイル */
.table-header {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 8px;
  padding: 0 0 8px 0;
}

.table-controls {
  display: flex;
  align-items: center;
  gap: 12px;
}

.refresh-button {
  background: white;
  color: #333;
  border: 1px solid #ddd;
  border-radius: 4px;
  padding: 6px 12px;
  cursor: pointer;
  font-size: 0.9rem;
  transition: background-color 0.2s;
}

.refresh-button:hover:not(:disabled) {
  background: #f5f5f5;
  border-color: #ccc;
}

.refresh-button:disabled {
  background: #f9f9f9;
  color: #999;
  border-color: #eee;
  cursor: not-allowed;
}

.loading-indicator {
  color: #666;
  font-size: 0.9rem;
  font-style: italic;
}

.loading-cell {
  text-align: center;
  padding: 20px !important;
}

.loading-content {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.loading-spinner {
  width: 16px;
  height: 16px;
  border: 2px solid #f3f3f3;
  border-top: 2px solid #4caf50;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.no-data-cell {
  text-align: center;
  padding: 20px !important;
  color: #666;
  font-style: italic;
}
</style>
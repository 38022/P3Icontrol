<template>
  <div class="config-page">
    <div class="header">
      <div class="title-row">
        <h2 class="title">処理構成</h2>
        <span class="page-desc">現在の処理構成の一覧</span>
      </div>
      <div class="title-underline"></div> <!-- 下線を追加 -->
    </div>
    <nav class="breadcrumb">
      <router-link to="/">ホーム</router-link>
      <span> &gt;</span>
      <span>処理構成</span>
    </nav>
    <div class="config-table">
      <div class="table-header">
        <div class="add-btn-area">
          <router-link to="/configAdd">
            <button class="add-btn">＋ 新規追加</button>
          </router-link>
        </div>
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
                  :checked="isStatusEnabled(row.editLocked)"
                  @change="updateStatus(row, $event.target.checked)"
                />
                <span class="slider"></span>
              </label>
            </td>
            <td>{{ i + 1 }}</td>
            <td>
              <!-- カメラ名リンク -->
              <router-link
                :to="{ name: 'CameraInfo', params: { no: row.no, camera: encodeURIComponent(row.vmsCameraName), tag: encodeURIComponent(row.tag), recipeId: encodeURIComponent(row.recipeId) } }"
              >
                {{ row.vmsCameraName }}
              </router-link>
            </td>
            <td>
              <router-link
                :to="{
                  name: 'RecipeInfo',
                  params: {
                    recipeId: row.recipeId,
                    tag: row.tag,
                    tagId: row.tagId // ← 追加
                  }
                }"
              >
                {{ row.recipeId }}
              </router-link>
            </td>
            <td>
              <!-- タグ名リンク（複数タグの場合） -->
              <template v-if="Array.isArray(row.tag)">
                <div v-for="(t, idx) in row.tag" :key="idx">
                  <router-link
                    :to="{
                      name: 'TagInfo',
                      params: {
                        tagId: Array.isArray(row.tagId) ? row.tagId[idx] : row.tagId,
                        tag: encodeURIComponent(t),
                        camera: encodeURIComponent(row.vmsCameraName),
                        recipeId: encodeURIComponent(row.recipeId)
                      }
                    }"
                  >
                    {{ t }}
                  </router-link>
                </div>
              </template>
              <template v-else>
                <router-link
                  :to="{
                    name: 'TagInfo',
                    params: {
                      tagId: row.tagId,
                      tag: encodeURIComponent(row.tag),
                      camera: encodeURIComponent(row.vmsCameraName),
                      recipeId: encodeURIComponent(row.recipeId)
                    }
                  }"
                >
                  {{ row.tag }}
                </router-link>
              </template>
            </td>
            <td>{{ row.updatedAt }}</td>
            <td>{{ row.createdAt }}</td>
            <td>{{ row.status }}</td>
            <td>
              <!-- 編集・削除リンク -->
              <router-link
                :to="{
                  name: 'ConfigEdit',
                  params: {
                    configId: row.configId,
                    no: row.no,
                    tag: encodeURIComponent(row.tag),
                    camera: encodeURIComponent(row.vmsCameraName),
                    recipeId: encodeURIComponent(row.recipeId),
                    tagId: row.tagId // ← 追加
                  }
                }"
              >編集</router-link>
            </td>
            <td>
              <router-link
                :to="{
                  name: 'ConfigDelete',
                  params: {
                    no: row.no,
                    configId: row.configId, // ← 追加
                    camera: encodeURIComponent(row.vmsCameraName),
                    tag: encodeURIComponent(row.tag),
                    recipeId: encodeURIComponent(row.recipeId)
                  }
                }"
              >削除</router-link>
            </td>
            <td>
              <router-link
                :to="{
                  name: 'ConfigHistory',
                  params: {
                    no: row.no,
                    configId: row.configId, // ← 追加
                    camera: encodeURIComponent(row.vmsCameraName),
                    tag: encodeURIComponent(row.tag),
                    recipeId: encodeURIComponent(row.recipeId)
                  }
                }"
              >編集履歴</router-link>
            </td>
          </tr>
        </tbody>
      </table>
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
    }
  },
  async mounted() {
    await this.fetchConfigList();
  },
  methods: {
    async fetchConfigList() {
      this.loading = true;
      try {
        const response = await fetch('/api/configs');
        if (!response.ok) throw new Error('取得に失敗しました');
        const data = await response.json();
        this.tableDataMap = data.map((item, i) => ({
          id: item.configId || i + 1,
          configId: item.configId,
          no: i + 1,
          camera: item.vmsCameraName || '',
          recipeId: item.recipeId || '',
          tag: Array.isArray(item.tags) && item.tags.length > 0 ? item.tags[0].tagName : '',
          tagId: Array.isArray(item.tags) && item.tags.length > 0 ? item.tags[0].tagId : '', // ← 追加
          updatedAt: this.formatDateTime(item.updatedAt),
          createdAt: this.formatDateTime(item.createdAt),
          status: item.configState === 0 ? '正常' : '異常',
          editLocked: item.editLocked
        }));
      } catch (e) {
        alert(e.message);
      } finally {
        this.loading = false;
      }
    },
    async refreshData() {
      await this.fetchConfigList();
    },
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
      } catch {
        return dateString;
      }
    },
    isStatusEnabled(editLocked) {
      // editLockedがtrueなら有効、falseなら無効
      return !!editLocked;
    },
    updateStatus(row, checked) {
      // 必要に応じてAPI連携を追加
      row.editLocked = checked;
      // 例: await fetch(`/api/configs/${row.id}/lock`, { method: 'POST', body: JSON.stringify({ editLocked: checked }) })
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
  margin-left: 48px;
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
  background: #fff;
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
  padding: 8px 0 4px 24px;
  border-radius: 0;
  box-sizing: border-box;
}

.title {
  font-size: 2rem;
  font-weight: bold;
  color: #222;
  margin: 0;
  margin-left: 48px;
}

/* 下線スタイル */
.title-underline {
  width: calc(100% - 96px); /* 左右に48pxずつマージン */
  height: 7px;
  background: #fff86a;
  margin: 0 48px 2px 48px; /* 左右マージン48px、下8px */
  border-radius: 2px;
}

.page-desc {
  margin-left: 32px;
  font-size: 1.1rem;
  color: #555;
  white-space: nowrap;
}

/* button {
  padding: 4px 10px;
  font-size: 1rem;
  cursor: pointer;
} */

.add-btn-area {
  display: flex;
  justify-content: flex-start;
  margin-left: 48px;
  margin-top: 8px;
  margin-bottom: 8px;
}

.add-btn {
  background: #ffd76a;
  color: #222;
  border: none;
  border-radius: 8px;
  padding: 6px 24px;
  font-size: 1.1rem;
  font-weight: bold;
  cursor: pointer;
  transition: background 0.2s;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
}
.add-btn:hover {
  background: #fdba02;
}

.config-table {
  margin-top: 24px;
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
  width: calc(100% - 80px);
  margin-left: 40px;
  margin-right: 40px;
  margin-top: 0;
}

thead tr th {
  background: #fffbe0 !important;
  color: #222;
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
  background-color: #ffd76a;
}

.toggle-switch input:checked + .slider:before {
  transform: translateX(16px);
}

/* 新しく追加したコンポーネントのスタイル */
.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0;
  padding: 0;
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
  margin-right: 48px;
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
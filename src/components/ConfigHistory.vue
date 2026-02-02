<template>
  <div class="config-history-page">
    <div class="header">
      <div class="title-row">
        <h2 class="title">処理構成の編集履歴</h2>
        <span class="page-desc">処理構成の編集履歴の閲覧</span>
      </div>
      <div class="title-underline"></div>
    </div>
    <nav class="breadcrumb">
      <router-link to="/">ホーム</router-link>
      <span> &gt;</span>
      <router-link to="/configPage">処理構成</router-link>
      <span> &gt;</span>
      <span>処理構成の編集履歴</span>
    </nav>
    <div class="history-table">
      <table>
        <thead>
          <tr>
            <th>項番</th>
            <th>最終編集日時</th>
            <th>カメラ名</th>
            <th>レシピID</th>
            <th>タグ名</th>
            <th>担当者</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, i) in historyList" :key="i">
            <td>{{ row.no }}</td>
            <td>{{ row.date }}</td>
            <td>{{ row.camera }}</td>
            <td>{{ row.recipeId }}</td>
            <td>{{ row.tag }}</td>
            <td>{{ row.name }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ConfigHistory',
  props: {
    configId: {
      type: String,
      required: true
    }
  },
  data() {
    return {
      historyList: []
    }
  },
  async mounted() {
    await this.fetchHistory();
  },
  methods: {
    async fetchHistory() {
      try {
        const response = await fetch(`/api/${this.configId}/edit-history`);
        if (!response.ok) throw new Error('履歴の取得に失敗しました');
        const data = await response.json();
        this.historyList = Array.isArray(data)
          ? data.map((row, i) => ({
              no: i + 1,
              date: row.updatedAt || '',
              camera: row.camera || '',
              recipeId: row.recipeId || '',
              tag: row.tag || '',
              name: row.updatedByName || ''
            }))
          : [];
      } catch (e) {
        // サンプルデータをセット
        this.historyList = [
          { no: 1, date: '2026-01-30 12:00', camera: 'カメラA', recipeId: 'recipe_id1', tag: 'タグA', name: 'テストユーザ1' },
          { no: 2, date: '2026-01-29 15:30', camera: 'カメラB', recipeId: 'recipe_id2', tag: 'タグB', name: 'テストユーザ2' }
        ];
        alert(e.message);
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
  margin-left: 48px;
}

.breadcrumb a {
  color: #666;
  text-decoration: none;
}

.breadcrumb a:hover {
  text-decoration: underline;
}

.config-history-page {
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

.history-table {
  padding-left: 40px;
  padding-right: 40px;
  box-sizing: border-box;
}
.history-table table {
  border-collapse: collapse;
  width: 100%;
  margin-top: 32px;
}

.history-table th,
.history-table td {
  border: 1px solid #888;
  padding: 8px 12px;
  text-align: center;
  background: #fff;
  font-size: 1rem;
}

.history-table th {
  background: #fffbe0;
  font-weight: bold;
}
</style>
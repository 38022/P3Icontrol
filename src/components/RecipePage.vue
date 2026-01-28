<template>
  <div class="recipe-db-page">
    <div class="header">
      <div class="title-row">
        <h2 class="title">レシピDB操作</h2>
        <span class="page-desc">レシピDB内のレシピの管理</span>
      </div>
      <div class="title-underline"></div>
    </div>
    <nav class="breadcrumb">
      <router-link to="/">ホーム</router-link>
      <span> &gt;</span>
      <span>レシピDB操作</span>
    </nav>   
    <div class="recipe-log">
      <router-link to="/recipePage/recipeAdd" class="add-btn-link">
        <button class="add-btn">＋ 新規追加</button>
      </router-link>
      <table>
        <thead>
          <tr>
            <th>項番</th>
            <th>レシピID</th>
            <th>カメラ名</th>
            <th>最終編集日時</th>
            <th>作成日時</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, i) in recipeList" :key="i">
            <td>{{ i + 1 }}</td>
            <td>{{ row.recipeId }}</td>
            <td>{{ row.vmsCameraName }}</td>
            <td>{{ row.editDate }}</td>
            <td>{{ row.createdAt }}</td>
            <!-- <td>
              <router-link
              to="/recipePage/recipeChange">編集</router-link>
            </td> -->
            <td>
              <!-- cameraがnullなら有効、recipeIdがnullなら無効 -->
              <button
                @click="goToDelete(row.recipeId)"
              >削除</button>
              <!-- <button
                v-if="row.camera === null && row.recipeId !== null"
                @click="goToDelete(row.recipeId)"
              >削除</button> -->
              <!-- <span v-else-if="row.recipeId === null" style="color: #ccc; pointer-events: none; cursor: default;">削除</span>
              <span v-else style="color: #ccc; pointer-events: none; cursor: default;">削除</span> -->
            </td>
            <!-- <td>
              <router-link to="/recipePage/recipeHistory">編集履歴</router-link>
            </td> -->
          </tr>
        </tbody>
      </table>
    </div>
    <RecipeDelete :recipeId="selectedRecipeId" />
  </div>
</template>

<script>
export default {
  name: 'RecipePage',
  data() {
    return {
      recipeList: [
        // {
        //   no: '1',
        //   recipeId: 'recipe_id3',
        //   camera: 'CAM1',
        //   editDate: '2025/08/01 12:00',
        //   createDate: '2025/07/22 12:00'
        // },
        // {
        //   no: '2',
        //   recipeId: null,
        //   camera: 'CAM2',
        //   editDate: '2025/08/01 12:00',
        //   createDate: '2025/07/22 12:00'
        // },
        // {
        //   no: '3',
        //   recipeId: 'recipe_id5',
        //   camera: null,
        //   editDate: '2025/08/01 12:00',
        //   createDate: '2025/07/22 12:00'
        // }
      ]
      }
  },
  mounted() {
    this.fetchRecipeList();
  },
  methods: {
    async fetchRecipeList() {
      try {
        const response = await fetch('/api/recipes');
        const data = await response.json();
        // 必要に応じてデータ整形
        this.recipeList = data;
      } catch (error) {
        console.error('レシピリストの取得に失敗しました', error);
      }
    },
    // goToDelete(recipeId) {
    //   // 削除処理のロジックをここに実装
    //   console.log('削除するレシピID:', recipeId);
    //   // 例: モーダルを表示する、または削除APIを呼び出すなど
    // }
    goToDelete(recipeId) {
      this.$router.push({
        name: 'RecipeDelete',
        params: { recipeId }
      });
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
.recipe-db-page {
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
  font-size: 1rem;
  color: #555;
  white-space: nowrap;
}

.select-factory {
  margin-top: 32px;
  margin-left: 30px;
  margin-bottom: 16px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.select-label {
  font-size: 1.1rem;
  margin-bottom: 8px;
  margin-left: 0;
}

.select-row {
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  gap: 30px;
}

select {
  padding: 6px 16px;
  font-size: 1rem;
}

.add-btn {
  margin-bottom: 0;
  margin-top: 0;
  margin-left: 0;
  margin-right: 0;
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
  display: flex;
}
.add-btn:hover {
  background: #fdba02;
}

.recipe-log > a.add-btn-link,
.recipe-log > a.add-btn-link:visited {
  text-decoration: none !important;
}

.recipe-log {
  padding-left: 40px;
  padding-right: 40px;
  box-sizing: border-box;
  margin-top: 32px;
}
.recipe-log table {
  border-collapse: collapse;
  width: 100%;
  margin-top: 8px;
}

.recipe-log th,
.recipe-log td {
  border: 1px solid #888;
  padding: 8px 12px;
  text-align: center;
  background: #fff; /* セルの背景を白に */
  font-size: 1rem;
}

.recipe-log th {
  background: #fffbe0;
  font-weight: bold;
}

.recipe-log a,
.recipe-log a:visited {
  color: #1976d2;
  text-decoration: underline;
}
.recipe-log a:hover {
  text-decoration: underline;
  color: #1256a0;
}

</style>
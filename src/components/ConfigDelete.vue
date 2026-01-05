<template>
  <div class="config-delete-page">
    <div class="header">
      <div class="title-row">
        <h2 class="title">処理構成の削除</h2>
        <span class="page-desc">処理構成を削除する</span>
      </div>
      <div class="title-underline"></div>
    </div>
    <nav class="breadcrumb">
      <router-link to="/">ホーム</router-link>
      <span> &gt;</span>
      <router-link to="/configPage">処理構成</router-link>
      <span> &gt;</span>
      <span>処理構成の削除</span>
    </nav>
    <div class="display-info">
      <p>カメラ名：{{ decodedCamera }}</p>
      <p>タグ名：{{ decodedTag }}</p>
      <p>レシピID：{{ decodedRecipeId }}</p>
    </div>
    <button @click="onDelete">削除</button>
  </div>
</template>

<script>
export default {
  name: 'ConfigDelete',
  // data() {
  //   return {
  //     recipesList: ['テンター出ツレ'],
  //     selectedRecipe: ''
  //   }
  // },
  methods: {
    onDelete() {
      alert('本当に削除しますか？');
    }
  },
  props: {
    tag: {
      type: String,
      required: false
    },
    camera: {
      type: String,
      required: false
    },
    recipeId: {
      type: String,
      required: false
    }
  },
  computed: {
    decodedTag() {
      return this.tag ? decodeURIComponent(this.tag) : '';
      // 日本語はURLエンコード必要
    },
    decodedCamera() {
      return this.camera ? decodeURIComponent(this.camera) : '';
    },
    decodedRecipeId() {
      return this.recipeId ? decodeURIComponent(this.recipeId): '';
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
.config-delete-page {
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

.display-info {
  text-align: left;
  margin-left: 60px;
  margin-top: 60px;
  font-size: 1.2rem; /* 文字サイズを大きく */
  line-height: 2;    /* 行間 */
}
.select-recipe {
  display: flex;
  flex-direction: column;
  margin-left: 50px;
  gap: 10px;
}
.select-recipe p {
  text-align: left;
  margin: 0;
}
.select-recipe select {
  width: 330px;
}

button {
  width: 80px;
  height: 32px;
  font-size: 1rem;
  padding: 4px 0;
  margin-left: 600px;
  margin-top: 32px;
}
</style>
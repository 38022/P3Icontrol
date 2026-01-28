<template>
  <div class="recipe-delete-page">
    <div class="header">
      <div class="title-row">
        <h2 class="title">レシピ削除</h2>
        <span class="page-desc">レシピDB内のレシピIDを削除する</span>
      </div>
      <div class="title-underline"></div>
    </div>
    <nav class="breadcrumb">
      <router-link to="/">ホーム</router-link>
      <span> &gt;</span>
      <router-link to="/recipePage">レシピDB操作</router-link>
      <span> &gt;</span>
      <span>レシピ削除</span>
    </nav>
    <div class="display-recipe">
      <h3>レシピID:{{ recipeId }}</h3>
      <p>IsSubBG: {{ recipeJson.IsSubBG }}</p>
      <p>Rect.X: {{ recipeJson.ROI?.Rect?.X }}</p>
      <p>Rect.Y: {{ recipeJson.ROI?.Rect?.Y }}</p>
      <p>Rect.W: {{ recipeJson.ROI?.Rect?.W }}</p>
      <p>Rect.H: {{ recipeJson.ROI?.Rect?.H }}</p>
      <p>Angle: {{ recipeJson.ROI?.Angle }}</p>
      <p>Thresh: {{ recipeJson.ROI?.Thresh }}</p>
      <p>ContourTh: {{ recipeJson.ROI?.ContourTh }}</p>
      <p>Mode: {{ recipeJson.Mode }}</p>
    </div>
    <button @click="onDelete">削除</button>
  </div>
</template>

<script>
export default {
  name: 'RecipeDelete',
  props: {
    recipeId: {
      type: String,
      required: true
    }
  },
  data() {
    return {
      recipeJson: {}
    }
  },
  async mounted() {
    try {
      const response = await fetch(`/api/recipes/${this.recipeId}`);
      if (!response.ok) throw new Error('取得に失敗しました');
      const data = await response.json();
      this.recipeJson = data.recipeJson || {};
    } catch (e) {
      alert(e.message);
    }
  },
  methods: {
    async onDelete() {
      if (!confirm('本当に削除しますか？')) return;
      try {
        const response = await fetch(`/api/recipes/${this.recipeId}`, {
          method: 'DELETE'
        });
        if (!response.ok) throw new Error('削除に失敗しました');
        alert('削除しました');
        // 必要ならページ遷移やリスト更新など
      } catch (e) {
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
.recipe-delete-page {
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

.display-recipe {
  margin-left: 50px;
  margin-top: 50px;
  text-align: left;
}

button {
  font-size: 1rem;
  cursor: pointer;
  width: 80px;
  height: 30px;
  margin-left: 450px;
}
</style>
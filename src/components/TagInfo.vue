<template>
  <div class="tag-info-page">
    <div class="header">
      <div class="title-row">
        <h2 class="title">出力タグ情報：{{ decodedTag }}</h2>
        <span class="page-desc">タグとそれに紐づいたカメラ/レシピの情報の閲覧</span>
      </div>
      <div class="title-underline"></div>
    </div>
    <nav class="breadcrumb">
      <router-link to="/">ホーム</router-link>
      <span> &gt;</span>
      <router-link to="/configPage">処理構成</router-link>
      <span> &gt;</span>
      <span>出力タグ情報</span>
    </nav>
    <div class="display-info">
      <p>和名タグ名：{{ decodedTag }}</p>
      <p>英名タグ名：{{ tagDetail?.fulicoTagName || '' }}</p>
      <p>
        紐づいたカメラ名：
        <router-link
          v-if="decodedCamera"
          :to="{ name: 'CameraInfo', params: { 
            camera: encodeURIComponent(decodedCamera),
            tag: encodeURIComponent(decodedTag), 
            recipeId: encodeURIComponent(decodedRecipeId) } }"
        >
          {{ decodedCamera }}
        </router-link>
        <span v-else> </span>
      </p>
      <p>最終出力日時：{{ tagDetail?.lastOutputAt || '' }}</p>
      <p>レシピ変更履歴：</p>
      <div class="recipe-list">
        <div>
          [2025-07-28 00:30:00]
          <router-link
            :to="{ name: 'RecipeInfo', params: { recipeId: encodeURIComponent(decodedRecipeId), tag: encodeURIComponent(decodedTag) } }"
          >{{ decodedRecipeId }}</router-link>
        </div>
        <div>
          [2025-08-08 23:45:00] recipe_id3
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  props: {
    tagId: {
      type: String,
      required: true
    },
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
  data() {
    return {
      tagDetail: null
    }
  },
  computed: {
    decodedTag() {
      return this.tag ? decodeURIComponent(this.tag) : '';
    },
    decodedCamera() {
      return this.camera ? decodeURIComponent(this.camera) : '';
    },
    decodedRecipeId() {
      return this.recipeId ? decodeURIComponent(this.recipeId) : '';
    }
  },
  async mounted() {
    await this.fetchTagDetail();
  },
  methods: {
    async fetchTagDetail() {
      try {
        const response = await fetch(`/api/tags/${this.tagId}`);
        if (!response.ok) throw new Error('タグ情報の取得に失敗しました');
        this.tagDetail = await response.json();
      } catch (e) {
        this.tagDetail = null;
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
.tag-info-page {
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

.display-info {
  text-align: left;
  margin-left: 60px;
  margin-top: 60px;
  font-size: 1.2rem; /* 文字サイズを大きく */
  line-height: 2;    /* 行間 */
}

.display-info a {
  color: #1976d2;
  text-decoration: none;
}

.display-info a:visited {
  color: #1976d2; /* visitedでも青色に固定 */
}

.display-info a:hover {
  text-decoration: underline;
}

.recipe-list {
  margin-left: 60px;
  margin-top: 0;
  font-size: 1.1rem;
  display: flex;
  flex-direction: column;
  gap: 4px;
  width: fit-content;
}
</style>
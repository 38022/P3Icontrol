<template>
  <div class="config-edit-page">
    <div class="header">
      <div class="title-row">
        <h2 class="title">処理構成の編集</h2>
        <span class="page-desc">カメラ/タグに対して紐づけるレシピIDを変更する、または有効・無効を切り替える</span>
      </div>
      <div class="title-underline"></div>
    </div>
    <nav class="breadcrumb">
      <router-link to="/">ホーム</router-link>
      <span> &gt;</span>
      <router-link to="/configPage">処理構成</router-link>
      <span> &gt;</span>
      <span>処理構成の編集</span>
    </nav>
    <div class="display-info">
      <div class="display-tag">
        <p>
        和名タグ名：
        <router-link
          v-if="decodedTag"
          :to="{ name: 'TagInfo', params: { tag: encodeURIComponent(decodedTag), camera: encodeURIComponent(decodedCamera), recipeId: encodeURIComponent(decodedRecipeId) } }"
        >
          {{ decodedTag }}
        </router-link>
        <span v-else> </span>
      </p>
      </div>
      <div class="display-camera">
        <p>
        カメラ名：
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
      </div>
      <div class="display-recipe">
        <label>レシピID：</label>
        <select v-model="selectedRecipe">
          <option v-for="recipe in recipeList" :key="recipe" :value="recipe">
            {{ recipe }}
          </option>
        </select>
      </div>
      <div class="memo-area">
        <label for="memo">メモ：</label>
        <textarea
          id="memo"
          v-model="memo"
          rows="3"
          placeholder="任意でコメントを入力"
          style="width: 300px; font-size: 1rem; padding: 6px; border-radius: 4px; border: 1px solid #ccc; resize: vertical;"
        ></textarea>
      </div>
      <div class="valid-switch">
        <label for="valid-check">有効：</label>
        <input id="valid-check" type="checkbox" v-model="isValid" />
      </div>
    </div>
    <button @click="onApply">適用</button>
  </div>
</template>

<script>
export default {
  name: 'ConfigEdit',
  data() {
    return {
      selectedRecipe: '',
      recipeList: [],
      isValid: false,
      memo: ''
    }
  },
  methods: {
    async fetchRecipeList() {
      try {
        const response = await fetch('/api/recipes');
        const data = await response.json();
        // recipeIdだけを抽出
        this.recipeList = Array.isArray(data)
          ? data.map(r => r.recipeId)
          : [];
      } catch (error) {
        console.error('レシピリストの取得に失敗しました', error);
        // サンプルデータ
        this.recipeList = ['recipe_id1', 'recipe_id2'];
      }
    },
    async onApply() {
      // configIdはpropsで受け取る
      const payload = {
        recipeId: this.selectedRecipe,
        comment: this.memo
      };
      try {
        const response = await fetch(`/api/configs/${this.$props.configId}/recipe`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json', 'X-Debug-Oid': 'your-oid-value', 'X-Debug-UserName': 'your-username-value' },
          body: JSON.stringify(payload)
        });
        if (!response.ok) throw new Error('更新に失敗しました');
        alert('レシピIDを更新しました');
        // 必要ならページ遷移やリスト更新など
      } catch (e) {
        alert(e.message);
      }
    }
  },
  props: {
    configId: {
      type: String,
      required: true
    },
    no: {
      type: String,
      required: false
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
    },
    tagId: {
      type: String,
      required: true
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
    await this.fetchRecipeList();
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
.config-edit-page {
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
.display-info a,
.display-info a:visited {
  color: #1976d2;
  text-decoration: underline;
}
.display-info a:hover {
  text-decoration: underline;
  color: #1256a0;
}
.display-recipe {
  display: flex;
  flex-direction: row;
  align-items: center;
  margin-left: 0;
  margin-top: 0;
  margin-bottom: 0;
  gap: 16px;
}
.display-recipe p {
  margin-bottom: 4px;
  text-align: left;
  width: 100%;
}
.display-recipe select {
  width: 200px;
  height: 30px;
  font-size: 1.2rem;
}
.memo-area {
  margin-top: 16px;
}
.memo-area label {
  display: block;
  margin-bottom: 4px;
}
.memo-area textarea {
  width: 100%;
  height: 80px;
  font-size: 1rem;
  padding: 8px;
  border-radius: 4px;
  border: 1px solid #ccc;
  resize: vertical;
}
.valid-switch {
  margin-top: 16px;
  display: flex;
  align-items: center;
  gap: 8px;
}
.valid-switch input[type="checkbox"] {
  width: 24px;
  height: 24px;
}
.subject-radio-group {
  margin-top: 16px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0;
}
.subject-radio {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 8px;
}
.subject-radio input[type="radio"] {
  width: 20px;
  height: 20px;
}
.select-subject-group {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
}
.select-subject {
  margin-top: 8px;
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 8px;
}
.select-subject select {
  width: 200px;
  height: 30px;
  font-size: 1.2rem;
}
button {
  margin-left: 250px;
  width: 80px;
  height: 30px;
  font-size: 1.1rem;
}
</style>
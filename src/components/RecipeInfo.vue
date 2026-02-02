<template>
  <div class="recipe-info-page">
    <div class="header">
      <div class="title-row">
        <h2 class="title">レシピ情報：{{ decodedRecipeId }}</h2>
        <span class="page-desc">レシピとそれに紐づいたタグ/カメラの情報の閲覧</span>
      </div>
      <div class="title-underline"></div>
    </div>
    <nav class="breadcrumb">
      <router-link to="/">ホーム</router-link>
      <span> &gt;</span>
      <router-link to="/configPage">処理構成</router-link>
      <span> &gt;</span>
      <span>レシピ情報</span>
    </nav>
    <div class="display-info">
      <p>レシピID：{{ decodedRecipeId }}</p>
      <div class="display-parameter">
        <p>パラメータ</p>
        <div class="parameter-group">
          <table>
            <colgroup>
              <col style="width: 200px;"> <!-- ←幅を広げる -->
              <col style="width: 200px;">
              <col style="width: 200px;">
            </colgroup>
            <tr>
              <td style="white-space: nowrap;">画像処理手法：{{ algoName }}</td>
              <td></td>
              <td></td>
            </tr>
            <tr>
              <td>Rect.X：{{ rectX }}</td>
              <td>Rect.W：{{ rectW }}</td>
              <td class="left-align">Angle：{{ angle }}</td>
            </tr>
            <tr>
              <td>Rect.Y：{{ rectY }}</td>
              <td>Rect.H：{{ rectH }}</td>
              <td class="left-align">Thresh：{{ thresh }}</td>
            </tr>
            <tr>
              <td style="visibility: hidden;">dummy</td>
              <td style="visibility: hidden;">dummy</td>
              <td class="left-align">ContourTh：{{ contourTh }}</td>
            </tr>
          </table>
        </div>
      </div>
      <p>
        紐づいたタグ：
        <router-link
          v-if="decodedTag"
          :to="{
            name: 'TagInfo',
            params: {
              tagId: tagId, // ← propsで受け取ったtagIdをそのまま渡す
              tag: encodeURIComponent(decodedTag),
              camera: encodeURIComponent(decodedCamera),
              recipeId: encodeURIComponent(decodedRecipeId)
            }
          }"
        >
          {{ decodedTag }}
        </router-link>
        <span v-else> </span>
      </p>
    </div>
  </div>
</template>

<script>
export default {
  props: {
    recipeId: { type: String, required: true },
    tag: { type: String, required: true },
    tagId: { type: String, required: true }
  },
  data() {
    return {
      recipeDetail: null
    }
  },
  computed: {
    decodedRecipeId() {
      return this.recipeId ? decodeURIComponent(this.recipeId) : '';
    },
    decodedTag() {
      return this.tag ? decodeURIComponent(this.tag) : '';
    },
    // パラメータ抽出
    algoName() {
      return this.recipeDetail?.algoName || '';
    },
    rectX() {
      return this.recipeDetail?.recipeJson?.ROI?.Rect?.X ?? '';
    },
    rectY() {
      return this.recipeDetail?.recipeJson?.ROI?.Rect?.Y ?? '';
    },
    rectW() {
      return this.recipeDetail?.recipeJson?.ROI?.Rect?.W ?? '';
    },
    rectH() {
      return this.recipeDetail?.recipeJson?.ROI?.Rect?.H ?? '';
    },
    angle() {
      return this.recipeDetail?.recipeJson?.ROI?.Angle ?? '';
    },
    thresh() {
      return this.recipeDetail?.recipeJson?.ROI?.Thresh ?? '';
    },
    contourTh() {
      return this.recipeDetail?.recipeJson?.ROI?.ContourTh ?? '';
    }
  },
  async mounted() {
    await this.fetchRecipeDetail();
  },
  methods: {
    async fetchRecipeDetail() {
      if (!this.recipeId) return;
      try {
        const response = await fetch(`/api/recipes/${this.recipeId}`);
        if (!response.ok) throw new Error('レシピ詳細の取得に失敗しました');
        const data = await response.json();
        this.recipeDetail = data;
      } catch (e) {
        this.recipeDetail = null;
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
.recipe-info-page {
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

.parameter-group table {
  border-collapse: collapse;
  margin-top: 8px;
  margin-bottom: 16px;
  margin-left: 30px;
  table-layout: fixed; /* 追加 */
}
.parameter-group td {
  padding: 4px 0 4px 0;
  text-align: left;
  font-size: 1rem;
  vertical-align: top;
  word-break: break-all;
}
</style>
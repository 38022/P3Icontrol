<template>
  <div class="setting-add-page">
    <div class="header">
      <div class="title-row">
        <h2 class="title">処理構成の追加</h2>
        <span class="page-desc">処理構成(新規カメラ追加や新レシピなど)を追加する</span>
      </div>
      <div class="title-underline"></div>
    </div>
    <nav class="breadcrumb">
      <router-link to="/">ホーム</router-link>
      <span> &gt;</span>
      <router-link to="/configPage">処理構成</router-link>
      <span> &gt;</span>
      <span>処理構成の追加</span>
    </nav>
    <div class="select-camera">
      <p>追加するカメラを選択</p>
      <div class="select-camera-row">
        <select v-model="selectedCamera" :disabled="cameraListLoading">
          <option value="" disabled>
            {{ cameraListLoading ? 'カメラリストを読み込み中...' : 'カメラを選択してください' }}
          </option>
          <option v-for="camera in cameraList" :key="camera" :value="camera">
            {{ camera }}
          </option>
        </select>
        <button @click="onSelectCamera" :disabled="!selectedCamera || cameraListLoading">選択</button>
      </div>
    </div>
    <div class="add-setting" v-if="showAddSetting">
      <div class="select-recipe">
        <p>適用するレシピを選択</p>
        <select v-model="selectedRecipe" :disabled="recipeListLoading">
          <option value="" disabled>
            {{ recipeListLoading ? 'レシピリストを読み込み中...' : 'レシピを選択してください' }}
          </option>
          <option v-for="recipe in recipeList" :key="recipe" :value="recipe">
            {{ recipe }}
          </option>
        </select>
      </div>
      <div class="set-tag">
        <p>タグ設定</p>
        <div class="select-zone">
          <label>ゾーン：</label>
          <select v-model="selectedZone">
            <option v-for="zone in zoneList" :key="zone" :value="zone">
              {{ zone }}
            </option>
          </select>
        </div>
        <div class="select-subject">
          <label>被写体名称：</label>
          <input list="subjects" v-model="selectedSubject" />
          <datalist id="subjects">
            <option v-for="subjects in subjectsList" :key="subjects" :value="subjects">
              {{ subjects }}
            </option>
          </datalist>
        </div>
        <div class="select-side">
          <label>位置：</label>
          <select v-model="selectedSide">
            <option>DS</option>
            <option>OS</option>
          </select>
        </div>
        <div class="memo-area">
          <label for="memo">メモ：</label>
          <textarea
            id="memo"
            v-model="memo"
            rows="3"
            placeholder="コメントを入力してください（任意）"
          ></textarea>
        </div>
        <div class="result-row">
          <div class="selected-result">
            <h3>和名タグは「 {{ selectedFactory }}_{{ selectedZone }}_p3_001_cam004_{{ selectedSubject }}_framesub_{{ selectedSide }}_PV 」です</h3>
          </div>
          <button class="fixed-ok-button" 
          :disabled="
            !selectedCamera ||
            !selectedRecipe ||
            !selectedZone ||
            !selectedSubject ||
            !selectedSide ||
            cameraListLoading ||
            recipeListLoading
          ">適用</button>
          <!-- すべて選択or入力していないと適用ボタンをクリックできない -->
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ConfigAdd',
  data() {
    return {
      selectedCamera: '',
      cameraList: [],
      cameraListLoading: false,
      selectedRecipe: '',
      recipeList: [],
      recipeListLoading: false,
      showAddSetting: false,
      selectedFactory: 'L5', // L5で固定
      selectedZone: '',
      zoneList: ['a', 'b'],
      selectedSubject: '',
      subjectsList: ['テンター出ツレ', 'テンター入り'],
      selectedSide: '',
      memo: '',
      apiBaseUrl: 'http://localhost:3000/api' // APIのベースURL（実際のURLに変更）
    }
  },
  async mounted() {
    // ページマウント時にカメラリストとレシピリストを取得
    await Promise.all([
      this.loadCameraList(),
      this.loadRecipeList()
    ]);
  },
  methods: {
    // カメラリストをAPIから取得
    async loadCameraList() {
      try {
        this.cameraListLoading = true;
        
        // APIエンドポイントを呼び出し
        const response = await fetch(`${this.apiBaseUrl}/cameras`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            // 必要に応じて認証ヘッダーを追加
            // 'Authorization': `Bearer ${this.authToken}`
          }
        });
        
        if (response.ok) {
          const data = await response.json();
          this.cameraList = this.formatCameraData(data);
        } else {
          console.error('カメラリストの取得に失敗:', response.status, response.statusText);
          // エラー時はサンプルデータを使用
          this.loadSampleCameraData();
        }
      } catch (error) {
        console.error('カメラリストAPI通信エラー:', error);
        // エラー時はサンプルデータを使用
        this.loadSampleCameraData();
      } finally {
        this.cameraListLoading = false;
      }
    },
    
    // APIレスポンスデータをカメラリスト用に変換
    formatCameraData(apiData) {
      // APIのレスポンス形式に応じて調整
      if (Array.isArray(apiData)) {
        return apiData.map(camera => {
          // カメラオブジェクトの場合
          if (typeof camera === 'object' && camera.name) {
            return camera.name;
          }
          // 文字列の場合
          return camera.toString();
        });
      }
      
      // オブジェクトの場合（例: { cameras: [...] }）
      if (apiData.cameras && Array.isArray(apiData.cameras)) {
        return apiData.cameras.map(camera => 
          typeof camera === 'object' ? camera.name : camera.toString()
        );
      }
      
      return [];
    },
    
    // サンプルカメラデータをロード（API未対応時のフォールバック）
    loadSampleCameraData() {
      this.cameraList = [
        '2SLシューターカメラDS',
        '2SL配管カメラDS', 
        '2SL配管カメラOS',
        '3SL配管DS',
        '3SL配管OS',
        'テンター出ツレ',
        'テンター入り'
      ];
    },
    
    // レシピリストをAPIから取得
    async loadRecipeList() {
      try {
        this.recipeListLoading = true;
        
        // APIエンドポイントを呼び出し
        const response = await fetch(`${this.apiBaseUrl}/recipes`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            // 必要に応じて認証ヘッダーを追加
            // 'Authorization': `Bearer ${this.authToken}`
          }
        });
        
        if (response.ok) {
          const data = await response.json();
          this.recipeList = this.formatRecipeData(data);
        } else {
          console.error('レシピリストの取得に失敗:', response.status, response.statusText);
          // エラー時はサンプルデータを使用
          this.loadSampleRecipeData();
        }
      } catch (error) {
        console.error('レシピリストAPI通信エラー:', error);
        // エラー時はサンプルデータを使用
        this.loadSampleRecipeData();
      } finally {
        this.recipeListLoading = false;
      }
    },
    
    // APIレスポンスデータをレシピリスト用に変換
    formatRecipeData(apiData) {
      // APIのレスポンス形式に応じて調整
      if (Array.isArray(apiData)) {
        return apiData.map(recipe => {
          // レシピオブジェクトの場合
          if (typeof recipe === 'object' && recipe.id) {
            return recipe.id;
          }
          // 文字列の場合
          return recipe.toString();
        });
      }
      
      // オブジェクトの場合（例: { recipes: [...] }）
      if (apiData.recipes && Array.isArray(apiData.recipes)) {
        return apiData.recipes.map(recipe => 
          typeof recipe === 'object' ? recipe.id : recipe.toString()
        );
      }
      
      return [];
    },
    
    // サンプルレシピデータをロード（API未対応時のフォールバック）
    loadSampleRecipeData() {
      this.recipeList = [
        'recipe_id1',
        'recipe_id2',
        'recipe_id3',
        'recipe_id4',
        'recipe_id5'
      ];
    },
    
    onSelectCamera() {
      this.showAddSetting = true;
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
.setting-add-page {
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

.select-camera {
  text-align: left;
  margin-left: 48px;
  margin-bottom: 50px;
}
.select-camera p {
  margin-bottom: 4px;
}
.select-camera-row {
  display: flex;
  align-items: center;
  gap: 100px;
  margin-top: 0;
}
.select-camera select {
  width: 200px;
  height: 30px;
  font-size: 1.2rem;
}
button {
  width: 80px;
  height: 30px;
  font-size: 1rem;
  font-weight: bold;
}
.select-recipe {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  margin-left: 0px;
  margin-top: 0;
  margin-bottom: 0;
}
.select-recipe p {
  margin-bottom: 4px;
  text-align: left;
  width: 100%;
}
.select-recipe select {
  width: 200px;
  height: 30px;
  font-size: 1.2rem;
}
.add-setting {
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  margin-left: 48px;
  gap: 100px;
}
.set-tag {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  margin-top: 0;
}
.set-tag p {
  margin-bottom: 4px;
  text-align: left;
  width: 100%;
  font-weight: bold;
}
.set-tag select,
.set-tag input {
  align-self: flex-start;
  width: 150px;
  height: 30px;
  font-size: 1.1rem;
  margin-bottom: 16px;
}
.set-tag label {
  margin-bottom: 4px;
  font-size: 1rem;
}

.memo-area {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  margin-bottom: 16px;
  width: 100%;
}
.memo-area label {
  font-size: 1rem;
  margin-bottom: 4px;
}
.memo-area textarea {
  width: 300px;
  font-size: 1rem;
  padding: 6px;
  border-radius: 4px;
  border: 1px solid #ccc;
  resize: vertical;
}

.result-row {
  display: flex;
  flex-direction: column;   /* 縦並びに */
  align-items: flex-start;  /* 左寄せ */
  min-height: unset;
  margin-top: 24px;
  margin-left: 48px;
  margin-right: 48px;
  padding-right: 0;
  position: static;
}

.selected-result h3 {
  margin: 0 0 8px 0;        /* 下に余白を追加 */
  font-size: 1.1rem;
  font-weight: bold;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.fixed-ok-button {
  position: static;         /* 通常配置に戻す */
  transform: none;
  margin-left: 500px;
  margin-top: 0;
  width: 80px;
  height: 38px;
  font-size: 1.1rem;
  font-weight: bold;
}

/* カメラとレシピの選択セクション用のスタイル */
.select-camera-row select:disabled,
.select-recipe select:disabled {
  background-color: #f5f5f5;
  color: #999;
  cursor: not-allowed;
}
</style>
<template>
  <div class="home-page">
    <div class="header">
      <div class="title-row">
        <h1 class="title">P3I管理コンソール</h1>
        <span class="factory-label">【L5】</span>
        <div class="header-btns">
          <a
            href="https://example.com/manual"
            target="_blank"
            rel="noopener"
            class="manual-btn"
          >
            ユーザーマニュアル
            <svg
              class="external-link-icon"
              width="22"
              height="22"
              viewBox="0 0 22 22"
              fill="none"
            >
              <!-- 右上が欠けた四角 -->
              <path
                d="M5 5 H17 V5 M17 5 V17 H5 V5"
                stroke="#fff"
                stroke-width="2"
                fill="none"
              />
              <!-- 外部リンク矢印 -->
              <path
                d="M10 12 L17 5 M13 5 H17 V9"
                stroke="#fff"
                stroke-width="2"
                fill="none"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </a>
          <button class="logout-btn" @click="onLogout">
            ログアウト
            <svg
              class="logout-icon"
              width="22"
              height="22"
              viewBox="0 0 22 22"
              fill="none"
            >
              <path
                d="M7 11H17M13 7L17 11L13 15"
                stroke="#fff"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </button>
        </div>
      </div>
      <div class="title-underline"></div>
    </div>
    <div class="content-area">
      <div class="sidebar">
        <div class="menu">
          <router-link to="/configPage" class="menu-item-link">
            <button class="menu-item">
              <img src="@/assets/setting_icon.png" alt="処理構成" />
              <span>処理構成</span>
            </button>
          </router-link>
          <router-link to="/log" class="menu-item-link">
            <button class="menu-item">
              <img src="@/assets/log_icon.png" alt="システムログ" />
              <span>システムログ</span>
            </button>
          </router-link>
          <router-link to="/recipePage" class="menu-item-link">
            <button class="menu-item">
              <img src="@/assets/recipe_icon.png" alt="レシピDB操作" />
              <span>レシピDB操作</span>
            </button>
          </router-link>
          <router-link to="/tagPage" class="menu-item-link">
            <button class="menu-item">
              <img src="@/assets/tag_icon.png" alt="タグ操作" />
              <span>タグ操作</span>
            </button>
          </router-link>
          <router-link to="/statusPage" class="menu-item-link">
            <button class="menu-item">
              <img src="@/assets/list_icon.png" alt="対応待ち" />
              <span>対応ステータス</span>
            </button>
          </router-link>
          <a href="http://10.105.35.74:23345/" target="_blank" rel="noopener" class="menu-item-link">
            <button class="menu-item editor-active">
              <img src="@/assets/editor_icon.png" alt="レシピエディタ" />
              <span>レシピエディタ ↗</span>
            </button>
          </a>
        </div>
      </div>
      <div class="main-content">
        <h2 class="status-title">P3稼働状況</h2>
        <div class="status-table-area">
          <div class="status-table-block">
            <table class="status-table">
              <tbody>
                <tr v-for="(cam, i) in lines[0].cameras" :key="cam.name">
                  <td v-if="i === 0" class="line-label" :rowspan="lines[0].cameras.length">{{ lines[0].name }}</td>
                  <td>{{ cam.name }}</td>
                  <td :class="{ error: cam.status === 'エラー' }">{{ cam.status }}</td>
                  <td class="image-cell">
                    <div class="image-container">
                      <div v-if="cam.imageLoading" class="loading">
                        読み込み中...
                      </div>
                      <img 
                        v-else-if="cam.image" 
                        :src="cam.image" 
                        :alt="`${cam.name}の画像`" 
                        class="status-image"
                        @error="handleImageError($event)"
                      />
                      <span v-else class="no-image">画像なし</span>
                      <button 
                        v-if="cam.id && cam.id !== 'cam006'" 
                        @click="refreshCameraImage(cam)"
                        class="refresh-btn"
                        :disabled="cam.imageLoading"
                        title="画像を更新"
                      >
                        🔄
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <div class="factory-switch">
          <span>他工場のコンソールを見る場合はこちら</span>
          <div class="factory-buttons">
            <button v-for="f in ['L1', 'L2', 'L3', 'L4', 'L6', 'L7']" :key="f" class="factory-btn">⇒{{ f }}</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'HomePage',
  data() {
    return {
      lines: [
        {
          name: 'L5',
          cameras: [
            { id: 'cam001', name: '2SLシューターカメラDS', status: '正常', image: null, imageLoading: false },
            { id: 'cam002', name: '2SL配管カメラDS', status: 'エラー', image: null, imageLoading: false },
            { id: 'cam003', name: '2SL配管カメラOS', status: '無効', image: null, imageLoading: false },
            { id: 'cam004', name: '3SL配管DS', status: '正常', image: null, imageLoading: false },
            { id: 'cam005', name: '3SL配管OS', status: '正常', image: null, imageLoading: false },
            { id: 'cam006', name: '・・・', status: '', image: null, imageLoading: false }
          ]
        }
      ],
      apiBaseUrl: 'http://localhost:3000/api', // APIのベースURL（実際のURLに変更）
      refreshInterval: null
    }
  },
  async mounted() {
    // ページマウント時に画像を取得
    await this.loadAllCameraImages();
    
    // 定期的に画像を更新（30秒間隔）
    this.refreshInterval = setInterval(() => {
      this.loadAllCameraImages();
    }, 30000);
  },
  beforeUnmount() {
    // コンポーネント破棄時にタイマーをクリア
    if (this.refreshInterval) {
      clearInterval(this.refreshInterval);
    }
  },
  methods: {
    async loadAllCameraImages() {
      for (const line of this.lines) {
        for (const camera of line.cameras) {
          if (camera.id && camera.id !== 'cam006') { // '・・・'は除外
            await this.loadCameraImage(camera);
          }
        }
      }
    },
    
    async loadCameraImage(camera) {
      try {
        camera.imageLoading = true;
        
        // APIエンドポイントを構築
        const imageUrl = `${this.apiBaseUrl}/cameras/${camera.id}/image`;
        
        // 画像の存在確認
        const response = await fetch(imageUrl, {
          method: 'HEAD' // HEAD リクエストで存在確認
        });
        
        if (response.ok) {
          // 画像URLにタイムスタンプを追加してキャッシュ回避
          camera.image = `${imageUrl}?t=${Date.now()}`;
        } else {
          camera.image = null;
        }
      } catch (error) {
        console.warn(`カメラ ${camera.name} の画像取得に失敗:`, error);
        camera.image = null;
      } finally {
        camera.imageLoading = false;
      }
    },
    
    async refreshCameraImage(camera) {
      // 手動で特定のカメラ画像を更新
      await this.loadCameraImage(camera);
    },
    
    handleImageError(event) {
      console.warn('画像の読み込みに失敗しました:', event.target.src);
      event.target.style.display = 'none';
    }
  }
}
</script>

<style scoped>
:global(html), :global(body) {
  height: 100%;
  background: #fff;
  margin: 0;
  padding: 0;
}

.header {
  width: 100vw;
  box-shadow: none;
  padding: 0;
  margin: 0;
}

.title-row {
  display: flex;
  align-items: center;
  padding: 8px 0 4px 24px;
  justify-content: space-between;
  background: none;
}

.title {
  font-size: 2rem;
  font-weight: bold;
  color: #222;
  margin: 0;
  margin-left: 48px;
}

.factory-label {
  font-size: 1.6rem;
  font-weight: bold;
  margin-left: 16px;
  color: #222;
}

.title-underline {
  width: calc(100% - 96px); /* 左右に48pxずつマージン */
  height: 7px;
  background: #fff86a;
  margin: 0 48px 2px 48px; /* 左右マージン48px、下8px */
  border-radius: 2px;
}

.home-page {
  /* padding-top: 64px; .headerの高さに合わせて調整 */
  background: #fff;
  min-height: 100vh;
}

.content-area {
  display: flex;
  flex-direction: row;
  width: 100%;
  min-height: 0;
  box-sizing: border-box;
}

.sidebar {
  margin-top: 40px;
  margin-left: 60px;
  /* height: auto; */
  display: flex;
  flex-direction: column;
  /* justify-content: flex-start; */
}

.menu {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 32px 24px;
}

.menu-item-link {
  text-decoration: none;
}

.menu-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 140px;
  height: 140px;
  background: #fffbe0;
  border-radius: 24px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
  justify-content: center;
  font-size: 1.2rem;
  font-weight: 500;
  gap: 12px;
  border: none;
  cursor: pointer;
  transition: box-shadow 0.2s, background 0.2s;
}

.menu-item.editor-active {
  background: #e6faff;
}

.menu-item:hover {
  box-shadow: 0 4px 16px rgba(0,0,0,0.12);
  background: #fff196;
}

.menu-item.editor-active:hover {
  background: #b2ebf2;
}

.menu-item img {
  width: 48px;
  height: 48px;
}

.main-content {
  margin-left: 80px;
  margin-top: 0;
  flex: 1 1 0;
  min-height: 0;
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  background: #fff;
  box-sizing: border-box;
}

.status-title {
  font-size: 1.6rem;
  font-weight: bold;
  margin-top: 60px;
  margin-bottom: 10px;
  text-align: left;
  width: 100%;
}

.status-table-area {
  display: flex;
  flex-direction: row;
  gap: 48px;
  margin-top: 8px;
  justify-content: flex-start;
  width: 100%;
}

.status-table-block {
  display: flex;
  flex-direction: column;
  max-height: 400px;
  overflow-y: auto;
  width: 700px;
}
.status-table {
  border-collapse: collapse;
  background: #f7f7f7;
  min-width: 0;
  width: 100%;
  table-layout: fixed;
}
.status-table td {
  border: 2px solid #222;
  padding: 4px;
  text-align: center;
  font-size: 1.1rem;
  min-width: 0;
  width: 90px;
  height: 45px;
  word-break: break-all;
}
.status-table .line-label {
  font-weight: bold;
  background: #f7f7f7;
  min-width: 50px;
  width: 50px;
}
.status-table .error {
  background: #f7bcbc;
  color: #222;
}

.image-cell {
  width: 150px !important;
  height: 80px !important;
  padding: 8px !important;
  vertical-align: middle;
}

.image-container {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.status-image {
  max-width: 130px;
  max-height: 70px;
  width: auto;
  height: auto;
  object-fit: contain;
  border-radius: 4px;
}

.loading {
  color: #666;
  font-size: 0.8rem;
  font-style: italic;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 60px;
}

.refresh-btn {
  background: #f0f0f0;
  border: 1px solid #ccc;
  border-radius: 3px;
  width: 24px;
  height: 24px;
  cursor: pointer;
  font-size: 0.8rem;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.2s;
}

.refresh-btn:hover:not(:disabled) {
  background: #e0e0e0;
}

.refresh-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.no-image {
  color: #999;
  font-size: 0.8rem;
  font-style: italic;
}

.factory-switch {
  margin-top: 120px;
  font-size: 1rem;
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.factory-buttons {
  display: flex;
  gap: 12px;
  margin-top: 8px;
  justify-content: flex-start;
}

.factory-btn {
  background: #fff;
  border: 2px solid #bbb;
  border-radius: 8px;
  padding: 2px 12px;
  font-size: 0.95rem;
  cursor: pointer;
  transition: background 0.2s;
}

.factory-btn:hover {
  background: #f0f0f0;
}

.header-btns {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-left: auto;
  margin-right: 48px;
}

.manual-btn {
  background: #8ca0aa;
  color: #fff;
  border: none;
  border-radius: 8px;
  padding: 8px 20px;
  font-size: 1.1rem;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  text-decoration: none;
  font-weight: bold;
  transition: background 0.2s;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
}
.manual-btn:hover {
  background: #78909c;
}

.logout-btn {
  background: #666;
  color: #fff;
  border: none;
  border-radius: 8px;
  padding: 8px 20px;
  font-size: 1.1rem;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-weight: bold;
  transition: background 0.2s;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
}
.logout-btn:hover {
  background: #444;
}

.external-link-icon {
  margin-left: 6px;
  vertical-align: middle;
}
</style>
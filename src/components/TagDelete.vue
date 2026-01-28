<template>
  <div class="tag-delete-page">
    <div class="header">
      <div class="title-row">
        <h2 class="title">タグ削除</h2>
        <span class="page-desc">すでに出力停止しているタグを削除する</span>
      </div>
      <div class="title-underline"></div>
    </div>
    <nav class="breadcrumb">
      <router-link to="/">ホーム</router-link>
      <span> &gt;</span>
      <router-link to="/tagPage">タグ操作</router-link>
      <span> &gt;</span>
      <span>タグ削除</span>
    </nav>
    <div class="display-tag">
      <!-- ★タグ操作画面からとってくる -->
      <h3>タグ名：{{ tagName }}</h3>
    </div>
    <button @click="onDelete">削除</button>
  </div>
</template>

<script>
export default {
  name: 'TagDelete',
  props: {
    tagName: {
      type: String,
      required: true
    }
  },
  methods: {
    async onDelete() {
      if (!confirm('本当に削除しますか？')) return;
      try {
        const response = await fetch(`/api/tags/${this.tagId}`, {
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
.tag-delete-page {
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

.display-tag {
  margin-left: 50px;
  margin-top: 50px;
  text-align: left;
}

button {
  font-size: 1rem;
  cursor: pointer;
  width: 80px;
  height: 30px;
  margin-left: 600px;
}
</style>
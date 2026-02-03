import { createRouter, createWebHistory } from 'vue-router'
import HomePage from '../components/HomePage.vue'
import RecipeAdd from '../components/RecipeAdd.vue'
import RecipeDelete from '../components/RecipeDelete.vue'
import ConfigDelete from '../components/ConfigDelete.vue'
import ConfigPage from '../components/ConfigPage.vue'
import ConfigEdit from '../components/ConfigEdit.vue'
import ConfigHistory from '../components/ConfigHistory.vue'
import TagInfo from '../components/TagInfo.vue'
import CameraInfo from '../components/CameraInfo.vue'
import RecipeInfo from '../components/RecipeInfo.vue'
import SystemLog from '../components/SystemLog.vue'
import RecipePage from '../components/RecipePage.vue'
import TagPage from '../components/TagPage.vue'
import ConfigAdd from '../components/ConfigAdd.vue'
import TagHistory from '../components/TagHistory.vue'
import TagDelete from '../components/TagDelete.vue'
import StatusPage from '../components/StatusPage.vue'

const routes = [
  { path: '/', component: HomePage },
  {
    path: '/configDelete/:configId/:no/:tag/:camera/:recipeId',
    name: 'ConfigDelete',
    component: ConfigDelete,
    props: route => ({
      configId: route.params.configId,
      no: route.params.no,
      tag: route.params.tag,
      camera: route.params.camera,
      recipeId: route.params.recipeId
    })
  },
  { path: '/configPage', component: ConfigPage },
  {
    path: '/configEdit/:configId/:no/:tag/:camera/:recipeId/:tagId', // ← :tagIdを追加
    name: 'ConfigEdit',
    component: ConfigEdit,
    props: route => ({
      configId: route.params.configId,
      no: route.params.no,
      tag: route.params.tag,
      camera: route.params.camera,
      recipeId: route.params.recipeId,
      tagId: route.params.tagId
    })
  },
  { path: '/configAdd', component: ConfigAdd },
  {
    path: '/configHistory/:configId/:no/:tag/:camera/:recipeId',
    name: 'ConfigHistory',
    component: ConfigHistory,
    props: route => ({
      configId: route.params.configId,
      no: route.params.no,
      tag: route.params.tag,
      camera: route.params.camera,
      recipeId: route.params.recipeId
    })
  },
  {
    path: '/taginfo/:tagId/:tag/:camera/:recipeId',
    name: 'TagInfo',
    component: TagInfo,
    props: route => ({
      tagId: route.params.tagId,
      tag: route.params.tag,
      camera: route.params.camera,
      recipeId: route.params.recipeId
    })
  },
  {
    path: '/camerainfo/:camera/:tag/:recipeId',
    name: 'CameraInfo',
    component: CameraInfo,
    props: route => ({ camera: route.params.camera, tag: route.params.tag, recipeId: route.params.recipeId })
  },
  {
    path: '/recipeinfo/:recipeId/:tag/:tagId',
    name: 'RecipeInfo',
    component: RecipeInfo,
    props: route => ({
      recipeId: route.params.recipeId,
      tag: route.params.tag,
      tagId: route.params.tagId
    })
  },
  { path: '/log', component: SystemLog },
  { path: '/recipePage', component: RecipePage },
  { path: '/recipePage/recipeAdd', component: RecipeAdd },
  {
    path: '/recipePage/recipeDelete/:recipeId',
    name: 'RecipeDelete',
    component: RecipeDelete,
    props: true
  },
  { path: '/tagPage', component: TagPage },
  { path: '/tagPage/history', component: TagHistory },
  {
    path: '/tagPage/delete/:tagName',
    name: 'TagDelete',
    component: TagDelete,
    props: true
  },
  { path: '/statusPage', component: StatusPage }
]

const router = createRouter({
  history: createWebHistory(process.env.BASE_URL),
  routes
})

export default router
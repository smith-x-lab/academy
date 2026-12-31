import DefaultTheme from 'vitepress/theme'
import CourseCatalog from './components/CourseCatalog.vue'
import LegacyRedirect from './components/LegacyRedirect.vue'
import './style.css'
import CourseOverview from './components/CourseOverview.vue'
import LevelProgress from './components/LevelProgress.vue'
import LessonMeta from './components/LessonMeta.vue'
import LessonQuiz from './components/LessonQuiz.vue'
import LessonComplete from './components/LessonComplete.vue'
import LabFiles from './components/LabFiles.vue'
import RepoAccess from './components/RepoAccess.vue'
export default {
  extends:DefaultTheme,
  enhanceApp({app}:any) {
    for(const [name,component] of Object.entries({CourseCatalog,LegacyRedirect,CourseOverview,LevelProgress,LessonMeta,LessonQuiz,LessonComplete,LabFiles,RepoAccess}))app.component(name,component)
  }
}

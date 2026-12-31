<script setup lang="ts">
import {computed} from 'vue'
import {useData,withBase} from 'vitepress'
import map from '../../lab-files.json'
import {getCourse,getLesson,keyFor} from '../composables/catalog'
const props=defineProps<{course:string;id:string}>(),{theme}=useData()
const c=computed(()=>getCourse(props.course)),lesson=computed(()=>getLesson(props.course,props.id))
const files=computed(()=>map[keyFor(props.course,props.id) as keyof typeof map] as {own:string[];shared:string[]})
const repo=computed(()=>theme.value.repoUrl)
const href=(path:string)=>withBase('/lab-files/'+props.course+'/'+path)
</script>
<template><div class="lesson-panel lab-files"><div class="lab-heading"><strong>Lab source files</strong><a v-if="repo" :href="repo+'/tree/'+theme.branch+'/'+c.labRoot+'/'+lesson.labPath" target="_blank" rel="noopener">Open on GitHub →</a></div><p>Run commands from <code>{{c.labRoot}}</code> in your fork. Download files individually if needed.</p><ul><li v-for="file in files.own" :key="file"><a :href="href(file)" download>{{file.split('/').at(-1)}}</a><span>{{file}}</span></li></ul><details v-if="files.shared.length"><summary>Shared application and configuration files ({{files.shared.length}})</summary><ul><li v-for="file in files.shared" :key="file"><a :href="href(file)" download>{{file}}</a></li></ul></details></div></template>

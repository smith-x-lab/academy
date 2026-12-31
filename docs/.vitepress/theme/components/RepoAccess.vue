<script setup lang="ts">
import {computed} from 'vue'
import {useData,withBase} from 'vitepress'
import {getCourse} from '../composables/catalog'
const props=defineProps<{course?:string}>(),{theme}=useData()
const c=computed(()=>props.course?getCourse(props.course):null)
</script>
<template><div class="lesson-panel"><strong>{{c?c.title+' lab repository':'Academy repository'}}</strong><p v-if="theme.repoUrl"><a :href="theme.repoUrl+(c?'/tree/'+theme.branch+'/'+c.labRoot:'')" target="_blank" rel="noopener">Open on GitHub →</a></p><p v-else>GitHub links appear once the site is built with a GitHub remote or DOCS_REPOSITORY set to OWNER/REPO.</p><a v-if="c" :href="withBase('/lab-files/'+c.id+'/README.md')" download>Download course lab README</a></div></template>

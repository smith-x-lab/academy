<script setup lang="ts">
import {onMounted} from 'vue'
import {withBase} from 'vitepress'
const props=defineProps<{to:string}>()
onMounted(()=>window.location.replace(withBase(props.to)+window.location.hash))
</script>
<template><div class="lesson-panel"><h1>Lesson moved</h1><p>This page is now part of the course catalog.</p><a :href="withBase(to)">Continue to the new location →</a></div></template>

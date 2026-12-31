<script setup lang="ts">
import {computed} from 'vue'
import {getCourse,keyFor} from '../composables/catalog'
import {useProgress} from '../composables/progress'
const props=defineProps<{course:string;level:string}>()
const {records}=useProgress()
const list=computed(()=>getCourse(props.course).lessons.filter(c=>c.level===props.level))
const done=computed(()=>list.value.filter(c=>records.value[keyFor(props.course,c.id)]?.complete).length)
</script>
<template><div class="lesson-panel"><div class="path-bottom"><strong>Level progress</strong><span>{{done}} / {{list.length}} lessons complete</span></div><div class="path-progress" role="progressbar" aria-label="Level progress" :aria-valuenow="done" :aria-valuemax="list.length" aria-valuemin="0"><span :style="{width:(done/list.length*100)+'%'}"></span></div></div></template>

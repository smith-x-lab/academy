<script setup lang="ts">
import {computed} from 'vue'
import {getLesson,keyFor} from '../composables/catalog'
import {useProgress} from '../composables/progress'
const props=defineProps<{course:string;id:string}>()
const key=computed(()=>keyFor(props.course,props.id))
const {records}=useProgress()
const lesson=computed(()=>getLesson(props.course,props.id))
</script>
<template><div class="lesson-meta"><span>{{lesson.level[0].toUpperCase()+lesson.level.slice(1)}}</span><span>{{lesson.minutes}} min</span><span>{{lesson.questions.length}} knowledge checks</span><span v-if="records[key]?.complete" class="complete-indicator">✓ Completed</span></div></template>

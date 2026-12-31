<script setup lang="ts">
import {computed} from 'vue'
import {keyFor} from '../composables/catalog'
import {useProgress} from '../composables/progress'
const props=defineProps<{course:string;id:string}>()
const key=computed(()=>keyFor(props.course,props.id))
const {records,update,available}=useProgress()
const completed=computed(()=>records.value[key.value]?.complete===true)
</script>
<template><div class="lesson-panel completion"><div><strong>{{completed?'Lesson completed':'Finished the lab and reflection?'}}</strong><p>Track completion on this browser. Your progress is not an official assessment.</p><p v-if="!available" class="muted">Browser storage is unavailable; progress may not persist.</p></div><button class="academy-button" type="button" :aria-pressed="completed" @click="update(key,{complete:!completed})">{{completed?'Mark incomplete':'Mark complete'}}</button></div></template>

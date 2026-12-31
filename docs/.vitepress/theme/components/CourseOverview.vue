<script setup lang="ts">
import {computed} from 'vue'
import {withBase} from 'vitepress'
import {getCourse,keyFor,hours,urlFor} from '../composables/catalog'
import {useProgress} from '../composables/progress'
const props=defineProps<{course:string}>()
const c=computed(()=>getCourse(props.course)),{records}=useProgress()
const cards=computed(()=>c.value.levels.map(l=>{const lessons=c.value.lessons.filter(x=>x.level===l.id);return {...l,count:lessons.length,minutes:lessons.reduce((s,x)=>s+x.minutes,0),done:lessons.filter(x=>records.value[keyFor(props.course,x.id)]?.complete).length}}))
const completed=computed(()=>c.value.lessons.filter(l=>records.value[keyFor(props.course,l.id)]?.complete).length)
const next=computed(()=>c.value.lessons.find(l=>!records.value[keyFor(props.course,l.id)]?.complete))
</script>
<template>
 <section class="course-overview">
 <div class="lesson-panel"><div class="path-bottom"><strong>{{c.lessonCount}} lessons · {{hours(c.totalMinutes)}} hours</strong><span>{{completed}} complete</span></div><div class="path-progress" role="progressbar" aria-label="Course progress" :aria-valuenow="completed" :aria-valuemax="c.lessonCount" aria-valuemin="0"><span :style="{width:(completed/c.lessonCount*100)+'%'}"></span></div><a v-if="next" :href="withBase(urlFor(course,next.level,next.id))">Continue: {{next.id}}. {{next.title}} →</a></div>
 <div class="level-cards"><a v-for="l in cards" :key="l.id" class="path-card" :href="withBase('/courses/'+course+'/'+l.id+'/')"><div class="path-kicker">{{l.code}} <span>{{l.count}} sessions · {{hours(l.minutes)}} h</span></div><h3>{{l.title}}</h3><p>{{l.description}}</p><div class="path-progress"><span :style="{width:(l.done/l.count*100)+'%'}"></span></div><div class="path-bottom"><span>{{l.done}}/{{l.count}} complete</span><strong>Explore level →</strong></div></a></div>
 </section>
</template>

<script setup lang="ts">
import {computed,ref} from 'vue'
import {withBase} from 'vitepress'
import {catalog,published,hours,keyFor,urlFor} from '../composables/catalog'
import {useProgress} from '../composables/progress'
const {records}=useProgress(),query=ref(''),status=ref('all')
const filtered=computed(()=>catalog.filter(c=> (status.value==='all'||c.status===status.value)&&[c.title,c.category,c.description].join(' ').toLowerCase().includes(query.value.trim().toLowerCase())))
const total=computed(()=>published.reduce((n,c)=>n+c.lessonCount,0))
const done=computed(()=>published.reduce((n,c)=>n+c.lessons.filter(l=>records.value[keyFor(c.id,l.id)]?.complete).length,0))
const next=computed(()=>{for(const c of published){const l=c.lessons.find(l=>!records.value[keyFor(c.id,l.id)]?.complete);if(l)return {c,l}}return null})
const completed=(c:any)=>c.lessons.filter((l:any)=>records.value[keyFor(c.id,l.id)]?.complete).length
</script>
<template>
 <section class="academy-roadmap" aria-labelledby="catalog-heading">
   <div class="roadmap-header"><div><h2 id="catalog-heading">Explore courses</h2><p>Choose a technology and learn at your own pace.</p></div><div class="path-summary"><strong>{{done}} / {{total}}</strong><span>lessons completed</span></div></div>
   <div class="catalog-controls"><label class="catalog-search"><span class="sr-only">Find a course</span><input v-model="query" placeholder="Find a course…" type="search" /></label><label class="catalog-select"><span class="sr-only">Course status</span><select v-model="status"><option value="all">All courses</option><option value="published">Available</option><option value="draft">Planned</option></select></label></div>
   <div class="catalog-grid">
    <article v-for="c of filtered" :key="c.id" class="catalog-card" :class="{'is-draft':c.status==='draft'}">
     <div class="catalog-top"><div class="tech-icon" :class="c.icon" aria-hidden="true">{{c.icon==='gitops'?'⎇':c.icon==='container'?'▦':c.title.slice(0,2).toUpperCase()}}</div><span class="course-status" :class="c.status">{{c.status==='published'?'Available':'Planned'}}</span></div>
     <div class="catalog-category">{{c.category}}</div><h3>{{c.title}}</h3><p>{{c.description}}</p>
     <template v-if="c.status==='published'"><div class="catalog-stats">{{c.levels.length}} levels · {{c.lessonCount}} sessions · {{hours(c.totalMinutes)}} hours</div><div class="path-progress" role="progressbar" :aria-label="c.title+' progress'" :aria-valuenow="completed(c)" :aria-valuemax="c.lessonCount" aria-valuemin="0"><span :style="{width:(completed(c)/c.lessonCount*100)+'%'}"></span></div><div class="path-bottom"><span>{{completed(c)}} / {{c.lessonCount}} complete</span><a :href="withBase('/courses/'+c.id+'/')">Explore course →</a></div></template>
     <template v-else><div class="catalog-stats">In development</div><div class="draft-note">Lessons are not published yet.</div></template>
    </article>
   </div>
   <p v-if="!filtered.length" class="empty-state">No matching courses. Try a different search.</p>
   <div v-if="next" class="resume-box"><div><strong>Continue: {{next.c.title}} · {{next.l.id}}. {{next.l.title}}</strong><span>Resume from your next incomplete lesson on this browser.</span></div><a :href="withBase(urlFor(next.c.id,next.l.level,next.l.id))">Resume →</a></div>
 </section>
</template>

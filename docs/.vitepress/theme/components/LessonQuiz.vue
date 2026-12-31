<script setup lang="ts">
import {computed,ref,watch} from 'vue'
import {getLesson,keyFor} from '../composables/catalog'
import {useProgress} from '../composables/progress'
const props=defineProps<{course:string;id:string}>()
const key=computed(()=>keyFor(props.course,props.id))
const {records,update}=useProgress()
const quiz=computed(()=>getLesson(props.course,props.id).questions)
const selected=ref<number[]>([])
const submitted=ref(false)
const score=computed(()=>quiz.value.filter((q,i)=>selected.value[i]===q.answer).length)
const ready=computed(()=>quiz.value.every((_,i)=>selected.value[i]!==undefined))
function reset(){selected.value=[];submitted.value=false}
function grade(){if(!ready.value)return;submitted.value=true;update(key.value,{score:score.value})}
watch(key,reset)
</script>
<template>
 <section class="lesson-panel quiz" :aria-label="'Session '+id+' quiz'">
  <div class="quiz-intro"><strong>Check your understanding</strong><span v-if="records[key]?.score!==undefined">Last attempt: {{records[key]?.score}} / {{quiz.length}}</span></div>
  <p class="muted">Choose one answer per question. Check your answers when you're ready.</p>
  <fieldset v-for="(q,i) of quiz" :key="i" class="quiz-question">
   <legend>{{i+1}}. {{q.question}}</legend>
   <label v-for="(option,j) of q.options" :key="j" class="quiz-option" :class="{'correct':submitted&&j===q.answer,'incorrect':submitted&&selected[i]===j&&j!==q.answer,'selected':selected[i]===j}">
    <input type="radio" :name="'q-'+key+'-'+i" :value="j" v-model="selected[i]" :disabled="submitted" />
    <span>{{option}}</span>
    <span v-if="submitted&&j===q.answer" class="answer-label">Correct</span><span v-else-if="submitted&&selected[i]===j" class="answer-label">Your answer</span>
   </label>
   <p v-if="submitted" class="quiz-feedback">{{selected[i]===q.answer?'Correct.':'Review this concept: '+q.options[q.answer]+'.'}}</p>
  </fieldset>
  <div class="quiz-actions">
   <button v-if="!submitted" type="button" class="academy-button" :disabled="!ready" @click="grade">Check answers</button>
   <template v-else><div role="status"><strong>{{score}} / {{quiz.length}} correct</strong><p>{{score===quiz.length?'Great work. Complete the lab and reflection to finish the lesson.':'Review the feedback and try again.'}}</p></div><button type="button" class="academy-button secondary" @click="reset">Try again</button></template>
  </div>
 </section>
</template>

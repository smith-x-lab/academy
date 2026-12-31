import {onMounted,onUnmounted,ref} from 'vue'
const key='devops-academy-progress-v2',legacy='argocd-academy-progress-v1',event='devops-progress-change'
type Progress=Record<string,{complete:boolean;score?:number}>
export function useProgress(){
 const records=ref<Progress>({}),available=ref(true)
 function read(){
  try {
   let stored=localStorage.getItem(key)
   if(!stored){
    const old=JSON.parse(localStorage.getItem(legacy)||'{}')
    const migrated=Object.fromEntries(Object.entries(old).map(([id,data])=>['argocd:'+id,data]))
    stored=JSON.stringify(migrated);localStorage.setItem(key,stored)
   }
   const value=JSON.parse(stored||'{}');records.value=value&&typeof value==='object'&&!Array.isArray(value)?value:{}
  }catch{available.value=false}
 }
 function update(id:string,patch:Partial<Progress[string]>){
  read();records.value={...records.value,[id]:{complete:false,...records.value[id],...patch}}
  try{localStorage.setItem(key,JSON.stringify(records.value));window.dispatchEvent(new Event(event))}catch{available.value=false}
 }
 onMounted(()=>{read();window.addEventListener(event,read);window.addEventListener('storage',read)})
 onUnmounted(()=>{window.removeEventListener(event,read);window.removeEventListener('storage',read)})
 return {records,update,available}
}

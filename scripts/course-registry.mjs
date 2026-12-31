import { readdir, readFile, access } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
export const root=fileURLToPath(new URL('../',import.meta.url))
export const safeSlug=value=>typeof value==='string'&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)
export const safePath=value=>typeof value==='string'&&!value.startsWith('/')&&!value.includes('\\')&&!value.split('/').includes('..')&&!value.split('/').some(part=>part.startsWith('.'))
export const courseRoute=c=>`/courses/${c.id}/`
export const levelRoute=(c,l)=>`${courseRoute(c)}${typeof l==='string'?l:l.id}/`
export const lessonRoute=(c,l)=>`${levelRoute(c,l.level)}session-${l.id}`
const nonEmptyText=value=>typeof value==='string'&&value.trim().length>0
const validObjectives=value=>Array.isArray(value)
 ? value.length>0&&value.every(item=>nonEmptyText(item)&&!/[\r\n]/.test(item))
 : nonEmptyText(value)
export async function readCatalog(){
 const out=[]
 const entries=(await readdir(join(root,'content/courses'),{withFileTypes:true})).filter(e=>e.isDirectory()).sort((a,b)=>a.name.localeCompare(b.name))
 for(const entry of entries){
  const dir=join(root,'content/courses',entry.name)
  const c=JSON.parse(await readFile(join(dir,'course.json'),'utf8'))
  const lessons=JSON.parse(await readFile(join(dir,'lessons.json'),'utf8'))
  if(!safeSlug(c.id)||c.id!==entry.name||!c.title||!c.description||!c.category||!['published','draft'].includes(c.status)||c.labRoot!==`labs/${c.id}`||!Array.isArray(c.levels)||!Array.isArray(lessons))throw Error('Invalid course metadata: '+entry.name)
  const levels=new Set()
  for(const l of c.levels){if(!safeSlug(l.id)||levels.has(l.id)||!l.title)throw Error('Invalid level in '+c.id);levels.add(l.id)}
  const ids=new Set()
  for(const l of lessons){
   if(!safeSlug(l.id)||ids.has(l.id)||!levels.has(l.level)||!l.title||!Number.isFinite(l.minutes)||l.minutes<=0||!validObjectives(l.objectives)||!l.concepts||!l.lab||!l.evidence||!safePath(l.labPath)||!Array.isArray(l.questions)||l.questions.some(q=>!q.question||!Array.isArray(q.options)||q.options.length<2||!Number.isInteger(q.answer)||!q.options[q.answer]))throw Error('Invalid lesson '+c.id+':'+l.id)
   ids.add(l.id)
   await access(join(root,c.labRoot,l.labPath,'README.md'))
  }
  if(c.status==='published'&&(!lessons.length||c.levels.some(l=>!lessons.some(x=>x.level===l.id))))throw Error('Published course must have lessons in each level: '+c.id)
  const ordered=c.levels.flatMap(level=>lessons.filter(l=>l.level===level.id))
  out.push({...c,lessons:ordered,totalMinutes:ordered.reduce((sum,l)=>sum+l.minutes,0),lessonCount:ordered.length})
 }
 return out.sort((a,b)=>a.status===b.status?a.title.localeCompare(b.title):a.status==='published'?-1:1)
}

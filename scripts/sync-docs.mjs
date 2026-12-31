import {readFile,writeFile,mkdir,readdir,cp,rm,lstat} from 'node:fs/promises'
import {join,dirname,basename,extname} from 'node:path'
import {root,readCatalog,courseRoute,levelRoute,lessonRoute} from './course-registry.mjs'
const docs=join(root,'docs'),catalog=await readCatalog()
const put=async(p,s)=>{await mkdir(dirname(p),{recursive:true});await writeFile(p,s,'utf8')}
const published=catalog.filter(c=>c.status==='published')
const target=join(docs,'public','lab-files')
await rm(target,{recursive:true,force:true});await mkdir(target,{recursive:true})
// docs/courses is generated. Course source belongs in content/courses and labs.
await rm(join(docs,'courses'),{recursive:true,force:true})
await mkdir(join(docs,'courses'),{recursive:true})
await put(join(docs,'courses','index.md'),`# Course catalog\n\nBrowse published learning paths or see what's planned.\n\n<CourseCatalog />\n`)
const fileMap={}
const allowed=['.md','.yaml','.yml','.sh','.py','.csv','.json','.txt','.toml','.ini','.conf','.html','.css','.js','.ts','.go','.rs','.java','.sql','.dockerignore']
async function walk(dir,rel=''){
 const out=[]
 for(const entry of await readdir(dir,{withFileTypes:true})){
  const name=rel?rel+'/'+entry.name:entry.name
  if(entry.isDirectory())out.push(...await walk(join(dir,entry.name),name))
  else if(entry.isFile())out.push(name)
 }
 return out.sort()
}
for(const c of published){
 const labRoot=join(root,c.labRoot)
 const copyTarget=join(target,c.id)
 await cp(labRoot,copyTarget,{recursive:true,filter:async(source)=>{
  const base=basename(source),info=await lstat(source)
  if(info.isSymbolicLink()||['node_modules','__pycache__','dist','build'].includes(base)||(base.startsWith('.')&&base!=='.dockerignore'))return false
  return info.isDirectory()||info.isFile()&&(allowed.includes(extname(source))||['Dockerfile','Makefile','Containerfile','.dockerignore'].includes(base))
 }})
 const all=await walk(copyTarget)
 const courseDir=join(docs,'courses',c.id)
 await put(join(courseDir,'index.md'),`---\ntitle: ${JSON.stringify(c.title)}\n---\n\n# ${c.title}\n\n${c.subtitle}\n\n${c.description}\n\n<CourseOverview course="${c.id}" />\n\n## Prerequisites\n\n${(c.prerequisites||[]).map(p=>'- '+p).join('\n')}\n\n[Course setup](${courseRoute(c)}setup) · [Start first lesson](${lessonRoute(c,c.lessons[0])})\n`)
 const setup=await readFile(join(root,'content/courses',c.id,'setup.md'),'utf8').catch(()=>`# Course setup\n\n${(c.prerequisites||[]).map(p=>'- '+p).join('\n')}\n\nWork from \`${c.labRoot}\` in your fork.\n\n<RepoAccess course="${c.id}" />\n`)
 await put(join(courseDir,'setup.md'),setup)
 for(const level of c.levels){
  const items=c.lessons.filter(l=>l.level===level.id)
  const hours=items.reduce((a,b)=>a+b.minutes,0)/60
  await put(join(courseDir,level.id,'index.md'),`---\ntitle: ${JSON.stringify(level.title)}\n---\n\n# ${level.title}\n\n${level.code||''} · ${items.length} sessions · ${Number(hours.toFixed(1))} hours\n\n${level.description||''}\n\n**Prerequisite:** ${level.prerequisite||'See course setup.'}\n\n<LevelProgress course="${c.id}" level="${level.id}" />\n\n## Sessions\n\n${items.map(l=>`- [${l.id}. ${l.title}](${lessonRoute(c,l)}) — ${l.minutes} min`).join('\n')}\n\nStart with [Session ${items[0].id}](${lessonRoute(c,items[0])}).\n`)
 }
 for(const [i,l] of c.lessons.entries()){
  const level=c.levels.find(x=>x.id===l.level)
  const prev=c.lessons[i-1],next=c.lessons[i+1]
  let lab=await readFile(join(labRoot,l.labPath,'README.md'),'utf8')
  let fenced=false,skipCheckpoint=false
  lab=lab.split(/\r?\n/).slice(1).map(line=>{
   if(/^\s*```/.test(line)){fenced=!fenced;return skipCheckpoint?'':line}
   if(fenced)return skipCheckpoint?'':line
   if(/^\*\*Goal:\*\*/.test(line))return ''
   if(/^## Checkpoint\s*$/.test(line)){skipCheckpoint=true;return ''}
   if(skipCheckpoint&&!/^## /.test(line))return ''
   if(/^## /.test(line))skipCheckpoint=false
   return line.replace(/^## /,'### ').replace(/\]\(\.\.\/\.\.\/README\.md\)/g,`](${courseRoute(c)}setup)`).replace(/\]\(\.\.\/([a-z0-9-]+)\/README\.md\)/g,(original,id)=>{const t=c.lessons.find(x=>x.id===id);return t?`](${lessonRoute(c,t)})`:original})
  }).join('\n').trim()
  const links=[...(c.references||[]),...(level.source?[{text:'Reference guide',url:level.source}]:[])].map(x=>`- [${x.text}](${x.url})`).join('\n')
  const attrs=`course="${c.id}" id="${l.id}"`
  const objectives=Array.isArray(l.objectives)?l.objectives.map(text=>`- ${text}`).join('\n'):l.objectives
  const description=Array.isArray(l.objectives)?l.objectives[0]:l.objectives
  await put(join(courseDir,l.level,`session-${l.id}.md`),`---
title: ${JSON.stringify(l.title)}
description: ${JSON.stringify(description)}
prev: ${JSON.stringify(prev?{text:`${prev.id}. ${prev.title}`,link:lessonRoute(c,prev)}:{text:'Course setup',link:courseRoute(c)+'setup'})}
next: ${next?JSON.stringify({text:`${next.id}. ${next.title}`,link:lessonRoute(c,next)}):'false'}
---

# ${l.id}. ${l.title}

<LessonMeta ${attrs} />

## Learning objectives

${objectives}

## Concepts

${l.concepts}

## Hands-on lab

${l.lab}

<LabFiles ${attrs} />

${lab}

## Evidence and reflection

${l.evidence}

Record the evidence privately; never include credentials, private keys or real backups.

## Knowledge check

<LessonQuiz ${attrs} />

<LessonComplete ${attrs} />

## Further reading

${links}
`)
  const prefixes=l.sharedPaths||level.sharedPaths||[]
  fileMap[`${c.id}:${l.id}`]={own:all.filter(p=>p.startsWith(l.labPath+'/')),shared:all.filter(p=>prefixes.some(prefix=>p.startsWith(prefix)))}
 }
}
await put(join(docs,'.vitepress/catalog.generated.json'),JSON.stringify(catalog,null,2)+'\n')
await put(join(docs,'.vitepress/lab-files.json'),JSON.stringify(fileMap,null,2)+'\n')
// Compatibility pages for previous Argo CD URLs; redirect in browser, readable fallback when JS is unavailable.
const argo=published.find(c=>c.id==='argocd')
if(argo){
 for(const level of argo.levels){
  await put(join(docs,level.id,'index.md'),`---\nlayout: page\nsearch: false\n---\n\n<LegacyRedirect to="${levelRoute(argo,level)}" />\n`)
  for(const l of argo.lessons.filter(x=>x.level===level.id))await put(join(docs,level.id,`session-${l.id}.md`),`---\nlayout: page\nsearch: false\n---\n\n<LegacyRedirect to="${lessonRoute(argo,l)}.html" />\n`)
 }
}
console.log(`Generated ${published.length} published courses, ${published.reduce((s,c)=>s+c.lessonCount,0)} lessons, ${catalog.length-published.length} drafts.`)

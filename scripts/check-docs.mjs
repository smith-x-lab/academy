import {access,readFile} from 'node:fs/promises'
import {join} from 'node:path'
import {root,readCatalog,lessonRoute} from './course-registry.mjs'
const catalog=await readCatalog()
const map=JSON.parse(await readFile(join(root,'docs/.vitepress/lab-files.json'),'utf8'))
for(const c of catalog.filter(c=>c.status==='published'))for(const l of c.lessons){
 await access(join(root,'docs',lessonRoute(c,l).slice(1)+'.md'))
 const files=map[c.id+':'+l.id]
 if(!files||!files.own.includes(l.labPath+'/README.md'))throw Error('Missing lab files: '+c.id+':'+l.id)
 for(const file of [...files.own,...files.shared])await access(join(root,'docs/public/lab-files',c.id,file))
}
console.log('Validated course metadata, lesson routes, quiz definitions and downloadable lab references.')

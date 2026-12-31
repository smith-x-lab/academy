import {mkdir,writeFile,access} from 'node:fs/promises'
import {join} from 'node:path'
import {root,safeSlug} from './course-registry.mjs'
const [id,title]=process.argv.slice(2)
if(!safeSlug(id)||!title){console.error('Usage: npm run course:new -- docker "Docker"');process.exit(1)}
const path=join(root,'content/courses',id),lab=join(root,'labs',id)
for(const p of [path,lab]){try{await access(p);console.error('Course or lab directory already exists: '+p);process.exit(1)}catch(e){if(e.code!=='ENOENT')throw e}}
await mkdir(path,{recursive:true});await mkdir(lab,{recursive:true})
const c={id,title,subtitle:'',description:`Planned learning path for ${title}.`,category:'DevOps',status:'draft',icon:'default',labRoot:`labs/${id}`,version:'',prerequisites:[],references:[],levels:[{id:'beginner',title:`${title} Fundamentals`,code:`${id.toUpperCase()}-101`,description:'',prerequisite:'',sharedPaths:[]}]}
await writeFile(join(path,'course.json'),JSON.stringify(c,null,2)+'\n')
await writeFile(join(path,'lessons.json'),'[]\n')
await writeFile(join(lab,'README.md'),`# ${title} labs — draft\n\nAdd lab files and lesson READMEs here.\n`)
console.log(`Created draft ${id}. Add lesson data and lab READMEs, then set status to published.`)

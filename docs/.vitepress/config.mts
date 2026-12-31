import { defineConfig } from 'vitepress'
import { readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
const catalog=JSON.parse(readFileSync(new URL('./catalog.generated.json',import.meta.url),'utf8'))
const published=catalog.filter((c:any)=>c.status==='published')
const defaultRepository='smith-x-lab/academy'
function inferRepo():string {
 const configured=process.env.DOCS_REPOSITORY||process.env.GITHUB_REPOSITORY
 if(configured&&/^[\w.-]+\/[\w.-]+$/.test(configured))return configured
 try {const remote=execFileSync('git',['remote','get-url','origin'],{encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim();return remote.match(/^(?:https:\/\/github\.com\/|git@github\.com:)([\w.-]+\/[\w.-]+?)(?:\.git)?$/)?.[1]||defaultRepository}catch{return defaultRepository}
}
const repo=inferRepo(),repoUrl=repo?`https://github.com/${repo}`:'',branch=process.env.DOCS_BRANCH||'main'
const repoName=repo.split('/')[1]||''
const base=process.env.DOCS_BASE||(process.env.GITHUB_ACTIONS==='true'&&repoName&&!repoName.endsWith('.github.io')?`/${repoName}/`:'/')
if(!base.startsWith('/')||!base.endsWith('/'))throw Error('DOCS_BASE must begin and end with /')
const guideSidebar=[{text:'Academy',items:[{text:'Course catalog',link:'/courses/'},{text:'Getting started',link:'/getting-started/setup'},{text:'Repository layout',link:'/getting-started/repository'},{text:'Add a course',link:'/getting-started/authoring'},{text:'Publish the site',link:'/getting-started/publishing'}]}]
const courseSidebar=Object.fromEntries(published.map((c:any)=>[`/courses/${c.id}/`,[
 {text:c.title,items:[{text:'All courses',link:'/courses/'},{text:'Course overview',link:`/courses/${c.id}/`},{text:'Course setup',link:`/courses/${c.id}/setup`}]},
 ...c.levels.map((l:any)=>({text:l.title,collapsed:true,items:[{text:'Level overview',link:`/courses/${c.id}/${l.id}/`},...c.lessons.filter((x:any)=>x.level===l.id).map((x:any)=>({text:`${x.id}. ${x.title}`,link:`/courses/${c.id}/${l.id}/session-${x.id}`}))]}))
]]))
export default defineConfig({
 title:'Smith X Academy',description:'Hands-on learning paths for DevOps, containers, Kubernetes and platform engineering.',lang:'en-US',base,cleanUrls:false,
 srcExclude:['public/**'],ignoreDeadLinks:[/^https?:\/\/localhost(?::\d+)?(?:[/:].*)?$/],
 themeConfig:{
   nav:[{text:'Courses',link:'/courses/'},{text:'Getting started',link:'/getting-started/setup'},{text:'Contribute',link:'/getting-started/authoring'}],
   sidebar:{...courseSidebar,'/getting-started/':guideSidebar,'/courses/':guideSidebar},
   search:{provider:'local'},outline:{level:[2,3],label:'On this page'},
   socialLinks:repoUrl?[{icon:'github',link:repoUrl}]:[],
   footer:{message:'Hands-on technical learning. Use disposable environments for experiments.',copyright:'Smith X Academy · Independent learning material'},
   repoUrl,branch
 }
})

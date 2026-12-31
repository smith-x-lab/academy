import raw from '../../catalog.generated.json'
export const catalog=raw
export const published=catalog.filter(c=>c.status==='published')
export const getCourse=(id:string)=>catalog.find(c=>c.id===id)!
export const getLesson=(course:string,id:string)=>getCourse(course).lessons.find(l=>l.id===id)!
export const keyFor=(course:string,id:string)=>course+':'+id
export const urlFor=(course:string,level:string,id:string)=>`/courses/${course}/${level}/session-${id}.html`
export const hours=(minutes:number)=>Number((minutes/60).toFixed(1))

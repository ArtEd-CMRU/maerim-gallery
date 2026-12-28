;(()=>{
 const server='https://maerim-art-cmru-2569.supernat99.chatgpt.site'
 function count(kind,art=0){
  if(document.visibilityState==='prerender')return
  let browser
  if(kind==='visit'){
   try{
    const day=new Date(Date.now()+25200000).toISOString().slice(0,10)
    const key='maerim-visit-day'
    const cached=JSON.parse(localStorage.getItem(key)||'null')
    browser=cached?.day===day?cached.browser:crypto.randomUUID()
    localStorage.setItem(key,JSON.stringify({day,browser}))
   }catch{}
  }
  fetch(server+'/stats',{method:'POST',credentials:'omit',keepalive:true,body:JSON.stringify({kind,art,browser})}).catch(()=>{})
 }
 count('visit')
 document.addEventListener('click',e=>{
  const a=e.target.closest('a')
  if(!a)return
  const kind=a.protocol==='tel:'?'phone':a.hostname==='line.me'?'line':''
  if(kind)count(kind,a.closest('dialog')?current:0)
 },true)
 const opening=()=>{if(dialog.open&&current)count('open',current)}
 const observer=new MutationObserver(changes=>{
  if(changes.some(c=>c.attributeName==='open')&&dialog.open)opening()
 })
 observer.observe(dialog,{attributes:true,attributeFilter:['open']})
 opening()
})()

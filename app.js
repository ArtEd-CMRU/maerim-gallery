// ช่องทางติดต่อ: แก้ที่นี่ที่เดียว ช่องที่เว้นว่างจะไม่แสดงบนเว็บ
const CONTACT={
 phone:'0993805022',      // ผู้ประสานงาน
 line:'pi.xyan'           // LINE ID แอดมิน
}
const $=s=>document.querySelector(s), dialog=$('dialog'),body=$('#body')
const labels={available:'พร้อมจำหน่าย',held:'จองแล้ว',sold:'ขายแล้ว',unknown:'รอยืนยัน'}
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const code=a=>'A'+String(a.id).padStart(3,'0'), price=a=>a.price.toLocaleString('th-TH')+' บาท'
const photo=a=>`<div class="frame"><img loading="lazy" src="./art/${a.id}.jpg" alt="${esc(a.title)}"></div>`
const tag=a=>`<div class="row"><small>${code(a)}</small><span class="badge ${a.status}"><i class="dot"></i>${labels[a.status]}</span></div>`
const tel=n=>n.replace(/(\d{3})(\d{3})(\d{4})/,'$1-$2-$3')
const contact=()=>`<div class="contact">`+[
 CONTACT.phone&&`<a class="primary" href="tel:${CONTACT.phone}">โทรผู้ประสานงาน<span>${tel(CONTACT.phone)}</span></a>`,
 CONTACT.line&&`<a class="line" href="https://line.me/ti/p/~${encodeURIComponent(CONTACT.line)}" target="_blank" rel="noopener">LINE จองผลงาน</a>`
].filter(Boolean).join('')+`</div>`
// แก้สระ เเ ที่พิมพ์เป็น เ สองตัว และเติมหน่วยที่ขาด
const clean=a=>({...a,title:a.title.replaceAll('เเ','แ'),size:/[a-zก-๙]/i.test(a.size)?a.size:a.size+' cm.'})
const linked=()=>{const m=/^#A(\d{3})$/i.exec(location.hash);return m?+m[1]:0}
const openLinked=()=>{const id=linked();if(id&&items.some(a=>a.id===id))detail(id)}
let items=[],filter='',current=0,seq=0
function render(){
 const q=$('#query').value.trim().toLowerCase()
 const list=items.filter(a=>[a.title,a.artist,a.medium,code(a)].join(' ').toLowerCase().includes(q))
 $('#filters').innerHTML=Object.entries({'':'ทั้งหมด',...labels}).map(([v,l])=>`<button data-filter="${v}" class="${v} ${filter===v?'active':''}">${v?'<i class="dot"></i>':''}${l} · ${list.filter(a=>!v||a.status===v).length}</button>`).join('')
 const result=list.filter(a=>!filter||a.status===filter)
 const sort=$('#sort').value
 if(sort!=='id') result.sort((a,b)=>(a.price-b.price)*(sort==='low'?1:-1))
 $('#count').textContent=result.length+' ผลงาน'
 $('#heading').textContent='ผลงานจัดแสดง'

 $('#grid').innerHTML=result.map(a=>`<button class="card" data-id="${a.id}">${photo(a)}${tag(a)}<strong>${esc(a.title)}</strong><small>${esc(a.artist)}</small><div class="row money">${price(a)}</div></button>`).join('')||'<p>ไม่พบผลงานที่ตรงกับคำค้น</p>'
}
async function refresh(){
 const id=++seq
 try{
 const res=await fetch('https://maerim-art-cmru-2569.supernat99.chatgpt.site/api',{credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(9000)});if(!res.ok)throw Error(); const data=await res.json();data.items=data.items.map(clean)
 if(id!==seq)return
 $('#notice').textContent=''
 if(JSON.stringify(items)!==JSON.stringify(data.items)){
 const first=!items.length
 items=data.items;render()
 if(first)openLinked()
 if(current&&dialog.open)detail(current)
 }
 }catch{if(id===seq)$('#notice').innerHTML='เชื่อมต่อไม่ได้ ข้อมูลอาจไม่เป็นปัจจุบัน · <a href="https://maerim-art-cmru-2569.supernat99.chatgpt.site/"><u>เปิดแคตตาล็อกหลัก</u></a>'}
}
function modal(html){
 body.innerHTML=html
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}
$('#close').onclick=()=>dialog.close()
dialog.onclose=()=>{current=0;body.innerHTML='';if(linked())history.replaceState(null,'',location.pathname+location.search)}
onhashchange=openLinked
$('#contacts').innerHTML=contact()
$('#poster').onclick=()=>modal('<img src="./poster.jpg" alt="โปสเตอร์ครูศิลปะ สร้างสรรค์ศิลป์">')
$('#event').onclick=()=>modal(`<h2>ครูศิลปะ สร้างสรรค์ศิลป์</h2><p>28 ธันวาคม 2569 – 5 มกราคม 2570<br>โลตัส สาขาแม่ริม ห้องกิจกรรม ชั้น 3 ตึก A</p><strong>พิธีเปิดนิทรรศการ</strong><p>29 ธันวาคม 2569 เวลา 18:00 น. เป็นต้นไป</p><strong>เวิร์กช็อป 29 ธันวาคม และ 5 มกราคม</strong><p>ปั้นสุข สนุกคิดศิลป์ · แสตมป์สนุก สุขสร้างสรรค์ · วาดภาพการ์ตูน ภาพเหมือน</p><p>จัดโดยสาขาวิชาศิลปศึกษา คณะครุศาสตร์ ร่วมกับคณะมนุษยศาสตร์และสังคมศาสตร์ มหาวิทยาลัยราชภัฏเชียงใหม่ และศูนย์การค้าโลตัส สาขาแม่ริม</p><img src="./poster.jpg" alt="โปสเตอร์งาน">`)
const viewer=$('#viewer'), largeArt=$('#large-art')
function preview(a){
 return `<button type="button" class="frame expand" aria-label="ขยายภาพ ${esc(a.title)} เต็มจอ" aria-haspopup="dialog">
 <img src="./art/${a.id}.jpg" alt="${esc(a.title)}">
 <span><svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 7V2h5m6 0h5v5m0 6v5h-5m-6 0H2v-5"/></svg>เต็มจอ</span></button>`
}
body.addEventListener('click',e=>{
 const trigger=e.target.closest('.expand')
 if(!trigger||viewer.open)return
 const pic=trigger.querySelector('img')
 largeArt.alt=pic.alt
 largeArt.src=pic.src
 viewer.showModal()
})
$('#exit-viewer').onclick=()=>viewer.close()
viewer.onclose=()=>{
 largeArt.removeAttribute('src')
 if(dialog.open)body.querySelector('.expand')?.focus({preventScroll:true})
}
function detail(id){
 current=id
 history.replaceState(null,'','#A'+String(id).padStart(3,'0'))
 const a=items.find(x=>x.id===id)
 return modal(`${preview(a)}${tag(a)}<h2>${esc(a.title)}</h2>${esc(a.artist)}<p>เทคนิค · ${esc(a.medium)}<br>ขนาด · ${esc(a.size)}</p><h2 class="money">${price(a)}</h2>${a.status==='sold'?'<p>ผลงานชิ้นนี้ขายแล้ว</p>':`<p>${a.status==='held'?`ผลงานชิ้นนี้มีผู้จองแล้ว สอบถามเพิ่มเติมได้ที่เจ้าหน้าที่ โดยแจ้งรหัส <b>${code(a)}</b>`:`สนใจภาพนี้ ทัก LINE หรือโทรแจ้งรหัส <b>${code(a)}</b> เพื่อติดต่อจองกับเจ้าหน้าที่`}</p>${contact()}`}`)

}
$('#grid').onclick=e=>{const b=e.target.closest('button');if(b)detail(+b.dataset.id)}
$('#filters').onclick=e=>{if(e.target.matches('button')){filter=e.target.dataset.filter;render()}}
$('#query').oninput=render;$('#sort').onchange=render
refresh();setInterval(refresh,10000)



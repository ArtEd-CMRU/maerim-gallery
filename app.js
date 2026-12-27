const $=s=>document.querySelector(s), dialog=$('dialog'),body=$('#body')
const labels={unknown:'รอยืนยัน',available:'พร้อมขาย',held:'จองแล้ว',sold:'ขายแล้ว'}
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const code=a=>'A'+String(a.id).padStart(3,'0'), price=a=>a.price.toLocaleString('th-TH')+' บาท'
const photo=a=>`<div class="frame"><img loading="lazy" src="./art/${a.id}.png" alt="${esc(a.title)}"></div>`
const tag=a=>`<div class="row"><small>${code(a)}</small><span class="badge ${a.status}">${labels[a.status]}</span></div>`
let items=[],filter='',current=0,seq=0
function render(){
 const q=$('#query').value.trim().toLowerCase()
 const list=items.filter(a=>[a.title,a.artist,a.medium,code(a)].join(' ').toLowerCase().includes(q))
 $('#filters').innerHTML=Object.entries({'':'ทั้งหมด',...labels}).map(([v,l])=>`<button data-filter="${v}" class="${filter===v?'active':''}">${l} · ${list.filter(a=>!v||a.status===v).length}</button>`).join('')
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
 const res=await fetch('https://maerim-art-cmru-2569.supernat99.chatgpt.site/api',{credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(9000)});if(!res.ok)throw Error(); const data=await res.json()
 if(id!==seq)return
 $('#notice').textContent=''
 if(JSON.stringify(items)!==JSON.stringify(data.items)){
 items=data.items;render()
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
dialog.onclose=()=>{current=0;body.innerHTML=''}
$('#poster').onclick=()=>modal('<img src="./poster.jpg" alt="โปสเตอร์ครูศิลปะ สร้างสรรค์ศิลป์">')
$('#event').onclick=()=>modal(`<h2>ครูศิลปะ สร้างสรรค์ศิลป์</h2><p>28 ธันวาคม 2569 – 5 มกราคม 2570<br>โลตัส สาขาแม่ริม ห้องกิจกรรม ชั้น 3 ตึก A</p><strong>พิธีเปิดนิทรรศการ</strong><p>29 ธันวาคม 2569 เวลา 18:00 น. เป็นต้นไป</p><strong>เวิร์กช็อป 29 ธันวาคม และ 5 มกราคม</strong><p>ปั้นสุข สนุกคิดศิลป์ · แสตมป์สนุก สุขสร้างสรรค์ · วาดภาพการ์ตูน ภาพเหมือน</p><p>จัดโดยสาขาวิชาศิลปศึกษา คณะครุศาสตร์ ร่วมกับคณะมนุษยศาสตร์และสังคมศาสตร์ มหาวิทยาลัยราชภัฏเชียงใหม่ และศูนย์การค้าโลตัส สาขาแม่ริม</p><img src="./poster.jpg" alt="โปสเตอร์งาน">`)
function detail(id){
 current=id
 const a=items.find(x=>x.id===id)
 return modal(`${photo(a)}${tag(a)}<h2>${esc(a.title)}</h2>${esc(a.artist)}<p>เทคนิค · ${esc(a.medium)}<br>ขนาด · ${esc(a.size)}</p><h2 class="money">${price(a)}</h2><p>${a.status==='sold'?'ผลงานชิ้นนี้ขายแล้ว':'สอบถามเจ้าหน้าที่ในงานโดยแจ้งรหัส '+code(a)}</p>`)

}
$('#grid').onclick=e=>{const b=e.target.closest('button');if(b)detail(+b.dataset.id)}
$('#filters').onclick=e=>{if(e.target.matches('button')){filter=e.target.dataset.filter;render()}}
$('#query').oninput=render;$('#sort').onchange=render
refresh();setInterval(refresh,10000)



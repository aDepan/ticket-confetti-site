const publicFields=['title','venue','date','time','greeting']
const limits=[55,58,28,12,80]
function encodeGift(data){
 const bytes=new TextEncoder().encode(JSON.stringify(data))
 return btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
}
function decodeGift(token){
 if(!/^[A-Za-z0-9_-]{1,3400}$/.test(token))throw Error()
 const bytes=Uint8Array.from(atob(token.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))
 const data=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes))
 if(!Array.isArray(data)||![6,7,8].includes(data.length))throw Error()
 const [design,n,...values]=data.slice(0,7)
 if(data.length===8){
  const seating=data[7]
  if(!Array.isArray(seating)||seating.length!==n||seating.some(entry=>
   !Array.isArray(entry)||entry.length!==3||entry.some((v,i)=>
    typeof v!=='string'||v.length>[12,8,10][i]||/[\x00-\x1f]/.test(v))))throw Error()
 }
 if(!Object.keys(themes).includes(design)||!Number.isInteger(n)||n<1||n>12||
 values.some((v,i)=>typeof v!=='string'||v.length>limits[i]||/[\x00-\x1f]/.test(v))||!values[0].trim())throw Error()
 return data
}
let gift
function openOptions(data){
 gift=data
 $('markStatus').textContent=''
 const [design,count,title,venue,date,time,greeting,seats]=data
 const groups=[]
 for(const [section,row,seat] of seats||[]){
  const last=groups.at(-1)
  if(last&&seat&&last.seats[0]&&section===last.section&&row===last.row)last.seats.push(seat)
  else groups.push({section,row,seats:[seat]})
 }
 const summary=$('summary')
 const heading=document.createElement('strong')
 heading.textContent=title
 const countLabel=document.createElement('span')
 countLabel.textContent=count+(count===1?' ticket':' tickets')
 heading.append(countLabel)
 const seating=document.createElement('div')
 seating.className='seating'
 seating.textContent=groups.map(({section,row,seats})=>[
  section&&'Section '+section,row&&'Row '+row,
  seats[0]&&(seats.length>1?'Seats ':'Seat ')+seats.join(', ')
 ].filter(Boolean).join(' · ')||'Unassigned').join('\n')||'Seating not included.'
 summary.replaceChildren(heading,[venue,date,time,design===title?'':design].filter(Boolean).join(' · '),
  greeting?'\n“'+greeting+'”':'',seating)
 prepareShare()
 $('options').showModal()
 $('shareBody').scrollTop=0
}
$('close').onclick=()=>$('options').close()
$('copy').onclick=async()=>{
 try{await navigator.clipboard.writeText($('url').value);$('feedback').textContent='Gift link copied.';recordAction('Link copied')}
 catch{$('url').select();$('feedback').textContent='Copy the selected link.'}
}
function showGift(data,preview=false){
 $('editor').hidden=true
 $('player').hidden=false
 $('back').hidden=!preview
 $('player').querySelector('iframe').srcdoc=surprisePage(data)
}
$('preview').onclick=()=>{$('options').close();showGift(gift,true)}
$('back').onclick=()=>{
 $('player').querySelector('iframe').srcdoc=''
 $('player').hidden=true
 $('editor').hidden=false
}
function route(){
 if(!location.hash.startsWith('#gift='))return
 try{showGift(decodeGift(location.hash.slice(6)))}
 catch{$('editor').hidden=true;$('gate').hidden=false;$('gateMsg').textContent='This link is incomplete.'}
}
window.addEventListener('hashchange',()=>location.reload())
route()
$('offline').onclick=()=>{
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([surprisePage(gift)],{type:'text/html;charset=utf-8'}))
 link.download='Surprise.html'
 recordAction('HTML exported')
 link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),60000)
}

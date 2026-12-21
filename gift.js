const publicFields=['title','venue','date','time','greeting']
const limits=[55,58,28,12,80]
function encodeGift(data){
 const bytes=new TextEncoder().encode(JSON.stringify(data))
 return btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
}
function decodeGift(token){
 if(!/^[A-Za-z0-9_-]{1,2048}$/.test(token))throw Error()
 const bytes=Uint8Array.from(atob(token.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))
 const data=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes))
 if(!Array.isArray(data)||![6,7].includes(data.length))throw Error()
 const [design,n,...values]=data
 if(!Object.keys(themes).includes(design)||!Number.isInteger(n)||n<1||n>12||
 values.some((v,i)=>typeof v!=='string'||v.length>limits[i]||/[\x00-\x1f]/.test(v))||!values[0].trim())throw Error()
 return data
}
let gift
function openOptions(data){
 gift=data
 $('markStatus').textContent=''
 $('summary').textContent=[...gift.slice(2),data[0],gift[1]+' × gift ticket'].filter(Boolean).join(' · ')
 prepareShare()
 $('options').showModal()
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

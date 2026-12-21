const service=document.querySelector('meta[name="firebase-project"]')?.content
let transport
async function api(payload){
 if(!service)throw Error('Firebase is not configured')
 transport??=import('./firebase.min.js').then(({connect})=>connect({
  projectId:service,apiKey:document.querySelector('meta[name="firebase-key"]').content
 },service==='demo-ticket-confetti'))
 return (await transport)(payload)
}
// Local controls contain link IDs and dates only. Firebase Auth proves ownership.
async function controls(run,write=false){
 const connection=await new Promise((ok,fail)=>{
  const req=indexedDB.open('ticket-confetti-controls',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('controls',{keyPath:'id'})
  req.onsuccess=()=>ok(req.result)
  req.onerror=req.onblocked=()=>fail(Error())
 })
 try{
  return await new Promise((ok,fail)=>{
   const tx=connection.transaction('controls',write?'readwrite':'readonly')
   const result=run(tx.objectStore('controls'))
   tx.oncomplete=()=>ok(result.result)
   tx.onabort=()=>fail(tx.error)
  })
 }finally{connection.close()}
}
async function showControls(){
 if(!service)return
 try{
  const list=await controls(s=>s.getAll())
  $('links').replaceChildren()
  $('manage').hidden=true
  for(const entry of list){
   if(entry.service!==service)continue

   $('manage').hidden=false
   const line=element('div',''),btn=element('button','Revoke')
   line.append(element('span',entry.id.slice(0,8)+' · expires '+new Date(entry.until).toLocaleString()),btn)
   btn.onclick=async()=>{
    if(!confirm('Revoke this link permanently?'))return
    btn.disabled=true
    try{
     await api({action:'revoke',id:entry.id})
     await controls(s=>s.delete(entry.id),true)
     line.textContent='Revoked.'
    }catch{btn.disabled=false;btn.textContent='Retry revocation'}
   }
   $('links').append(line)
  }
 }catch{$('manage').hidden=false;$('links').textContent='Management storage unavailable.'}
}
let generation=0
function clearLink(){
 generation++
 $('generated').hidden=true
 $('url').value=''
 $('feedback').textContent=''
}
function updateMode(){
 clearLink()
 const protectedLink=$('access').value==='p'
 $('passLabel').hidden=!protectedLink
 $('passHint').textContent=protectedLink?'Share the passphrase separately. Use several random words. We cannot recover it.':'Anyone with this link can open and forward your invitation.'
 $('pass').value=''
}
function prepareShare(){
 $('settings').disabled=false
 $('access').value='p'
 $('days').value='30'
 updateMode()
 $('expiryLabel').hidden=!service
 $('retention').textContent=service?'Encrypted here and stored in Firebase. One new link per five seconds per anonymous creator. Revoke in My surprises on this browser. Clearing site data removes your controls.':'Self-contained link. No expiration or revocation.'
 if(location.protocol!=='https:'&&!['localhost','127.0.0.1','[::1]'].includes(location.hostname)){
  $('settings').disabled=true
  $('feedback').textContent='Use the HTTPS site to create encrypted links.'
 }
}
$('options').addEventListener('close',()=>{clearLink();$('pass').value=''})
$('access').onchange=updateMode
$('days').onchange=$('pass').oninput=clearLink
$('generate').onclick=async()=>{
 clearLink()
 const run=generation
 const data=gift
 const pass=$('access').value==='p'?$('pass').value:null
 if(pass!==null&&pass.trim().length<12){
  $('feedback').textContent='Choose a passphrase with at least 12 characters.'
  $('pass').focus()
  return
 }
 $('settings').disabled=true
 $('feedback').textContent='Encrypting on this device…'
 try{
  const {token,id,body}=await envelopeCrypto.seal(data,pass)
  if(run!==generation)return
  let suffix=token+'.'+body
  let status='Keep the link private.'
  if(service){
   const days=Number($('days').value)
   const entry={id,service,until:Date.now()+days*86400000}
   await controls(s=>s.put(entry),true)
   let created
   try{created=await api({action:'create',id,body,days})}
   catch(err){
    if(err.code==='permission-denied')await controls(s=>s.delete(id),true)
    throw err
   }
   const {expires}=created
   if(!Number.isFinite(Date.parse(expires)))throw Error()
   suffix=token
   status='Link '+id.slice(0,8)+' · expires '+new Date(expires).toLocaleString()
   await controls(s=>s.put({...entry,until:Date.parse(expires)}),true)
   if(!$('vault').hidden)await showControls()
  }
  if(run!==generation)return
  const url=location.origin+location.pathname+'#v2='+suffix
  $('url').value=url
  $('generated').hidden=false
  $('pass').value=''
  $('feedback').textContent=(location.protocol!=='https:'?'Local test only. ':'')+status+(pass===null?' Anyone with the link can open it.':' Send the passphrase separately.')
  $('generated').scrollIntoView({block:'nearest'})
 }catch{
  if(run===generation)$('feedback').textContent='Could not create a link. Wait five seconds, check your connection and allow browser storage.'
 }finally{if(run===generation)$('settings').disabled=false}
}
async function receive(){
 if(!location.hash.startsWith('#v2='))return
 $('editor').hidden=true
 $('gate').hidden=false
 const token=location.hash.slice(4)
 try{
  const {mode,id,body}=envelopeCrypto.parse(token)
  const reveal=async password=>{
   // Re-check the server on each attempt so an already revoked link cannot
   // be opened from an earlier password prompt.
   const remote=body?undefined:(await api({action:'read',id})).body
   const data=await envelopeCrypto.open(token,password,remote)
   $('unlockPass').value=''
   $('gate').hidden=true
   showGift(data)
  }
  if(mode==='s')return await reveal(null)
  $('gateMsg').textContent='Enter the passphrase shared by the sender. Never enter an account password here.'
  $('lock').hidden=false
  $('unlockPass').focus()
  $('unlockPass').onkeydown=e=>{if(e.key==='Enter')$('unlock').click()}
  $('unlock').onclick=async()=>{
   $('unlock').disabled=true
   try{await reveal($('unlockPass').value)}
   catch{$('gateMsg').textContent='Check your passphrase. The link may also have expired or been revoked.'}
   finally{$('unlock').disabled=false}
  }
 }catch{$('gateMsg').textContent='This link is invalid, expired or unavailable.'}
}
receive()

const $=id=>document.getElementById(id)
window.addEventListener('hashchange',()=>location.reload())

// Load the local soundtrack only after opening the invitation. A missing track
// must not prevent the recipient from seeing the tickets.
let music
async function showGift(data){
 music??=new Promise(resolve=>{
  const script=document.createElement('script')
  script.onload=script.onerror=resolve
  script.src='music.js'
  document.head.append(script)
 })
 await music
 const frame=$('player').querySelector('iframe')
 frame.onload=()=>{
  $('gate').hidden=true
  $('player').hidden=false
 }
 frame.srcdoc=surprisePage(data)
}
async function receive(){
 if(location.hash.startsWith('#gift=')){
  try{await showGift(decodeGift(location.hash.slice(6)))}
  catch{unavailable()}
  return
 }
 if(!location.hash.startsWith('#v2='))return unavailable()
 const token=location.hash.slice(4)
 try{
  const {mode,id,body}=envelopeCrypto.parse(token)
  const reveal=async password=>{
   // Re-check the server on each attempt so an already revoked link cannot
   // be opened from an earlier password prompt.
   const remote=body?undefined:(await api({action:'read',id})).body
   const data=await envelopeCrypto.open(token,password,remote)
   $('unlockPass').value=''
   await showGift(data)
  }
  if(mode==='s')return await reveal(null)
  $('gateMsg').textContent='Enter the passphrase shared by the sender. Never enter an account password here.'
  $('gate').hidden=false
  $('lock').hidden=false
  $('unlockPass').focus()
  $('unlockPass').onkeydown=e=>{if(e.key==='Enter')$('unlock').click()}
  $('unlock').onclick=async()=>{
   $('unlock').disabled=true
   try{await reveal($('unlockPass').value)}
   catch{$('gateMsg').textContent='Check your passphrase. The link may also have expired or been revoked.'}
   finally{$('unlock').disabled=false}
  }
 }catch{unavailable()}
}

function unavailable(){
 $('gate').hidden=false
 $('gateMsg').textContent='This invitation is incomplete, expired or unavailable. Ask the sender for a new link.'
}
receive()

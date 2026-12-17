// Public project information only. Never include a service-role key.
const authProject={"url":"https://lofpddvlgylapetafflk.supabase.co","key":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxvZnBkZHZsZ3lsYXBldGFmZmxrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTczOTgxNTQsImV4cCI6MjExMjk3NDE1NH0.pySvqF2hhXhYcrfrPv86Kk9SWLZ-KO5VjFpNnvoAUUc"}
let authClient=null,accountSession=null
async function setupAccount(){
 if(!authProject)return
 try{
  const {createClient}=await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm')
  authClient=createClient(authProject.url,authProject.key,{auth:{flowType:'pkce',detectSessionInUrl:false,persistSession:true,autoRefreshToken:true}})
  accountSession=(await authClient.auth.getSession()).data.session
  $('account').hidden=false
  $('account').textContent=accountSession?'My week':'Sign in'
  authClient.auth.onAuthStateChange((event,s)=>{
   if(event==='SIGNED_OUT'&&accountSession||s&&accountSession?.user.id!==s.user.id)location.reload()
  })
 }catch{show('Sign-in unavailable','<p>Could not load account services. Refresh to retry or play as a guest.</p>')}
}
async function identity(){
 if(!authClient||!accountSession)return undefined
 const {data,error}=await authClient.auth.getSession()
 if(error||!data.session)throw Error('Session expired')
 return data.session.access_token
}
function openProfile(){
 if(!accountSession){
  const signup=arguments[0]===true
  show(signup?'Create account':'Sign in','<form id="login"><label for="player">Username</label><input id="player" autocomplete="username" pattern="[A-Za-z0-9_]{4,20}" maxlength="20" placeholder="4–20 letters, digits or _" required><label for="password">Password</label><input id="password" type="password" autocomplete="'+(signup?'new-password':'current-password')+'" minlength="10" maxlength="72" placeholder="10+ characters" required><button class="go">'+(signup?'Create account':'Sign in')+'</button></form><p class="fine" id="reply" role="status">'+(signup?'Your username is public. Avoid real names. Save your password. There is no email recovery.':'Your last seven days of scores are private. Guest runs stay separate.')+'</p><button id="switch">'+(signup?'Back to sign in':'Create account')+'</button>')
  $('switch').onclick=()=>openProfile(!signup)
  $('login').onsubmit=async e=>{
   e.preventDefault()
   const username=$('player').value.trim().toLowerCase(),password=$('password').value
   const btn=e.target.querySelector('button');btn.disabled=true
   $('reply').textContent='One moment…'
   try{
    if(signup){
     const res=await fetch(authProject.url+'/functions/v1/register-player',{method:'POST',headers:{apikey:authProject.key,Authorization:'Bearer '+authProject.key,'Content-Type':'application/json'},body:JSON.stringify({username,password})})
     if(!res.ok){$('reply').textContent=res.status===409?'Username unavailable. Try another.':'Registration unavailable. Try again later.';return}
    }
    const {error}=await authClient.auth.signInWithPassword({email:username+'@players.invalid',password})
    if(error)$('reply').textContent=error.status===429?'Wait a minute before trying again.':'Check your username and password.'
    else location.reload()
   }catch{$('reply').textContent='Connection failed. Try again.'}
   finally{btn.disabled=false}
  }
  return
 }
 const items=session?.history||[]
 show('My week','<p id="who"></p><div class="heading">Last 7 days</div><div id="week"></div><p>Only today’s points and your username appear publicly.</p><button id="signout">Sign out</button>')
 $('who').textContent=accountSession.user.email.split('@')[0]
 for(let i=0;i<7&&session;i++){
  const day=session.day-i,row=items.find(x=>x.day===day)
  const date=i===0?'Today':new Date(day*86400000).toLocaleDateString('en-US',{timeZone:'UTC',weekday:'short',month:'short',day:'numeric'})
  $('week').insertAdjacentHTML('beforeend','<div class="entry"><time>'+date+'</time><b>'+(row?row.score+' pts':'—')+'</b></div>')
 }
 $('signout').onclick=async()=>{await authClient.auth.signOut({scope:'local'});location.reload()}
}
document.getElementById('account').onclick=()=>openProfile(false)

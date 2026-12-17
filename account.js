// Public project information only. Never include a service-role key.
const authProject=null
let authClient=null,accountSession=null
async function setupAccount(){
 if(!authProject)return
 try{
  const {createClient}=await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm')
  authClient=createClient(authProject.url,authProject.key,{auth:{flowType:'pkce',detectSessionInUrl:true,persistSession:true,autoRefreshToken:true}})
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
  show('Sign in','<p>Use your email to sign in or create an account. Your last seven days of scores stay private.</p><form id="login"><label for="email">Email address</label><input id="email" autocomplete="email" required type="email"><button class="go">Email a sign-in link</button></form><p id="reply" role="status">Open the link in this browser. Guest scores stay separate.</p>')
  $('login').onsubmit=async e=>{
   e.preventDefault()
   const btn=e.target.querySelector('button');btn.disabled=true
   $('reply').textContent='Sending…'
   try{
    const {error}=await authClient.auth.signInWithOtp({email:$('email').value.trim(),options:{emailRedirectTo:'https://notagai.github.io/BUTTERFLY/'}})
    if(error)throw error
    $('reply').textContent='Check your inbox. Open the link in this browser to finish signing in.'
   }catch(err){$('reply').textContent=err.status===429?'Too many requests. Please wait before trying again.':'Could not send the link. Check the address and try again.';btn.disabled=false}
  }
  return
 }
 const items=session?.history||[]
 show('My week','<p id="who"></p><div class="heading">Last 7 days</div><div id="week"></div><p>Only today’s points and your game name appear publicly.</p><button id="signout">Sign out</button>')
 $('who').textContent=accountSession.user.email
 for(let i=0;i<7&&session;i++){
  const day=session.day-i,row=items.find(x=>x.day===day)
  const date=i===0?'Today':new Date(day*86400000).toLocaleDateString('en-US',{timeZone:'UTC',weekday:'short',month:'short',day:'numeric'})
  $('week').insertAdjacentHTML('beforeend','<div class="entry"><time>'+date+'</time><b>'+(row?row.score+' pts':'—')+'</b></div>')
 }
 $('signout').onclick=async()=>{await authClient.auth.signOut({scope:'local'});location.reload()}
}
$('account').onclick=openProfile

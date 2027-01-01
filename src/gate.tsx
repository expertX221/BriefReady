import React,{lazy,Suspense,useEffect,useState} from "react"
import {client} from "./auth"
import {Intro} from "./intro"
import {Dialog} from "./clientAuth"
const Workspace=lazy(()=>import("./app"))
const query=new URLSearchParams(location.search)
const intent="br.entry5"
const recovering=query.has("recover")
const legacy=["briefready_client_accounts","briefready_client_session"]
function forget(){
 sessionStorage.removeItem("br.owner5")
 sessionStorage.removeItem("br.recover3")
 sessionStorage.removeItem(intent)
}
export default function Gate(){
 const leaving=React.useRef(false)
 const [open,show]=useState(!!(location.hash && location.hash!=="#home")||!!location.search)
 const [user,set]=useState<{id:string,name:string,email:string}|null>(null)
 const [notice,note]=useState("")
 const [checking,check]=useState(true)
 const [entry,select]=useState(0)
 useEffect(()=>{
  try{for(const k of legacy){localStorage.removeItem(k);sessionStorage.removeItem(k)}}catch{}
  function conceal(){
   if(!owner)return
   document.documentElement.style.visibility="hidden"
   document.documentElement.inert=true
   sequence++
  }
  let sequence=0,timer:number,owner="",active=true
  function lock(message:string){
   set(null);check(false);note(message)
   if(message)show(true)
  }
  async function verify(){
   if(leaving.current)return
   const run=++sequence
   try{
    const {data:{session},error}=await client.auth.getSession()
    if(!active||leaving.current||run!==sequence)return
    if(error||!session){if(owner)forget();lock(error?.message||"");return}
    const result=await client.auth.getUser(session.access_token)
    if(!active||leaving.current||run!==sequence)return
    const u=result.data.user
    if(result.error||!u?.email_confirmed_at||!u.email||u.is_anonymous||u.id!==session.user.id||!session.expires_at||session.expires_at*1000<=Date.now()){
     lock("We couldn't verify your account. Confirm your email or sign in again.");return
    }
    if(owner&&owner!==u.id){forget();location.replace("/");return}
    owner=u.id
    if(sessionStorage.getItem("br.owner5")!==owner)sessionStorage.removeItem("br.recover3")
    sessionStorage.setItem("br.owner5",owner)
    const target=sessionStorage.getItem(intent)
    if(target!==null){select(Number(target));sessionStorage.removeItem(intent)}
    const name=u.user_metadata?.full_name
    set({id:u.id,email:u.email,name:typeof name==="string"&&name.trim()?name.trim():u.email.split("@")[0]})
    check(false);note("")
    clearTimeout(timer)
    timer=window.setTimeout(()=>{set(null);void verify()},session.expires_at*1000-Date.now()+50)
   }catch{if(active&&sequence===run)lock("Verification unavailable. Check your connection and try again.")}
  }
  const {data:{subscription}}=client.auth.onAuthStateChange((event,session)=>{
   if(event==="SIGNED_OUT"){sequence++;forget();lock(leaving.current?"Signing out…":"");show(true);if(owner&&!leaving.current)location.replace("/?account=1");return}
   if(owner&&session?.user.id!==owner)set(null)
   window.setTimeout(()=>{if(active)void verify()},0)
  })
  function refresh(){if(!document.hidden)void verify()}
  window.addEventListener("pagehide",conceal)
  window.addEventListener("pageshow",refresh)
  document.addEventListener("visibilitychange",refresh)
  return ()=>{active=false;window.removeEventListener("pagehide",conceal);subscription.unsubscribe();clearTimeout(timer);window.removeEventListener("pageshow",refresh);document.removeEventListener("visibilitychange",refresh)}
 },[])
 React.useLayoutEffect(()=>{
  if(!checking){
   document.documentElement.style.visibility=""
   document.documentElement.inert=false
  }
 },[user,checking,notice])
 async function signOut(){
  if(leaving.current)return
  leaving.current=true
  set(null);forget();show(true);note("Signing out…")
  try{const {error}=await client.auth.signOut({scope:"local"});if(error)throw error;location.replace("/?account=1")}
  catch{
   leaving.current=false
   note("Check your connection. Server sign-out could not be confirmed.")
  }
 }
 if(user&&!recovering)return <Suspense fallback={<p role="status">Opening workspace…</p>}><Workspace key={user.id} clientUser={user} signOut={signOut} entry={entry}/></Suspense>
 if(checking)return <div className="checking5" role="status">Checking sign-in…</div>
 return <><Intro enter={how=>{select(how===4?0:how);sessionStorage.setItem(intent,String(how===4?0:how));show(true)}}/>
 {open&&<Dialog close={()=>{show(false);sessionStorage.removeItem(intent)}} title="Workspace access">
 {location.protocol==="file:"?<><h2>Sign in online</h2><p>BriefReady needs a secure connection to verify your account.</p><a href="https://briefready-wcu5.onrender.com/?account=1">Open online workspace →</a></>:notice==="Signing out…"?<p role="status">{notice}</p>:<Login reset={!!user&&recovering} notice={notice}/>}
 </Dialog>}</>
}
function Login({reset,notice}:{reset:boolean,notice:string}){
 const [mode,change]=useState(reset?"Set password":"Sign in")
 const [busy,wait]=useState(false),[info,say]=useState("")
 const signup=mode==="Create account",forgot=mode==="Reset password"
 const back=location.origin+"/?account=1"
 async function submit(form:FormData|null){
  wait(true);say("")
  const email=String(form?.get("email")||"").trim(),password=String(form?.get("password")||"")
  try{
   const auth=client.auth
   const result=!form?await auth.signInWithOAuth({provider:"google",options:{redirectTo:back}}):
    reset?await auth.updateUser({password}):
    forgot?await auth.resetPasswordForEmail(email,{redirectTo:location.origin+"/?recover=1"}):
    signup?await auth.signUp({email,password,options:{emailRedirectTo:back,data:{full_name:String(form.get("name")).trim()}}}):
    await auth.signInWithPassword({email,password})
   if(result.error)throw result.error
   if(reset)location.replace("/")
   else if(forgot||signup)say("Check your email and open the link in this browser.")
  }catch(e){say(e instanceof Error?e.message:"Unable to connect. Try again.")}
  finally{wait(false)}
 }
 return <form key={mode} onSubmit={e=>{e.preventDefault();void submit(new FormData(e.currentTarget))}}>
 <small>BRIEFREADY · WORKSPACE</small><h2>{mode}</h2>
 {!reset&&!forgot&&<button type="button" disabled={busy} onClick={()=>submit(null)}>Continue with Google</button>}
 {signup&&<label>Full name<input name="name" autoComplete="name" required maxLength={80}/></label>}
 {!reset&&<label>Email<input type="email" name="email" autoComplete="email" required/></label>}
 {!forgot&&<label>Password<input type="password" name="password" minLength={signup||reset?10:1} autoComplete={signup||reset?"new-password":"current-password"} required/>{(signup||reset)&&"Use at least 10 characters."}</label>}
 <p role="status">{info||notice}</p>
 <button className="primary5" disabled={busy}>{busy?"Please wait…":mode}</button>
 {!reset&&["Sign in","Create account","Reset password"].filter(x=>x!==mode).map(x=><button key={x} type="button" disabled={busy} onClick={()=>{change(x);say("")}}>{x}</button>)}
 </form>
}

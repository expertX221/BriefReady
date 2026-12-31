import React,{useEffect,useState as state} from "react"
import {createClient} from "@supabase/supabase-js"
import {seal,unseal,b64,bytes,relay,api} from "./secure"
import {save} from "./io"
const url="https://yielqevmdlscovsnpdup.supabase.co",key="sb_publishable_xg3dEPzSrOtDdHHeHRO07w_9f7xWS-3"
const client=createClient(url,key,{auth:{persistSession:true,flowType:"pkce",detectSessionInUrl:true}})
const table=()=>client.from("br_projects")
const files=client.storage.from("br-files")
const back=location.origin+"/?account=1"
function check(r:any){if(r.error)throw r.error;return r.data}
const secret=(s:string)=>{if(s.length<12)throw Error("Use a vault passphrase of at least 12 characters.")}
export default function Cloud({p,restore,close,tab,alert,sessionChange}:any){
 const [user,U]=state<any>(),[mode,M]=state(location.search.includes("recover")?"Change password":"Sign in"),[google,G]=state(false)
 const [email,E]=state(""),[pass,P]=state(""),[unlock,K]=state(""),[busy,B]=state(false),[msg,N]=state("")
 const [rows,R]=state<any[]>([]),[logs,L]=state<any[]>([]),[docs,D]=state<any[]>([]),[versions,V]=state<any[]>([]),[q,Q]=state(""),[selected,S]=state<any>(),[auto,A]=state(false)
 const [mail,mailState]=state<boolean|null>(null)
 useEffect(()=>{
   if(tab!=="Cloud")return
   const inspect=()=>{
    fetch(url+"/auth/v1/settings",{headers:{apikey:key},cache:"no-store"}).then(r=>r.json()).then(s=>G(!!s.external?.google)).catch(()=>{})
    if(user)api("health").then(h=>mailState(!!h.mail)).catch(()=>mailState(null))
   }
   inspect();window.addEventListener("focus",inspect)
   return ()=>window.removeEventListener("focus",inspect)
 },[tab,user?.id])
 async function sendTest(){
   const auth=check(await client.auth.getSession()).session
   if(!auth||auth.user.id!==user.id)throw Error("Sign in again to send an email test.")
   const response=await fetch(relay+"/test-email",{method:"POST",headers:{Authorization:"Bearer "+auth.access_token},body:"{}",signal:AbortSignal.timeout(30000)})
   if(response.status===429)throw Error("Wait one minute before testing again.")
   if(response.status===503)throw Error("Email delivery is not configured on the relay.")
   if(response.status===502)throw Error("Delivery failed. Check the sender domain or try again after the service wakes up.")
   if(!response.ok||!(await response.json()).accepted)throw Error("Check your verified account and sign in again.")
   N("Resend accepted the test. Check your inbox and spam folder for BriefReady email test.")
 }
 const [connected,C]=state("Connecting"),[dirty,F]=state(false)
 const epoch=React.useRef(0),lock=React.useRef(false),latest=React.useRef(p);latest.current=p
 async function run(fn:()=>Promise<any>){
 if(lock.current)return;lock.current=true;B(true);N("")
 try{await fn()}catch(e:any){N(e.message||"Check your connection and vault passphrase.");A(false)}finally{B(false);lock.current=false}
 }
 useEffect(()=>{
 const {data}=client.auth.onAuthStateChange((event,session)=>{
 U(session?.user||null);sessionChange(session?.access_token||"")
 if(event==="PASSWORD_RECOVERY")M("Change password")
 if(event==="SIGNED_OUT"){epoch.current++;R([]);L([]);K("");S(null);A(false);V([]);D([]);M("Sign in")}
 })

 return ()=>data.subscription.unsubscribe()
 },[])
 async function refresh(password=unlock){
 const token=++epoch.current
 const raw=check(await table().select("*").order("updated_at",{ascending:false}))
 const projects=[]
 for(const row of raw){
 let project
 if(password)try{project=await unseal(row.body,password)}catch{}
 if(token!==epoch.current)return
 projects.push({...row,project})
 }
 if(token!==epoch.current)return
 R(projects);F(false)
 const events=check(await client.from("br_events").select("*").order("happened",{ascending:false}).limit(30))
 const list=check(await files.list(user.id,{limit:1000}))
 if(token===epoch.current){L(events);D(list)}
 }
 useEffect(()=>{
 if(!user)return
 run(()=>refresh())
 const channel=client.channel("projects-"+user.id).on("postgres_changes",{event:"*",schema:"public",table:"br_projects",filter:"owner_id=eq."+user.id},()=>{
 if(!lock.current){F(true);alert("Cloud projects changed. Refresh before editing.")}
 }).subscribe(s=>C(s==="SUBSCRIBED"?"Live updates":"Refresh manually"))
 return ()=>{void client.removeChannel(channel)}
 },[user?.id])
 useEffect(()=>{if(selected&&p.id!==selected.local){S(null);A(false);V([])}},[p.id])
 async function upload(prev:any){
 secret(unlock)
 if(!p.s.trim())throw Error("Analyse a request first.")
 if(prev&&prev.local!==p.id)throw Error("Select the matching project first.")
 const body=await seal({...p,session:undefined},unlock)
 const r=check(await (prev?table().update({body}).eq("id",prev.id).eq("version",prev.version):table().insert({body})).select().maybeSingle())
 if(!r)throw Error("Version conflict. Refresh and open the newer copy or save a separate project.")
 S({id:r.id,version:r.version,local:p.id});N("Encrypted version "+r.version+" saved.");V([]);await refresh()
 }
 useEffect(()=>{
 if(!auto||!selected||selected.local!==p.id)return
 const handle=setTimeout(()=>{if(!lock.current)run(()=>upload(selected));else A(false)},2500)
 return ()=>clearTimeout(handle)
 },[p,auto])
 async function open(row:any,h?:any){
 const value=h?await unseal(h.body,unlock):row.project
 if(!value||!confirm("Open this version in place of your current workspace?"))return
 if(!await restore(new File([JSON.stringify(value)],"cloud.json")))throw Error("Invalid project")
 A(false);S({id:row.id,version:row.version,local:value.id});close()
 }
 if(tab!=="Account"&&tab!=="Cloud")return null
 const auth=mode==="Change password"||!user
 return <div className="cloud4">
 <h2>{auth?mode:"Cloud workspace"}</h2>
 <p role="status">{busy?"Working…":msg}</p>
 {auth?<form onSubmit={e=>{e.preventDefault();run(async()=>{
 if(mode==="Sign in"){check(await client.auth.signInWithPassword({email,password:pass}));N("Signed in.")}
 if(mode==="Create account"){check(await client.auth.signUp({email,password:pass,options:{emailRedirectTo:back}}));N("Check your email for confirmation if required.")}
 if(mode==="Reset password"){check(await client.auth.resetPasswordForEmail(email,{redirectTo:location.origin+"/?recover=1"}));N("Check your email for a reset link.")}
 if(mode==="Change password"){check(await client.auth.updateUser({password:pass}));M("Sign in");N("Password changed.")}
 P("")
 })}}>
 <p>Cloud access is optional. Local projects stay on this device until you save a copy.</p>
 {mode!=="Change password"&&<label>Email<input type="email" autoComplete="email" required value={email} onChange={e=>E(e.target.value)}/></label>}
 {mode!=="Reset password"&&<label>Password<input type="password" minLength={mode==="Sign in"?1:10} required autoComplete={mode==="Sign in"?"current-password":"new-password"} value={pass} onChange={e=>P(e.target.value)}/></label>}
 <button className="primary" disabled={busy}>{mode}</button>
 {["Sign in","Create account","Reset password"].filter(x=>x!==mode).map(x=><button type="button" key={x} onClick={()=>{M(x);P("");N("")}}>{x}</button>)}
 {google&&<button type="button" onClick={()=>run(async()=>check(await client.auth.signInWithOAuth({provider:"google",options:{redirectTo:back}})))}>Continue with Google</button>}
 </form>:<>
 <div className="brControls"><strong>{user.email}</strong><small>{connected}</small>
 <button onClick={()=>M("Change password")}>Change password</button>
 <button onClick={()=>run(async()=>{check(await client.auth.signOut());N("Signed out. Clear the local workspace on shared devices.")})}>Sign out</button></div>
 <section className="panel4"><strong>Account checks</strong>
 <p>{user.app_metadata?.provider==="google"?"Google":"Email"} · {user.email_confirmed_at?"Email verified":"Verification pending"} · {mail===null?"Checking mail service":mail?"Sender configured":"Email delivery disabled"}</p>
 <button disabled={busy||mail!==true||!user.email_confirmed_at} onClick={()=>run(sendTest)}>Send test email</button>
 <small>Only sends to your verified account. No project data is included.</small></section>
 <p>Use a separate vault passphrase. We cannot recover it. Links and active review credentials stay local. Cloud backups include the source and retrieved responses.</p>
 <label>Vault passphrase<input type="password" autoComplete="off" value={unlock} onChange={e=>{K(e.target.value);A(false);R(rows.map(r=>({...r,project:null})));V([]);S(null);epoch.current++}}/></label>
 <div className="brControls"><button onClick={()=>run(()=>refresh())}>{dirty?"Refresh changes":"Unlock & refresh"}</button>
 <button disabled={busy||unlock.length<12} onClick={()=>run(()=>upload(null))}>Save new cloud project</button>
 {selected&&<><button onClick={()=>run(()=>upload(selected))}>Save version {selected.version+1}</button>
 <label><input type="checkbox" checked={auto} onChange={e=>A(e.target.checked)}/> Auto-backup changes in this session</label></>}</div>
 <label>Search unlocked projects, clients and decisions<input type="search" value={q} onChange={e=>Q(e.target.value)}/></label>
 {rows.filter(r=>!q||JSON.stringify(r.project||"").toLowerCase().includes(q.toLowerCase())).map(r=><section className="panel4" key={r.id}>
 <strong>{r.project?.name||"Locked project"} · v{r.version}</strong><p>{new Date(r.updated_at).toLocaleString()}</p>
 <button disabled={!r.project} onClick={()=>run(()=>open(r))}>Open</button>
 <button disabled={!r.project} onClick={()=>run(async()=>V(check(await client.from("br_history").select("*").eq("project",r.id).order("version",{ascending:false}))))}>Previous versions</button>
 <button onClick={()=>run(async()=>{if(!confirm("Delete this project and its version history?"))return;check(await table().delete().eq("id",r.id));if(selected?.id===r.id){S(null);A(false)}await refresh()})}>Delete project</button>
 {versions.filter(v=>v.project===r.id).map(v=><button key={v.version} onClick={()=>run(()=>open(r,v))}>Restore v{v.version}</button>)}
 </section>)}
 <details><summary>Private files · {docs.length}</summary>
 <label>Encrypt and upload a file up to 4 MB<input type="file" disabled={busy} onChange={e=>{const f=e.target.files?.[0];if(f)run(async()=>{secret(unlock);if(f.size>4000000)throw Error("File exceeds 4 MB");const body=await seal({name:f.name,data:b64(new Uint8Array(await f.arrayBuffer()))},unlock);check(await files.upload(user.id+"/"+Date.now()+".bin",new Blob([body],{type:"application/octet-stream"})));await refresh()})}}/></label>
 {docs.map(f=><p key={f.name}>{new Date(f.created_at).toLocaleString()} <button onClick={()=>run(async()=>{const data=check(await files.download(user.id+"/"+f.name));const v=await unseal(await data.text(),unlock);save(new Blob([bytes(v.data)]),v.name)})}>Decrypt & download</button><button onClick={()=>run(async()=>{if(confirm("Delete this encrypted file?")){check(await files.remove([user.id+"/"+f.name]));await refresh()}})}>Delete file</button></p>)}</details>
 <details><summary>Cloud activity</summary>{logs.map(l=><p key={l.id}>{new Date(l.happened).toLocaleString()} · {l.event} · {l.project.slice(0,8)}</p>)}</details>
 <details><summary>Delete account</summary><p>Remove your files and revoke active review links first. This permanently removes your cloud account, projects and versions. Local copies are separate.</p>
 <button disabled={!!docs.length} onClick={()=>run(async()=>{if(prompt("Type DELETE to permanently remove your cloud account.")!=="DELETE")return;check(await client.rpc("br_close_account"));await client.auth.signOut({scope:"local"});U(null);N("Cloud account removed.")})}>Permanently delete account</button></details>
 </>}
 </div>
}

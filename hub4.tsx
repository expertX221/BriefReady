import React,{useState as state,useEffect} from 'react'
import {store} from './archive'
import {seal,unseal,relay,api} from './secure'
import {analyze,score,review,answerFor,groups} from './engine'
import {word,save} from './io'
const Graph=React.lazy(()=>import("./graph4")),Cloud=React.lazy(()=>import("./cloud4")),Room=React.lazy(()=>import("./room4"))
export const tools4=["Portfolio","Cloud","Graph","Timeline","Decisions","Planning","Inbox","Live notes","Studio","Present","Settings","Health"]
const lanes=["Intake","Review","Awaiting client","Approved","Delivered"]
const stages=["Detected","Under review","Clarification requested","Client responded","Approved","Rejected","Locked","Change requested"]
const today=()=>new Date().toLocaleDateString("sv-SE")
function Board({p,update,restore,close,start}:any){
 const [key,K]=state(""),[list,L]=state<any[]>([]),[search,Q]=state(""),[note,N]=state(""),[busy,B]=state(false)
 async function load(add=false){
 if(key.length<12)return N("Enter at least 12 characters.")
 B(true)
 try{
 if(add)await store("put",{at:Date.now(),id:"board-"+crypto.randomUUID(),body:await seal(p,key)})
 const all=await store("list"), unlocked=[]
 for(const row of all)try{
 const project=await unseal(row.body,key)
 const result=score(review(project.s,analyze(project.s,project.type),project.over),project.answers,project.type)
 unlocked.push({...row,project,score:result.value})
 }catch{}
 L(unlocked);N(unlocked.length+" of "+all.length+" copies unlocked")
 }catch{N("Could not open device storage.")}finally{B(false)}
 }
 async function move(id:string,lane:string){
 const r=list.find(x=>x.id===id);if(!r||busy)return
 const project={...r.project,lane}
 B(true)
 try{
 const body=await seal(project,key)
 const latest=(await store("list")).find(x=>x.id===id)
 if(latest?.body!==r.body)return N("Copy changed. Unlock again to refresh.")
 const at=Date.now();await store("put",{id,body,at});L(list.map(x=>x===r?{...x,body,at,project}:x))
 if(p.id===project.id)update({lane})
 }catch{N("Could not update stage.")}finally{B(false)}
 }
 const rows=list.filter(x=>[x.project.name,x.project.client,x.project.s,...Object.values(x.project.answers)].join(" ").toLowerCase().includes(search.toLowerCase()))
 return <><h2>My projects</h2><p>Organise encrypted device snapshots by stage. Moving a card only updates planning status. Open Cloud for cross-device backups.</p>
 <div className="grid4"><label>Client or organisation<input value={p.client||""} onChange={e=>update({client:e.target.value})}/></label><label>Device passphrase<input type="password" autoComplete="off" value={key} onChange={e=>{K(e.target.value);L([])}} disabled={busy}/></label></div>
 <button disabled={busy} onClick={()=>load()}>Unlock portfolio</button>
 <button disabled={busy||!p.s.trim()} onClick={()=>load(true)}>Save current snapshot</button>
 <button onClick={()=>{close();start()}}>New project</button><p role="status">{busy?"Unlocking…":note}</p>
 <label>Find a project, client, phrase or decision<input type="search" value={search} onChange={e=>Q(e.target.value)}/></label>
 <div className="lanes4">{lanes.map(lane=>{
 const subset=rows.filter(x=>(x.project.lane||lanes[0])===lane)
 return <section key={lane} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();void move(e.dataTransfer.getData("text/plain"),lane)}}><strong>{lane} · {subset.length}</strong>
 {!subset.length&&<p>Drop a project here</p>}
 {subset.map(r=><div className="panel4" draggable={!r.id.startsWith("auto-")} onDragStart={e=>e.dataTransfer.setData("text/plain",r.id)} key={r.id}>
 <strong>{r.project.name}</strong><p>{r.project.client} · {r.score}% ready</p>
 <progress value={r.score} max={100}/><small>{new Date(r.at).toLocaleString()}</small>
 <select aria-label={"Stage of "+r.project.name} disabled={busy||r.id.startsWith("auto-")} value={lane} onChange={e=>move(r.id,e.target.value)}>{lanes.map(x=><option key={x}>{x}</option>)}</select>
 <button onClick={async()=>{if(confirm("Replace the active workspace with this snapshot?")&&await restore(new File([JSON.stringify(r.project)],"copy.json"),true))close()}}>Open project</button>
 </div>)}</section>})}</div></>
}
export function Hub({tab,setTab,p,a,open,update,restore,start,resolve,go,brief,qs,estimate,checklist,share,auto}:any){
 const [init,I]=state(false),[token,T]=state(""),[notice,N]=state(""),[unread,U]=state(0),[health,H]=state(""),[label,Name]=state(""),[date,DateSet]=state(""),[dep,D]=state(""),[extra,X]=state(""),[doc,Doc]=state("Brief"),[note,Note]=state(""),[edit,E]=state(""),[email,Notify]=state(false)
 const close=()=>setTab("")
 const ref=React.useRef<HTMLDialogElement>(null)
 const session=p.session,plan:any[]=p.plan||[],due=plan.filter(m=>!m.done&&m.date<=new Date(Date.now()+7*86400000).toLocaleDateString("sv-SE"))
 useEffect(()=>{if(tab&&!ref.current?.open)ref.current?.showModal();if(!tab)ref.current?.close();if(tab==="Cloud")I(true)},[tab])
 useEffect(()=>{if(tab==="Present"&&ref.current)ref.current.scrollTop=0},[tab])
 useEffect(()=>{
 if(!session){U(0);return}
 let live=true
 async function check(){
 if(document.hidden||Date.now()>session.until)return
 try{const {replies}=await api(session.id,undefined,session.owner)
 if(!live)return
 const next=replies.filter((v:any)=>!(p.responses||[]).some((r:any)=>v.at===r.at))
 U(next.length)
 if(next.length&&email&&token){
 const result=await fetch(relay+"/notify",{method:"POST",headers:{Authorization:"Bearer "+token},body:JSON.stringify({review:session.id,at:next.at(-1).at})})
 if(!result.ok){Notify(false);N("Email delivery unavailable. In-app updates remain on.")}
 }
 }catch{if(live)N("Review service unavailable or expired. Open Share to retry.")}
 }
 const timer=setInterval(check,25000);void check()
 return ()=>{live=false;clearInterval(timer)}
 },[session,p.responses,email,token])
 const covered=a.filter((x:any)=>x.q).map((x:any)=>[x.start,x.end]).sort((x:number[],y:number[])=>x[0]-y[0])
 let end=0,total=0
 for(const [s,e] of covered){total+=Math.max(0,e-Math.max(end,s));end=Math.max(e,end)}
 const profile=p.profile||{}
 const output:Record<string,string>={Brief:brief,Questions:qs,Estimate:estimate,Handover:checklist,Milestones:plan.map(m=>m.date+" · "+m.title).join("\n"),"Meeting notes":p.notes||"","Approval record":(p.responses||[]).map((r:any)=>r.name+" · "+new Date(r.at).toLocaleString()+"\n"+r.rows.map((v:any,i:number)=>r.lines[i]+" — "+v.decision+" "+v.comment).join("\n")).join("\n")}
 const body=(p.brand||"BriefReady")+"  /  "+p.name+"\n"+doc+"\n\n"+(output[doc]||"No records yet")
 const cards=tools4.map(x=><button key={x} aria-pressed={tab===x} onClick={()=>setTab(x)}>{x}</button>)
 return <>
 <div className="brControls hubLaunch"><button className="hubPrimary" onClick={()=>setTab("Portfolio")}>Projects & tools</button><button onClick={()=>setTab("Cloud")}>{token?"Cloud workspace":"Cloud sign in"}</button><button onClick={()=>setTab("Inbox")}>Inbox · {unread+due.length+(notice?1:0)}</button><button onClick={()=>setTab("Graph")}>Dependency graph</button></div>
 {(!!tab||init)&&<dialog ref={ref} onCancel={close} className="hub4" aria-label="Project centre">
 <div className="top4"><strong>BriefReady 4.0 / {p.name}</strong><button onClick={close}>Close centre ×</button></div>
 {tab!=="Present"&&<div className="brControls">{cards}</div>}
 <React.Suspense fallback={<p>Loading tools…</p>}>
 {location.protocol==="file:"&&["Cloud","Live notes"].includes(tab)&&
 <section className="panel4">
 <h2>{tab==="Cloud"?"Sign in online":"Collaborate online"}</h2>
 <p>This tool needs a secure web address. The online workspace opens in a new tab. Your current project stays here unless you export it and load it there.</p>
 <a className="primary" target="_blank" rel="noopener noreferrer" href={"https://briefready-wcu5.onrender.com/"+(tab==="Cloud"?"?account=1":"?notes=1")}>Open online workspace ↗</a>
 </section>}
 {location.protocol!=="file:"&&(init||tab==="Cloud")&&<Cloud tab={tab} p={p} restore={restore} alert={N} sessionChange={T} close={close}/>}
 {tab==="Portfolio"&&<Board {...{p,update,restore,start}} close={()=>{auto.stop();close()}}/>}
 {tab==="Graph"&&<Graph {...{p,a,update}} resolve={(k:string)=>{close();resolve(k)}}/>}
 {tab==="Timeline"&&<><h2>Milestones</h2><p>Planning dates stay separate from the original request.</p>
 <div className="grid4"><label>Milestone<input value={label} onChange={e=>Name(e.target.value)}/></label>
 <label>Target date<input type="date" value={date} onChange={e=>DateSet(e.target.value)}/></label>
 <label>Depends on<select value={dep} onChange={e=>D(e.target.value)}><option value="">None</option>{plan.map(m=><option key={m.id} value={m.id}>{m.title}</option>)}</select></label></div>
 <button disabled={!label.trim()||!date} onClick={()=>{update({plan:[...plan,{title:label,date,dep,id:crypto.randomUUID(),done:false}]});Name("");D("")}}>Add milestone</button>
 {[...plan].sort((x,y)=>x.date.localeCompare(y.date)).map(m=>{
 const parent=plan.find(y=>y.id===m.dep)
 return <section key={m.id} className="panel4"><strong>{m.title}</strong> · {m.done?"Complete":m.date<today()?"Overdue":"Planned"}
 <p>{parent&&("After "+parent.title+(m.date<parent.date?" · Schedule conflict":parent.done?"":" · Waiting"))}</p>
 <input aria-label={"Reschedule "+m.title} type="date" value={m.date} onChange={e=>e.target.value&&update({plan:plan.map(y=>y===m?{...y,date:e.target.value}:y)})}/>
 <button disabled={!m.done&&parent&&!parent.done} onClick={()=>update({plan:plan.map(y=>y===m?{...y,done:!m.done}:y)})}>{m.done?"Reopen":"Complete"}</button>
 <button onClick={()=>update({plan:plan.filter(y=>y!==m).map(y=>y.dep===m.id?{...y,dep:""}:y)})}>Remove</button></section>})}</>}
 {tab==="Decisions"&&<><h2>Decision register</h2><p>{Math.round(total*100/(p.s.length||1))}% of source characters fall within a detected quote. This measures text coverage only. Workflow labels never approve evidence.</p>
 {a.map((x:any)=><section className="panel4" key={x.key}><strong>{x.k} · {x.status} · {x.key}</strong><p>{x.q||x.reason}</p><p>{answerFor(p.answers,x)}</p>
 <select aria-label={"Stage for "+x.key} value={p.stages?.[x.key]||stages[0]} onChange={e=>update({stages:{...p.stages,[x.key]:e.target.value},audit:[new Date().toISOString()+" · "+x.key+" · "+e.target.value,...p.audit]})}>{stages.map(s=><option key={s}>{s}</option>)}</select>
 {x.k!=="Context"&&<button onClick={()=>{close();resolve(x.k+" · "+x.key)}}>Clarify</button>}</section>)}</>}
 {tab==="Planning"&&<><h2>Scope simulator</h2><label>Proposed changes<textarea value={edit} onChange={e=>E(e.target.value)}/></label>
 <label>Additional hours<input type="number" min="0" value={extra} onChange={e=>X(e.target.value)}/></label>
 <p>{extra&&+extra>=0&&p.rate>0?p.currency+(+extra*p.rate).toFixed(2)+" additional cost":"Enter your rate under Estimate and supply hours."} {extra&&+extra>=0&&p.capacity>0?Math.ceil(+extra/p.capacity)+" extra working days":"Set daily capacity to calculate time."}</p>
 {edit.trim()&&analyze(edit,p.type).filter(x=>x.q).map(x=><p key={x.key}>Proposed · {x.k} · {x.q} · {x.status}</p>)}<button onClick={()=>{close();go(5)}}>Edit estimate</button></>}
 {tab==="Inbox"&&<><h2>Notifications</h2><p>{notice||"No system alerts"}</p><button onClick={()=>N("")}>Dismiss</button>
 <p>{unread} uncollected replies · {open.length} unresolved categories</p>
 {session&&<p>{session.until<Date.now()?"Expired":"Pending review until "+new Date(session.until).toLocaleString()}</p>}
 <button onClick={()=>{close();share()}}>Review responses</button>
 {token&&<label><input type="checkbox" checked={email} onChange={e=>Notify(e.target.checked)}/> Email my account on new replies while this workspace is open</label>}
 <h3>Due within seven days or overdue</h3>{due.map(m=><button key={m.id} onClick={()=>setTab("Timeline")}>{m.date} · {m.title}</button>)}</>}
 {location.protocol!=="file:"&&tab==="Live notes"&&<Room/>}
 {tab==="Studio"&&<><h2>Document studio</h2><label>Document<select value={doc} onChange={e=>Doc(e.target.value)}>{Object.keys(output).map(x=><option key={x}>{x}</option>)}</select></label>
 <pre>{body}</pre><button onClick={()=>word(body).catch(()=>Note("Export failed"))}>Export Word</button><button onClick={()=>save(body,doc+".txt")}>Save text</button><button onClick={()=>setTab("Present")}>Present document</button><p>{note}</p></>}
 {tab==="Present"&&<><button onClick={()=>ref.current?.requestFullscreen().catch(()=>Note("Fullscreen unavailable"))}>Fullscreen</button><pre className="slide4">{body}</pre><button onClick={()=>setTab("Studio")}>Choose document</button></>}
 {tab==="Settings"&&<><h2>Project identity</h2><label>Business name<input value={p.brand} onChange={e=>update({brand:e.target.value})}/></label>
 <label>Accent colour<input type="color" value={profile.accent||"#16867a"} onChange={e=>update({profile:{...profile,accent:e.target.value}})}/></label>
 <label>Profile photo (PNG or JPEG, under 150 KB)<input type="file" accept="image/png,image/jpeg" onChange={e=>{const f=e.target.files?.[0];if(!f)return;if(f.size>150000||!["image/png","image/jpeg"].includes(f.type))return alert("Choose a PNG or JPEG under 150 KB.");const r=new FileReader();r.onload=()=>update({profile:{...profile,photo:r.result}});r.readAsDataURL(f)}}/></label><button onClick={()=>update({profile:{}})}>Reset appearance</button></>}
 {tab==="Health"&&<><h2>Service health</h2><p>Workspace 4.0 · {navigator.onLine?"Online":"Offline"}</p><button onClick={async()=>{H("Checking…");try{const r=await api("health");H("Relay online · "+r.storage+" · "+(r.databaseReady?"Database reachable":"Database unverified")+" · Email "+(r.mail?"configured":"disabled"))}catch{H("Relay unavailable. Retry after it wakes.")}}}>Check services</button><p>{health}</p><small>Session diagnostics</small><pre>{(window as any).brErrors?.join("\n")||"No errors recorded"}</pre></>}
 </React.Suspense>
 </dialog>}
 </>
}

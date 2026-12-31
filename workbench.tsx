import React,{useState} from "react";
import { Network, Folders, MessagesSquare } from "lucide-react";
import { type Finding, answerFor, questions, groups } from "./engine";

export function Workbench({p,a,auto,projects,clarify,locate,update,append}:any){
 const findings:Finding[]=a;
 const cats=groups(findings).filter(k=>k!=="Context");
 const [panel,toggle]=useState(""),[focus,choose]=useState(""),[filter,search]=useState(""),[message,write]=useState(""),[dep,select]=useState("");
 const selected=cats.includes(focus)?focus:cats[0];
 const items=(k:string)=>findings.filter(x=>x.k===k);
 const open=(k:string)=>items(k).filter(x=>x.status!=="Confirmed"&&!answerFor(p.answers,x));
 const links:string[]=p.links||[];
 const waiting=(k:string)=>cats.filter(x=>links.includes(k+"|"+x));
 const visible=cats.filter(k=>items(k).some(x=>(x.k+" "+x.q).toLowerCase().includes(filter.toLowerCase())));
 const unclassified=Array.from((p.s as string).matchAll(/[^.!?\n]+[.!?]?/g)).filter(m=>m[0].trim()&&!findings.some(x=>x.start>=m.index!&&x.start<m.index!+m[0].length));
 function reaches(k:string,seen=new Set<string>()):boolean{
   if(k===selected)return true;
   if(seen.has(k))return false;
   seen.add(k);return waiting(k).some(x=>reaches(x,seen));
 }
 const options=cats.filter(k=>!reaches(k)&&!waiting(selected).includes(k));
 return <section className="brWorkbench" aria-label="Project tools">
 <div className="brControls">
 <button onClick={projects}><Folders/>My projects</button>
 <button aria-expanded={panel==="map"} onClick={()=>toggle(panel==="map"?"":"map")}><Network/>Requirement map</button>
 <button aria-expanded={panel==="msg"} onClick={()=>toggle(panel==="msg"?"":"msg")}><MessagesSquare/>Add follow-up</button>
 <small role="status">{auto.active?auto.status:""} {p.session && (Number(p.session.until)>Date.now()?" · Review until "+new Date(p.session.until).toLocaleString():" · Review expired")}</small>
 </div>
 {panel==="msg"&&<div className="brInset">
 <label>Next client message<textarea value={message} placeholder="Paste the update exactly as received…" onChange={e=>write(e.target.value)} /></label>
 <p>Compare the combined request with your last version in History. Both messages stay visible. Conflicting values need your review.</p>
 <button disabled={!message.trim()} onClick={()=>append(message)}>Analyse update</button>
 </div>}
 {panel==="map"&&selected&&<div className="brInset">
 <label>Search requirements<input type="search" value={filter} onChange={e=>{search(e.target.value);const hit=findings.find(x=>x.k!=="Context"&&(x.k+" "+x.q).toLowerCase().includes(e.target.value.toLowerCase()));if(hit)choose(hit.k)}}/></label>
 <div className="brMap">
 <div className="brBranch">{!visible.length&&<p>No matches</p>}{visible.map(k=><button key={k} aria-pressed={selected===k} onClick={()=>{choose(k);select("")}}>{k}<small>{open(k).some(x=>x.status==="Conflict")?"Conflict · ":""}{open(k).length?open(k).length+" open":"Reviewed"}</small></button>)}</div>
 <div><h3>{selected}</h3><p>{questions[selected]}</p>
 {items(selected).map(x=><div className="brNode" key={x.key}>
 <strong>{answerFor(p.answers,x)?"Answered":x.status} · {x.key}</strong>
 {x.q&&<button onClick={()=>locate(x)}>“{x.q}” ↗</button>}
 <p>{x.reason}</p>
 {answerFor(p.answers,x)&&<p>Follow-up · {answerFor(p.answers,x)}</p>}
 <button onClick={()=>clarify(x)}>{answerFor(p.answers,x)?"Edit decision":"Clarify this item"}</button>
 </div>)}
 <h4>Planning dependencies</h4><small>Only links you add appear here. These do not change readiness or the brief.</small>
 {waiting(selected).map(k=><div key={k} className="brControls"><button onClick={()=>choose(k)}>{selected} → {k} · {open(k).length?"Waiting":"Reviewed"}</button><button aria-label={"Remove link to "+k} onClick={()=>update({links:links.filter(l=>l!==selected+"|"+k)})}>Remove</button></div>)}
 <label>{selected} depends on<select value={options.includes(dep)?dep:""} onChange={e=>select(e.target.value)}><option value="">Select a requirement</option>{options.map(k=><option key={k}>{k}</option>)}</select></label>
 <button disabled={!options.includes(dep)} onClick={()=>{update({links:[...links,selected+"|"+dep]});select("")}}>Add dependency</button>
 </div></div>
 <details><summary>Passages without a detected finding · {unclassified.length}</summary><small>Sentence-level check. Review these passages manually.</small>{unclassified.map(m=><p key={m.index}>{m[0]}</p>)}</details>
 </div>}
 </section>
}

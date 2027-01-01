import React from "react"
import * as Y from "yjs"
import {createClient} from "@supabase/supabase-js"
import {random,seal,unseal,bytes,b64} from "./secure"
const address="https://yielqevmdlscovsnpdup.supabase.co"
export default function Room(){
 const [room,set]=React.useState(()=>location.hash.startsWith("#notes=")?location.hash.slice(7):"")
 const [value,V]=React.useState(""),[status,S]=React.useState(""),[connected,C]=React.useState(false)
 const doc=React.useRef<Y.Doc|null>(null)
 React.useEffect(()=>{
 if(!room)return
 const [id,key]=room.split(".")
 if(!/^[a-f0-9-]{36}$/.test(id)||!key){S("Invalid room link");return}
 const client=createClient(address,"sb_publishable_xg3dEPzSrOtDdHHeHRO07w_9f7xWS-3",{auth:{persistSession:false,detectSessionInUrl:false,autoRefreshToken:false}})
 const d=new Y.Doc();doc.current=d;const text=d.getText("notes")
 let live=true,timer=0
 const ch=client.channel("notes-"+id)
 async function send(){
 try{const body=await seal(b64(Y.encodeStateAsUpdate(d)),key);if(live)await ch.send({type:"broadcast",event:"update",payload:{body}})}catch{S("Connection interrupted")}
 }
 d.on("update",(_,origin)=>{V(text.toString());if(origin!=="remote"){clearTimeout(timer);timer=window.setTimeout(send,500)}})
 ch.on("broadcast",{event:"update"},async({payload})=>{
 try{if(live&&typeof payload?.body==="string"&&payload.body.length<500000)Y.applyUpdate(d,bytes(await unseal(payload.body,key)),"remote")}catch{S("Ignored invalid update")}
 }).on("broadcast",{event:"hello"},()=>void send()).subscribe(s=>{
 if(!live)return;C(s==="SUBSCRIBED");S(s==="SUBSCRIBED"?"Connected":"Reconnecting…")
 if(s==="SUBSCRIBED"){void ch.send({type:"broadcast",event:"hello",payload:{}});void send()}
 })
 return ()=>{live=false;clearTimeout(timer);d.destroy();doc.current=null;void client.removeChannel(ch)}
 },[room])
 return <><h2>Live notes</h2><p>Anyone with this link can co-edit. Keep this panel open. Notes are encrypted, temporary and excluded from the brief. Copy before leaving.</p>
 {!room?<button onClick={()=>set(crypto.randomUUID()+"."+random())}>Start collaboration</button>:<>
 <label>Private room link<input readOnly onFocus={e=>e.target.select()} value={location.origin+"/#notes="+room}/></label>
 <p>{status}</p><textarea aria-label="Live shared notes" rows={9} disabled={!connected} maxLength={12000} value={value} onChange={e=>{
 const v=e.target.value,d=doc.current;if(!d)return;
 const t=d.getText("notes"),old=t.toString();let start=0,end=0;
 while(start<Math.min(v.length,old.length)&&v[start]===old[start])start++;
 while(end<Math.min(v.length,old.length)-start&&v[v.length-1-end]===old[old.length-1-end])end++;
 d.transact(()=>{t.delete(start,old.length-start-end);t.insert(start,v.slice(start,v.length-end))})
 }}/>
 <button onClick={()=>{set("");V("");C(false);if(location.hash.startsWith("#notes="))history.replaceState(null,"","/")}}>Leave room</button></>}
 </>
}

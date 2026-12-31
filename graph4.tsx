import React from 'react'
import {ReactFlow,Background,Controls,useNodesState,Node} from '@xyflow/react'
import {answerFor,groups,Finding} from './engine'
export default function Graph({p,a,update,resolve}:any){
 const [filter,F]=React.useState(""),[open,O]=React.useState(false)
 const cats=groups(a).filter(k=>k!=="Context")
 const build=()=>cats.map((k,i)=>{
 const rows=a.filter((x:Finding)=>x.k===k&&!answerFor(p.answers,x)&&x.status!=="Confirmed")
 const color=rows.some((x:Finding)=>x.status==="Conflict")?"#a12d45":rows.length?"#864900":"#126655"
 return {id:k,position:p.positions?.[k]||{x:(i%3)*240,y:Math.floor(i/3)*135},data:{label:k+" · "+(rows.length?rows.length+" open":"Ready"),pending:!!rows.length},style:{background:color,color:"white",borderRadius:12,width:185,fontWeight:650,padding:17}}
 })
 const [nodes,set,change]=useNodesState<Node>(build())
 React.useEffect(()=>set(build()),[a,p.answers,p.positions])
 const visible=nodes.filter(n=>(!open||n.data.pending)&&n.id.toLowerCase().includes(filter.toLowerCase()))
 const edges=(p.links||[]).map((id:string)=>{const [target,source]=id.split("|");return{id,target,source,style:{stroke:"#14a390",strokeWidth:3},label:"requires",animated:!matchMedia("(prefers-reduced-motion:reduce)").matches}}).filter((e:any)=>[e.source,e.target].every(k=>visible.some(n=>n.id===k)))
 return <><h2>Dependency graph</h2><p>Drag nodes to arrange. Connect a prerequisite’s bottom handle to the dependent item’s top handle. Select a node to clarify, or double-click a line to remove it.</p>
 <label>Filter nodes<input value={filter} onChange={e=>F(e.target.value)}/></label>
 <label><input type="checkbox" checked={open} onChange={e=>O(e.target.checked)}/> Open only</label>
 <div className="graph4"><ReactFlow nodes={visible} edges={edges} fitView minZoom={.15} deleteKeyCode={null} onNodeClick={(_,n)=>resolve(n.id)} onNodesChange={change}
 onNodeDragStop={(_,n)=>update({positions:{...p.positions,[n.id]:n.position}})}
 onEdgeDoubleClick={(_,e)=>update({links:p.links.filter((s:string)=>s!==e.id)})}
 onConnect={({source,target})=>{
 const seen=new Set<string>()
 function reaches(k:string):boolean{if(k===target)return true;if(seen.has(k))return false;seen.add(k);return (p.links||[]).some((s:string)=>s.startsWith(k+"|")&&reaches(s.split("|")[1]))}
 const id=target+"|"+source
 if(reaches(source)||p.links.includes(id))return alert("Choose a new connection without a cycle.")
 update({links:[...p.links,id]})
 }}><Background/><Controls/></ReactFlow></div></>
}

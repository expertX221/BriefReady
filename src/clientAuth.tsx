import React from "react"
const answers=[
 ["How do I get started?","Sign in with Google or create an account and confirm your email. Select New request to paste a message or Explore demo to review a sample."],
 ["Why is sign-in required?","BriefReady verifies your account online before opening the workspace. A device vault passphrase protects local snapshots separately."],
 ["How do I check the analysis?","Compare each finding with its source quote. Check conflicts, exclusions and unknown wording before accepting any requirement."],
 ["How do I clarify a gap?","Edit a suggested question, record the client’s answer or share selected questions for review. Suggestions alone do not confirm a decision."],
 ["Can I export a brief?","Review the document before exporting it. Use Word for editing, Markdown for project tools or Print to save a PDF."],
 ["Where is my data stored?","Analysis runs locally. Account verification contacts Supabase. Cloud saves, collaboration, shared reviews and email use online services. Sign out and clear local data on shared devices."]
]
export function Help(){
 const [q,set]=React.useState("")
 const matches=answers.filter(a=>a.join(" ").toLowerCase().includes(q.trim().toLowerCase()))
 return <section id="faqs"><h2>Frequently asked questions</h2><input type="search" placeholder="Search help" aria-label="Search help" value={q} onChange={e=>set(e.target.value)}/>
 {matches.map(([title,body])=><details key={title}><summary>{title}</summary><p>{body}</p></details>)}{!matches.length&&<p role="status">No matching questions. Try “export” or “sign in”.</p>}</section>
}
export function Dialog({close,title,children}:{close:()=>void,title:string,children:React.ReactNode}){
 const ref=React.useRef<HTMLDialogElement>(null)
 React.useEffect(()=>{const el=ref.current!;el.showModal();return ()=>el.close()},[])
 return <dialog ref={ref} aria-label={title} className="dialog5" onCancel={close}><button className="x5" aria-label="Close" onClick={close}>×</button>{children}</dialog>
}
export function FaqModal({onClose}:{onClose:()=>void}){return <Dialog title="Help" close={onClose}><Help/></Dialog>}

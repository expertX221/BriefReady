const {chromium}=require("playwright-core"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const live=process.argv.includes("--live");
const server=require("node:http").createServer((req,res)=>{
 const route=new URL(req.url,"http://localhost").pathname;
 if(!/^\/(assets\/[\w.-]+|manifest.webmanifest|icon.svg|sw.js)?$/.test(route)){res.writeHead(404).end();return}
 const f="qa-results/site"+(route==="/"?"/index.html":route);
 if(!fs.existsSync(f)){res.writeHead(404).end();return}
 res.setHeader("Content-Type",({".js":"application/javascript",".html":"text/html",".webmanifest":"application/manifest+json",".svg":"image/svg+xml"})[path.extname(f)]||"text/plain");
 fs.createReadStream(f).pipe(res)
});
(async()=>{
 if(!live)await new Promise(ok=>server.listen(0,"127.0.0.1",ok))
 const url=live?"https://briefready-wcu5.onrender.com/":"http://127.0.0.1:"+server.address().port+"/"
 const b=await chromium.launch({channel:"chrome"})
 try{
 for(const width of [390,1440]){
 const p=await b.newPage({viewport:{width,height:900},reducedMotion:"reduce"})
 await p.addInitScript(()=>sessionStorage.setItem("br.tour.24","done"))
 const errors=[],req=[]
 p.on("pageerror",e=>errors.push(e.message.slice(0,180)))
 p.on("console",m=>{if(m.type()==="error")console.log(m.text().slice(0,150))})
 p.on("response",r=>{if(r.status()>=400)console.log(r.status(),new URL(r.url()).pathname)});p.on("request",r=>req.push(r.url()))
 p.setDefaultTimeout(20000)
 const click=(name,loc=p)=>loc.getByRole("button",{name,exact:true}).first().click()
 await p.goto(url+"#empty",{timeout:90000})
 assert.match(await p.title(),/5\.0/)
 await p.fill(".input","Build a website. Budget INR 75000. Launch by 12 March 2030.")
 await click("Analyse request")
 const hub=p.locator(".hub4")
 await click("Projects & tools")
 await hub.getByLabel("Device passphrase").fill("demo-for-tests-only")
 await click("Save current snapshot",hub)
 await hub.getByText("Open project",{exact:true}).first().waitFor()
 await hub.locator(".lanes4 select").first().selectOption("Review")
 await hub.locator(".lanes4 section").nth(1).getByText("Open project").waitFor()
 await click("Graph",hub)
 await p.waitForSelector(".react-flow__node")
 await click("Timeline",hub)
 await hub.getByLabel("Milestone",{exact:true}).fill("Beta")
 await hub.getByLabel("Target date").fill("2030-01-01")
 await click("Add milestone",hub)
 await hub.locator("strong").filter({hasText:"Beta"}).waitFor()
 for(const name of ["Decisions","Planning","Studio","Inbox","Settings","Health","Present"]){
 await click(name,hub)
 assert(await hub.evaluate(n=>n.scrollWidth<=n.clientWidth+2),name+" overflow")
 }
 await click("Close centre ×",hub)
 assert(!req.some(s=>s.includes("supabase.co")||s.endsWith(".txt")), "unexpected cloud or heavy assets")
 await click("Cloud workspace")
 await hub.getByLabel("Email",{exact:true}).waitFor()
 await click("Create account",hub);await click("Reset password",hub)
 await click("Close centre ×",hub)
 assert.deepEqual(errors,[])
 console.log(width,"portfolio, graph, planning, documents, privacy and auth UI passed")
 await p.close()
 }
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(e.stack.slice(0,600));process.exitCode=1;server.close()})

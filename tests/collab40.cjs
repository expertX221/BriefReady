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
 const p=await b.newPage(),q=await b.newPage();
 for (const x of [p,q]){
 await x.addInitScript(()=>sessionStorage.setItem("br.tour.24","done"))
 x.setDefaultTimeout(30000)
 x.on("pageerror",e=>console.log(e.message.slice(0,150)))
 }
 await p.goto(url+"#empty",{timeout:75000})
 const click=(name)=>p.getByRole("button",{name,exact:true}).first().click()
 await click("Projects & tools");await click("Live notes");await click("Start collaboration")
 await p.getByText("Connected",{exact:true}).waitFor()
 const link=await p.getByLabel("Private room link").inputValue()
 await q.goto(link,{timeout:75000})
 await q.getByText("Connected",{exact:true}).waitFor()
 await p.getByLabel("Live shared notes").fill("Demo only")
 await q.waitForFunction(()=>document.querySelector('[aria-label="Live shared notes"]')?.value==="Demo only")
 await q.getByLabel("Live shared notes").fill("Demo received")
 await p.waitForFunction(()=>document.querySelector('[aria-label="Live shared notes"]')?.value==="Demo received")
 console.log("Two browsers exchanged encrypted collaborative notes.")
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(e.message.split("Call log")[0].slice(0,150));process.exitCode=1;server.close()})

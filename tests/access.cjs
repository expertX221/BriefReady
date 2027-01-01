const {chromium}=require("playwright-core"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const live=process.argv.includes("--live");
const server=require("node:http").createServer((req,res)=>{
 const route=new URL(req.url,"http://localhost").pathname;
 if(!/^\/(assets\/[\w.-]+|manifest.webmanifest|icon.svg|sw.js)?$/.test(route)){res.writeHead(404).end();return}
 const f="public"+(route==="/"?"/index.html":route);
 if(!fs.existsSync(f)){res.writeHead(404).end();return}
 res.setHeader("Content-Type",({".js":"application/javascript",".html":"text/html",".webmanifest":"application/manifest+json",".svg":"image/svg+xml"})[path.extname(f)]||"text/plain");
 fs.createReadStream(f).pipe(res)
});
(async()=>{
 if(!live)await new Promise(ok=>server.listen(0,"127.0.0.1",ok))
 const url=live?"https://briefready-wcu5.onrender.com/":"http://127.0.0.1:"+server.address().port+"/"
 const b=await chromium.launch({channel:"chrome"})
 try{
 const errors=[]
 if(!live&&fs.existsSync("index.html")){
 const file=await b.newPage()
 await file.goto(require("url").pathToFileURL(path.resolve("index.html")).href+"#empty")
 await file.getByRole("link",{name:/Open online workspace/}).waitFor()
 assert.equal(await file.locator(".app").count(),0)
 await file.close()
 }
 for(const width of [320,390,1440]){
 const context=await b.newContext({viewport:{width,height:870},reducedMotion:"reduce"})
 const page=await context.newPage()
 page.setDefaultTimeout(12000)
 page.on("pageerror",e=>errors.push(e.message))
 await page.addInitScript(()=>{
  localStorage.setItem("briefready_client_session",JSON.stringify({name:"Old",email:"old@example.invalid"}))
  sessionStorage.setItem("br.tour.24","done")
 })
 const blocked=async()=>{
  await page.locator("dialog[open]").waitFor()
  assert.equal(await page.locator(".app,.dashboard,.input").count(),0)
 }
 async function fit(stage){
  const size=await page.evaluate(()=>document.documentElement.scrollWidth)
  if(!live)await page.screenshot({path:"qa-results/"+stage+width+".png"})
  console.log(stage,width,size)
  assert(size<=width+1)
 }
 await page.goto(url,{timeout:100000})
 await page.locator(".login4").first().waitFor()
 await fit("home")
 assert(await page.locator(".login4").first().evaluate(el=>el.getBoundingClientRect().right<=innerWidth))
 await page.getByRole("button",{name:"Explore demo"}).first().click()
 await blocked()
 await fit("login")
 const dialog=page.locator("dialog")
 await dialog.getByText("Create account",{exact:true}).click()
 await dialog.locator("input[name=name]").waitFor()
 await dialog.getByText("Reset password",{exact:true}).click()
 assert.equal(await dialog.locator("input[type=password]").count(),0)
 await page.keyboard.press("Escape")
 await page.getByPlaceholder("Search help").fill("export")
 assert.equal(await page.locator("#faqs details").count(),1)
 await page.locator("#faqs summary").click()
 await page.goto(url+"?notes=1")
 await blocked()
 await page.goto(url+"?account=1#empty")
 await blocked()
 await page.reload()
 await blocked()
 if(!live){
 const user={id:"10000000-0000-4000-8000-000000000000",aud:"authenticated",role:"authenticated",email:"demo@example.invalid",email_confirmed_at:new Date().toISOString(),user_metadata:{full_name:"QA Demo"},app_metadata:{}}
 let deny=true
 let logoutUnavailable=width===320
 await page.context().route("https://*.supabase.co/**",route=>{
 const path=new URL(route.request().url()).pathname
 if(path.endsWith("/logout")&&logoutUnavailable)return // keep the request pending until reload
 const token={access_token:"test.only.token",refresh_token:"mock",expires_in:3600,token_type:"bearer",user}
 const fail=path.endsWith("/user")&&deny
 return route.fulfill({status:fail?401:200,json:fail?{message:"Denied"}:path.endsWith("/user")?user:path.endsWith("/token")?token:{}})
 })
 const login=async()=>{
 await dialog.locator("[name=email]").fill(user.email)
 await dialog.locator("[name=password]").fill("test-only-fixture")
 await dialog.locator(".primary5").click()
 }
 await login()
 await dialog.getByText(/couldn't verify/).waitFor()
 await blocked()
 deny=false
 await login()
 await page.locator(".input").waitFor()
 await fit("request")
 await page.locator(".input").fill("Build a website. Budget INR 85000. Launch by 19 April 2031. No login. Maybe add a chatbot.")
 await page.getByRole("button",{name:"Analyse request",exact:true}).click()
 await page.locator(".dashboard").waitFor()
 await fit("dashboard")
 await page.locator('[aria-label="Open FAQ"]').click()
 await page.keyboard.press("Escape")
 const other=await page.context().newPage()
 await other.goto(url+"#empty")
 await other.locator(".input").waitFor()
 await page.locator('[aria-label="Sign out"]').click()
 if(logoutUnavailable){
  await other.locator("dialog[open]").waitFor()
  assert.equal(await other.locator(".app").count(),0)
  await page.reload()
  await blocked()
  await dialog.getByRole("button",{name:"Continue with Google"}).waitFor()
 }
 await other.waitForURL("**/?account=1")
 await other.locator("dialog[open]").waitFor()
 assert.equal(await other.locator(".app").count(),0)
 await other.close()
 await blocked()
 await page.waitForURL("**/?account=1"+(logoutUnavailable?"#empty":""))
 await page.goBack()
 await blocked()
 await page.reload()
 await blocked()
 assert.equal(await page.evaluate(()=>sessionStorage.getItem("br.recover3")),null)
 }
 await context.close()
 }
 assert.deepEqual(errors,[])
 console.log("Workspace access passed")
 } finally{await b.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1;server.close()})

const {chromium}=require("playwright-core"),assert=require("node:assert/strict");
(async()=>{
const b=await chromium.launch({channel:"chrome"});
try{
for (const width of [390,1440]){
 const p=await b.newPage({viewport:{width,height:860},reducedMotion:"reduce"});
 const errors=[];
 p.on("pageerror",e=>errors.push(e.message));
 p.on("dialog",d=>d.accept());
 p.setDefaultTimeout(22000);
 await p.addInitScript(()=>sessionStorage.setItem("br.tour.24","done"));
 await p.goto((process.argv.includes("--live")?"https://briefready-wcu5.onrender.com/":require("url").pathToFileURL(process.cwd()+"/qa-results/workspace.html").href)+"#empty",{timeout:150000});
 assert.match(await p.title(),/5\.0/);
 const click=name=>p.getByRole("button",{name,exact:true}).first().click();
 await p.fill("textarea.input","Build a website. Budget INR 50000.");
 await click("Analyse request");
 await click("Requirement map");
 await p.locator(".brBranch button").filter({hasText:"Budget"}).click();
 await p.locator(".brMap select").selectOption({index:1});
 await click("Add dependency");
 await p.getByRole("button",{name:/Remove link to/}).waitFor();
 assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth));
 await p.locator(".brNode button").first().click();
 assert.equal(await p.innerText("mark"),"INR 50000");
 if(width<980)await p.click(".burger");
 await p.locator("nav button").first().click();
 await click("My projects");
 await p.fill("dialog input[type=password]","synthetic-only-32");
 await click("Enable encrypted autosave");
 await p.locator("dialog").getByText("Saved on device",{exact:true}).waitFor();
 await click("Unlock project names");
 await p.locator(".brarchive summary").filter({hasText:"Website"}).first().waitFor();
 await p.keyboard.press("Escape");
 await click("Add follow-up");
 await p.fill(".brInset textarea","Correction: budget INR 75000.");
 await click("Analyse update");
 await p.waitForSelector(".view7");
 assert.deepEqual(errors,[]);
 console.log(width,"map, mobile layout, dependencies, evidence, encrypted autosave and follow-up passed");
 await p.close()
}
}finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,620));process.exitCode=1});

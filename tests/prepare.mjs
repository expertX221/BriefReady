// Exercise the dashboard component independently of the live identity provider.
// Files under qa-results are ignored and never published.
import fs from "node:fs"
import {execFileSync} from "node:child_process"
fs.mkdirSync("qa-results",{recursive:true})
const template=fs.readFileSync("src/bootstrap.tsx","utf8")
 .replace('from "./review"','from "../src/review"')
 .replace('import Gate from "./gate"','import App from "../src/app"')
 .replace('<Gate />','<App clientUser={{name:"Test",email:"test@example.invalid"}} signOut={()=>location.reload()}/>')
fs.writeFileSync("qa-results/component.tsx",template)
const script=fs.readFileSync("build.mjs","utf8")
 .replace('./notices.mjs','../notices.mjs')
 .replaceAll("src/bootstrap.tsx","qa-results/component.tsx")
 .replaceAll("public/","qa-results/site/")
 .replace('"index.html";','"qa-results/workspace.html";')
if(script.includes('"index.html"')||script.includes('"public/'))throw Error("Unsafe test output path")
fs.writeFileSync("qa-results/build.mjs",script)
for(const args of [[],["--hosted"]])execFileSync(process.execPath,["qa-results/build.mjs",...args],{stdio:"inherit",env:{...process.env,RENDER:""}})


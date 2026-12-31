// Local integration test. All identity and email responses are simulated.
import assert from "node:assert/strict";
import {Server} from "node:http";
import {once} from "node:events";
const native=globalThis.fetch;
const origin="https://local.invalid";
Object.assign(process.env,{PORT:"0",CLIENT_ORIGIN:origin,REVIEW_DB_URL:origin,REVIEW_ACCESS:"fixture",REVIEW_PUBLISHABLE:"fixture",RESEND_API_KEY:"fixture",BR_FROM:"test@example.invalid"});
const sent=[];
globalThis.fetch=async (url,options)=>{
 if(url===origin+"/auth/v1/user"){
 const id=options.headers.Authorization.slice(7);
 return Response.json({id,email:id+"@example.invalid",email_confirmed_at:id!=="unconfirmed"},{status:id==="expired"?401:200})
 }
 assert.equal(url,"https://api.resend.com/emails");
 sent.push(JSON.parse(options.body));
 return Response.json({}, {status:sent.at(-1).to[0].startsWith("reject")?403:200})
};
const listen=Server.prototype.listen;
let server;
Server.prototype.listen=function(){server=this;return listen.call(this,0,"127.0.0.1")};
await import("./relay.mjs");
Server.prototype.listen=listen;
if(!server.listening)await once(server,"listening");
const post=async(user,body={},path="/test-email")=>(await native("http://127.0.0.1:"+server.address().port+path,{method:"POST",headers:{origin,...user?{authorization:"Bearer "+user}:{}},body:JSON.stringify(body)})).status;
try{
 assert.equal(await post(""),401);
 assert.equal(await post("expired"),401);
 assert.equal(await post("unconfirmed"),403);
 assert.equal(await post("owner",{to:"third@example.invalid"}),400);
 assert.equal(sent.length,0);
 assert.equal(await post("owner"),200);
 assert.equal(await post("owner"),429);
 assert.deepEqual(sent[0].to,["owner@example.invalid"]);
 assert.equal(await post("reject"),502);
 assert.equal(await post("owner",{review:"a".repeat(48),at:123},"/notify"),200);
 assert.deepEqual(sent[2].to,["owner@example.invalid"]);
 console.log("Verified-only recipients, rate limit, provider failure, and notifications passed with stub providers.");
}finally{server.close();process.exitCode=process.exitCode||0}

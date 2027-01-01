import {createClient} from "@supabase/supabase-js"
export const url="https://yielqevmdlscovsnpdup.supabase.co",key="sb_publishable_xg3dEPzSrOtDdHHeHRO07w_9f7xWS-3"
export const client=createClient(url,key,{auth:{persistSession:true,flowType:"pkce",detectSessionInUrl:true}})

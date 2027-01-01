import React from "react"
import {createRoot} from "react-dom/client"
import {MotionConfig} from "framer-motion"
import {Portal} from "./review"
import Gate from "./gate"
const errors:string[]=[];(window as any).brErrors=errors;
for(const type of ["error","unhandledrejection"])window.addEventListener(type,()=>{errors.unshift(new Date().toLocaleTimeString()+" · "+type);errors.splice(20)})
if(location.protocol==="https:"&&"serviceWorker" in navigator)navigator.serviceWorker.register("/sw.js").catch(()=>errors.push("Offline cache unavailable"));
createRoot(document.getElementById("root")!).render(
  <MotionConfig reducedMotion="user">
    {location.hash.startsWith("#review=") ? <Portal /> : <Gate />}
  </MotionConfig>,
);

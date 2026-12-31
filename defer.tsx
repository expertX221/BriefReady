import React from "react";
const Deferred=React.lazy(()=>import("./scene").then(m=>({default:m.Scene})));
export function Scene(props:React.ComponentProps<typeof Deferred>){
 const ref=React.useRef<HTMLSpanElement>(null);
 const [active,set]=React.useState(location.protocol==="file:");
 React.useEffect(()=>{if(active||!ref.current)return;
 const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting))set(true)},{rootMargin:"80px"});
 observer.observe(ref.current.parentElement||ref.current);
 return ()=>observer.disconnect()},[active]);
 return active?<React.Suspense fallback={null}><Deferred {...props}/></React.Suspense>:<span ref={ref}/>;
}

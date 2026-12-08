// Inline in <head>, before any chunk can fail. A script or stylesheet from
// /_next/static that fails to load leaves the page unhydrated with no sign
// of it. Before the first click or key press (and within 10 s, with no
// dialog open and nothing in a field) the page reloads once, at most every 30 s; otherwise, or if that fails too, a
// plain reload link shows that works without React. Either way the service
// worker's saved copy of this URL is dropped first, so the reload can't
// hand back the same stale HTML.
export const CHUNK_RECOVERY_SCRIPT = `(function(){
var K="chunk-reload",leaving=false,touched=false;
function touch(){touched=true}
addEventListener("pointerdown",touch,{capture:true,once:true});
addEventListener("keydown",touch,{capture:true,once:true});
addEventListener("pagehide",function(){leaving=true});
addEventListener("pageshow",function(){leaving=false});
function forget(){
  if(!window.caches)return Promise.resolve();
  return caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){return k.indexOf("pages-")===0}).map(function(k){
      return caches.open(k).then(function(c){return c.delete(location.href)})
    }))
  }).catch(function(){})
}
function reload(){forget().then(function(){location.reload()})}
function busy(){
  if(document.querySelector("dialog[open],[role=dialog]"))return true;
  var fields=document.querySelectorAll("textarea,input:not([type=hidden]):not([type=checkbox]):not([type=radio]),[contenteditable=true]");
  for(var i=0;i<fields.length;i++){if((fields[i].value||fields[i].textContent||"").trim())return true}
  return false
}
function show(){
  if(document.getElementById("chunk-retry"))return;
  var a=document.createElement("a");
  a.id="chunk-retry";a.href=location.href;
  a.textContent="Part of the page didn't load. Reload";
  a.setAttribute("style","position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:2147483647;padding:10px 16px;border-radius:999px;background:#151515;color:#fafafa;font:500 14px/1.2 system-ui,sans-serif;text-decoration:none;white-space:nowrap;box-shadow:0 4px 16px rgba(0,0,0,.25)");
  a.addEventListener("click",function(e){e.preventDefault();reload()});
  document.body.appendChild(a)
}
function failed(){
  if(leaving)return;
  try{
    var t=Number(sessionStorage.getItem(K))||0;
    if(!touched&&performance.now()<10000&&!busy()&&Date.now()-t>30000){
      sessionStorage.setItem(K,String(Date.now()));reload();return
    }
  }catch(e){}
  if(document.body)show();else document.addEventListener("DOMContentLoaded",show)
}
var S=/\\/_next\\/static\\//;
addEventListener("error",function(e){
  var t=e.target;if(!t||!t.tagName)return;
  if((t.tagName==="SCRIPT"&&S.test(t.src))||(t.tagName==="LINK"&&t.rel==="stylesheet"&&S.test(t.href)))failed()
},true);
addEventListener("unhandledrejection",function(e){
  var r=e.reason;
  if(r&&(r.name==="ChunkLoadError"||/Failed to load chunk|Loading chunk|Loading CSS chunk/.test(r.message||"")))failed()
})
})()`

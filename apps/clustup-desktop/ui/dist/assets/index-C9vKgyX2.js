const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/input-switch-polyfill-BJDq8-B4.css"])))=>i.map(i=>d[i]);
(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const a of document.querySelectorAll('link[rel="modulepreload"]'))n(a);new MutationObserver(a=>{for(const r of a)if(r.type==="childList")for(const l of r.addedNodes)l.tagName==="LINK"&&l.rel==="modulepreload"&&n(l)}).observe(document,{childList:!0,subtree:!0});function i(a){const r={};return a.integrity&&(r.integrity=a.integrity),a.referrerPolicy&&(r.referrerPolicy=a.referrerPolicy),a.crossOrigin==="use-credentials"?r.credentials="include":a.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function n(a){if(a.ep)return;a.ep=!0;const r=i(a);fetch(a.href,r)}})();const Ze="modulepreload",tn=function(t){return"/"+t},Xt={},Zt=function(e,i,n){let a=Promise.resolve();if(i&&i.length>0){let l=function(d){return Promise.all(d.map(f=>Promise.resolve(f).then(h=>({status:"fulfilled",value:h}),h=>({status:"rejected",reason:h}))))};document.getElementsByTagName("link");const o=document.querySelector("meta[property=csp-nonce]"),s=o?.nonce||o?.getAttribute("nonce");a=l(i.map(d=>{if(d=tn(d),d in Xt)return;Xt[d]=!0;const f=d.endsWith(".css"),h=f?'[rel="stylesheet"]':"";if(document.querySelector(`link[href="${d}"]${h}`))return;const p=document.createElement("link");if(p.rel=f?"stylesheet":Ze,f||(p.as="script"),p.crossOrigin="",p.href=d,s&&p.setAttribute("nonce",s),document.head.appendChild(p),f)return new Promise((u,m)=>{p.addEventListener("load",u),p.addEventListener("error",()=>m(new Error(`Unable to preload CSS for ${d}`)))})}))}function r(l){const o=new Event("vite:preloadError",{cancelable:!0});if(o.payload=l,window.dispatchEvent(o),!o.defaultPrevented)throw l}return a.then(l=>{for(const o of l||[])o.status==="rejected"&&r(o.reason);return e().catch(r)})};function q(t,e=16){return`<svg width="${e}" height="${e}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${t}</svg>`}const R={logo:'<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="6" r="3"/><circle cx="6.5" cy="16.5" r="3"/><circle cx="17.5" cy="16.5" r="3"/></svg>',grid:q('<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/>'),chat:q('<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>'),connect:q('<path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><circle cx="12" cy="20" r="1"/>'),models:q('<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>'),stats:q('<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>'),laptop:q('<rect x="3" y="4" width="18" height="12" rx="2"/><line x1="2" y1="20" x2="22" y2="20"/>'),memory:q('<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/>'),zap:q('<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>'),signal:q('<path d="M2 20h.01"/><path d="M7 20v-4"/><path d="M12 20v-8"/><path d="M17 20V8"/><path d="M22 4v16"/>'),plus:q('<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>'),send:q('<line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>'),close:q('<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>'),copy:q('<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>'),check:q('<polyline points="20 6 9 17 4 12"/>'),refresh:q('<polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>'),download:q('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>'),upload:q('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>'),shield:q('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>'),alert:q('<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>')};function D(t,e,i,n){if(i==="a"&&!n)throw new TypeError("Private accessor was defined without a getter");if(typeof e=="function"?t!==e||!n:!e.has(t))throw new TypeError("Cannot read private member from an object whose class did not declare it");return i==="m"?n:i==="a"?n.call(t):n?n.value:e.get(t)}function it(t,e,i,n,a){if(typeof e=="function"?t!==e||!0:!e.has(t))throw new TypeError("Cannot write private member to an object whose class did not declare it");return e.set(t,i),i}var lt,Z,G,tt,ct,vt;const te="__TAURI_TO_IPC_KEY__";function Ae(t,e=!1){return window.__TAURI_INTERNALS__.transformCallback(t,e)}class en{constructor(e){lt.add(this),Z.set(this,void 0),G.set(this,0),tt.set(this,[]),ct.set(this,void 0),it(this,Z,e||(()=>{})),this.id=Ae(i=>{const n=i.index;if("end"in i){n==D(this,G,"f")?this.cleanupCallback():it(this,ct,n);return}const a=i.message;if(n==D(this,G,"f")){for(D(this,lt,"m",vt).call(this,a),it(this,G,D(this,G,"f")+1);D(this,G,"f")in D(this,tt,"f");){const r=D(this,tt,"f")[D(this,G,"f")];D(this,lt,"m",vt).call(this,r),delete D(this,tt,"f")[D(this,G,"f")],it(this,G,D(this,G,"f")+1)}D(this,G,"f")===D(this,ct,"f")&&this.cleanupCallback()}else D(this,tt,"f")[n]=a})}cleanupCallback(){window.__TAURI_INTERNALS__.unregisterCallback(this.id)}set onmessage(e){it(this,Z,e)}get onmessage(){return D(this,Z,"f")}[(Z=new WeakMap,G=new WeakMap,tt=new WeakMap,ct=new WeakMap,lt=new WeakSet,vt=function(i){try{D(this,Z,"f").call(this,i)}catch(n){queueMicrotask(()=>{throw n})}},te)](){return`__CHANNEL__:${this.id}`}toJSON(){return this[te]()}}async function U(t,e={},i){return window.__TAURI_INTERNALS__.invoke(t,e,i)}var ee;(function(t){t.WINDOW_RESIZED="tauri://resize",t.WINDOW_MOVED="tauri://move",t.WINDOW_CLOSE_REQUESTED="tauri://close-requested",t.WINDOW_DESTROYED="tauri://destroyed",t.WINDOW_FOCUS="tauri://focus",t.WINDOW_BLUR="tauri://blur",t.WINDOW_SCALE_FACTOR_CHANGED="tauri://scale-change",t.WINDOW_THEME_CHANGED="tauri://theme-changed",t.WINDOW_CREATED="tauri://window-created",t.WINDOW_SUSPENDED="tauri://suspended",t.WINDOW_RESUMED="tauri://resumed",t.WEBVIEW_CREATED="tauri://webview-created",t.DRAG_ENTER="tauri://drag-enter",t.DRAG_OVER="tauri://drag-over",t.DRAG_DROP="tauri://drag-drop",t.DRAG_LEAVE="tauri://drag-leave"})(ee||(ee={}));async function nn(t,e){window.__TAURI_EVENT_PLUGIN_INTERNALS__.unregisterListener(t,e),await U("plugin:event|unlisten",{event:t,eventId:e})}async function an(t,e,i){var n;const a=(n=void 0)!==null&&n!==void 0?n:{kind:"Any"};return U("plugin:event|listen",{event:t,target:a,handler:Ae(e)}).then(r=>async()=>nn(t,r))}const _=1024**3;function nt(t){return`${(t/_).toFixed(1)} GB`}function _e(t){return t?t.kind==="metal"?t.deviceName||t.device_name||"Apple Silicon":t.kind==="cuda"?t.deviceName||t.device_name||"NVIDIA GPU":"CPU":"CPU"}function Ne(t){return t==="alive"?"Online":t==="suspect"?"Slow":"Offline"}const rn={"qwen2.5-7b":"Fast everyday model for 2 or more laptops.","qwen2.5-14b":"Balanced model for daily chat and writing across 2–3 laptops.","qwen2.5-32b":"Strong reasoning model built for 3–4 connected laptops.","qwen2.5-coder-32b":"Focused on coding and debugging across 3–4 laptops.","llama-3.3-70b":"Large model for 4 or more high-memory devices."};function sn(t){return rn[t.id]??`${t.recommendedRamLabel} · ${t.totalLayers} layers`}function P(t){return String(t??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;")}function F(){return typeof window<"u"&&"__TAURI_INTERNALS__"in window}const st=[{id:"qwen2.5-7b",name:"Qwen2.5-7B",tier:"starter",draftModel:"Qwen2.5-0.5B",draftSizeGb:.4,targetRepoId:"Qwen/Qwen2.5-7B-Instruct-GGUF",targetGgufFile:"qwen2.5-7b-instruct-q4_k_m.gguf",totalLayers:28,targetSizeGb:4.7,kvCacheGbAt4k:.45,hiddenDim:3584,quantization:"Q4_K_M",recommendedRamLabel:"8–16 GB",description:"Fast everyday model for 2 or more laptops."},{id:"qwen2.5-14b",name:"Qwen2.5-14B",tier:"starter",draftModel:"Qwen2.5-0.5B",draftSizeGb:.4,targetRepoId:"Qwen/Qwen2.5-14B-Instruct-GGUF",targetGgufFile:"qwen2.5-14b-instruct-q4_k_m.gguf",totalLayers:48,targetSizeGb:9,kvCacheGbAt4k:.78,hiddenDim:5120,quantization:"Q4_K_M",recommendedRamLabel:"16–24 GB",description:"Balanced model for daily chat and writing across 2–3 laptops."},{id:"qwen2.5-32b",name:"Qwen2.5-32B",tier:"dormSwarm",draftModel:"Qwen2.5-1.5B",draftSizeGb:1.1,targetRepoId:"Qwen/Qwen2.5-32B-Instruct-GGUF",targetGgufFile:"qwen2.5-32b-instruct-q4_k_m.gguf",totalLayers:64,targetSizeGb:19.9,kvCacheGbAt4k:1.02,hiddenDim:5120,quantization:"Q4_K_M",recommendedRamLabel:"24–50 GB",description:"Strong reasoning model built for 3–4 connected laptops."},{id:"qwen2.5-coder-32b",name:"Qwen2.5-Coder-32B",tier:"codingSwarm",draftModel:"Qwen2.5-Coder-1.5B",draftSizeGb:1.1,targetRepoId:"Qwen/Qwen2.5-Coder-32B-Instruct-GGUF",targetGgufFile:"qwen2.5-coder-32b-instruct-q4_k_m.gguf",totalLayers:64,targetSizeGb:19.9,kvCacheGbAt4k:1.02,hiddenDim:5120,quantization:"Q4_K_M",recommendedRamLabel:"24–48 GB",description:"Focused on coding and debugging across 3–4 laptops."},{id:"llama-3.3-70b",name:"Llama-3.3-70B",tier:"labPowerhouse",draftModel:"Llama-3.2-1B",draftSizeGb:.8,targetRepoId:"bartowski/Llama-3.3-70B-Instruct-GGUF",targetGgufFile:"Llama-3.3-70B-Instruct-Q4_K_M.gguf",totalLayers:80,targetSizeGb:42.5,kvCacheGbAt4k:1.3,hiddenDim:8192,quantization:"Q4_K_M",recommendedRamLabel:"48–96 GB",description:"Large model for 4 or more high-memory devices."}];class on{state;listeners=new Set;timer=null;constructor(){const e=Date.now();this.state={inSwarm:!0,swarmId:"7f4a9c2e1b8d3056",swarmName:"Dorm Swarm",topologyEpoch:3,localListenAddr:"192.168.1.24:51820",localLanIps:["192.168.1.24"],localHardware:{nodeId:"a1b2c3d4e5f6070899887766554433221100aabbccddeeff0011223344556677",shortId:"a1b2c3d4",hostname:"MacBook-Pro-M3",os:"macos",arch:"aarch64",cpuBrand:"Apple M3 Pro",cpuCores:12,accelerator:{kind:"metal",deviceName:"Apple M3 Pro"},totalRamBytes:24*_,availableRamBytes:18*_,usableMemoryBytes:15.6*_,measuredBwGbps:150,onBattery:!1},peers:[{nodeId:"a1b2c3d4e5f6070899887766554433221100aabbccddeeff0011223344556677",shortId:"a1b2c3d4",hostname:"MacBook-Pro-M3",os:"macos",arch:"aarch64",accelerator:{kind:"metal",deviceName:"Apple M3 Pro"},addr:"192.168.1.24:51820",isLocal:!0,isFounder:!0,health:"alive",phi:0,rttMs:0,totalRamBytes:24*_,usableMemoryBytes:15.6*_,measuredBwGbps:150,primaryRange:{start:0,end:18},standbyRanges:[{start:34,end:48}],faultInjected:!1,lastSeenMsAgo:0},{nodeId:"b2c3d4e5f6070899887766554433221100aabbccddeeff0011223344556677aa",shortId:"b2c3d4e5",hostname:"Win-RTX4070",os:"windows",arch:"x86_64",accelerator:{kind:"cuda",deviceName:"RTX 4070",ccMajor:8,ccMinor:9},addr:"192.168.1.38:51820",isLocal:!1,isFounder:!1,health:"alive",phi:.14,rttMs:14.2,totalRamBytes:16*_,usableMemoryBytes:11.2*_,measuredBwGbps:280,primaryRange:{start:18,end:34},standbyRanges:[{start:0,end:18}],faultInjected:!1,lastSeenMsAgo:120},{nodeId:"c3d4e5f6070899887766554433221100aabbccddeeff0011223344556677aabb",shortId:"c3d4e5f6",hostname:"ThinkPad-X1",os:"linux",arch:"x86_64",accelerator:{kind:"cpu",simd:"AVX2"},addr:"192.168.1.41:51820",isLocal:!1,isFounder:!1,health:"alive",phi:.21,rttMs:21.8,totalRamBytes:16*_,usableMemoryBytes:10.4*_,measuredBwGbps:55,primaryRange:{start:34,end:48},standbyRanges:[{start:18,end:34}],faultInjected:!1,lastSeenMsAgo:165}],discoveredPeers:[{nodeIdPrefix:"d9e8f7a6",hostname:"MacBook-Air-M2",swarmId:"7f4a9c2e1b8d3056",addr:"192.168.1.52:51820",usableMemMb:10240,bwGbps:95,accelerator:"Apple M2",source:"Wi-Fi",lastSeenUnixMs:e}],activeModelId:"qwen2.5-14b",shardPlan:null,pairing:null,guardrails:{ramCapPercent:65,pauseOnLowBattery:!0,batteryThresholdPercent:20,openaiGatewayEnabled:!1,openaiGatewayPort:8420},failoverHistory:[],telemetryHistory:Array.from({length:24},(i,n)=>{const a=Math.sin(n*.6)*3.5;return{timestampUnixMs:e-(24-n)*1e3,avgRttMs:+(18+a).toFixed(1),maxPhi:+(.22+Math.abs(a)*.04).toFixed(2),activePeers:3,speculativeTps:+(22.4-a*.25).toFixed(1),sequentialTps:+(8.9-a*.12).toFixed(1),acceptanceRate:.78,activeK:6}})},this.recomputePlan(),this.startTicker()}recomputePlan(){if(!this.state.inSwarm){this.state.shardPlan=null;return}const e=st.find(u=>u.id===this.state.activeModelId)??st[0],i=this.state.peers.filter(u=>u.health!=="dead"&&!u.faultInjected),n=e.totalLayers,a=(e.targetSizeGb+e.kvCacheGbAt4k)*_/n,r=i.reduce((u,m)=>u+m.usableMemoryBytes,0),l=a*n;if(r<l){this.state.shardPlan={topologyEpoch:this.state.topologyEpoch,modelId:e.id,totalLayers:n,assignments:[],coveredStandbyLayers:0,standbyCoverageRatio:0,status:"insufficientMemory",totalRequiredBytes:l,totalUsableBytes:r,deficitBytes:l-r};return}let o=0;const s=i.map((u,m)=>{const M=u.usableMemoryBytes/Math.max(1,r),g=m===i.length-1?n-o:Math.max(1,Math.round(M*n)),v=o,y=Math.min(n,v+g);return o=y,{nodeId:u.nodeId,hostname:u.hostname,primary:{start:v,end:y},standby:[],primaryBytes:(y-v)*a,standbyBytes:0,usableBytes:u.usableMemoryBytes}});let d=0;if(s.length>1){const u=s.map(m=>Math.max(0,Math.floor((m.usableBytes-m.primaryBytes)/a)));for(let m=0;m<s.length;m++){let M=s[m].primary.start;const g=s[m].primary.end;for(let v=1;v<s.length&&M<g;v++){const y=(m+v)%s.length,S=Math.min(u[y],g-M);S>0&&(s[y].standby.push({start:M,end:M+S}),s[y].standbyBytes+=S*a,u[y]-=S,M+=S,d+=S)}}}const f=d/n,h=f>=.999?"fullHotStandby":f>0?"partialStandby":"zeroRedundancy";for(const u of this.state.peers){const m=s.find(M=>M.nodeId===u.nodeId);u.primaryRange=m?m.primary:null,u.standbyRanges=m?m.standby:[]}const p={topologyEpoch:this.state.topologyEpoch,modelId:e.id,totalLayers:n,assignments:s,coveredStandbyLayers:d,standbyCoverageRatio:f,status:h,totalRequiredBytes:l,totalUsableBytes:r,deficitBytes:0};this.state.shardPlan=p}emit(){const e=structuredClone(this.state);for(const i of this.listeners)i(e)}startTicker(){this.timer===null&&(this.timer=window.setInterval(()=>{this.state.pairing&&this.state.pairing.expiresInSecs>0&&(this.state.pairing.expiresInSecs-=1,this.state.pairing.expiresInSecs<=0&&(this.state.pairing=null));const e=this.state.peers.filter(s=>!s.isLocal&&!s.faultInjected);for(const s of e)s.rttMs=Math.max(4,+(s.rttMs+(Math.random()-.5)*2.4).toFixed(1)),s.phi=+(.12+Math.random()*.25).toFixed(2);const i=e.length>0?+(e.reduce((s,d)=>s+d.rttMs,0)/e.length).toFixed(1):0,n=Math.max(0,...this.state.peers.map(s=>s.phi)),a=this.state.peers.filter(s=>s.health!=="dead").length,r=Math.max(4,i),l=+(1e3/(88+a*.5*r+1.2)).toFixed(1),o=+(3.85*1e3/(36+88*1.18+a*.5*r+8.5)).toFixed(1);this.state.telemetryHistory=[...this.state.telemetryHistory.slice(-59),{timestampUnixMs:Date.now(),avgRttMs:i,maxPhi:n,activePeers:a,speculativeTps:o,sequentialTps:l,acceptanceRate:.78,activeK:6}],this.emit()},1e3))}subscribe(e){return this.listeners.add(e),()=>this.listeners.delete(e)}getState(){return structuredClone(this.state)}createSwarm(e){return this.state.inSwarm=!0,this.state.swarmId=Math.random().toString(16).slice(2,18).padEnd(16,"0"),this.state.swarmName=e.trim()||"Dorm Swarm",this.state.topologyEpoch+=1,this.recomputePlan(),this.emit(),this.getState()}startPairing(){const e=String(Math.floor(1e5+Math.random()*9e5)),i=Array.from({length:32},()=>Math.floor(Math.random()*16).toString(16)).join("");return this.state.pairing={pin:e,expiresInSecs:120,attemptsRemaining:5,inviteUri:`clustup://${this.state.localListenAddr}?swarm=${this.state.swarmId}&invite=${i}`},this.emit(),structuredClone(this.state.pairing)}joinMock(e){const i=Math.random().toString(16).slice(2,10),n={nodeId:i.repeat(8),shortId:i,hostname:e||`Device-${i.slice(0,4)}`,os:"linux",arch:"x86_64",accelerator:{kind:"cpu",simd:"AVX2"},addr:`192.168.1.${60+this.state.peers.length}:51820`,isLocal:!1,isFounder:!1,health:"alive",phi:.15,rttMs:16.5,totalRamBytes:16*_,usableMemoryBytes:10.2*_,measuredBwGbps:75,primaryRange:null,standbyRanges:[],faultInjected:!1,lastSeenMsAgo:80};return this.state.inSwarm=!0,this.state.peers.push(n),this.state.topologyEpoch+=1,this.recomputePlan(),this.emit(),this.getState()}leaveSwarm(){return this.state.inSwarm=!1,this.state.swarmId=null,this.state.swarmName="Not Connected",this.state.peers=this.state.peers.filter(e=>e.isLocal),this.state.pairing=null,this.recomputePlan(),this.emit(),this.getState()}setActiveModel(e){return this.state.activeModelId=e,this.state.topologyEpoch+=1,this.recomputePlan(),this.emit(),this.getState()}updateGuardrails(e){this.state.guardrails=e;const i=this.state.peers.find(a=>a.isLocal),n=Math.round(this.state.localHardware.totalRamBytes*(e.ramCapPercent/100));return this.state.localHardware.usableMemoryBytes=n,i&&(i.usableMemoryBytes=n),this.recomputePlan(),this.emit(),this.getState()}toggleFault(e){const i=this.state.peers.find(n=>n.nodeId===e);return!i||i.isLocal?this.getState():(i.faultInjected=!i.faultInjected,i.faultInjected?(i.health="suspect",i.phi=3.4,this.emit(),window.setTimeout(()=>{i.faultInjected&&(i.health="dead",i.phi=11.8,this.state.topologyEpoch+=1,this.state.failoverHistory.unshift({timestampUnixMs:Date.now(),tier:"Backup",deadPeer:i.hostname,standbyPeer:this.state.localHardware.hostname,recoveryMs:1410,message:`${i.hostname} went offline — ${this.state.localHardware.hostname} took over its backup layers.`}),this.recomputePlan(),this.emit())},900)):(i.health="alive",i.phi=.14,this.state.topologyEpoch+=1,this.recomputePlan(),this.emit()),this.getState())}async streamDemoChat(e,i){const n=st.find(h=>h.id===this.state.activeModelId)??st[0],a=this.state.peers.filter(h=>h.health!=="dead"&&!h.faultInjected),l=`Running ${n.name} across ${a.length} connected devices.

Your message "${e.slice(0,64)}" was processed locally over your Wi-Fi swarm. If any device disconnects, another device with backup layers picks up automatically.`.split(/(?<=\s)/);let o=0,s=0;const d=performance.now();for(;o<l.length;){const h=l.slice(o,o+4).join("");o+=4,s+=4,await new Promise(m=>setTimeout(m,95));const p=Math.max(.08,(performance.now()-d)/1e3),u=a.filter(m=>!m.isLocal).map(m=>[m.hostname,m.rttMs]);i({kind:"tokenBatch",text:h,acceptedCount:3,draftK:6,mleAcceptanceRate:.79,tokPerSec:+(s/p).toFixed(1),hopRttsMs:u})}const f=Math.max(.08,(performance.now()-d)/1e3);i({kind:"done",totalTokens:s,avgTokPerSec:+(s/f).toFixed(1),avgAcceptanceRate:.79,networkHopsCompleted:Math.max(1,a.length-1)})}}let yt=null;function H(){return yt||(yt=new on),yt}const j={async getSwarmState(){return F()?U("get_swarm_state"):H().getState()},async getModelCatalog(){return F()?U("get_model_catalog"):st},async subscribeTelemetry(t){return F()?an("swarm://telemetry",e=>t(e.payload)):H().subscribe(t)},async createSwarm(t){return F()?U("create_swarm",{name:t}):H().createSwarm(t)},async startPairingPin(){return F()?U("start_pairing_pin"):H().startPairing()},async joinSwarmPin(t,e,i){return F()?U("join_swarm_pin",{request:{addr:t,swarmId:e,pin:i}}):H().joinMock(`Device@${t}`)},async joinSwarmLink(t){return F()?U("join_swarm_link",{uri:t}):H().joinMock("Joined-Laptop")},async leaveSwarm(){return F()?U("leave_swarm"):H().leaveSwarm()},async setActiveModel(t){return F()?U("set_active_model",{modelId:t}):H().setActiveModel(t)},async updateGuardrails(t){return F()?U("update_guardrails",{guardrails:t}):H().updateGuardrails(t)},async toggleFaultInjection(t){return F()?U("toggle_fault_injection",{nodeId:t}):H().toggleFault(t)},async chatGenerate(t,e){if(F()){const i=new en;i.onmessage=e,await U("chat_generate",{request:{prompt:t},onEvent:i});return}await H().streamDemoChat(t,e)}},zt=new Set,c={snapshot:null,catalog:[],activeTab:"swarm",isNativeTauri:F(),errorToast:null,busy:!1,pairingDialogOpen:!1,messages:[],streaming:!1,liveTokPerSec:0,failoverBanner:null,newSwarmName:"Dorm Swarm",joinAddr:"",joinSwarmId:"",joinPin:"",joinUri:"",droppedFile:null,showStandardBaseline:!0};function T(t="full"){for(const e of zt)try{e(t)}catch(i){console.error("UI render error:",i)}}function ln(t){return zt.add(t),()=>zt.delete(t)}const N={async init(){try{const[t,e]=await Promise.all([j.getSwarmState(),j.getModelCatalog()]);c.snapshot=t,c.catalog=e,T("full")}catch(t){c.errorToast=String(t),T("full")}return j.subscribeTelemetry(t=>{c.snapshot=t,T("telemetry")})},setActiveTab(t){c.activeTab!==t&&(c.activeTab=t,T("full"))},setPairingDialogOpen(t){c.pairingDialogOpen!==t&&(c.pairingDialogOpen=t,T("full"))},clearError(){c.errorToast=null,T("full")},setDroppedFile(t){c.droppedFile=t,T("full")},setShowStandardBaseline(t){c.showStandardBaseline=t,T("full")},fillJoinForm(t,e){c.joinAddr=t,c.joinSwarmId=e,T("full")},async createSwarm(t){c.busy=!0,c.errorToast=null,T("full");try{c.snapshot=await j.createSwarm(t)}catch(e){c.errorToast=String(e)}finally{c.busy=!1,T("full")}},async startPairing(){c.busy=!0,c.errorToast=null,T("full");try{await j.startPairingPin(),c.snapshot=await j.getSwarmState(),c.pairingDialogOpen=!0}catch(t){c.errorToast=String(t)}finally{c.busy=!1,T("full")}},async joinByPin(t,e,i){c.busy=!0,c.errorToast=null,T("full");try{c.snapshot=await j.joinSwarmPin(t,e,i),c.joinPin="",c.activeTab="swarm"}catch(n){c.errorToast=String(n)}finally{c.busy=!1,T("full")}},async joinByLink(t){c.busy=!0,c.errorToast=null,T("full");try{c.snapshot=await j.joinSwarmLink(t),c.joinUri="",c.activeTab="swarm"}catch(e){c.errorToast=String(e)}finally{c.busy=!1,T("full")}},async leaveSwarm(){c.busy=!0,c.errorToast=null,T("full");try{c.snapshot=await j.leaveSwarm()}catch(t){c.errorToast=String(t)}finally{c.busy=!1,T("full")}},async selectModel(t){c.busy=!0,c.errorToast=null,T("full");try{c.snapshot=await j.setActiveModel(t)}catch(e){c.errorToast=String(e)}finally{c.busy=!1,T("full")}},async updateGuardrails(t){try{c.snapshot=await j.updateGuardrails(t),T("telemetry")}catch(e){c.errorToast=String(e),T("full")}},async toggleFault(t){try{c.snapshot=await j.toggleFaultInjection(t),T("full")}catch(e){c.errorToast=String(e),T("full")}},async sendChatPrompt(t){const e=t.trim();if(!e||c.streaming)return;const i={id:`u-${Date.now()}`,role:"user",content:e,createdAt:Date.now()},n=`a-${Date.now()+1}`,a={id:n,role:"assistant",content:"",createdAt:Date.now(),failoverBanner:null};c.messages=[...c.messages,i,a],c.streaming=!0,c.failoverBanner=null,T("chat");const r=c.snapshot?.peers.filter(l=>l.health!=="dead").length??1;try{await j.chatGenerate(e,l=>{const o=c.messages.find(s=>s.id===n);if(o)if(l.kind==="tokenBatch")c.liveTokPerSec=l.tokPerSec,o.content+=l.text,o.metrics={tokPerSec:l.tokPerSec,devices:r},T("chat");else if(l.kind==="failover"){const s=`${l.deadPeer} went offline — switched to ${l.standbyPeer} in ${(l.recoveryMs/1e3).toFixed(1)}s`;c.failoverBanner=s,o.failoverBanner=s,T("chat")}else l.kind==="done"&&(c.streaming=!1,c.liveTokPerSec=l.avgTokPerSec,o.metrics={tokPerSec:l.avgTokPerSec,devices:r},T("chat"))})}catch(l){c.streaming=!1,c.errorToast=String(l),T("full")}}},qe=["Summarize how our connected laptops share this model","Write a clean Python function to sort tasks by priority","Give me 5 study tips for computer networks exams"];function cn(){const t=c.catalog.find(e=>e.id===c.snapshot?.activeModelId);return c.messages.length===0?`
      <div class="chat-empty">
        <div class="chat-empty-icon">${R.chat}</div>
        <h2>${P(t?.name??"Qwen2.5-14B")}</h2>
        <p>Ask anything. Your connected devices answer together locally.</p>
        <div class="prompt-list">
          ${qe.map((e,i)=>`
              <button type="button" class="prompt-btn" data-sample-prompt="${i}">
                ${P(e)}
              </button>
            `).join("")}
        </div>
      </div>
    `:`
    <div class="chat-center messages-list">
      ${c.messages.map(e=>`
          <div class="msg-row ${e.role}">
            <div class="msg-bubble">
              ${e.failoverBanner?`<div class="msg-notice">${P(e.failoverBanner)}</div>`:""}
              <div class="msg-text">${P(e.content||"...")}</div>
              ${e.role==="assistant"&&e.metrics?`<div class="msg-meta tabular">
                      <span>${e.metrics.tokPerSec} tok/s</span>
                      <span>${e.metrics.devices} ${e.metrics.devices===1?"device":"devices"}</span>
                    </div>`:""}
            </div>
          </div>
        `).join("")}
    </div>
  `}function dn(t){t.innerHTML=`
    <div class="chat-shell">
      <div class="chat-stats-bar">
        <span id="chat-model-label"></span>
        <div class="chat-stats-pills tabular">
          <span id="chat-speed-label"></span>
          <span id="chat-devices-label"></span>
        </div>
      </div>

      <div id="chat-failover-slot"></div>

      <div id="chat-feed" class="chat-feed scroller"></div>

      <div class="chat-composer">
        <form id="chat-form" class="composer-form">
          <label for="chat-input" class="sr-only">Message</label>
          <textarea
            id="chat-input"
            class="textarea composer-input"
            rows="1"
            placeholder="Message your swarm..."
          ></textarea>
          <button id="chat-send-btn" type="submit" class="btn btn-primary">
            ${R.send}
            <span>Send</span>
          </button>
        </form>
      </div>
    </div>
  `;const e=t.querySelector("#chat-form"),i=t.querySelector("#chat-input");e.addEventListener("submit",n=>{n.preventDefault();const a=i.value.trim();!a||c.streaming||(i.value="",i.style.height="",N.sendChatPrompt(a))}),i.addEventListener("keydown",n=>{if(n.key==="Enter"&&!n.shiftKey){if(n.preventDefault(),n.isComposing||n.keyCode===229)return;e.requestSubmit()}}),i.addEventListener("input",()=>{i.style.height="auto",i.style.height=`${Math.min(140,i.scrollHeight)}px`,De(t)}),je(t,!0)}function De(t){const e=t.querySelector("#chat-input"),i=t.querySelector("#chat-send-btn");if(!e||!i)return;i.disabled=c.streaming||!e.value.trim();const n=i.querySelector("span");n&&(n.textContent=c.streaming?"Sending...":"Send")}function je(t,e){const i=c.catalog.find(s=>s.id===c.snapshot?.activeModelId),n=c.snapshot?.peers.filter(s=>s.health!=="dead").length??0,a=t.querySelector("#chat-model-label"),r=t.querySelector("#chat-speed-label"),l=t.querySelector("#chat-devices-label"),o=t.querySelector("#chat-failover-slot");if(a&&(a.textContent=i?.name??"Qwen2.5-14B"),r&&(r.textContent=c.liveTokPerSec>0?`${c.liveTokPerSec} tok/s`:"Ready"),l&&(l.textContent=`${n} ${n===1?"device":"devices"}`),o&&(o.innerHTML=c.failoverBanner?`<div class="msg-notice" style="margin: 12px 28px 0">${P(c.failoverBanner)}</div>`:""),De(t),e){const s=t.querySelector("#chat-feed");s&&(s.innerHTML=cn(),s.querySelectorAll("[data-sample-prompt]").forEach(d=>{d.addEventListener("click",()=>{const f=Number(d.dataset.samplePrompt),h=qe[f];h&&N.sendChatPrompt(h)})}),s.scrollTop=s.scrollHeight)}}function Ot(t){t.style.setProperty("--attr-min",t.min||"20"),t.style.setProperty("--attr-max",t.max||"85"),t.style.setProperty("--control-value",t.value)}function un(t){const e=c.snapshot?.guardrails??{ramCapPercent:65,pauseOnLowBattery:!0,batteryThresholdPercent:20,openaiGatewayEnabled:!1,openaiGatewayPort:8420};t.innerHTML=`
    <div class="equal-grid">
      <section class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">Host a Swarm</h2>
            <p class="card-subtitle">Start a room on your Wi-Fi so other devices can join.</p>
          </div>
        </div>

        <form id="host-swarm-form" class="input-row">
          <label for="swarm-name-input" class="sr-only">Swarm Name</label>
          <input
            id="swarm-name-input"
            class="input"
            type="text"
            placeholder="Swarm name"
            value="${P(c.newSwarmName)}"
          />
          <button id="create-swarm-btn" type="submit" class="btn btn-primary">
            ${R.plus}
            <span id="create-swarm-label">Create</span>
          </button>
        </form>

        <div id="active-swarm-slot"></div>
      </section>

      <section class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">Nearby Devices</h2>
            <p class="card-subtitle">Devices found automatically on your Wi-Fi</p>
          </div>
          <span class="badge badge-neutral">Wi-Fi</span>
        </div>

        <div id="discovered-peers-slot" class="discovered-list"></div>
      </section>

      <section class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">Join a Swarm</h2>
            <p class="card-subtitle">Enter the host's 6-digit PIN or paste an invite link.</p>
          </div>
        </div>

        <form id="join-pin-form" class="stack" style="gap: 12px">
          <div class="form-grid-2">
            <div class="field">
              <label for="join-addr" class="field-label">Host Address</label>
              <input
                id="join-addr"
                class="input mono"
                type="text"
                placeholder="192.168.1.24:51820"
                value="${P(c.joinAddr)}"
              />
            </div>
            <div class="field">
              <label for="join-swarm-id" class="field-label">Swarm ID</label>
              <input
                id="join-swarm-id"
                class="input mono"
                type="text"
                placeholder="7f4a9c2e1b8d3056"
                value="${P(c.joinSwarmId)}"
              />
            </div>
          </div>

          <div class="input-row" style="align-items: flex-end">
            <div class="field" style="flex: 1">
              <label for="join-pin" class="field-label">6-Digit PIN</label>
              <input
                id="join-pin"
                class="input mono"
                type="text"
                inputmode="numeric"
                maxlength="6"
                placeholder="482910"
                value="${P(c.joinPin)}"
              />
            </div>
            <button id="join-pin-btn" type="submit" class="btn btn-primary">Join</button>
          </div>
        </form>

        <div class="divider-label">or use invite link</div>

        <form id="join-uri-form" class="input-row">
          <label for="join-uri" class="sr-only">Invite Link</label>
          <input
            id="join-uri"
            class="input mono"
            type="text"
            placeholder="clustup://..."
            value="${P(c.joinUri)}"
          />
          <button id="join-uri-btn" type="submit" class="btn btn-secondary">Connect</button>
        </form>
      </section>

      <section class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">Device Limits</h2>
            <p class="card-subtitle">Control how much this laptop shares</p>
          </div>
        </div>

        <div class="stack" style="gap: 14px">
          <div>
            <div style="display: flex; justify-content: space-between; font-size: 12.5px; margin-bottom: 4px">
              <label for="ram-cap-slider" style="font-weight: 500">Memory Limit</label>
              <span id="ram-cap-readout" class="tabular" style="color: var(--accent-text)"></span>
            </div>
            <input
              id="ram-cap-slider"
              class="range-slider"
              type="range"
              min="20"
              max="85"
              step="5"
              value="${e.ramCapPercent}"
            />
            <div style="display: flex; justify-content: space-between; font-size: 11px; color: var(--text-muted)">
              <span>20%</span>
              <span>50%</span>
              <span>85%</span>
            </div>
          </div>

          <label class="setting-row" for="battery-switch">
            <div>
              <div class="setting-title">Pause on low battery</div>
              <div class="setting-sub">Stops sharing below ${e.batteryThresholdPercent}% charge</div>
            </div>
            <input
              id="battery-switch"
              type="checkbox"
              switch
              ${e.pauseOnLowBattery?"checked":""}
            />
          </label>

          <label class="setting-row" for="api-switch">
            <div>
              <div class="setting-title">Local API</div>
              <div class="setting-sub mono">localhost:${e.openaiGatewayPort}/v1</div>
            </div>
            <input
              id="api-switch"
              type="checkbox"
              switch
              ${e.openaiGatewayEnabled?"checked":""}
            />
          </label>
        </div>
      </section>
    </div>
  `;const i=t.querySelector("#swarm-name-input"),n=t.querySelector("#join-addr"),a=t.querySelector("#join-swarm-id"),r=t.querySelector("#join-pin"),l=t.querySelector("#join-uri"),o=t.querySelector("#ram-cap-slider"),s=t.querySelector("#battery-switch"),d=t.querySelector("#api-switch");Ot(o),i.addEventListener("input",()=>{c.newSwarmName=i.value}),t.querySelector("#host-swarm-form").addEventListener("submit",h=>{h.preventDefault(),N.createSwarm(c.newSwarmName)});const f=()=>{const h=t.querySelector("#join-pin-btn"),p=t.querySelector("#join-uri-btn");h&&(h.disabled=c.busy||!c.joinAddr.trim()||!c.joinSwarmId.trim()||c.joinPin.length!==6),p&&(p.disabled=c.busy||!c.joinUri.trim())};n.addEventListener("input",()=>{c.joinAddr=n.value,f()}),a.addEventListener("input",()=>{c.joinSwarmId=a.value,f()}),r.addEventListener("input",()=>{r.value=r.value.replace(/\D/g,"").slice(0,6),c.joinPin=r.value,f()}),l.addEventListener("input",()=>{c.joinUri=l.value,f()}),t.querySelector("#join-pin-form").addEventListener("submit",h=>{h.preventDefault(),!(!c.joinAddr.trim()||!c.joinSwarmId.trim()||c.joinPin.length!==6)&&N.joinByPin(c.joinAddr.trim(),c.joinSwarmId.trim(),c.joinPin.trim())}),t.querySelector("#join-uri-form").addEventListener("submit",h=>{h.preventDefault(),c.joinUri.trim()&&N.joinByLink(c.joinUri.trim())}),o.addEventListener("input",()=>{Ot(o);const h=c.snapshot?.guardrails;if(!h)return;const p=Number(o.value);o.setAttribute("aria-valuetext",`${p}%`),N.updateGuardrails({...h,ramCapPercent:p})}),s.addEventListener("change",()=>{const h=c.snapshot?.guardrails;h&&N.updateGuardrails({...h,pauseOnLowBattery:s.checked})}),d.addEventListener("change",()=>{const h=c.snapshot?.guardrails;h&&N.updateGuardrails({...h,openaiGatewayEnabled:d.checked})}),Fe(t)}function Fe(t){const e=c.snapshot,i=t.querySelector("#create-swarm-label"),n=t.querySelector("#create-swarm-btn");i&&(i.textContent=e?.inSwarm?"New Swarm":"Create"),n&&(n.disabled=c.busy);const a=t.querySelector("#join-addr"),r=t.querySelector("#join-swarm-id");a&&document.activeElement!==a&&(a.value=c.joinAddr),r&&document.activeElement!==r&&(r.value=c.joinSwarmId);const l=t.querySelector("#join-pin-btn"),o=t.querySelector("#join-uri-btn");l&&(l.disabled=c.busy||!c.joinAddr.trim()||!c.joinSwarmId.trim()||c.joinPin.length!==6),o&&(o.disabled=c.busy||!c.joinUri.trim());const s=t.querySelector("#active-swarm-slot");s&&(e?.inSwarm?(s.innerHTML=`
        <div class="active-swarm-box">
          <div>
            <div style="font-size: 13px; font-weight: 600">${P(e.swarmName)}</div>
            <div class="mono" style="font-size: 11.5px; color: var(--text-muted); margin-top: 2px">
              ${P(e.localListenAddr)}
            </div>
          </div>
          <div style="display: flex; gap: 8px">
            <button type="button" class="btn btn-sm btn-secondary" id="connect-show-pin">PIN &amp; QR</button>
            <button type="button" class="btn btn-sm btn-danger-soft" id="connect-leave-btn">Leave</button>
          </div>
        </div>
      `,s.querySelector("#connect-show-pin")?.addEventListener("click",()=>{N.startPairing()}),s.querySelector("#connect-leave-btn")?.addEventListener("click",()=>{N.leaveSwarm()})):s.innerHTML="");const d=t.querySelector("#discovered-peers-slot");if(d){const p=e?.discoveredPeers??[];p.length===0?d.innerHTML='<div class="empty-box">Looking for nearby devices on your Wi-Fi...</div>':(d.innerHTML=p.map((u,m)=>`
          <div class="discovered-item">
            <div style="min-width: 0">
              <div style="font-size: 13px; font-weight: 500">${P(u.hostname)}</div>
              <div class="tabular" style="font-size: 11.5px; color: var(--text-muted); margin-top: 2px">
                ${P(u.addr)} · ${(u.usableMemMb/1024).toFixed(1)} GB RAM
              </div>
            </div>
            <button type="button" class="btn btn-sm btn-secondary" data-fill-peer="${m}">Use</button>
          </div>
        `).join(""),d.querySelectorAll("[data-fill-peer]").forEach(u=>{u.addEventListener("click",()=>{const m=p[Number(u.dataset.fillPeer)];m&&N.fillJoinForm(m.addr,m.swarmId)})}))}const f=t.querySelector("#ram-cap-readout"),h=t.querySelector("#ram-cap-slider");f&&e&&(f.textContent=`${e.guardrails.ramCapPercent}% (${nt(e.localHardware.usableMemoryBytes)})`),h&&e&&document.activeElement!==h&&(h.value=String(e.guardrails.ramCapPercent),Ot(h))}function hn(t){const e=c.snapshot,i=e?.peers.filter(o=>o.health!=="dead")??[],n=i.reduce((o,s)=>o+s.usableMemoryBytes,0),a=c.catalog.map(o=>{const s=e?.activeModelId===o.id,d=(o.targetSizeGb+o.kvCacheGbAt4k)*_,f=d*2+o.draftSizeGb*_,h=n>=d,p=i.length>1&&n>=f,u=h?p?{cls:"badge-green",text:"Backup Ready"}:{cls:"badge-accent",text:"Fits Swarm"}:{cls:"badge-red",text:`Needs ${((d-n)/_).toFixed(1)} GB more`},m=(o.targetSizeGb/Math.max(i.length,1)).toFixed(1);return`
        <article class="model-card ${s?"active":""}">
          <div>
            <div class="model-card-top">
              <h2 class="model-name">${P(o.name)}</h2>
              <span class="badge ${u.cls}">${P(u.text)}</span>
            </div>
            <p class="model-desc">${P(sn(o))}</p>
          </div>

          <div class="model-stats-row tabular">
            <span>Size: <strong>${o.targetSizeGb.toFixed(1)} GB</strong></span>
            <span>Per device: <strong>~${m} GB</strong></span>
            <span>Layers: <strong>${o.totalLayers}</strong></span>
          </div>

          <div class="model-card-bottom">
            <span style="font-size: 12px; color: var(--text-muted)">${P(o.recommendedRamLabel)}</span>
            <button
              type="button"
              class="btn btn-sm ${s?"btn-success-soft":"btn-primary"}"
              data-select-model="${P(o.id)}"
              ${s||c.busy?"disabled":""}
            >
              ${s?`${R.check} Active`:"Select"}
            </button>
          </div>
        </article>
      `}).join(""),r=e?.shardPlan?.assignments??[];t.innerHTML=`
    <div class="stack">
      <div class="models-grid">${a}</div>

      ${r.length>0?`
        <section class="card">
          <div class="card-header">
            <h2 class="card-title">Model Split</h2>
            <span class="badge badge-neutral tabular">${nt(n)} shared</span>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Device</th>
                  <th>Main Layers</th>
                  <th>Backup Layers</th>
                  <th>Download</th>
                  <th>Available RAM</th>
                </tr>
              </thead>
              <tbody>
                ${r.map(o=>`
                    <tr>
                      <td style="font-weight: 500">${P(o.hostname)}</td>
                      <td class="tabular">${o.primary.end-o.primary.start}</td>
                      <td class="tabular table-muted">
                        ${o.standby.length>0?o.standby.reduce((s,d)=>s+(d.end-d.start),0):"—"}
                      </td>
                      <td class="tabular">${nt(o.primaryBytes+o.standbyBytes)}</td>
                      <td class="tabular table-muted">${nt(o.usableBytes)}</td>
                    </tr>
                  `).join("")}
              </tbody>
            </table>
          </div>
        </section>
      `:""}

      <section id="gguf-dropzone" class="dropzone">
        <div style="margin-bottom: 6px; color: var(--text-muted)">${R.upload}</div>
        <div style="font-size: 13px; font-weight: 500; color: var(--text-primary)">
          Drop a local .gguf file to share with your swarm
        </div>
        ${c.droppedFile?`<div class="badge badge-accent" style="margin-top: 10px">${P(c.droppedFile)}</div>`:""}
      </section>
    </div>
  `,t.querySelectorAll("[data-select-model]").forEach(o=>{o.addEventListener("click",()=>{const s=o.dataset.selectModel;s&&N.selectModel(s)})});const l=t.querySelector("#gguf-dropzone");l&&(l.addEventListener("dragover",o=>{o.preventDefault(),l.classList.add("drag-over")}),l.addEventListener("dragleave",()=>{l.classList.remove("drag-over")}),l.addEventListener("drop",o=>{o.preventDefault(),l.classList.remove("drag-over");const s=o.dataTransfer?.files?.[0];s&&N.setDroppedFile(`${s.name} (${(s.size/_).toFixed(2)} GB)`)}))}function fn(t){return t&&t.__esModule&&Object.prototype.hasOwnProperty.call(t,"default")?t.default:t}var et={},bt,ne;function pn(){return ne||(ne=1,bt=function(){return typeof Promise=="function"&&Promise.prototype&&Promise.prototype.then}),bt}var wt={},Q={},ae;function J(){if(ae)return Q;ae=1;let t;const e=[0,26,44,70,100,134,172,196,242,292,346,404,466,532,581,655,733,815,901,991,1085,1156,1258,1364,1474,1588,1706,1828,1921,2051,2185,2323,2465,2611,2761,2876,3034,3196,3362,3532,3706];return Q.getSymbolSize=function(n){if(!n)throw new Error('"version" cannot be null or undefined');if(n<1||n>40)throw new Error('"version" should be in range from 1 to 40');return n*4+17},Q.getSymbolTotalCodewords=function(n){return e[n]},Q.getBCHDigit=function(i){let n=0;for(;i!==0;)n++,i>>>=1;return n},Q.setToSJISFunction=function(n){if(typeof n!="function")throw new Error('"toSJISFunc" is not a valid function.');t=n},Q.isKanjiModeEnabled=function(){return typeof t<"u"},Q.toSJIS=function(n){return t(n)},Q}var St={},ie;function Wt(){return ie||(ie=1,(function(t){t.L={bit:1},t.M={bit:0},t.Q={bit:3},t.H={bit:2};function e(i){if(typeof i!="string")throw new Error("Param is not a string");switch(i.toLowerCase()){case"l":case"low":return t.L;case"m":case"medium":return t.M;case"q":case"quartile":return t.Q;case"h":case"high":return t.H;default:throw new Error("Unknown EC Level: "+i)}}t.isValid=function(n){return n&&typeof n.bit<"u"&&n.bit>=0&&n.bit<4},t.from=function(n,a){if(t.isValid(n))return n;try{return e(n)}catch{return a}}})(St)),St}var Mt,re;function mn(){if(re)return Mt;re=1;function t(){this.buffer=[],this.length=0}return t.prototype={get:function(e){const i=Math.floor(e/8);return(this.buffer[i]>>>7-e%8&1)===1},put:function(e,i){for(let n=0;n<i;n++)this.putBit((e>>>i-n-1&1)===1)},getLengthInBits:function(){return this.length},putBit:function(e){const i=Math.floor(this.length/8);this.buffer.length<=i&&this.buffer.push(0),e&&(this.buffer[i]|=128>>>this.length%8),this.length++}},Mt=t,Mt}var Bt,se;function gn(){if(se)return Bt;se=1;function t(e){if(!e||e<1)throw new Error("BitMatrix size must be defined and greater than 0");this.size=e,this.data=new Uint8Array(e*e),this.reservedBit=new Uint8Array(e*e)}return t.prototype.set=function(e,i,n,a){const r=e*this.size+i;this.data[r]=n,a&&(this.reservedBit[r]=!0)},t.prototype.get=function(e,i){return this.data[e*this.size+i]},t.prototype.xor=function(e,i,n){this.data[e*this.size+i]^=n},t.prototype.isReserved=function(e,i){return this.reservedBit[e*this.size+i]},Bt=t,Bt}var Et={},oe;function vn(){return oe||(oe=1,(function(t){const e=J().getSymbolSize;t.getRowColCoords=function(n){if(n===1)return[];const a=Math.floor(n/7)+2,r=e(n),l=r===145?26:Math.ceil((r-13)/(2*a-2))*2,o=[r-7];for(let s=1;s<a-1;s++)o[s]=o[s-1]-l;return o.push(6),o.reverse()},t.getPositions=function(n){const a=[],r=t.getRowColCoords(n),l=r.length;for(let o=0;o<l;o++)for(let s=0;s<l;s++)o===0&&s===0||o===0&&s===l-1||o===l-1&&s===0||a.push([r[o],r[s]]);return a}})(Et)),Et}var Ct={},le;function yn(){if(le)return Ct;le=1;const t=J().getSymbolSize,e=7;return Ct.getPositions=function(n){const a=t(n);return[[0,0],[a-e,0],[0,a-e]]},Ct}var kt={},ce;function bn(){return ce||(ce=1,(function(t){t.Patterns={PATTERN000:0,PATTERN001:1,PATTERN010:2,PATTERN011:3,PATTERN100:4,PATTERN101:5,PATTERN110:6,PATTERN111:7};const e={N1:3,N2:3,N3:40,N4:10};t.isValid=function(a){return a!=null&&a!==""&&!isNaN(a)&&a>=0&&a<=7},t.from=function(a){return t.isValid(a)?parseInt(a,10):void 0},t.getPenaltyN1=function(a){const r=a.size;let l=0,o=0,s=0,d=null,f=null;for(let h=0;h<r;h++){o=s=0,d=f=null;for(let p=0;p<r;p++){let u=a.get(h,p);u===d?o++:(o>=5&&(l+=e.N1+(o-5)),d=u,o=1),u=a.get(p,h),u===f?s++:(s>=5&&(l+=e.N1+(s-5)),f=u,s=1)}o>=5&&(l+=e.N1+(o-5)),s>=5&&(l+=e.N1+(s-5))}return l},t.getPenaltyN2=function(a){const r=a.size;let l=0;for(let o=0;o<r-1;o++)for(let s=0;s<r-1;s++){const d=a.get(o,s)+a.get(o,s+1)+a.get(o+1,s)+a.get(o+1,s+1);(d===4||d===0)&&l++}return l*e.N2},t.getPenaltyN3=function(a){const r=a.size;let l=0,o=0,s=0;for(let d=0;d<r;d++){o=s=0;for(let f=0;f<r;f++)o=o<<1&2047|a.get(d,f),f>=10&&(o===1488||o===93)&&l++,s=s<<1&2047|a.get(f,d),f>=10&&(s===1488||s===93)&&l++}return l*e.N3},t.getPenaltyN4=function(a){let r=0;const l=a.data.length;for(let s=0;s<l;s++)r+=a.data[s];return Math.abs(Math.ceil(r*100/l/5)-10)*e.N4};function i(n,a,r){switch(n){case t.Patterns.PATTERN000:return(a+r)%2===0;case t.Patterns.PATTERN001:return a%2===0;case t.Patterns.PATTERN010:return r%3===0;case t.Patterns.PATTERN011:return(a+r)%3===0;case t.Patterns.PATTERN100:return(Math.floor(a/2)+Math.floor(r/3))%2===0;case t.Patterns.PATTERN101:return a*r%2+a*r%3===0;case t.Patterns.PATTERN110:return(a*r%2+a*r%3)%2===0;case t.Patterns.PATTERN111:return(a*r%3+(a+r)%2)%2===0;default:throw new Error("bad maskPattern:"+n)}}t.applyMask=function(a,r){const l=r.size;for(let o=0;o<l;o++)for(let s=0;s<l;s++)r.isReserved(s,o)||r.xor(s,o,i(a,s,o))},t.getBestMask=function(a,r){const l=Object.keys(t.Patterns).length;let o=0,s=1/0;for(let d=0;d<l;d++){r(d),t.applyMask(d,a);const f=t.getPenaltyN1(a)+t.getPenaltyN2(a)+t.getPenaltyN3(a)+t.getPenaltyN4(a);t.applyMask(d,a),f<s&&(s=f,o=d)}return o}})(kt)),kt}var dt={},de;function Ue(){if(de)return dt;de=1;const t=Wt(),e=[1,1,1,1,1,1,1,1,1,1,2,2,1,2,2,4,1,2,4,4,2,4,4,4,2,4,6,5,2,4,6,6,2,5,8,8,4,5,8,8,4,5,8,11,4,8,10,11,4,9,12,16,4,9,16,16,6,10,12,18,6,10,17,16,6,11,16,19,6,13,18,21,7,14,21,25,8,16,20,25,8,17,23,25,9,17,23,34,9,18,25,30,10,20,27,32,12,21,29,35,12,23,34,37,12,25,34,40,13,26,35,42,14,28,38,45,15,29,40,48,16,31,43,51,17,33,45,54,18,35,48,57,19,37,51,60,19,38,53,63,20,40,56,66,21,43,59,70,22,45,62,74,24,47,65,77,25,49,68,81],i=[7,10,13,17,10,16,22,28,15,26,36,44,20,36,52,64,26,48,72,88,36,64,96,112,40,72,108,130,48,88,132,156,60,110,160,192,72,130,192,224,80,150,224,264,96,176,260,308,104,198,288,352,120,216,320,384,132,240,360,432,144,280,408,480,168,308,448,532,180,338,504,588,196,364,546,650,224,416,600,700,224,442,644,750,252,476,690,816,270,504,750,900,300,560,810,960,312,588,870,1050,336,644,952,1110,360,700,1020,1200,390,728,1050,1260,420,784,1140,1350,450,812,1200,1440,480,868,1290,1530,510,924,1350,1620,540,980,1440,1710,570,1036,1530,1800,570,1064,1590,1890,600,1120,1680,1980,630,1204,1770,2100,660,1260,1860,2220,720,1316,1950,2310,750,1372,2040,2430];return dt.getBlocksCount=function(a,r){switch(r){case t.L:return e[(a-1)*4+0];case t.M:return e[(a-1)*4+1];case t.Q:return e[(a-1)*4+2];case t.H:return e[(a-1)*4+3];default:return}},dt.getTotalCodewordsCount=function(a,r){switch(r){case t.L:return i[(a-1)*4+0];case t.M:return i[(a-1)*4+1];case t.Q:return i[(a-1)*4+2];case t.H:return i[(a-1)*4+3];default:return}},dt}var $t={},rt={},ue;function wn(){if(ue)return rt;ue=1;const t=new Uint8Array(512),e=new Uint8Array(256);return(function(){let n=1;for(let a=0;a<255;a++)t[a]=n,e[n]=a,n<<=1,n&256&&(n^=285);for(let a=255;a<512;a++)t[a]=t[a-255]})(),rt.log=function(n){if(n<1)throw new Error("log("+n+")");return e[n]},rt.exp=function(n){return t[n]},rt.mul=function(n,a){return n===0||a===0?0:t[e[n]+e[a]]},rt}var he;function Sn(){return he||(he=1,(function(t){const e=wn();t.mul=function(n,a){const r=new Uint8Array(n.length+a.length-1);for(let l=0;l<n.length;l++)for(let o=0;o<a.length;o++)r[l+o]^=e.mul(n[l],a[o]);return r},t.mod=function(n,a){let r=new Uint8Array(n);for(;r.length-a.length>=0;){const l=r[0];for(let s=0;s<a.length;s++)r[s]^=e.mul(a[s],l);let o=0;for(;o<r.length&&r[o]===0;)o++;r=r.slice(o)}return r},t.generateECPolynomial=function(n){let a=new Uint8Array([1]);for(let r=0;r<n;r++)a=t.mul(a,new Uint8Array([1,e.exp(r)]));return a}})($t)),$t}var xt,fe;function Mn(){if(fe)return xt;fe=1;const t=Sn();function e(i){this.genPoly=void 0,this.degree=i,this.degree&&this.initialize(this.degree)}return e.prototype.initialize=function(n){this.degree=n,this.genPoly=t.generateECPolynomial(this.degree)},e.prototype.encode=function(n){if(!this.genPoly)throw new Error("Encoder not initialized");const a=new Uint8Array(n.length+this.degree);a.set(n);const r=t.mod(a,this.genPoly),l=this.degree-r.length;if(l>0){const o=new Uint8Array(this.degree);return o.set(r,l),o}return r},xt=e,xt}var Lt={},Pt={},It={},pe;function Ge(){return pe||(pe=1,It.isValid=function(e){return!isNaN(e)&&e>=1&&e<=40}),It}var z={},me;function He(){if(me)return z;me=1;const t="[0-9]+",e="[A-Z $%*+\\-./:]+";let i="(?:[u3000-u303F]|[u3040-u309F]|[u30A0-u30FF]|[uFF00-uFFEF]|[u4E00-u9FAF]|[u2605-u2606]|[u2190-u2195]|u203B|[u2010u2015u2018u2019u2025u2026u201Cu201Du2225u2260]|[u0391-u0451]|[u00A7u00A8u00B1u00B4u00D7u00F7])+";i=i.replace(/u/g,"\\u");const n="(?:(?![A-Z0-9 $%*+\\-./:]|"+i+`)(?:.|[\r
]))+`;z.KANJI=new RegExp(i,"g"),z.BYTE_KANJI=new RegExp("[^A-Z0-9 $%*+\\-./:]+","g"),z.BYTE=new RegExp(n,"g"),z.NUMERIC=new RegExp(t,"g"),z.ALPHANUMERIC=new RegExp(e,"g");const a=new RegExp("^"+i+"$"),r=new RegExp("^"+t+"$"),l=new RegExp("^[A-Z0-9 $%*+\\-./:]+$");return z.testKanji=function(s){return a.test(s)},z.testNumeric=function(s){return r.test(s)},z.testAlphanumeric=function(s){return l.test(s)},z}var ge;function Y(){return ge||(ge=1,(function(t){const e=Ge(),i=He();t.NUMERIC={id:"Numeric",bit:1,ccBits:[10,12,14]},t.ALPHANUMERIC={id:"Alphanumeric",bit:2,ccBits:[9,11,13]},t.BYTE={id:"Byte",bit:4,ccBits:[8,16,16]},t.KANJI={id:"Kanji",bit:8,ccBits:[8,10,12]},t.MIXED={bit:-1},t.getCharCountIndicator=function(r,l){if(!r.ccBits)throw new Error("Invalid mode: "+r);if(!e.isValid(l))throw new Error("Invalid version: "+l);return l>=1&&l<10?r.ccBits[0]:l<27?r.ccBits[1]:r.ccBits[2]},t.getBestModeForData=function(r){return i.testNumeric(r)?t.NUMERIC:i.testAlphanumeric(r)?t.ALPHANUMERIC:i.testKanji(r)?t.KANJI:t.BYTE},t.toString=function(r){if(r&&r.id)return r.id;throw new Error("Invalid mode")},t.isValid=function(r){return r&&r.bit&&r.ccBits};function n(a){if(typeof a!="string")throw new Error("Param is not a string");switch(a.toLowerCase()){case"numeric":return t.NUMERIC;case"alphanumeric":return t.ALPHANUMERIC;case"kanji":return t.KANJI;case"byte":return t.BYTE;default:throw new Error("Unknown mode: "+a)}}t.from=function(r,l){if(t.isValid(r))return r;try{return n(r)}catch{return l}}})(Pt)),Pt}var ve;function Bn(){return ve||(ve=1,(function(t){const e=J(),i=Ue(),n=Wt(),a=Y(),r=Ge(),l=7973,o=e.getBCHDigit(l);function s(p,u,m){for(let M=1;M<=40;M++)if(u<=t.getCapacity(M,m,p))return M}function d(p,u){return a.getCharCountIndicator(p,u)+4}function f(p,u){let m=0;return p.forEach(function(M){const g=d(M.mode,u);m+=g+M.getBitsLength()}),m}function h(p,u){for(let m=1;m<=40;m++)if(f(p,m)<=t.getCapacity(m,u,a.MIXED))return m}t.from=function(u,m){return r.isValid(u)?parseInt(u,10):m},t.getCapacity=function(u,m,M){if(!r.isValid(u))throw new Error("Invalid QR Code version");typeof M>"u"&&(M=a.BYTE);const g=e.getSymbolTotalCodewords(u),v=i.getTotalCodewordsCount(u,m),y=(g-v)*8;if(M===a.MIXED)return y;const S=y-d(M,u);switch(M){case a.NUMERIC:return Math.floor(S/10*3);case a.ALPHANUMERIC:return Math.floor(S/11*2);case a.KANJI:return Math.floor(S/13);case a.BYTE:default:return Math.floor(S/8)}},t.getBestVersionForData=function(u,m){let M;const g=n.from(m,n.M);if(Array.isArray(u)){if(u.length>1)return h(u,g);if(u.length===0)return 1;M=u[0]}else M=u;return s(M.mode,M.getLength(),g)},t.getEncodedBits=function(u){if(!r.isValid(u)||u<7)throw new Error("Invalid QR Code version");let m=u<<12;for(;e.getBCHDigit(m)-o>=0;)m^=l<<e.getBCHDigit(m)-o;return u<<12|m}})(Lt)),Lt}var Rt={},ye;function En(){if(ye)return Rt;ye=1;const t=J(),e=1335,i=21522,n=t.getBCHDigit(e);return Rt.getEncodedBits=function(r,l){const o=r.bit<<3|l;let s=o<<10;for(;t.getBCHDigit(s)-n>=0;)s^=e<<t.getBCHDigit(s)-n;return(o<<10|s)^i},Rt}var Tt={},At,be;function Cn(){if(be)return At;be=1;const t=Y();function e(i){this.mode=t.NUMERIC,this.data=i.toString()}return e.getBitsLength=function(n){return 10*Math.floor(n/3)+(n%3?n%3*3+1:0)},e.prototype.getLength=function(){return this.data.length},e.prototype.getBitsLength=function(){return e.getBitsLength(this.data.length)},e.prototype.write=function(n){let a,r,l;for(a=0;a+3<=this.data.length;a+=3)r=this.data.substr(a,3),l=parseInt(r,10),n.put(l,10);const o=this.data.length-a;o>0&&(r=this.data.substr(a),l=parseInt(r,10),n.put(l,o*3+1))},At=e,At}var _t,we;function kn(){if(we)return _t;we=1;const t=Y(),e=["0","1","2","3","4","5","6","7","8","9","A","B","C","D","E","F","G","H","I","J","K","L","M","N","O","P","Q","R","S","T","U","V","W","X","Y","Z"," ","$","%","*","+","-",".","/",":"];function i(n){this.mode=t.ALPHANUMERIC,this.data=n}return i.getBitsLength=function(a){return 11*Math.floor(a/2)+6*(a%2)},i.prototype.getLength=function(){return this.data.length},i.prototype.getBitsLength=function(){return i.getBitsLength(this.data.length)},i.prototype.write=function(a){let r;for(r=0;r+2<=this.data.length;r+=2){let l=e.indexOf(this.data[r])*45;l+=e.indexOf(this.data[r+1]),a.put(l,11)}this.data.length%2&&a.put(e.indexOf(this.data[r]),6)},_t=i,_t}var Nt,Se;function $n(){if(Se)return Nt;Se=1;const t=Y();function e(i){this.mode=t.BYTE,typeof i=="string"?this.data=new TextEncoder().encode(i):this.data=new Uint8Array(i)}return e.getBitsLength=function(n){return n*8},e.prototype.getLength=function(){return this.data.length},e.prototype.getBitsLength=function(){return e.getBitsLength(this.data.length)},e.prototype.write=function(i){for(let n=0,a=this.data.length;n<a;n++)i.put(this.data[n],8)},Nt=e,Nt}var qt,Me;function xn(){if(Me)return qt;Me=1;const t=Y(),e=J();function i(n){this.mode=t.KANJI,this.data=n}return i.getBitsLength=function(a){return a*13},i.prototype.getLength=function(){return this.data.length},i.prototype.getBitsLength=function(){return i.getBitsLength(this.data.length)},i.prototype.write=function(n){let a;for(a=0;a<this.data.length;a++){let r=e.toSJIS(this.data[a]);if(r>=33088&&r<=40956)r-=33088;else if(r>=57408&&r<=60351)r-=49472;else throw new Error("Invalid SJIS character: "+this.data[a]+`
Make sure your charset is UTF-8`);r=(r>>>8&255)*192+(r&255),n.put(r,13)}},qt=i,qt}var Dt={exports:{}},Be;function Ln(){return Be||(Be=1,(function(t){var e={single_source_shortest_paths:function(i,n,a){var r={},l={};l[n]=0;var o=e.PriorityQueue.make();o.push(n,0);for(var s,d,f,h,p,u,m,M,g;!o.empty();){s=o.pop(),d=s.value,h=s.cost,p=i[d]||{};for(f in p)p.hasOwnProperty(f)&&(u=p[f],m=h+u,M=l[f],g=typeof l[f]>"u",(g||M>m)&&(l[f]=m,o.push(f,m),r[f]=d))}if(typeof a<"u"&&typeof l[a]>"u"){var v=["Could not find a path from ",n," to ",a,"."].join("");throw new Error(v)}return r},extract_shortest_path_from_predecessor_list:function(i,n){for(var a=[],r=n;r;)a.push(r),i[r],r=i[r];return a.reverse(),a},find_path:function(i,n,a){var r=e.single_source_shortest_paths(i,n,a);return e.extract_shortest_path_from_predecessor_list(r,a)},PriorityQueue:{make:function(i){var n=e.PriorityQueue,a={},r;i=i||{};for(r in n)n.hasOwnProperty(r)&&(a[r]=n[r]);return a.queue=[],a.sorter=i.sorter||n.default_sorter,a},default_sorter:function(i,n){return i.cost-n.cost},push:function(i,n){var a={value:i,cost:n};this.queue.push(a),this.queue.sort(this.sorter)},pop:function(){return this.queue.shift()},empty:function(){return this.queue.length===0}}};t.exports=e})(Dt)),Dt.exports}var Ee;function Pn(){return Ee||(Ee=1,(function(t){const e=Y(),i=Cn(),n=kn(),a=$n(),r=xn(),l=He(),o=J(),s=Ln();function d(v){return unescape(encodeURIComponent(v)).length}function f(v,y,S){const B=[];let A;for(;(A=v.exec(S))!==null;)B.push({data:A[0],index:A.index,mode:y,length:A[0].length});return B}function h(v){const y=f(l.NUMERIC,e.NUMERIC,v),S=f(l.ALPHANUMERIC,e.ALPHANUMERIC,v);let B,A;return o.isKanjiModeEnabled()?(B=f(l.BYTE,e.BYTE,v),A=f(l.KANJI,e.KANJI,v)):(B=f(l.BYTE_KANJI,e.BYTE,v),A=[]),y.concat(S,B,A).sort(function(C,E){return C.index-E.index}).map(function(C){return{data:C.data,mode:C.mode,length:C.length}})}function p(v,y){switch(y){case e.NUMERIC:return i.getBitsLength(v);case e.ALPHANUMERIC:return n.getBitsLength(v);case e.KANJI:return r.getBitsLength(v);case e.BYTE:return a.getBitsLength(v)}}function u(v){return v.reduce(function(y,S){const B=y.length-1>=0?y[y.length-1]:null;return B&&B.mode===S.mode?(y[y.length-1].data+=S.data,y):(y.push(S),y)},[])}function m(v){const y=[];for(let S=0;S<v.length;S++){const B=v[S];switch(B.mode){case e.NUMERIC:y.push([B,{data:B.data,mode:e.ALPHANUMERIC,length:B.length},{data:B.data,mode:e.BYTE,length:B.length}]);break;case e.ALPHANUMERIC:y.push([B,{data:B.data,mode:e.BYTE,length:B.length}]);break;case e.KANJI:y.push([B,{data:B.data,mode:e.BYTE,length:d(B.data)}]);break;case e.BYTE:y.push([{data:B.data,mode:e.BYTE,length:d(B.data)}])}}return y}function M(v,y){const S={},B={start:{}};let A=["start"];for(let b=0;b<v.length;b++){const C=v[b],E=[];for(let w=0;w<C.length;w++){const L=C[w],k=""+b+w;E.push(k),S[k]={node:L,lastCount:0},B[k]={};for(let x=0;x<A.length;x++){const $=A[x];S[$]&&S[$].node.mode===L.mode?(B[$][k]=p(S[$].lastCount+L.length,L.mode)-p(S[$].lastCount,L.mode),S[$].lastCount+=L.length):(S[$]&&(S[$].lastCount=L.length),B[$][k]=p(L.length,L.mode)+4+e.getCharCountIndicator(L.mode,y))}}A=E}for(let b=0;b<A.length;b++)B[A[b]].end=0;return{map:B,table:S}}function g(v,y){let S;const B=e.getBestModeForData(v);if(S=e.from(y,B),S!==e.BYTE&&S.bit<B.bit)throw new Error('"'+v+'" cannot be encoded with mode '+e.toString(S)+`.
 Suggested mode is: `+e.toString(B));switch(S===e.KANJI&&!o.isKanjiModeEnabled()&&(S=e.BYTE),S){case e.NUMERIC:return new i(v);case e.ALPHANUMERIC:return new n(v);case e.KANJI:return new r(v);case e.BYTE:return new a(v)}}t.fromArray=function(y){return y.reduce(function(S,B){return typeof B=="string"?S.push(g(B,null)):B.data&&S.push(g(B.data,B.mode)),S},[])},t.fromString=function(y,S){const B=h(y,o.isKanjiModeEnabled()),A=m(B),b=M(A,S),C=s.find_path(b.map,"start","end"),E=[];for(let w=1;w<C.length-1;w++)E.push(b.table[C[w]].node);return t.fromArray(u(E))},t.rawSplit=function(y){return t.fromArray(h(y,o.isKanjiModeEnabled()))}})(Tt)),Tt}var Ce;function In(){if(Ce)return wt;Ce=1;const t=J(),e=Wt(),i=mn(),n=gn(),a=vn(),r=yn(),l=bn(),o=Ue(),s=Mn(),d=Bn(),f=En(),h=Y(),p=Pn();function u(b,C){const E=b.size,w=r.getPositions(C);for(let L=0;L<w.length;L++){const k=w[L][0],x=w[L][1];for(let $=-1;$<=7;$++)if(!(k+$<=-1||E<=k+$))for(let I=-1;I<=7;I++)x+I<=-1||E<=x+I||($>=0&&$<=6&&(I===0||I===6)||I>=0&&I<=6&&($===0||$===6)||$>=2&&$<=4&&I>=2&&I<=4?b.set(k+$,x+I,!0,!0):b.set(k+$,x+I,!1,!0))}}function m(b){const C=b.size;for(let E=8;E<C-8;E++){const w=E%2===0;b.set(E,6,w,!0),b.set(6,E,w,!0)}}function M(b,C){const E=a.getPositions(C);for(let w=0;w<E.length;w++){const L=E[w][0],k=E[w][1];for(let x=-2;x<=2;x++)for(let $=-2;$<=2;$++)x===-2||x===2||$===-2||$===2||x===0&&$===0?b.set(L+x,k+$,!0,!0):b.set(L+x,k+$,!1,!0)}}function g(b,C){const E=b.size,w=d.getEncodedBits(C);let L,k,x;for(let $=0;$<18;$++)L=Math.floor($/3),k=$%3+E-8-3,x=(w>>$&1)===1,b.set(L,k,x,!0),b.set(k,L,x,!0)}function v(b,C,E){const w=b.size,L=f.getEncodedBits(C,E);let k,x;for(k=0;k<15;k++)x=(L>>k&1)===1,k<6?b.set(k,8,x,!0):k<8?b.set(k+1,8,x,!0):b.set(w-15+k,8,x,!0),k<8?b.set(8,w-k-1,x,!0):k<9?b.set(8,15-k-1+1,x,!0):b.set(8,15-k-1,x,!0);b.set(w-8,8,1,!0)}function y(b,C){const E=b.size;let w=-1,L=E-1,k=7,x=0;for(let $=E-1;$>0;$-=2)for($===6&&$--;;){for(let I=0;I<2;I++)if(!b.isReserved(L,$-I)){let W=!1;x<C.length&&(W=(C[x]>>>k&1)===1),b.set(L,$-I,W),k--,k===-1&&(x++,k=7)}if(L+=w,L<0||E<=L){L-=w,w=-w;break}}}function S(b,C,E){const w=new i;E.forEach(function(I){w.put(I.mode.bit,4),w.put(I.getLength(),h.getCharCountIndicator(I.mode,b)),I.write(w)});const L=t.getSymbolTotalCodewords(b),k=o.getTotalCodewordsCount(b,C),x=(L-k)*8;for(w.getLengthInBits()+4<=x&&w.put(0,4);w.getLengthInBits()%8!==0;)w.putBit(0);const $=(x-w.getLengthInBits())/8;for(let I=0;I<$;I++)w.put(I%2?17:236,8);return B(w,b,C)}function B(b,C,E){const w=t.getSymbolTotalCodewords(C),L=o.getTotalCodewordsCount(C,E),k=w-L,x=o.getBlocksCount(C,E),$=w%x,I=x-$,W=Math.floor(w/x),at=Math.floor(k/x),Je=at+1,Kt=W-at,Ye=new s(Kt);let ft=0;const ot=new Array(x),Jt=new Array(x);let pt=0;const Xe=new Uint8Array(b.buffer);for(let X=0;X<x;X++){const gt=X<I?at:Je;ot[X]=Xe.slice(ft,ft+gt),Jt[X]=Ye.encode(ot[X]),ft+=gt,pt=Math.max(pt,gt)}const mt=new Uint8Array(w);let Yt=0,O,V;for(O=0;O<pt;O++)for(V=0;V<x;V++)O<ot[V].length&&(mt[Yt++]=ot[V][O]);for(O=0;O<Kt;O++)for(V=0;V<x;V++)mt[Yt++]=Jt[V][O];return mt}function A(b,C,E,w){let L;if(Array.isArray(b))L=p.fromArray(b);else if(typeof b=="string"){let W=C;if(!W){const at=p.rawSplit(b);W=d.getBestVersionForData(at,E)}L=p.fromString(b,W||40)}else throw new Error("Invalid data");const k=d.getBestVersionForData(L,E);if(!k)throw new Error("The amount of data is too big to be stored in a QR Code");if(!C)C=k;else if(C<k)throw new Error(`
The chosen QR Code version cannot contain this amount of data.
Minimum version required to store current data is: `+k+`.
`);const x=S(C,E,L),$=t.getSymbolSize(C),I=new n($);return u(I,C),m(I),M(I,C),v(I,E,0),C>=7&&g(I,C),y(I,x),isNaN(w)&&(w=l.getBestMask(I,v.bind(null,I,E))),l.applyMask(w,I),v(I,E,w),{modules:I,version:C,errorCorrectionLevel:E,maskPattern:w,segments:L}}return wt.create=function(C,E){if(typeof C>"u"||C==="")throw new Error("No input text");let w=e.M,L,k;return typeof E<"u"&&(w=e.from(E.errorCorrectionLevel,e.M),L=d.from(E.version),k=l.from(E.maskPattern),E.toSJISFunc&&t.setToSJISFunction(E.toSJISFunc)),A(C,L,w,k)},wt}var jt={},Ft={},ke;function ze(){return ke||(ke=1,(function(t){function e(i){if(typeof i=="number"&&(i=i.toString()),typeof i!="string")throw new Error("Color should be defined as hex string");let n=i.slice().replace("#","").split("");if(n.length<3||n.length===5||n.length>8)throw new Error("Invalid hex color: "+i);(n.length===3||n.length===4)&&(n=Array.prototype.concat.apply([],n.map(function(r){return[r,r]}))),n.length===6&&n.push("F","F");const a=parseInt(n.join(""),16);return{r:a>>24&255,g:a>>16&255,b:a>>8&255,a:a&255,hex:"#"+n.slice(0,6).join("")}}t.getOptions=function(n){n||(n={}),n.color||(n.color={});const a=typeof n.margin>"u"||n.margin===null||n.margin<0?4:n.margin,r=n.width&&n.width>=21?n.width:void 0,l=n.scale||4;return{width:r,scale:r?4:l,margin:a,color:{dark:e(n.color.dark||"#000000ff"),light:e(n.color.light||"#ffffffff")},type:n.type,rendererOpts:n.rendererOpts||{}}},t.getScale=function(n,a){return a.width&&a.width>=n+a.margin*2?a.width/(n+a.margin*2):a.scale},t.getImageWidth=function(n,a){const r=t.getScale(n,a);return Math.floor((n+a.margin*2)*r)},t.qrToImageData=function(n,a,r){const l=a.modules.size,o=a.modules.data,s=t.getScale(l,r),d=Math.floor((l+r.margin*2)*s),f=r.margin*s,h=[r.color.light,r.color.dark];for(let p=0;p<d;p++)for(let u=0;u<d;u++){let m=(p*d+u)*4,M=r.color.light;if(p>=f&&u>=f&&p<d-f&&u<d-f){const g=Math.floor((p-f)/s),v=Math.floor((u-f)/s);M=h[o[g*l+v]?1:0]}n[m++]=M.r,n[m++]=M.g,n[m++]=M.b,n[m]=M.a}}})(Ft)),Ft}var $e;function Rn(){return $e||($e=1,(function(t){const e=ze();function i(a,r,l){a.clearRect(0,0,r.width,r.height),r.style||(r.style={}),r.height=l,r.width=l,r.style.height=l+"px",r.style.width=l+"px"}function n(){try{return document.createElement("canvas")}catch{throw new Error("You need to specify a canvas element")}}t.render=function(r,l,o){let s=o,d=l;typeof s>"u"&&(!l||!l.getContext)&&(s=l,l=void 0),l||(d=n()),s=e.getOptions(s);const f=e.getImageWidth(r.modules.size,s),h=d.getContext("2d"),p=h.createImageData(f,f);return e.qrToImageData(p.data,r,s),i(h,d,f),h.putImageData(p,0,0),d},t.renderToDataURL=function(r,l,o){let s=o;typeof s>"u"&&(!l||!l.getContext)&&(s=l,l=void 0),s||(s={});const d=t.render(r,l,s),f=s.type||"image/png",h=s.rendererOpts||{};return d.toDataURL(f,h.quality)}})(jt)),jt}var Ut={},xe;function Tn(){if(xe)return Ut;xe=1;const t=ze();function e(a,r){const l=a.a/255,o=r+'="'+a.hex+'"';return l<1?o+" "+r+'-opacity="'+l.toFixed(2).slice(1)+'"':o}function i(a,r,l){let o=a+r;return typeof l<"u"&&(o+=" "+l),o}function n(a,r,l){let o="",s=0,d=!1,f=0;for(let h=0;h<a.length;h++){const p=Math.floor(h%r),u=Math.floor(h/r);!p&&!d&&(d=!0),a[h]?(f++,h>0&&p>0&&a[h-1]||(o+=d?i("M",p+l,.5+u+l):i("m",s,0),s=0,d=!1),p+1<r&&a[h+1]||(o+=i("h",f),f=0)):s++}return o}return Ut.render=function(r,l,o){const s=t.getOptions(l),d=r.modules.size,f=r.modules.data,h=d+s.margin*2,p=s.color.light.a?"<path "+e(s.color.light,"fill")+' d="M0 0h'+h+"v"+h+'H0z"/>':"",u="<path "+e(s.color.dark,"stroke")+' d="'+n(f,d,s.margin)+'"/>',m='viewBox="0 0 '+h+" "+h+'"',g='<svg xmlns="http://www.w3.org/2000/svg" '+(s.width?'width="'+s.width+'" height="'+s.width+'" ':"")+m+' shape-rendering="crispEdges">'+p+u+`</svg>
`;return typeof o=="function"&&o(null,g),g},Ut}var Le;function An(){if(Le)return et;Le=1;const t=pn(),e=In(),i=Rn(),n=Tn();function a(r,l,o,s,d){const f=[].slice.call(arguments,1),h=f.length,p=typeof f[h-1]=="function";if(!p&&!t())throw new Error("Callback required as last argument");if(p){if(h<2)throw new Error("Too few arguments provided");h===2?(d=o,o=l,l=s=void 0):h===3&&(l.getContext&&typeof d>"u"?(d=s,s=void 0):(d=s,s=o,o=l,l=void 0))}else{if(h<1)throw new Error("Too few arguments provided");return h===1?(o=l,l=s=void 0):h===2&&!l.getContext&&(s=o,o=l,l=void 0),new Promise(function(u,m){try{const M=e.create(o,s);u(r(M,l,s))}catch(M){m(M)}})}try{const u=e.create(o,s);d(null,r(u,l,s))}catch(u){d(u)}}return et.create=e.create,et.toCanvas=a.bind(null,i.render),et.toDataURL=a.bind(null,i.renderToDataURL),et.toString=a.bind(null,function(r,l,o){return n.render(r,o)}),et}var _n=An();const Nn=fn(_n);let Pe="",Gt="",ht=null;function qn(t){t.setAttribute("closedby","any"),t.setAttribute("aria-labelledby","pairing-modal-title"),"closedBy"in HTMLDialogElement.prototype||t.addEventListener("click",e=>{if(e.target!==t)return;const i=t.getBoundingClientRect();i.top<=e.clientY&&e.clientY<=i.top+i.height&&i.left<=e.clientX&&e.clientX<=i.left+i.width||t.close()}),t.addEventListener("close",()=>{t.returnValue="",N.setPairingDialogOpen(!1)})}async function Ie(t,e,i){try{await navigator.clipboard.writeText(t),ht=e,Vt(i),window.setTimeout(()=>{ht=null,Vt(i)},1600)}catch{}}function Vt(t){if(c.pairingDialogOpen&&!t.open?t.showModal():!c.pairingDialogOpen&&t.open&&t.close(),!c.pairingDialogOpen)return;const e=c.snapshot?.pairing;e?.inviteUri&&e.inviteUri!==Pe&&(Pe=e.inviteUri,Gt="",Nn.toDataURL(e.inviteUri,{width:180,margin:1,color:{dark:"#0d0f14",light:"#ffffff"}}).then(i=>{Gt=i;const n=t.querySelector("#pairing-qr-img");n&&(n.src=i)}).catch(()=>{})),t.innerHTML=`
    <div class="modal-header">
      <h2 id="pairing-modal-title" class="modal-title">Add Device</h2>
      <button type="button" class="icon-btn" id="close-pairing-btn" aria-label="Close">
        ${R.close}
      </button>
    </div>

    <div class="modal-body">
      ${e?`
        <div class="pin-box">
          <div class="pin-box-top">
            <span>6-Digit PIN</span>
            <span class="tabular">${e.expiresInSecs}s left</span>
          </div>
          <div class="pin-row">
            <div class="pin-code mono">${P(e.pin.slice(0,3))} ${P(e.pin.slice(3))}</div>
            <button type="button" class="btn btn-sm btn-secondary" id="copy-pin-btn">
              ${ht==="pin"?`${R.check} Copied`:`${R.copy} Copy`}
            </button>
          </div>
        </div>

        <div class="qr-box">
          <div class="qr-frame">
            <img id="pairing-qr-img" src="${Gt}" alt="Join QR code" />
          </div>
          <div class="stack" style="gap: 10px; min-width: 0">
            <div style="font-size: 13px; font-weight: 500">Invite Link</div>
            <div class="uri-preview mono">${P(e.inviteUri)}</div>
            <div style="display: flex; gap: 8px">
              <button type="button" class="btn btn-sm btn-primary" id="copy-uri-btn">
                ${ht==="uri"?`${R.check} Copied`:`${R.copy} Copy Link`}
              </button>
              <button type="button" class="btn btn-sm btn-secondary" id="rotate-pin-btn">
                ${R.refresh} New
              </button>
            </div>
          </div>
        </div>
      `:`
        <div style="text-align: center; padding: 14px 0">
          <p style="margin: 0 0 14px; font-size: 13px; color: var(--text-secondary)">Code expired.</p>
          <button type="button" class="btn btn-primary" id="rotate-pin-btn">
            ${R.refresh} New Code
          </button>
        </div>
      `}
    </div>
  `,t.querySelector("#close-pairing-btn")?.addEventListener("click",()=>{t.close()}),e&&(t.querySelector("#copy-pin-btn")?.addEventListener("click",()=>{Ie(e.pin,"pin",t)}),t.querySelector("#copy-uri-btn")?.addEventListener("click",()=>{Ie(e.inviteUri,"uri",t)})),t.querySelector("#rotate-pin-btn")?.addEventListener("click",()=>{N.startPairing()})}function Dn(t,e,i,n){const a=Math.max(e,.001),r=[74,58,42],l=10,o=88,s=88,d=t.slice(0,3).map((f,h)=>{const p=r[h],u=2*Math.PI*p,m=Math.max(0,Math.min(1,f.value/a)),M=u*m,g=u-M;return`
        <circle cx="${o}" cy="${s}" r="${p}" fill="none" stroke="#222532" stroke-width="${l}" />
        <circle
          cx="${o}"
          cy="${s}"
          r="${p}"
          fill="none"
          stroke="${f.color}"
          stroke-width="${l}"
          stroke-linecap="round"
          stroke-dasharray="${M.toFixed(2)} ${g.toFixed(2)}"
          transform="rotate(-90 ${o} ${s})"
        />
      `}).join("");return`
    <svg class="ring-chart-box" viewBox="0 0 176 176" role="img" aria-label="${P(i)} ${P(n)}">
      ${d}
      <text x="${o}" y="${s-3}" text-anchor="middle" fill="#f2f4f8" font-size="16" font-weight="600">${P(i)}</text>
      <text x="${o}" y="${s+14}" text-anchor="middle" fill="#8f95a6" font-size="11">${P(n)}</text>
    </svg>
  `}function Re(t,e){const f=t.flatMap(y=>y.values),h=f.length>0?Math.max(...f):10,p=Math.max(1,Math.ceil(h*1.15)),u=Math.max(2,...t.map(y=>y.values.length)),m=4,M=Array.from({length:m+1},(y,S)=>{const B=S/m,A=14+170*B,b=Math.round(p*(1-B));return`
      <line x1="42" y1="${A.toFixed(1)}" x2="506" y2="${A.toFixed(1)}" stroke="#20232e" stroke-width="1" />
      <text x="34" y="${(A+4).toFixed(1)}" text-anchor="end" fill="#656b7c" font-size="10.5">${b}</text>
    `}).join(""),g=t.map(y=>{if(y.values.length===0)return"";const S=y.values.map((C,E)=>{const w=42+E/Math.max(1,u-1)*464,L=184-Math.max(0,C)/p*170;return`${w.toFixed(1)},${L.toFixed(1)}`}).join(" "),B=y.values[y.values.length-1],A=42+(y.values.length-1)/Math.max(1,u-1)*464,b=184-Math.max(0,B)/p*170;return`
        <polyline
          fill="none"
          stroke="${y.color}"
          stroke-width="${y.dashed?1.5:2.2}"
          stroke-linejoin="round"
          stroke-linecap="round"
          ${y.dashed?'stroke-dasharray="5 5"':""}
          points="${S}"
        />
        ${y.dashed?"":`<circle cx="${A.toFixed(1)}" cy="${b.toFixed(1)}" r="3.5" fill="${y.color}" />`}
      `}).join(""),v=`
    <text x="42" y="204" fill="#656b7c" font-size="10.5">Start</text>
    <text x="506" y="204" text-anchor="end" fill="#656b7c" font-size="10.5">Now (${P(e)})</text>
  `;return`
    <svg class="chart-svg" viewBox="0 0 520 210" preserveAspectRatio="none" role="img" aria-label="Performance chart">
      ${M}
      ${g}
      ${v}
    </svg>
  `}function Te(t){const e=c.snapshot?.telemetryHistory??[],i=t==="json"?JSON.stringify(e,null,2):["timestamp_unix_ms,avg_rtt_ms,active_peers,swarm_tps,standard_tps",...e.map(l=>`${l.timestampUnixMs},${l.avgRttMs},${l.activePeers},${l.speculativeTps},${l.sequentialTps}`)].join(`
`),n=new Blob([i],{type:"text/plain;charset=utf-8"}),a=URL.createObjectURL(n),r=document.createElement("a");r.href=a,r.download=`clustup-stats-${Date.now()}.${t}`,r.click(),URL.revokeObjectURL(a)}function jn(t){const e=c.snapshot,i=e?.telemetryHistory??[],n=i[i.length-1],a=n&&n.sequentialTps>0?(n.speculativeTps/n.sequentialTps).toFixed(1):"—",r=[{name:"Swarm",color:"#8b6cf6",values:i.map(s=>s.speculativeTps)},...c.showStandardBaseline?[{name:"Standard",color:"#656b7c",values:i.map(s=>s.sequentialTps),dashed:!0}]:[]],l=[{name:"Ping",color:"#5b76e8",values:i.map(s=>s.avgRttMs)}],o=e?.failoverHistory??[];t.innerHTML=`
    <div class="stack">
      <section class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-icon">${R.zap}</div>
          <div>
            <div class="kpi-label">Current Speed</div>
            <div class="kpi-value-row">
              <span class="kpi-value tabular">${n?n.speculativeTps.toFixed(1):"—"}</span>
              <span class="kpi-unit">tok/s</span>
            </div>
          </div>
          <div class="kpi-sub good">Swarm mode</div>
        </div>

        <div class="kpi-card">
          <div class="kpi-icon">${R.stats}</div>
          <div>
            <div class="kpi-label">Speedup</div>
            <div class="kpi-value-row">
              <span class="kpi-value tabular">${a}x</span>
            </div>
          </div>
          <div class="kpi-sub muted">vs standard split</div>
        </div>

        <div class="kpi-card">
          <div class="kpi-icon">${R.signal}</div>
          <div>
            <div class="kpi-label">Average Ping</div>
            <div class="kpi-value-row">
              <span class="kpi-value tabular">${n?n.avgRttMs.toFixed(1):"—"}</span>
              <span class="kpi-unit">ms</span>
            </div>
          </div>
          <div class="kpi-sub muted">Local Wi-Fi</div>
        </div>

        <div class="kpi-card">
          <div class="kpi-icon">${R.shield}</div>
          <div>
            <div class="kpi-label">Recoveries</div>
            <div class="kpi-value-row">
              <span class="kpi-value tabular">${o.length}</span>
            </div>
          </div>
          <div class="kpi-sub muted">Auto failovers</div>
        </div>
      </section>

      <section class="equal-grid">
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Speed</h2>
              <div class="chart-legend" style="margin-top: 4px">
                <span class="chart-legend-item">
                  <span class="chart-swatch" style="background: #8b6cf6"></span> Swarm
                </span>
                ${c.showStandardBaseline?`<span class="chart-legend-item">
                        <span class="chart-swatch" style="background: #656b7c"></span> Standard
                      </span>`:""}
              </div>
            </div>
            <label style="display: inline-flex; align-items: center; gap: 6px; font-size: 12px; color: var(--text-secondary); cursor: pointer">
              <input id="baseline-toggle" type="checkbox" ${c.showStandardBaseline?"checked":""} />
              Compare
            </label>
          </div>
          ${Re(r,"tok/s")}
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Network Ping</h2>
              <div class="chart-legend" style="margin-top: 4px">
                <span class="chart-legend-item">
                  <span class="chart-swatch" style="background: #5b76e8"></span> Latency
                </span>
              </div>
            </div>
            <div style="display: flex; gap: 8px">
              <button type="button" class="btn btn-sm btn-secondary" id="export-csv-btn">
                ${R.download} CSV
              </button>
              <button type="button" class="btn btn-sm btn-secondary" id="export-json-btn">
                ${R.download} JSON
              </button>
            </div>
          </div>
          ${Re(l,"ms")}
        </div>
      </section>

      <section class="card">
        <div class="card-header">
          <h2 class="card-title">Event Log</h2>
          <span class="badge badge-neutral tabular">${o.length}</span>
        </div>

        ${o.length>0?`<div class="log-list">
                ${o.map(s=>`
                    <div class="log-item">
                      <span>${P(s.message)}</span>
                      <span class="badge badge-amber tabular">${(s.recoveryMs/1e3).toFixed(1)}s</span>
                    </div>
                  `).join("")}
              </div>`:'<div class="empty-box">No disconnects recorded yet.</div>'}
      </section>
    </div>
  `,t.querySelector("#baseline-toggle")?.addEventListener("change",s=>{N.setShowStandardBaseline(s.target.checked)}),t.querySelector("#export-csv-btn")?.addEventListener("click",()=>Te("csv")),t.querySelector("#export-json-btn")?.addEventListener("click",()=>Te("json"))}function Fn(t,e){const i=Math.round(e*100);switch(t){case"fullHotStandby":return{cls:"badge-green",text:"Backup Ready"};case"partialStandby":return{cls:"badge-amber",text:`${i}% Backup`};case"insufficientMemory":return{cls:"badge-red",text:"Needs More RAM"};default:return{cls:"badge-neutral",text:"No Backup"}}}function Oe(t){return t.health==="alive"?"online":t.health==="suspect"?"warn":"offline"}function Ve(t){return t.health==="alive"?"badge-green":t.health==="suspect"?"badge-amber":"badge-red"}function Un(t,e){const i=t.primaryRange?Math.max(0,t.primaryRange.end-t.primaryRange.start):0,n=t.standbyRanges.reduce((s,d)=>s+Math.max(0,d.end-d.start),0),a=Math.max(e,i+n,1),r=Math.min(100,i/a*100),l=Math.min(100-r,n/a*100);return`
    <div class="${["node-card",t.isLocal?"local":"",t.health==="dead"?"offline":""].filter(Boolean).join(" ")}">
      <div class="node-card-top">
        <div class="node-name-wrap">
          <div class="node-name">${P(t.hostname)}</div>
          <div class="node-chip">${P(_e(t.accelerator))}</div>
        </div>
        <span class="badge ${Ve(t)}">
          <span class="status-dot ${Oe(t)}"></span>
          ${P(Ne(t.health))}
        </span>
      </div>

      <div class="node-metrics">
        <div class="node-metric">
          <div class="node-metric-label">Memory</div>
          <div class="node-metric-val tabular">${nt(t.usableMemoryBytes)}</div>
        </div>
        <div class="node-metric">
          <div class="node-metric-label">Ping</div>
          <div class="node-metric-val tabular">${t.isLocal?"Local":`${t.rttMs.toFixed(0)} ms`}</div>
        </div>
      </div>

      <div>
        <div class="layer-bar-label">
          <span>Main: ${i}</span>
          <span>Backup: ${n}</span>
        </div>
        <div class="layer-bar-track" aria-label="Layer share">
          <div class="layer-bar-primary" style="width: ${r.toFixed(1)}%"></div>
          <div class="layer-bar-backup" style="width: ${l.toFixed(1)}%"></div>
        </div>
      </div>

      <div class="node-card-footer">
        <span class="node-role-label">${t.isLocal?"This device":P(t.os)}</span>
        ${t.isLocal?'<span class="badge badge-accent">Host</span>':`<button type="button" class="btn btn-sm ${t.faultInjected?"btn-success-soft":"btn-danger-soft"}" data-toggle-fault="${P(t.nodeId)}">
                ${t.faultInjected?"Reconnect":"Disconnect"}
              </button>`}
      </div>
    </div>
  `}function Gn(t){const e=c.snapshot,i=e?.peers??[],n=i.filter(g=>g.health!=="dead"),a=n.reduce((g,v)=>g+v.usableMemoryBytes,0),r=c.catalog.find(g=>g.id===e?.activeModelId),l=e?.shardPlan?.totalLayers??r?.totalLayers??48,o=e?.telemetryHistory??[],s=o[o.length-1],d=s&&s.sequentialTps>0?(s.speculativeTps/s.sequentialTps).toFixed(1):null,f=e?.shardPlan?.assignments.reduce((g,v)=>g+v.primaryBytes,0)??0,h=e?.shardPlan?.assignments.reduce((g,v)=>g+v.standbyBytes,0)??0,p=Math.max(0,a-f-h),u=Fn(e?.shardPlan?.status,e?.shardPlan?.standbyCoverageRatio??0),m=[{label:"Model",value:f/_,color:"#8b6cf6"},{label:"Backup",value:h/_,color:"#5b76e8"},{label:"Free",value:p/_,color:"#e5a44c"}],M=`${(a/_).toFixed(1)} GB`;t.innerHTML=`
    <div class="stack">
      <section class="kpi-grid" aria-label="Swarm summary">
        <div class="kpi-card">
          <div class="kpi-icon">${R.laptop}</div>
          <div>
            <div class="kpi-label">Devices</div>
            <div class="kpi-value-row">
              <span class="kpi-value tabular">${n.length}</span>
              <span class="kpi-unit">online</span>
            </div>
          </div>
          <div class="kpi-sub ${e?.inSwarm?"good":"muted"}">
            ${e?.inSwarm?P(e.swarmName):"Not in a swarm"}
          </div>
        </div>

        <div class="kpi-card">
          <div class="kpi-icon">${R.memory}</div>
          <div>
            <div class="kpi-label">Shared Memory</div>
            <div class="kpi-value-row">
              <span class="kpi-value tabular">${(a/_).toFixed(1)}</span>
              <span class="kpi-unit">GB</span>
            </div>
          </div>
          <div class="kpi-sub muted">${P(r?.name??"No model")}</div>
        </div>

        <div class="kpi-card">
          <div class="kpi-icon">${R.zap}</div>
          <div>
            <div class="kpi-label">Speed</div>
            <div class="kpi-value-row">
              <span class="kpi-value tabular">${s?s.speculativeTps.toFixed(1):"—"}</span>
              <span class="kpi-unit">tok/s</span>
            </div>
          </div>
          <div class="kpi-sub ${d?"good":"muted"}">
            ${d?`${d}x faster`:"Waiting for data"}
          </div>
        </div>

        <div class="kpi-card">
          <div class="kpi-icon">${R.signal}</div>
          <div>
            <div class="kpi-label">Ping</div>
            <div class="kpi-value-row">
              <span class="kpi-value tabular">${s?s.avgRttMs.toFixed(0):"—"}</span>
              <span class="kpi-unit">ms</span>
            </div>
          </div>
          <div class="kpi-sub ${s&&s.avgRttMs<40?"good":"warn"}">
            ${n.length>1?"Local Wi-Fi":"Solo device"}
          </div>
        </div>
      </section>

      <section class="two-col">
        <div class="card">
          <div class="card-header">
            <div class="card-title-group">
              <h2 class="card-title">Connected Devices</h2>
            </div>
            <span class="badge ${u.cls}">${P(u.text)}</span>
          </div>

          ${i.length>0?`<div class="swarm-nodes-grid">${i.map(g=>Un(g,l)).join("")}</div>`:'<div class="empty-box">No devices connected yet. Create or join a swarm to get started.</div>'}
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Memory Split</h2>
              <p class="card-subtitle">How shared RAM is used right now</p>
            </div>
          </div>

          <div class="ring-layout">
            <div class="ring-legend">
              ${m.map(g=>`
                  <div class="ring-legend-item">
                    <span class="ring-dot" style="background: ${g.color}"></span>
                    <div>
                      <div class="ring-legend-label">${P(g.label)}</div>
                      <div class="ring-legend-val tabular">${g.value.toFixed(1)} GB</div>
                    </div>
                  </div>
                `).join("")}
            </div>

            ${Dn(m,a/_,M,`${n.length} ${n.length===1?"device":"devices"}`)}
          </div>
        </div>
      </section>

      <section class="card">
        <div class="card-header">
          <h2 class="card-title">All Devices</h2>
          <span class="badge badge-neutral tabular">${i.length} total</span>
        </div>

        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Device</th>
                <th>Chip</th>
                <th>Memory</th>
                <th>Layers</th>
                <th>Ping</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              ${i.map(g=>{const v=g.primaryRange?Math.max(0,g.primaryRange.end-g.primaryRange.start):0,y=g.standbyRanges.reduce((S,B)=>S+Math.max(0,B.end-B.start),0);return`
                    <tr>
                      <td>
                        <div class="table-device-cell">
                          <span class="status-dot ${Oe(g)}"></span>
                          <span>${P(g.hostname)}</span>
                          ${g.isLocal?'<span class="badge badge-accent">You</span>':""}
                        </div>
                      </td>
                      <td class="table-muted">${P(_e(g.accelerator))}</td>
                      <td class="tabular">${nt(g.usableMemoryBytes)}</td>
                      <td class="tabular table-muted">${v} main${y>0?` · ${y} backup`:""}</td>
                      <td class="tabular table-muted">${g.isLocal?"Local":`${g.rttMs.toFixed(0)} ms`}</td>
                      <td>
                        <span class="badge ${Ve(g)}">${P(Ne(g.health))}</span>
                      </td>
                      <td style="text-align: right">
                        ${g.isLocal?'<span class="table-muted">—</span>':`<button type="button" class="btn btn-sm btn-secondary" data-toggle-fault="${P(g.nodeId)}">
                                ${g.faultInjected?"Reconnect":"Disconnect"}
                              </button>`}
                      </td>
                    </tr>
                  `}).join("")}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  `,t.querySelectorAll("[data-toggle-fault]").forEach(g=>{g.addEventListener("click",()=>{const v=g.dataset.toggleFault;v&&N.toggleFault(v)})})}"switch"in HTMLInputElement.prototype||(Zt(()=>Promise.resolve({}),__vite__mapDeps([0])),Zt(()=>import("./input-switch-polyfill-B34Wr1l0.js"),[]));const Hn=[{id:"swarm",label:"Swarm",icon:R.grid},{id:"chat",label:"Chat",icon:R.chat},{id:"connect",label:"Connect",icon:R.connect},{id:"models",label:"Models",icon:R.models},{id:"stats",label:"Stats",icon:R.stats}],zn={swarm:"Swarm",chat:"Chat",connect:"Connect",models:"Models",stats:"Stats"},Qt=document.getElementById("app");Qt.innerHTML=`
  <aside class="sidebar">
    <div class="brand">
      <div class="brand-mark">${R.logo}</div>
      <span class="brand-name">ClustUp</span>
    </div>

    <nav class="nav-list" aria-label="Main navigation">
      ${Hn.map(t=>`
        <button type="button" class="nav-item" data-tab="${t.id}">
          <span class="nav-icon-box">${t.icon}</span>
          <span class="nav-label">${t.label}</span>
        </button>
      `).join("")}
    </nav>

    <div class="sidebar-footer">
      <div class="device-mini">
        <span id="sidebar-status-dot" class="status-dot idle"></span>
        <div class="device-mini-info">
          <div id="sidebar-device-name" class="device-mini-name">This Device</div>
          <div id="sidebar-device-sub" class="device-mini-sub">Starting...</div>
        </div>
      </div>
    </div>
  </aside>

  <main class="main-area">
    <header class="topbar">
      <div class="topbar-left">
        <h1 id="page-title" class="page-title">Swarm</h1>
        <span id="topbar-swarm-pill" class="swarm-pill">
          <span id="topbar-dot" class="status-dot idle"></span>
          <span id="topbar-swarm-name">Solo</span>
        </span>
      </div>

      <div class="topbar-actions">
        <button type="button" id="topbar-model-btn" class="model-chip">
          ${R.models}
          <span id="topbar-model-name">Qwen2.5-14B</span>
        </button>
        <button type="button" id="topbar-action-btn" class="btn btn-primary">
          ${R.plus}
          <span id="topbar-action-label">Add Device</span>
        </button>
      </div>
    </header>

    <div id="error-slot"></div>
    <div id="view-host" class="view-host scroller"></div>
  </main>

  <dialog id="pairing-dialog" class="modal"></dialog>
`;const K=document.getElementById("view-host"),Ht=document.getElementById("error-slot"),We=document.getElementById("pairing-dialog");qn(We);Qt.querySelectorAll("[data-tab]").forEach(t=>{t.addEventListener("click",()=>{const e=t.dataset.tab;N.setActiveTab(e)})});document.getElementById("topbar-model-btn").addEventListener("click",()=>{N.setActiveTab("models")});document.getElementById("topbar-action-btn").addEventListener("click",()=>{c.snapshot?.inSwarm?N.startPairing():N.createSwarm("Dorm Swarm")});let ut=null;function Qe(){const t=c.snapshot,e=c.catalog.find(r=>r.id===t?.activeModelId),i=t?.peers.filter(r=>r.health!=="dead").length??0;Qt.querySelectorAll("[data-tab]").forEach(r=>{const l=r.dataset.tab===c.activeTab;r.classList.toggle("active",l),r.setAttribute("aria-current",l?"page":"false")}),document.getElementById("page-title").textContent=zn[c.activeTab],document.getElementById("topbar-dot").className=`status-dot ${t?.inSwarm?"online":"idle"}`,document.getElementById("topbar-swarm-name").textContent=t?.inSwarm?`${t.swarmName} · ${i}`:"Not Connected",document.getElementById("topbar-model-name").textContent=e?.name??t?.activeModelId??"Select Model";const n=document.getElementById("topbar-action-btn"),a=document.getElementById("topbar-action-label");n.disabled=c.busy,a.textContent=t?.inSwarm?"Add Device":"Create Swarm",document.getElementById("sidebar-status-dot").className=`status-dot ${t?.inSwarm?"online":"idle"}`,document.getElementById("sidebar-device-name").textContent=t?.localHardware.hostname??"This Device",document.getElementById("sidebar-device-sub").textContent=c.isNativeTauri?"Ready":"Preview",c.errorToast?(Ht.innerHTML=`
      <div class="error-banner" role="alert">
        <div class="error-banner-left">
          ${R.alert}
          <span>${P(c.errorToast)}</span>
        </div>
        <button type="button" class="icon-btn" id="dismiss-error-btn" aria-label="Dismiss">
          ${R.close}
        </button>
      </div>
    `,Ht.querySelector("#dismiss-error-btn")?.addEventListener("click",()=>{N.clearError()})):Ht.innerHTML="",Vt(We)}function Ke(t){const e=ut!==c.activeTab;if(K.classList.toggle("chat-mode",c.activeTab==="chat"),c.activeTab==="chat"){e?(ut="chat",dn(K)):je(K,t!=="telemetry");return}if(c.activeTab==="connect"){e?(ut="connect",un(K)):Fe(K);return}ut=c.activeTab,c.activeTab==="swarm"?Gn(K):c.activeTab==="models"?hn(K):c.activeTab==="stats"&&jn(K)}ln(t=>{Qe(),Ke(t)});Qe();Ke("full");N.init();

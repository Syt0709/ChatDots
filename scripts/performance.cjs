// Real Edge DOM, synthetic long chat. Counters measure extension work, not FPS.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'chatdots-perf-'));
const source=fs.readFileSync(process.argv[2]||path.join(root,'content.js'),'utf8')
 .replace("location.pathname.match(/\\/c\\/([\\w-]+)/)","'/c/perf'.match(/\\/c\\/([\\w-]+)/)");
const rows=Array.from({length:400},(_,i)=>`<article data-message-author-role="assistant" data-message-id="m${i}">${Array.from({length:10},(_,j)=>`<p>Message ${i}, paragraph ${j}: a long conversation benchmark.</p>`).join('')}</article>`).join('');
const html=`<!doctype html><meta charset="utf-8"><style>main{margin:100px 200px}p{height:30px}</style><main>${rows}</main><pre id="result">RUNNING</pre><script>
window.requestAnimationFrame=fn=>setTimeout(fn,1);
const dots=[...document.querySelectorAll('article')].slice(0,40).map((m,i)=>({id:'d'+i,messageId:'m'+i,messageIndex:i,role:'assistant',messageStart:m.textContent.slice(0,160),blockIndex:0,text:m.firstChild.textContent,label:'Dot '+i}));
window.chrome={storage:{local:{async get(){return {'chatgpt-dots:v1:perf':{dots}}}},onChanged:{addListener(){}}}};
const query=document.querySelectorAll.bind(document);let scans=0,layoutReads=0;
const rect=Element.prototype.getBoundingClientRect;
Element.prototype.getBoundingClientRect=function(){layoutReads++;return rect.call(this)};
document.querySelectorAll=(...args)=>{scans++;return query(...args)};
</script><script>${source}</script><script>
(async()=>{const wait=ms=>new Promise(r=>setTimeout(r,ms));await wait(400);
const ui=document.getElementById('chatgpt-dots-extension').shadowRoot;
const original=ui.querySelector('.gutter-dot');let inserted=0;
const observer=new MutationObserver(records=>{for(const r of records)inserted+=r.addedNodes.length});
observer.observe(ui.querySelector('.gutter'),{childList:true});scans=0;layoutReads=0;
for(let i=0;i<60;i++){window.scrollTo(0,i*12);document.dispatchEvent(new Event('scroll'));await wait(10);}
const duringScrollLayoutReads=layoutReads;
await wait(200);observer.disconnect();
const result={paragraphs:4000,bookmarks:40,scrollTicks:60,documentScans:scans,duringScrollLayoutReads,layoutReads,markerInsertions:inserted,originalMarkerReused:original?.isConnected};
document.getElementById('result').textContent=JSON.stringify(result);
})();</script>`;
const input=path.join(tmp,'perf.html');fs.writeFileSync(input,html);
const r=spawnSync(process.env.EDGE_PATH||'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',[
 '--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check','--window-size=1280,1000','--user-data-dir='+path.join(tmp,'profile'),
 '--virtual-time-budget=3500','--dump-dom','file:///'+input.replaceAll('\\','/')
],{timeout:30000,windowsHide:true,encoding:'utf8',maxBuffer:8*1024*1024});
const match=r.stdout?.match(/<pre id="result">([^<]+)<\/pre>/);
if(!match||match[1]==='RUNNING')throw Error(r.error?.message||'Benchmark did not complete');
const result=JSON.parse(match[1]);console.log(JSON.stringify(result));
if(!process.argv[2]&&(result.documentScans>2||result.duringScrollLayoutReads!==0||result.layoutReads>40||result.markerInsertions!==0||!result.originalMarkerReused))process.exitCode=1;

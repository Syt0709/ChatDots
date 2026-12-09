// Render the real content script against a synthetic, non-private conversation.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'chatdots-docs-'));
const source=fs.readFileSync(path.join(root,'content.js'),'utf8').replace("location.pathname.match(/\\/c\\/([\\w-]+)/)","'/c/demo'.match(/\\/c\\/([\\w-]+)/)");
for(const mode of ['reading','directory']) {
 const html=`<!doctype html><meta charset="utf-8"><style>
 *{box-sizing:border-box}body{margin:0;background:#fafbf9;color:#202925;font:17px/1.7 'Segoe UI',sans-serif}
 nav{position:fixed;inset:0 auto 0 0;width:68px;border-right:1px solid #e3e7e3;padding:22px;text-align:center;color:#547061;background:#f2f5f1}
 header{height:76px;padding:20px 110px;border-bottom:1px solid #e3e7e3;font-weight:600}header span{float:right;font-size:13px;color:#637269;font-weight:400}
 main{margin:0 420px 0 112px;max-width:690px;padding:24px 20px}h1{font-size:28px;line-height:1.3;margin:12px 0 20px}h2{font-size:21px;line-height:1.4;margin:28px 0 10px}p{margin:10px 0}.role{font-size:12px;color:#6c7970;text-transform:uppercase;letter-spacing:1.5px}
 .user{background:#edf1ed;border-radius:18px;padding:16px 22px;margin-bottom:24px}.callout{background:#e8f3ec;border-left:3px solid #087b55;padding:12px 16px;border-radius:0 8px 8px 0}
 .caption{position:fixed;bottom:0;left:68px;right:0;padding:16px 44px;background:#eef3ed;border-top:1px solid #dce4df;font-size:13px;color:#52645a}
 .hint{position:fixed;right:36px;bottom:120px;width:300px;border:1px solid #dce4df;padding:22px;border-radius:14px;background:#fff}.hint b{display:block;margin-bottom:12px}.hint p{font-size:14px}.hint kbd{font:13px monospace;background:#f0f3ef;padding:4px 7px;border-radius:5px}
 </style><nav>●<br><br>⌂</nav><header>ChatDots <span>Example conversation · 示例聊天</span></header>
 <main><div class="user" data-message-author-role="user" data-message-id="user-1">How can I keep track of useful ideas in a long conversation?</div>
 <article data-message-author-role="assistant" data-message-id="answer-1"><div class="role">Assistant</div><h1>Keep the ideas. Skip the scrolling.</h1>
 <p>A long conversation can hold a plan, a useful explanation, and a decision you want to revisit.</p>
 <h2 id="one">1. Mark the paragraphs that matter</h2><p>Move your pointer over a paragraph and click +. Or select its text and press Ctrl + Shift + Y.</p>
 <h2 id="two">2. Jump between your dots</h2><p>Use Ctrl + Shift + ↑ or ↓ to move between marked paragraphs in reading order.</p>
 <h2 id="three">3. Keep a separate set for each chat</h2><p>Dots stay in this browser after a refresh. Open the directory to remove one dot or clear a chat.</p>
 <p class="callout">Your notes stay local. ChatDots does not upload your bookmarks.</p></article></main>
 ${mode==='reading'?'<aside class="hint"><b>Mark a thought.<br>Jump back anytime.</b><p><kbd>Ctrl + Shift + Y</kbd> &nbsp; Add a dot</p><p><kbd>Ctrl + Shift + ↑ / ↓</kbd> &nbsp; Jump</p><p>打点与跳转，不打断阅读。</p></aside>':''}
 <div class="caption">ChatDots 0.3.0 · Actual extension UI on a synthetic demonstration page / 实际扩展界面，聊天内容为示例</div>
 <script>
 const data={}, listeners=[];window.requestAnimationFrame=fn=>setTimeout(fn,1);
 window.chrome={storage:{local:{async get(k){return k===null?{...data}:{[k]:data[k]}},async set(v){Object.assign(data,v);listeners.forEach(f=>f(v,'local'))},async remove(k){delete data[k];listeners.forEach(f=>f({[k]:{}},'local'))}},onChanged:{addListener(fn){listeners.push(fn)}}}};
 </script><script>${source}</script><script>
 (async()=>{const ui=document.getElementById('chatgpt-dots-extension').shadowRoot;
 for(const id of ['one','two','three']){document.getElementById(id).dispatchEvent(new MouseEvent('pointerover',{bubbles:true,clientY:200}));ui.querySelector('.add').click();await new Promise(r=>setTimeout(r,30));}
 document.dispatchEvent(new Event('scroll'));
 ${mode==='directory' ? "ui.querySelector('.toggle').click();" : ''}
 })();</script>`;
 const input=path.join(temp,mode+'.html');fs.writeFileSync(input,html);
 const output=path.join(root,'docs','images',mode+'.png');
 const r=spawnSync(process.env.EDGE_PATH||'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',[
 '--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check','--hide-scrollbars','--window-size=1360,1000',
 '--user-data-dir='+path.join(temp,'profile-'+mode),'--virtual-time-budget=1600','--screenshot='+output,'file:///'+input.replaceAll('\\','/')
 ],{timeout:25000,windowsHide:true,encoding:'utf8'});
 if(r.error||!fs.existsSync(output))throw Error(r.error?.message||r.stderr);
 console.log(path.relative(root,output));
}

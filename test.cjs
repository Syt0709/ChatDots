// Integration fixture in real headless Edge; no packages required.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {spawnSync} = require('node:child_process');
const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'chatgpt-dots-'));
const source = fs.readFileSync(path.join(__dirname, 'content.js'), 'utf8')
  .replace("location.pathname.match(/\\/c\\/([\\w-]+)/)", "window.testPath.match(/\\/c\\/([\\w-]+)/)");
const fixture = `<!doctype html><meta charset="utf-8"><title>Dots integration</title>
<div data-message-author-role="assistant" data-message-id="m1"><p>First paragraph</p><p>Second paragraph</p></div>
<div data-message-author-role="user" data-message-id="m2">Plain user message</div>
<main><article data-testid="conversation-turn-7"><div class="writing-card"><h2>Writing card</h2><p id="writing">Writing card content without role attribute</p></div></article>
<div class="markdown"><p id="markdown">Standalone rendered answer</p></div>
<p id="fallback">Plain main paragraph</p><form><p id="composer" contenteditable="true">Do not bookmark composer</p></form></main>
<pre id="result">RUNNING</pre>
<script>
window.testPath='/c/chat-a'; window.confirm=()=>true;
// Deterministic animation timing for headless virtual time; layout remains native Edge.
window.requestAnimationFrame=fn=>setTimeout(fn,1);
window.matchMedia=()=>({matches:true});
window.testErrors=[]; window.addEventListener('error',e=>window.testErrors.push(e.message));
const data={}, listeners=[];
window.chrome={storage:{local:{
 async get(key){return key===null ? {...data} : {[key]:data[key]};},
 async set(values){Object.assign(data, values); listeners.forEach(fn=>fn(values,'local'));},
 async remove(key){delete data[key]; listeners.forEach(fn=>fn({[key]:{}},'local'));}
}, onChanged:{addListener(fn){listeners.push(fn);}}}};
</script><script>${source}</script><script>
(async()=>{
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const ui=document.getElementById('chatgpt-dots-extension').shadowRoot;
const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
const mark=async el=>{el.dispatchEvent(new MouseEvent('pointerover',{bubbles:true,clientY:40}));ui.querySelector('.add').click();await wait(30);};
try {
await wait(30);
assert(ui.querySelector('.count').textContent==='0','empty initial state');
await mark(document.querySelector('p'));
assert(data['chatgpt-dots:v1:chat-a'].dots.length===1,'save dot');
await mark(document.querySelector('p'));
assert(data['chatgpt-dots:v1:chat-a'].dots.length===1,'deduplicate');
ui.querySelector('.jump').click();
assert(ui.querySelector('.status').textContent.includes('已跳转'),'resolve paragraph');
await mark(document.querySelector('[data-message-id="m2"]'));
assert(data['chatgpt-dots:v1:chat-a'].dots.length===2,'plain user message');
ui.querySelectorAll('.jump')[1].click();
assert(ui.querySelector('.status').textContent.includes('已跳转'),'resolve plain user message');
window.testPath='/c/chat-b'; await wait(700);
assert(ui.querySelector('.count').textContent==='0','isolate chats');
await mark(document.querySelectorAll('p')[1]);
assert(data['chatgpt-dots:v1:chat-b'].dots.length===1,'second chat save');
window.testPath='/c/chat-a'; await wait(700);
assert(ui.querySelector('.count').textContent==='2','restore chat');
ui.querySelector('.row .danger').click();await wait(30);
assert(data['chatgpt-dots:v1:chat-a'].dots.length===1,'delete single dot');
ui.querySelector('.clear').click();await wait(30);
assert(!data['chatgpt-dots:v1:chat-a'],'clear chat');
assert(data['chatgpt-dots:v1:chat-b'].dots.length===1,'preserve other chat');
ui.querySelector('#scope').value='all';ui.querySelector('#scope').dispatchEvent(new Event('change'));await wait(30);
assert(ui.querySelector('.list a').href.includes('/c/chat-b'),'all chat management');
ui.querySelector('#scope').value='current';ui.querySelector('#scope').dispatchEvent(new Event('change'));await wait(30);
await mark(document.getElementById('writing'));
assert(data['chatgpt-dots:v1:chat-a'].dots.length===1,'writing card without author role');
ui.querySelector('.jump').click();
assert(ui.querySelector('.status').textContent.includes('已跳转'),'resolve writing card');
const range=document.createRange();range.selectNodeContents(document.getElementById('markdown'));
getSelection().removeAllRanges();getSelection().addRange(range);
document.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyD',altKey:true,shiftKey:true,bubbles:true}));await wait(30);
assert(data['chatgpt-dots:v1:chat-a'].dots.length===2,'selection keyboard shortcut');
range.selectNodeContents(document.getElementById('fallback'));getSelection().removeAllRanges();getSelection().addRange(range);
ui.querySelector('.mark-selection').click();await wait(30);
assert(data['chatgpt-dots:v1:chat-a'].dots.length===3,'selection button and plain main fallback');
assert(ui.querySelector('.panel').hidden,'marking never opens directory');
range.selectNodeContents(document.querySelector('[data-message-id="m2"]'));getSelection().removeAllRanges();getSelection().addRange(range);
document.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyD',altKey:true,shiftKey:true,repeat:true,bubbles:true}));await wait(30);
assert(data['chatgpt-dots:v1:chat-a'].dots.length===3,'ignore held marking shortcut');
ui.querySelector('.jump').click();
const nav=code=>document.dispatchEvent(new KeyboardEvent('keydown',{code,altKey:true,shiftKey:true,bubbles:true}));
nav('ArrowDown');await wait(50);
assert(ui.querySelector('.gutter-dot.active')?.title==='Standalone rendered answer','next dot in document order: '+ui.querySelector('.gutter').innerHTML);
nav('ArrowUp');await wait(50);
assert(ui.querySelector('.gutter-dot.active')?.title==='Writing card content without role attribute','previous dot in document order');
nav('ArrowUp');
assert(ui.querySelector('.status').textContent.includes('上面没有'),'navigation boundary');
assert(ui.querySelector('.panel').hidden,'navigation never opens directory');
assert(ui.querySelectorAll('.gutter-dot').length===3,'visible gutter markers');
ui.querySelector('.toggle').click();assert(!ui.querySelector('.panel').hidden,'manual directory opening');
ui.querySelector('.close').click();
document.getElementById('composer').dispatchEvent(new MouseEvent('pointerover',{bubbles:true,clientX:9999,clientY:9999}));
assert(ui.querySelector('.add').hidden,'ignore composer');
assert(window.testErrors.length===0,'no runtime errors');
// Anchor caches must recover when ChatGPT replaces message DOM.
const oldWriting=document.getElementById('writing');oldWriting.replaceWith(oldWriting.cloneNode(true));await wait(220);
ui.querySelector('.jump').click();
assert(ui.querySelector('.status').textContent.includes('已跳转'),'replaced DOM anchor recovery');
document.getElementById('result').textContent='PASS: storage, resolve, isolation, management, writing card, selection, silent shortcuts, held key, previous/next dot, boundary, gutter, manual directory';
}catch(e){document.getElementById('result').textContent='FAIL: '+e.message+' | '+ui.querySelector('.status').textContent+' | '+JSON.stringify(data)+' | '+JSON.stringify(window.testErrors);}
})();</script>`;
const file=path.join(folder,'fixture.html'); fs.writeFileSync(file,fixture);
const edge=process.env.EDGE_PATH || 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const result=spawnSync(edge,['--headless=new','--window-size=1280,1000','--disable-gpu','--no-first-run','--no-default-browser-check', '--user-data-dir='+path.join(folder,'profile'),'--allow-file-access-from-files','--virtual-time-budget=4500','--dump-dom','file:///'+file.replaceAll('\\','/')],{encoding:'utf8',timeout:25000,windowsHide:true,maxBuffer:4*1024*1024});
const match=result.stdout?.match(/<pre id="result">([^<]+)<\/pre>/);
console.log(match?.[1] || result.error?.message || 'No test result: '+result.stderr?.slice(-1200));
process.exitCode=match?.[1]?.startsWith('PASS:')?0:1;

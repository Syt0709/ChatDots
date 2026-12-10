(() => {
  'use strict';
  if (document.getElementById('chatgpt-dots-extension')) return;
  const prefix = 'chatgpt-dots:v1:';
  const host = document.createElement('div');
  host.id = 'chatgpt-dots-extension';
  document.documentElement.append(host);
  const ui = host.attachShadow({ mode: 'open' });
  ui.innerHTML = `<style>
    :host { all:initial; color-scheme:light dark; font:14px/1.5 system-ui,sans-serif; --bg:#fff; --fg:#202925; --line:#dce4df; --accent:#087b55; --muted:#65716b; }
    * { box-sizing:border-box; } button,a { font:inherit; } button { cursor:pointer; color:inherit; } button:focus-visible,a:focus-visible { outline:3px solid #20b981; outline-offset:2px; }
    .toggle { position:fixed; right:18px; top:45%; width:48px; min-height:48px; border:1px solid var(--line); border-radius:24px; background:var(--bg); color:var(--accent); box-shadow:0 3px 18px #0002; z-index:2147483646; }
    .panel { position:fixed; right:76px; top:18vh; width:min(320px,calc(100vw - 96px)); max-height:68vh; overflow:auto; border:1px solid var(--line); border-radius:16px; background:var(--bg); color:var(--fg); box-shadow:0 10px 40px #0002; z-index:2147483646; padding:18px; }
    [hidden] { display:none!important; } header { display:flex; align-items:center; justify-content:space-between; gap:8px; } h2 { margin:0; font-size:17px; } .quiet { color:var(--muted); font-size:12px; } p { margin:10px 0; }
    .plain { border:0; background:transparent; min-height:36px; padding:6px 8px; border-radius:8px; } .plain:hover { background:#8882; } .danger { color:#c34740; }
    .row { display:flex; align-items:center; gap:4px; border-top:1px solid var(--line); padding:6px 0; } .jump { flex:1; min-width:0; text-align:left; overflow-wrap:anywhere; } .dot { color:var(--accent); margin-right:8px; } .snippet { display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; }
    .add { position:fixed; width:32px; height:32px; border:1px solid var(--line); border-radius:50%; background:var(--bg); color:var(--accent); font-size:22px; z-index:2147483645; box-shadow:0 2px 8px #0002; }
    .gutter { position:fixed; top:76px; bottom:100px; width:24px; border-left:1px solid var(--line); pointer-events:none; z-index:2147483644; }
    .gutter-dot { position:absolute; left:-12px; width:24px; height:24px; padding:0; border:0; border-radius:50%; color:var(--accent); background:var(--bg); pointer-events:auto; font-size:19px; line-height:24px; }
    .gutter-dot.active { outline:2px solid var(--accent); outline-offset:1px; }
    .gutter.scrolling .gutter-dot { visibility:hidden; }
    footer { border-top:1px solid var(--line); margin-top:10px; padding-top:8px; display:flex; flex-wrap:wrap; gap:4px; } a { color:var(--accent); text-decoration:none; } .status { color:var(--muted); font-size:12px; } select { max-width:100%; padding:7px; margin:8px 0; background:var(--bg); color:var(--fg); border:1px solid var(--line); border-radius:6px; }
    @media(prefers-color-scheme:dark) { :host { --bg:#202523; --fg:#e5eee9; --line:#424b46; --accent:#58d9a6; --muted:#a3b3aa; } }
  </style>
  <button class="toggle" aria-label="打开聊天圆点书签" aria-expanded="false">● <span class="count">0</span></button>
  <section class="panel" aria-label="聊天圆点书签" hidden>
    <header><h2>ChatDots <span class="quiet">0.3.2</span></h2><button class="plain close" aria-label="关闭目录">×</button></header>
    <p class="quiet">Ctrl+Shift+Y 打点；Ctrl+Shift+↑ / ↓ 跳到上一个 / 下一个圆点。可在 edge://extensions/shortcuts 修改快捷键。</p>
    <label class="quiet" for="scope">书签范围</label><select id="scope"><option value="current">当前聊天</option><option value="all">所有聊天 · 管理</option></select>
    <div class="list"></div><p class="status" role="status" aria-live="polite"></p>
    <footer><button class="plain mark-selection">标记选中文字</button><button class="plain danger clear">清空当前聊天</button></footer>
  </section><div class="gutter" aria-label="正文圆点栏" hidden></div><button class="add" hidden aria-label="在这一段添加圆点" title="标记这一段">＋</button>`;
  const $ = s => ui.querySelector(s);
  const normalize = s => (s || '').replace(/\s+/g, ' ').trim();
  const chatId = () => location.pathname.match(/\/c\/([\w-]+)/)?.[1] || null;
  let current = chatId(), dots = [], target = null, queue = Promise.resolve(), loadVersion = 0;
  let scope = 'current';
  let activeDot = null, gutterFrame = 0;
  let anchorRevision = 0, loadedRevision = -1, loadedCache = [], scrolling = false, scrollTimer;
  const markers = new Map();
  const resolvedAnchors = new Map();
  function loadedDots(rebuild = true) {
    if (loadedRevision === anchorRevision) return loadedCache;
    if (!rebuild) return loadedCache.filter(x => x.el.isConnected);
    loadedCache = dots.map(dot => ({dot, el:resolve(dot)})).filter(x => x.el).sort((a,b) =>
      a.el === b.el ? 0 : a.el.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1);
    loadedRevision = anchorRevision;
    return loadedCache;
  }
  function drawGutter() {
    gutterFrame = 0;
    if (scrolling) return;
    const gutter = $('.gutter');
    const loaded = loadedDots(!scrolling);
    // Read layout before changing styles or adding nodes.
    const positions = loaded.map(({dot,el}) => ({dot, rect:el.getBoundingClientRect()}));
    const left = positions.length ? Math.max(12, positions[0].rect.left - 24) : 12;
    gutter.hidden = !loaded.length;
    gutter.style.left = left + 'px';
    const live = new Set(loaded.map(x => x.dot.id));
    for (const [id,marker] of markers) if (!live.has(id)) { marker.remove(); markers.delete(id); }
    for (const {dot,rect} of positions) {
      const y = rect.top + 12;
      let marker = markers.get(dot.id);
      if (!marker) {
        marker = button('●', 'gutter-dot', () => jumpTo(dot));
        marker.title = dot.label; marker.setAttribute('aria-label', '跳到圆点：' + dot.label);
        markers.set(dot.id,marker); gutter.append(marker);
      }
      marker.hidden = y < 76 || y > innerHeight - 100;
      marker.classList.toggle('active', activeDot === dot.id);
      if (!marker.hidden) marker.style.transform = `translateY(${y - 76 - 12}px)`;
    }
  }
  function scheduleGutter() { if (!scrolling && !gutterFrame) gutterFrame = requestAnimationFrame(drawGutter); }
  function navigateDots(direction) {
    const loaded = loadedDots();
    if (!loaded.length) { status(dots.length ? '标记段落尚未加载，请先上翻加载历史消息。' : '当前聊天还没有圆点。'); return; }
    let index = loaded.findIndex(x => x.dot.id === activeDot);
    if (index >= 0) index += direction;
    else if (direction > 0) index = loaded.findIndex(x => x.el.getBoundingClientRect().top > innerHeight / 2 + 4);
    else { index = loaded.length - 1; while (index >= 0 && loaded[index].el.getBoundingClientRect().top >= innerHeight / 2 - 4) index--; }
    if (index < 0 || index >= loaded.length) { status(direction > 0 ? '下面没有更多已加载的圆点。' : '上面没有更多已加载的圆点。'); return; }
    jumpTo(loaded[index].dot);
  }
  const turnSelector = 'article[data-testid^="conversation-turn-"], [data-testid^="conversation-turn-"], [data-turn-id]';
  const rootSelector = '[data-message-author-role], ' + turnSelector + ', main .markdown, main [data-message-id]';
  const excluded = el => !el || host.contains(el) || !!el.closest('form,textarea,input,select,nav,aside,[contenteditable="true"],[role="textbox"]');
  function messageFor(el) {
    if (excluded(el)) return null;
    return el.closest('[data-message-author-role]') || el.closest(turnSelector) || el.closest('main .markdown, main [data-message-id]') ||
      (el.closest('main') && el.closest('p,li,pre,h1,h2,h3,h4,h5,h6,blockquote,td'));
  }
  let messageRevision = -1, messageCache = [];
  const messages = () => {
    if (messageRevision === anchorRevision) return messageCache;
    const roots = [...document.querySelectorAll(rootSelector)];
    const nodes = roots.length ? roots : [...document.querySelectorAll('main p,main li,main pre,main h1,main h2,main h3,main h4,main h5,main h6,main blockquote,main td')];
    messageCache = [...new Set(nodes.map(messageFor).filter(Boolean))];
    messageRevision = anchorRevision;
    return messageCache;
  };
  const messageId = msg => msg.getAttribute('data-message-id') || msg.getAttribute('data-turn-id') || msg.getAttribute('data-testid');
  const blocks = msg => {
    const nodes = [...msg.querySelectorAll('p,li,pre,h1,h2,h3,h4,h5,h6,blockquote,td')];
    return nodes.filter(n => {
      const parentBlock=n.parentElement?.closest('p,li,pre,h1,h2,h3,h4,h5,h6,blockquote,td');
      return !(parentBlock && parentBlock !== msg && msg.contains(parentBlock)) && normalize(n.textContent);
    });
  };
  function anchor(el) {
    const msg = messageFor(el);
    if (!msg) return null;
    const text = normalize(el.textContent);
    return { messageId: messageId(msg), messageIndex: messages().indexOf(msg), role:msg.dataset.messageAuthorRole,
      messageStart:normalize(msg.textContent).slice(0,160), blockIndex:blocks(msg).indexOf(el), text:text.slice(0,500), label:text.slice(0,100) };
  }
  function resolve(dot) {
    const cached=resolvedAnchors.get(dot.id);
    if (cached?.isConnected && normalize(cached.textContent).startsWith(dot.text)) return cached;
    const all = messages();
    let msg = all.find(m => dot.messageId && messageId(m) === dot.messageId);
    if (!msg) {
      const matches = all.filter(m => m.dataset.messageAuthorRole === dot.role && normalize(m.textContent).startsWith(dot.messageStart));
      if (matches.length === 1) msg = matches[0];
      else if (matches.includes(all[dot.messageIndex])) msg = all[dot.messageIndex];
    }
    if (!msg && !dot.messageId && dot.blockIndex === -1) {
      msg=[...document.querySelectorAll('main p,main li,main pre,main h1,main h2,main h3,main h4,main h5,main h6,main blockquote,main td')]
        .find(el => messageFor(el) === el && normalize(el.textContent).startsWith(dot.text));
    }
    if (!msg) return null;
    if (dot.blockIndex === -1 && normalize(msg.textContent).startsWith(dot.text)) { resolvedAnchors.set(dot.id,msg); return msg; }
    const candidates = blocks(msg);
    const matches = candidates.filter(n => normalize(n.textContent).startsWith(dot.text));
    const found=matches.includes(candidates[dot.blockIndex]) ? candidates[dot.blockIndex] : matches[0] || null;
    if (found) resolvedAnchors.set(dot.id,found);
    return found;
  }
  function status(text) { $('.status').textContent = text; $('.toggle').title = text || '打开聊天圆点书签'; }
  function mutate(id, fn) {
    queue = queue.then(async () => {
      const key = prefix + id;
      const record = (await chrome.storage.local.get(key))[key] || { title:document.title, dots:[] };
      record.dots = fn(record.dots);
      if (record.dots.length) await chrome.storage.local.set({ [key]:record });
      else await chrome.storage.local.remove(key);
      await refresh();
      return true;
    }).catch(() => { status('保存失败，请检查扩展是否已重新加载，或存储空间是否已满。'); return false; });
    return queue;
  }
  async function refresh() {
    const version = ++loadVersion, id = current;
    try {
      const data = await chrome.storage.local.get(scope === 'all' ? null : id ? prefix+id : []);
      if (version !== loadVersion || id !== current) return;
      dots = data[prefix+id]?.dots || [];
      const ids=new Set(dots.map(dot=>dot.id));
      for(const id of resolvedAnchors.keys()) if (!ids.has(id)) resolvedAnchors.delete(id);
      anchorRevision++;
      $('.count').textContent = dots.length;
      $('.clear').disabled = !id || !dots.length;
      const list = $('.list'); list.replaceChildren();
      const entries = scope === 'all' ? Object.entries(data).filter(([k]) => k.startsWith(prefix)) : id ? [[prefix+id, data[prefix+id]]] : [];
      for (const [key, record] of entries) {
        if (!record?.dots?.length) continue;
        const recordId = key.slice(prefix.length);
        if (scope === 'all') {
          const header = document.createElement('div'); header.className='row';
          const link = document.createElement('a'); link.href='https://chatgpt.com/c/'+recordId; link.textContent=record.title || recordId; link.style.flex='1';
          const clear = button('清空', 'plain danger', () => clearChat(recordId)); header.append(link,clear); list.append(header);
        }
        for (const dot of record.dots) {
          const row = document.createElement('div'); row.className='row';
          const jump = button('● '+dot.label, 'plain jump snippet', () => {
            if (recordId !== current) { location.href='https://chatgpt.com/c/'+recordId+'#chatgpt-dot='+encodeURIComponent(dot.id); return; }
            jumpTo(dot);
          });
          const remove = button('×','plain danger', () => mutate(recordId, ds => ds.filter(d => d.id !== dot.id)));
          remove.setAttribute('aria-label','删除书签：'+dot.label); row.append(jump,remove); list.append(row);
        }
      }
      if (!list.childElementCount) list.textContent = id || scope === 'all' ? '还没有圆点，去标记值得回看的地方。' : '请先打开一个已保存的聊天。';
      scheduleGutter();
    } catch { status('读取失败，请刷新页面后重试。'); }
  }
  function button(text, cls, action) { const b=document.createElement('button'); b.textContent=text; b.className=cls; b.onclick=action; return b; }
  function clearChat(id) { if (confirm('删除这个聊天的全部圆点？此操作无法撤销。')) mutate(id, () => []); }
  function jumpTo(dot) {
    // Explicit navigation revalidates anchors even during a scrolling burst.
    anchorRevision++;
    const el = resolve(dot);
    if (!el) { status('该段落尚未加载或已被编辑。请向上滚动加载历史消息后重试。'); return false; }
    activeDot = dot.id; scheduleGutter();
    el.scrollIntoView({ behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block:'center' });
    el.animate([{backgroundColor:'#20b98155'}, {backgroundColor:'transparent'}], { duration:1600 });
    status('已跳转到标记段落。'); return true;
  }
  function add(el) {
    const id = chatId();
    if (!id) { status('请等聊天生成网址后再添加圆点。'); return; }
    const a = anchor(el); if (!a?.text) return;
    mutate(id, ds => ds.some(d => d.messageId === a.messageId && d.messageIndex === a.messageIndex && d.blockIndex === a.blockIndex && d.text === a.text) ? ds : [...ds, {...a, id:crypto.randomUUID(), createdAt:Date.now()}]).then(ok => { if (ok) status('已保存圆点。'); });
  }
  function open(value=true) { $('.panel').hidden=!value; $('.toggle').setAttribute('aria-expanded', String(value)); }
  $('.toggle').onclick=() => open($('.panel').hidden);
  $('.close').onclick=() => { open(false); $('.toggle').focus(); };
  $('.clear').onclick=() => current && clearChat(current);
  let selectedTarget = null;
  function selectionTarget() {
    const selection = getSelection();
    if (!selection || selection.isCollapsed) return null;
    const node = selection.anchorNode;
    const el = node?.nodeType === 1 ? node : node?.parentElement;
    const msg = messageFor(el);
    return msg ? blockFor(el,msg) : null;
  }
  document.addEventListener('selectionchange', () => {
    const found = selectionTarget();
    if (found) selectedTarget = found;
    else if (!ui.activeElement) selectedTarget = null;
  });
  $('.mark-selection').onmousedown=e => e.preventDefault();
  $('.mark-selection').onclick=() => {
    const el = selectionTarget() || selectedTarget;
    if (el?.isConnected) add(el);
    else status('请先用鼠标选中要标记的消息文字。');
  };
  $('#scope').onchange=e => { scope=e.target.value; refresh(); };
  $('.add').onclick=() => target?.isConnected && add(target);
  function markCurrent() {
    const el=selectionTarget() || target || selectedTarget;
    if (el?.isConnected) add(el);
    else status('请先选中或用鼠标指向聊天消息。');
  }
  chrome.runtime?.onMessage?.addListener(message => {
    if (message.type !== 'chatgpt-dots-command') return;
    if (message.command === 'mark-dot') markCurrent();
    if (message.command === 'previous-dot') navigateDots(-1);
    if (message.command === 'next-dot') navigateDots(1);
  });
  function hover(e) {
    if (scrolling) return;
    if (e.composedPath().includes(host)) return;
    const msg=messageFor(e.target);
    if (!msg) {
      const r=target?.isConnected && target.getBoundingClientRect();
      if (r && e.clientX >= r.left-44 && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) return;
      $('.add').hidden=true; return;
    }
    target=blockFor(e.target,msg);
    const rect=target.getBoundingClientRect();
    $('.add').style.left=Math.max(4,Math.min(innerWidth-40,rect.left-36))+'px';
    $('.add').style.top=Math.max(4,Math.min(innerHeight-36,Math.max(rect.top,e.clientY-16)))+'px';
    $('.add').hidden=false;
  }
  document.addEventListener('pointerover', hover, true);
  function blockFor(el,msg) {
    let found=el.closest('p,li,pre,h1,h2,h3,h4,h5,h6,blockquote,td');
    if (!found || !msg.contains(found)) return msg;
    let parent=found.parentElement?.closest('p,li,pre,h1,h2,h3,h4,h5,h6,blockquote,td');
    while (parent && parent !== msg && msg.contains(parent)) {
      found=parent; parent=found.parentElement?.closest('p,li,pre,h1,h2,h3,h4,h5,h6,blockquote,td');
    }
    return found;
  }
  function beginScroll(e) {
    if (e.composedPath().includes(host)) return;
    if (!scrolling) { $('.add').hidden=true; $('.gutter').classList.add('scrolling'); }
    scrolling=true;
    clearTimeout(scrollTimer);
    scrollTimer=setTimeout(() => {
      scrolling=false; $('.gutter').classList.remove('scrolling'); scheduleGutter();
    },180);
  }
  document.addEventListener('scroll', beginScroll, {capture:true,passive:true});
  window.addEventListener('resize', scheduleGutter);
  let contentTimer;
  new MutationObserver(records => {
    const relevant=records.some(record=> {
      const el=record.target.nodeType===1 ? record.target : record.target.parentElement;
      return el?.closest('main,[role="main"],[data-message-author-role]') && !el.closest('form,[role="textbox"],nav,aside');
    });
    if(!relevant) return;
    anchorRevision++;
    clearTimeout(contentTimer);
    contentTimer=setTimeout(scheduleGutter,150);
  }).observe(document.body,{childList:true,subtree:true,characterData:true});
  document.addEventListener('wheel', e => { activeDot=null; beginScroll(e); }, {passive:true});
  document.addEventListener('touchmove', e => { activeDot=null; beginScroll(e); }, {passive:true});
  // Window capture runs before ChatGPT's document handlers (including type-to-focus).
  window.addEventListener('keydown', e => {
    if (e.key==='Escape') { open(false); $('.add').hidden=true; }
    if (e.altKey && e.shiftKey && ['ArrowUp','ArrowDown'].includes(e.code)) {
      e.preventDefault(); e.stopImmediatePropagation();
      if (!e.repeat) navigateDots(e.code === 'ArrowUp' ? -1 : 1);
      return;
    }
    if (e.altKey && e.shiftKey && e.code==='KeyD') {
      e.preventDefault(); e.stopImmediatePropagation();
      if (e.repeat) return;
      const el=selectionTarget() || target || selectedTarget;
      if (el?.isConnected) add(el);
      else status('请先选中聊天消息里的文字。');
    }
  }, true);
  chrome.storage.onChanged.addListener((changes, area) => { if (area==='local' && Object.keys(changes).some(k=>k.startsWith(prefix))) refresh(); });
  let pendingHash=null, attempts=0;
  setInterval(() => {
    const id=chatId();
    if (id!==current) { current=id; target=null; selectedTarget=null; activeDot=null; loadedCache=[]; resolvedAnchors.clear(); anchorRevision++; $('.add').hidden=true; scheduleGutter(); status(''); refresh(); }
    const hash=location.hash.match(/^#chatgpt-dot=(.+)$/)?.[1];
    if (hash && hash!==pendingHash) { pendingHash=hash; attempts=0; }
    if (hash && attempts++ < 20) {
      const dot=dots.find(d=>d.id===decodeURIComponent(hash));
      if (dot && jumpTo(dot)) { attempts=20; }
    }
  }, 600);
  refresh();
})();

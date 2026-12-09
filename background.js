'use strict';
chrome.commands.onCommand.addListener(async (command, tab) => {
  if (!['mark-dot', 'previous-dot', 'next-dot'].includes(command)) return;
  const active = tab?.id ? tab : (await chrome.tabs.query({active:true,currentWindow:true}))[0];
  if (!active?.id) return;
  try { await chrome.tabs.sendMessage(active.id, {type:'chatgpt-dots-command', command}); }
  catch { /* Content scripts become available after refreshing a ChatGPT tab. */ }
});

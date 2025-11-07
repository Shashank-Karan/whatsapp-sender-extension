document.getElementById('startBtn').onclick = async () => {
  const file = document.getElementById('csvFile').files[0];
  if (!file) return alert("Choose CSV first");

  const [tab] = await chrome.tabs.query({active:true, currentWindow:true});
  if (!tab.url?.startsWith('https://web.whatsapp.com')) {
    alert('Open https://web.whatsapp.com and reload the page, then try again.');
    return;
  }

  // ALWAYS re-inject (prevents duplicate declarations)
  await chrome.scripting.executeScript({
    target: {tabId: tab.id},
    files: ['lib/papaparse.min.js', 'content.js']
  });

  const csv = await file.text();
  chrome.tabs.sendMessage(tab.id, {type: 'START_CSV', csv});
  window.close();
};
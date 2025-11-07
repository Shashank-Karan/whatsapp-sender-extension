(() => {
  /* global Papa */
  let index = 0;
  let rows  = [];

  chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg.type === 'START_CSV') {
      Papa.parse(msg.csv, {header:true, skipEmptyLines:true, complete: onParsed});
    }
  });

  function onParsed(result) {
    rows = result.data;
    index = 0;
    console.log('[WA-Sender] CSV loaded:', rows);
    openAndSend();          // start first
  }

  function openAndSend() {
    if (index >= rows.length) {
      alert('✅ All messages sent!');
      return;
    }
    const {Name, Phone} = rows[index];
    const text = `Dear ${Name},\nThis is a test message sent via WhatsApp Sender extension.`;

    // 1. open NEW tab for this recipient
    const url = `https://web.whatsapp.com/send?phone=91${Phone}&text=${encodeURIComponent(text)}`;
    const tab = window.open(url, '_blank');
    if (!tab) {
      alert('Pop-up blocked! Allow pop-ups for this site.');
      return;
    }

    // 2. when tab finishes loading → send
    const poll = setInterval(() => {
      try {
        if (tab.document.readyState === 'complete') {
          clearInterval(poll);
          sendInTab(tab, text, Name, Phone);
        }
      } catch (e) {
        // cross-origin after redirect → wait 6 s
        clearInterval(poll);
        setTimeout(() => sendInTab(tab, text, Name, Phone), 6000);
      }
    }, 500);
  }

  function sendInTab(tab, text, Name, Phone) {
    try {
      // inject script into the NEW tab
      const script = `
        (() => {
          const send = () => {
            const inp = document.querySelector('div[contenteditable="true"][data-tab="10"]');
            if (!inp) { setTimeout(send, 500); return; }
            inp.focus();
            document.execCommand('insertText', false, \`${text}\`);
            inp.dispatchEvent(new KeyboardEvent('keydown', {key:'Enter', code:'Enter', bubbles:true}));
          };
          setTimeout(send, 2000);
        })();
      `;
      tab.eval(script);           // runs in the tab
      console.log(`[WA-Sender] Sent to ${Name} (${Phone})`);
    } catch (e) {
      console.warn(`[WA-Sender] Inject fail for ${Phone}`, e);
    }

    // 3. close that tab after 4 s and open next
    setTimeout(() => {
      tab.close();
      index++;
      setTimeout(openAndSend, 2000);   // next person
    }, 4000);
  }
})();
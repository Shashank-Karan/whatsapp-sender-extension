chrome.runtime.onStartup.addListener(() => console.log("SW started"));
setInterval(() => console.log("SW alive"), 20000);
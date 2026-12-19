// js/report.js acts as a shared notepad in sessionStorage so all five FixIt screens can read and add to the same report object as the user moves 
// from page to page


// Stores the single key name used in sessionStorage in one place so every read and write hits the exact same entry without typos.
const REPORT_KEY = "fixitReport";


// getReport(): Reads the text stored under "fixitReport" with sessionStorage.getItem(REPORT_KEY) and converts it back into a JavaScript object with 
// JSON.parse(...). If nothing has been saved yet (null), || {} returns an empty object; if the stored text is corrupted or unreadable, 
// catch also returns {} instead of crashing the page.
function getReport() {
  try {
    return JSON.parse(sessionStorage.getItem(REPORT_KEY)) || {};
  } catch {
    return {};
  }
}


// const current = getReport(); and const next = { ...current, ...updates };: Loads whatever earlier screens already saved, then uses the spread syntax (...) 
// to copy those existing fields and merge in only the new updates (overwriting matching keys while leaving earlier fields untouched—for example, 
// adding details on Screen 2 without erasing issueType from Screen 1).
function saveReport(updates) {
  const current = getReport();
  const next = { ...current, ...updates };
  sessionStorage.setItem(REPORT_KEY, JSON.stringify(next));
  return next;
}
// sessionStorage.setItem(REPORT_KEY, JSON.stringify(next));: Turns the updated object back into a JSON string (because sessionStorage only stores text) 
// and saves it back under "fixitReport". return next;: Hands back the newly merged report object in case the calling script wants to use it right away.
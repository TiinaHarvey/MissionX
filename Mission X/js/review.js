// fixitLocation Pulls the location saved by Screen 3 out of sessionStorage as text.
const rawLocation = sessionStorage.getItem("fixitLocation");

if (rawLocation) {
  try {
    const saved = JSON.parse(rawLocation);
    const label =
      typeof saved === "string"
        ? saved
        : saved.address || saved.displayName || saved.display_name || saved.label || saved.name || "";

    if (label) {
      saveReport({ location: label });
    }
  } catch {
    saveReport({ location: rawLocation });
  }
}
// Converting JSON safely (try / catch): Turns JSON text back into a JavaScript object with JSON.parse(rawLocation). If saved is already plain text, 
// it uses it directly; if it is an object, it checks common name keys (address, displayName, display_name, label, name) and saves the first match 
// into saveReport({ location: label }). If JSON.parse fails because the stored value was plain text rather than JSON, catch saves rawLocation as-is 
// instead of crashing.



const report = getReport();
const reviewForm = document.getElementById("reviewAndSubmit-form");

function showText(id, text) {
  document.getElementById(id).textContent = text;
}
// Loading report state and helpers: Calls getReport() (after the location sync above so report.location already includes it), 
// grabs <form id="reviewAndSubmit-form">, and defines showText(id, text) as a short helper to write text safely via .textContent.




/* ===== 1. Fill the summary box with what the person entered ===== 
Checks report.issueType === "other" && report.issueOther first to display "Other: " plus the custom description; otherwise uses report.issueLabel, 
or falls back to "Not chosen yet". It then fills #summary-details, #summary-photo (photoCount + " attached" or "None added"), 
and #summary-location with short fallback labels if a step was skipped.*/
if (report.issueType === "other" && report.issueOther) {
  showText("summary-issue", "Other: " + report.issueOther);
} else if (report.issueLabel) {
  showText("summary-issue", report.issueLabel);
} else {
  showText("summary-issue", "Not chosen yet");
}

showText("summary-details", report.details ? report.details : "No details added");
showText("summary-photo", report.photoCount > 0 ? report.photoCount + " attached" : "None added");
showText("summary-location", report.location ? report.location : "Not chosen yet");




/* ===== 2. Make a report ID when the report is submitted ======= 
makeReportId() generates a random whole number from 1000 to 9999 (Math.floor(1000 + Math.random() * 9000)) and puts "MR-" in front of it. 
When the form submits (after the required privacy checkbox is ticked), it rolls that ID once into refCode and saves the exact same code into both 
saveReport({ reportId: refCode, submitted: true }) and sessionStorage.setItem("fixitReference", refCode) so Screen 5 displays the matching MR- number.*/
function makeReportId() {
  return "MR-" + Math.floor(1000 + Math.random() * 9000);   /* "MR-" plus a 4-digit number */
}

reviewForm.addEventListener("submit", function () {
  const refCode = makeReportId();
  saveReport({ reportId: refCode, submitted: true });
  sessionStorage.setItem("fixitReference", refCode);
});

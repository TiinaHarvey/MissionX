// Grabbing the element and report data: document.getElementById("reference-number") finds the <p class="reference-number" id="reference-number"> 
// line on Screen 5, and getReport() loads the shared fixitReport object from sessionStorage.
const refElement = document.getElementById("reference-number");
const report = getReport();

// Safety guard (if (refElement)): Makes sure the reference-number code only runs when that element actually exists on the page, 
// avoiding a crash if the file is ever loaded elsewhere. Picking the existing ID first: report.reportId || sessionStorage.getItem("fixitReference") 
// uses the MR- code saved when Screen 4 submitted, and falls back to fixitReference in sessionStorage if report.reportId is empty—keeping the exact 
// same code if the user refreshes Screen 5 in the same tab.
if (refElement) {
  let refCode = report.reportId || sessionStorage.getItem("fixitReference");
  // Saving the code under fixitReference in sessionStorage keeps the same reference number if you reload Screen 5 in the same browser tab.



// Backup ID (if (!refCode)): Only runs if someone opens reportSubmitted.html directly during testing without coming from Screen 4. 
// It builds "MR-"" plus a random 4-digit number from 1000 to 9999 and saves it in both saveReport({ reportId: refCode }) and 
// sessionStorage.setItem("fixitReference", refCode) so refreshing keeps that backup code steady.
  if (!refCode) {
    refCode = `MR-${Math.floor(1000 + Math.random() * 9000)}`;
    saveReport({ reportId: refCode });
    sessionStorage.setItem("fixitReference", refCode);
  }

  refElement.textContent = `Reference #${refCode}`;
}
// refElement.textContent = \Reference #${refCode}`replaces the placeholderReference #MR-1234` safely as plain text.


document.querySelectorAll('a[href="welcomeToFixIt.html"], a[href="myReports.html"], a[href="logOut.html"]').forEach((link) => {
  link.addEventListener("click", () => {
    saveReport({ reportId: "", submitted: false });
    sessionStorage.removeItem("fixitReference");
  });
});
// document.querySelectorAll(...) finds the Back Home (welcomeToFixIt.html), View Submission History (myReports.html), and Log out (logOut.html) links, 
// loops over them with .forEach(...), and attaches a click listener that wipes both reportId (setting submitted: false) and fixitReference so the next 
// new report gets a fresh number.
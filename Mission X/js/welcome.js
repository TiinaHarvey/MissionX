
window.addEventListener("pageshow", () => {
  saveReport({ reportId: "", submitted: false });
  sessionStorage.removeItem("fixitReference");
});
// Works with normal loads and the Back button: The pageshow listener clears fixitReference whenever someone lands on the first screen,
// even if the browser restores it from cache.

const issueSelect = document.getElementById("issue-type");
const otherField = document.getElementById("other-field");
const otherInput = document.getElementById("other-description");
const welcomeForm = document.querySelector("form");
// Look up the #issue-type dropdown, the #other-field wrapper, the #other-description text box, and the <form> tag once 
// and stores them in variables so the rest of the file can use them.

function toggleOtherField() {
  if (!issueSelect || !otherField || !otherInput) return;
  const isOther = issueSelect.value === "other";
  otherField.hidden = !isOther;
  otherInput.required = isOther;
}
// Checks if (!issueSelect || !otherField || !otherInput) return; as a safety guard so the script will not crash if any element is missing. 
// It then checks whether issueSelect.value === "other", flips otherField.hidden = !isOther (so the box shows only when "other" is chosen), 
// and sets otherInput.required = isOther (so typing a custom description is required only when that box is visible).

if (issueSelect) {
  issueSelect.addEventListener("change", toggleOtherField);
  toggleOtherField();
}
// Listens for "change" events on the dropdown so toggleOtherField() runs whenever the user picks a different category, 
// and also calls toggleOtherField() once immediately on load in case "other" is already selected after pressing Back.

if (welcomeForm && issueSelect) {
  welcomeForm.addEventListener("submit", () => {
    const selectedOption = issueSelect.options[issueSelect.selectedIndex];
    saveReport({
      issueType: issueSelect.value,
      issueLabel: selectedOption ? selectedOption.textContent : "",
      issueOther: issueSelect.value === "other" && otherInput ? otherInput.value.trim() : "",
    });
  });
}
// Runs right before the form navigates to issueDetailsAndPhoto.html.
// This keeps existing pageshow listener and comment intact, reveals #other-field when "other" is picked in #issue-type, 
// and saves issueType, issueLabel, and issueOther (the exact keys your js/review.js reads) when the form submits.
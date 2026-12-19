//  =========== CHARACTER COUNT FOR ISSUE DETAILS TEXTAREA ============
 
 const detailsBox = document.getElementById("details");
  const counter = document.getElementById("char-count");
  const maxChars = 500;

  function updateCount() {
    counter.textContent = `${detailsBox.value.length}/${maxChars}`;
  }
//   Reads detailsBox.value.length (how many characters are currently inside the box) and writes text like 8/500 into counter.textContent.


  detailsBox.addEventListener("input", updateCount);
  updateCount();



//   so that report.details carries over to #summary-details on Screen 4
 


// ====================== ADD PHOTO FUNCTIONALITY ===========================
const detailsForm = document.getElementById("details-form");
const takePhotoBtn = document.getElementById("take-photo-btn");
const uploadPhotoBtn = document.getElementById("upload-photo-btn");
const takePhotoInput = document.getElementById("take-photo-input");
const uploadPhotoInput = document.getElementById("upload-photo-input");
const photoStatus = document.getElementById("photo-status");
const maxPhotos = 3;

let selectedPhotos = [];
// Connects your two styled buttons (#take-photo-btn, #upload-photo-btn), the two hidden <input type="file"> fields (#take-photo-input, #upload-photo-input), 
// and the #photo-status message line, while storing picked files in an array capped at maxPhotos = 3.

function updatePhotoStatus(message) {
  if (!photoStatus) return;
  if (message) {
    photoStatus.textContent = message;
    return;
  }
  photoStatus.textContent =
    selectedPhotos.length > 0
      ? `${selectedPhotos.length} of ${maxPhotos} photo(s) added`
      : "No photos added yet.";
}
// updatePhotoStatus(message): If a custom message is passed (like an error or max-limit notice), it displays that text; 
// otherwise it shows either X of 3 photo(s) added or No photos added yet..



function addPhotos(fileList) {
  const incoming = Array.from(fileList || []);
  const remainingSlots = maxPhotos - selectedPhotos.length;

  if (remainingSlots <= 0) {
    updatePhotoStatus(`Maximum of ${maxPhotos} photos reached.`);
    return;
  }

  selectedPhotos = selectedPhotos.concat(incoming.slice(0, remainingSlots));
  saveReport({ photoCount: selectedPhotos.length });
  updatePhotoStatus(
    incoming.length > remainingSlots
      ? `${selectedPhotos.length} of ${maxPhotos} photo(s) added (max ${maxPhotos}).`
      : ""
  );
}
// addPhotos(fileList): Converts the browser's FileList into a regular array with Array.from(...) and calculates remainingSlots = maxPhotos - selectedPhotos.length. 
// If 3 photos are already added, it stops and warns user; otherwise it appends only enough new files to reach 3 (incoming.slice(0, remainingSlots)), 
// saves photoCount via saveReport(...), and refreshes #photo-status.



if (takePhotoBtn && takePhotoInput) {
  takePhotoBtn.addEventListener("click", () => takePhotoInput.click());
  takePhotoInput.addEventListener("change", () => {
    addPhotos(takePhotoInput.files);
    takePhotoInput.value = "";
  });
}

if (uploadPhotoBtn && uploadPhotoInput) {
  uploadPhotoBtn.addEventListener("click", () => uploadPhotoInput.click());
  uploadPhotoInput.addEventListener("change", () => {
    addPhotos(uploadPhotoInput.files);
    uploadPhotoInput.value = "";
  });
}
// Clicking either visible tile triggers .click() on its matching hidden file input. When files are chosen (change), it passes them to addPhotos(...) 
// and resets .value = "" so the user can add more photos later—even re-selecting the same test image.



if (detailsForm && detailsBox) {
  detailsForm.addEventListener("submit", (event) => {
    if (selectedPhotos.length === 0) {
      event.preventDefault();
      if (photoStatus) {
        photoStatus.setAttribute("role", "alert");
      }
      updatePhotoStatus("Please add at least 1 photo before continuing.");
      if (takePhotoBtn) {
        takePhotoBtn.focus();
      }
      return;
    }

    if (photoStatus) {
      photoStatus.removeAttribute("role");
    }
    saveReport({
      details: detailsBox.value.trim(),
      photoCount: selectedPhotos.length,
    });
  });
}
// Once at least 1 photo is attached, it removes role="alert" and calls saveReport({ details: detailsBox.value.trim(), photoCount: selectedPhotos.length }) 
// so both the trimmed description and photo count appear in Screen 4's summary box.
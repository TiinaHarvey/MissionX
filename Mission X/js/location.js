
// FIXIT - LOCATION SCREEN
// Address suggestions, interactive map and accessibility
// ======================================================


// ==== 1. FIND THE HTML ELEMENTS =====
// Looks up each input, button, status box, and form by its id once at the top so the rest of the file can read or update them quickly.
const searchInput = document.getElementById("location-search");
const suggestionsList = document.getElementById("location-suggestions");
const searchStatus = document.getElementById("search-status");

const selectedAddress = document.getElementById("selected-address");

const latitudeInput = document.getElementById("location-lat");
const longitudeInput = document.getElementById("location-lon");

const locateButton = document.getElementById("locate-btn");
const locationForm = document.getElementById("location-form");


// ==== 2. SET UP THE MAP =====
// Initial view: Auckland.
// This is only an initial map position, NOT a confirmed report location.
const map = L.map("map").setView([-36.8485, 174.7633], 13);

// OpenStreetMap map tiles.
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 19
}).addTo(map);

// Create a marker pin.
const marker = L.marker([-36.8485, 174.7633]).addTo(map);


// ===== 3. LOCATION VARIABLES =====
// Sets up changeable let variables to track the confirmed pick (selectedLocation), current search matches (searchResults), 
// which dropdown row is highlighted (activeSuggestion), wait timers (searchTimer, reverseTimer), an active request canceler (searchController), 
// and a one-time flag(true/false) (skipNextMoveEnd).
let selectedLocation = null;
let searchResults = [];
let activeSuggestion = -1;
let searchTimer = null;
let searchController = null;
let reverseTimer = null;
let skipNextMoveEnd = false;


// ==== 4. FORMAT AN ADDRESS =====

function formatAddress(properties) {

    const parts = [
        properties.name,
        properties.street,
        properties.housenumber,
        properties.district,
        properties.city,
        properties.state,
        properties.postcode,
        properties.country
    ];

    return [...new Set(parts.filter(Boolean))].join(", ");
}


// ==== 5. SELECT A LOCATION ====
// Reads [longitude, latitude] from the chosen Photon result (note GeoJSON puts longitude first), saves selectedLocation, 
// zooms the map to level 17 while setting skipNextMoveEnd = true so moveend does not overwrite the pick, moves the pin, 
// fills the visible and hidden fields, closes the dropdown, and announces the pick in searchStatus.
function selectLocation(place) {

    const coordinates = place.geometry.coordinates;

    const longitude = coordinates[0];
    const latitude = coordinates[1];

    const address = formatAddress(place.properties);

    selectedLocation = {
        address: address,
        latitude: latitude,
        longitude: longitude
    };

    // Move the map to the selected address.
    skipNextMoveEnd = true;
    clearTimeout(reverseTimer);
    map.setView([latitude, longitude], 17);

    // Move the pin.
    marker.setLatLng([latitude, longitude]);

    // Update the visible address.
    selectedAddress.textContent = address;

    // Save the coordinates in the hidden form fields.
    latitudeInput.value = latitude;
    longitudeInput.value = longitude;

    // Close the suggestions.
    closeSuggestions();

    // Update the search field.
    searchInput.value = address;

    searchStatus.textContent = "Location selected: " + address;
}


// ==== 6. CLOSE THE SUGGESTION LIST =====
// Hides #location-suggestions, sets aria-expanded="false", clears aria-activedescendant, and resets activeSuggestion back to -1 (nothing highlighted).
function closeSuggestions() {

    suggestionsList.hidden = true;

    searchInput.setAttribute("aria-expanded", "false");

    searchInput.removeAttribute("aria-activedescendant");

    activeSuggestion = -1;
}


// ==== 7. DISPLAY LOCATION SUGGESTIONS =====
// • Clears old rows, announces when places.length === 0, or builds one <li role="option"> with a clickable <button class="suggestion-option"> per result,
//  then reveals the list and updates screen-reader status text.
function showSuggestions(places) {

    suggestionsList.innerHTML = "";

    searchResults = places;
    activeSuggestion = -1;

    if (places.length === 0) {

        closeSuggestions();

        searchStatus.textContent = "No matching locations found.";

        return;
    }

    places.forEach((place, index) => {

        const address = formatAddress(place.properties);

        const item = document.createElement("li");

        item.id = "location-option-" + index;
        item.setAttribute("role", "option");
        item.setAttribute("aria-selected", "false");

        const button = document.createElement("button");

        button.type = "button";
        button.className = "suggestion-option";
        button.textContent = address;

        button.addEventListener("click", () => {
            selectLocation(place);
        });

        item.appendChild(button);

        suggestionsList.appendChild(item);

    });

    suggestionsList.hidden = false;

    searchInput.setAttribute("aria-expanded", "true");

    searchStatus.textContent =
        places.length + " location suggestions available. Use arrow keys to browse.";
}


// ======= 8. SEARCH AUTOMATICALLY AS THE USER TYPES ======
// Clears the previous pick whenever the user edits the text, waits until at least 3 characters are typed, and debounces fetch(...) 
// by 500 ms while canceling any older in-flight request with AbortController so stale replies never overwrite newer typing.
searchInput.addEventListener("input", () => {

    clearTimeout(searchTimer);

    if (searchController) {
        searchController.abort();
    }

    // A new search means the previous selection is no longer confirmed.

    selectedLocation = null;
    latitudeInput.value = "";
    longitudeInput.value = "";

    selectedAddress.textContent = "Choose a location from the suggestions";

    const query = searchInput.value.trim();

    if (query.length < 3) {

        closeSuggestions();

        searchStatus.textContent = "Type at least three characters.";

        return;
    }

    searchStatus.textContent = "Searching for locations...";

    // Wait briefly so we don't send a request for every keystroke.

    searchTimer = setTimeout(async () => {

        searchController = new AbortController();

        try {

            const url =
                "https://photon.komoot.io/api/?q=" +
                encodeURIComponent(query) +
                "&limit=5";

            const response = await fetch(url, {
                signal: searchController.signal
            });

            if (!response.ok) {
                throw new Error("Location search unavailable");
            }

            const data = await response.json();

            showSuggestions(data.features);

        } catch (error) {

            if (error.name === "AbortError") {
                return;
            }

            searchStatus.textContent =
                "Location search is temporarily unavailable.";

            closeSuggestions();

        }

    }, 500);

});


// ====== 9. KEYBOARD ACCESSIBILITY =========
// Lets ArrowDown and ArrowUp cycle through suggestions (wrapping around the ends), Enter pick the highlighted row, and Escape close the list, 
// while updateActiveSuggestion toggles .active, updates aria-selected and aria-activedescendant, and scrolls the active row into view.
searchInput.addEventListener("keydown", (event) => {

    const options = suggestionsList.querySelectorAll(
        ".suggestion-option"
    );

    if (suggestionsList.hidden || options.length === 0) {
        return;
    }

    if (event.key === "ArrowDown") {

        event.preventDefault();

        activeSuggestion =
            (activeSuggestion + 1) % options.length;

        updateActiveSuggestion(options);

    }

    else if (event.key === "ArrowUp") {

        event.preventDefault();

        activeSuggestion =
            activeSuggestion <= 0
                ? options.length - 1
                : activeSuggestion - 1;

        updateActiveSuggestion(options);

    }

    else if (event.key === "Enter" && activeSuggestion >= 0) {

        event.preventDefault();

        selectLocation(searchResults[activeSuggestion]);

    }

    else if (event.key === "Escape") {

        closeSuggestions();

    }

});


// Highlight the active keyboard suggestion.

function updateActiveSuggestion(options) {

    options.forEach((option, index) => {

        option.classList.toggle(
            "active",
            index === activeSuggestion
        );

        option.parentElement.setAttribute(
            "aria-selected",
            index === activeSuggestion ? "true" : "false"
        );

    });

    const activeOption = options[activeSuggestion];

    searchInput.setAttribute(
        "aria-activedescendant",
        activeOption.parentElement.id
    );

    activeOption.scrollIntoView({
        block: "nearest"
    });

}


// ====== 10. CLOSE SUGGESTIONS WHEN CLICKING OUTSIDE =======
// Watches clicks on the whole document and calls closeSuggestions() whenever the click lands outside .search-field.
document.addEventListener("click", (event) => {

    if (!event.target.closest(".search-field")) {
        closeSuggestions();
    }

});


// ====== 11. MOVE THE PIN WHEN THE USER MOVES THE MAP =======
// Runs after dragging or zooming ends (moveend), skips once when skipNextMoveEnd is true, moves the pin to the map center, 
// and waits 500 ms before looking up that spot's street address.
map.on("moveend", () => {

    if (skipNextMoveEnd) {
        skipNextMoveEnd = false;
        return;
    }

    const centre = map.getCenter();

    marker.setLatLng(centre);

    clearTimeout(reverseTimer);

    reverseTimer = setTimeout(() => {
        getAddressFromCoordinates(centre.lat, centre.lng);
    }, 500);

});


// ===== 12. FIND THE ADDRESS AT THE PIN ======
// Calls Photon's /reverse endpoint with latitude and longitude, formats the nearest result, updates selectedLocation, the visible text, 
// and the hidden coordinate fields, or shows a fallback status message if the lookup fails.
async function getAddressFromCoordinates(latitude, longitude) {

    try {

        const url =
            "https://photon.komoot.io/reverse?lat=" +
            latitude +
            "&lon=" +
            longitude;

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Address lookup failed");
        }

        const data = await response.json();

        if (!data.features.length) {
            return;
        }

        const address = formatAddress(data.features[0].properties);

        selectedLocation = {
            address: address,
            latitude: latitude,
            longitude: longitude
        };

        selectedAddress.textContent = address;

        latitudeInput.value = latitude;
        longitudeInput.value = longitude;

        searchInput.value = address;

        searchStatus.textContent = "Map location updated: " + address;

    } catch (error) {

        searchStatus.textContent =
            "The map position has changed, but its address could not be found.";

    }

}


// ====== 13. USE THE DEVICE'S CURRENT LOCATION =======
// Checks if navigator.geolocation exists, calls getCurrentPosition(...) with a 10-second timeout (timeout: 10000), zooms the map and pin to the 
// user's coordinates, triggers getAddressFromCoordinates(...), or shows a clear message if permission is denied.
locateButton.addEventListener("click", () => {

    if (!navigator.geolocation) {

        const msg = "Your browser does not support location services.";
        searchStatus.textContent = msg;
        selectedAddress.textContent = msg;

        return;
    }

    searchStatus.textContent = "Finding your current location...";

    navigator.geolocation.getCurrentPosition(

        (position) => {

            const latitude = position.coords.latitude;
            const longitude = position.coords.longitude;

            skipNextMoveEnd = true;
            clearTimeout(reverseTimer);
            map.setView([latitude, longitude], 17);

            marker.setLatLng([latitude, longitude]);

            getAddressFromCoordinates(latitude, longitude);

        },

        () => {

            const msg = "Unable to access your location. Please check your device permissions.";
            searchStatus.textContent = msg;
            selectedAddress.textContent = msg;

        },

        {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 60000
        }

    );

});


// ====== 14. CHECK THAT A LOCATION HAS BEEN SELECTED ========
// Stops form submission with event.preventDefault() if selectedLocation is still null, displays the reminder visibly and to screen readers, and focuses 
// #location-search; once a location is picked, saves it to both sessionStorage (fixitLocation) and saveReport(...) for Screen 4.

locationForm.addEventListener("submit", (event) => {

    if (!selectedLocation) {

        event.preventDefault();

        const msg = "Please select a suggested address or use the map to choose a location.";
        searchStatus.textContent = msg;
        selectedAddress.textContent = msg;

        searchInput.focus();

        return;
    }

    // Store the selected location for the next screen.

    sessionStorage.setItem(
        "fixitLocation",
        JSON.stringify(selectedLocation)
    );

    if (typeof saveReport === "function") {
        saveReport({
            location: selectedLocation.address,
            latitude: selectedLocation.latitude,
            longitude: selectedLocation.longitude
        });
    }

});
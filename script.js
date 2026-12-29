let map;
let infoWindow;
let markers = [];

let Place;
let AdvancedMarkerElement;
let LatLngBounds;

let userLocation = null;
let currentMode = "nearby";

let popularPlaces = [];
let nearbyPlaces = [];

const message = document.getElementById("message");
const locationBtn = document.getElementById("locationBtn");
const searchBtn = document.getElementById("searchBtn");
const searchInput = document.getElementById("searchInput");
const radiusSelect = document.getElementById("radiusSelect");

const popularCafes = document.getElementById("popularCafes");
const allCafes = document.getElementById("allCafes");

const placeFields = [
    "id",
    "displayName",
    "formattedAddress",
    "location",
    "rating",
    "userRatingCount",
    "googleMapsURI",
    "primaryTypeDisplayName"
];

const cafeImages = [
    "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1559925393-8be0ec4767c8?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=80"
];

function getCafeType(place) {
    const type = place.primaryTypeDisplayName;
    if (typeof type === "string") return type;
    return type?.text || "Cafe";
}

async function loadGoogleMaps() {

    if (
        typeof GOOGLE_MAPS_KEY === "undefined" ||
        !GOOGLE_MAPS_KEY ||
        GOOGLE_MAPS_KEY === "PASTE_YOUR_DEMO_KEY_HERE"
    ) {
        throw new Error("Please add your Google Maps key in config.js.");
    }

    if (!window.google?.maps?.importLibrary) {

        await new Promise((resolve, reject) => {

            const script = document.createElement("script");

            script.src =
                "https://maps.googleapis.com/maps/api/js?key=" +
                encodeURIComponent(GOOGLE_MAPS_KEY) +
                "&v=weekly";

            script.async = true;
            script.defer = true;
            script.onload = resolve;
            script.onerror = () =>
                reject(new Error("Google Maps could not load. Check your API key."));

            document.head.appendChild(script);
        });
    }

    const [
        mapsLibrary,
        placesLibrary,
        markerLibrary,
        coreLibrary
    ] = await Promise.all([
        google.maps.importLibrary("maps"),
        google.maps.importLibrary("places"),
        google.maps.importLibrary("marker"),
        google.maps.importLibrary("core")
    ]);

    Place = placesLibrary.Place;
    AdvancedMarkerElement = markerLibrary.AdvancedMarkerElement;
    LatLngBounds = coreLibrary.LatLngBounds;

    map = new mapsLibrary.Map(document.getElementById("map"), {
        center: { lat: 22.9734, lng: 78.6569 },
        zoom: 5,
        mapId: "DEMO_MAP_ID",
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: true
    });

    infoWindow = new google.maps.InfoWindow();
}

function getUserLocation() {

    return new Promise((resolve, reject) => {

        if (!navigator.geolocation) {
            reject(new Error("Your browser does not support location."));
            return;
        }

        navigator.geolocation.getCurrentPosition(
            position => resolve({
                lat: position.coords.latitude,
                lng: position.coords.longitude
            }),
            () => reject(
                new Error("Please allow location permission in your browser.")
            ),
            {
                enableHighAccuracy: true,
                timeout: 15000,
                maximumAge: 60000
            }
        );
    });
}

async function searchCafes(location, radius, ranking) {

    const request = {
        fields: placeFields,
        locationRestriction: {
            center: location,
            radius: radius
        },
        includedTypes: ["cafe"],
        maxResultCount: 20,
        rankPreference: ranking
    };

    const response = await Place.searchNearby(request);
    return response.places || [];
}

async function searchCityCafes(query) {

    const request = {
        textQuery: "cafes in " + query,
        fields: placeFields,
        includedType: "cafe",
        useStrictTypeFiltering: true,
        maxResultCount: 20,
        rankPreference: "RELEVANCE",
        region: "in"
    };

    const response = await Place.searchByText(request);
    return response.places || [];
}

function clearMarkers() {

    markers.forEach(marker => {
        marker.map = null;
    });

    markers = [];
}

function addMarkers(places) {

    clearMarkers();

    const bounds = new LatLngBounds();
    let markerCount = 0;

    places.forEach(place => {

        if (!place.location) return;

        const marker = new AdvancedMarkerElement({
            map,
            position: place.location,
            title: place.displayName || "Cafe",
            gmpClickable: true
        });

        marker.addEventListener("gmp-click", () => {

            const content = document.createElement("div");
            const heading = document.createElement("strong");
            const address = document.createElement("p");

            heading.textContent = place.displayName || "Cafe";
            address.textContent =
                place.formattedAddress || "Address unavailable";

            content.append(heading, address);

            infoWindow.setContent(content);
            infoWindow.open({ map, anchor: marker });
        });

        markers.push(marker);
        bounds.extend(place.location);
        markerCount++;
    });

    if (markerCount > 0) {
        map.fitBounds(bounds, 60);

        if (markerCount === 1) map.setZoom(15);
    }
}

function openCafeDetails(place) {

    const cafeData = {
        id: place.id || "",
        name: place.displayName || "Cafe",
        address: place.formattedAddress || "Address unavailable",
        rating: place.rating ?? null,
        userRatingCount: place.userRatingCount ?? null,
        type: getCafeType(place),
        googleMapsURI: place.googleMapsURI || "",
        image: cafeImages[
            Math.abs((place.displayName || "Cafe").length) % cafeImages.length
        ]
    };

    try {
        sessionStorage.setItem("selectedCafe", JSON.stringify(cafeData));
    } catch (error) {
        console.error("Could not save cafe details:", error);
    }

    window.location.href = "cafe.html";
}

function createCafeCard(place, index) {

    const card = document.createElement("article");
    card.className = "cafe-card";
    card.tabIndex = 0;
    card.setAttribute("role", "link");
    card.setAttribute(
        "aria-label",
        "View details for " + (place.displayName || "Cafe")
    );

    const image = document.createElement("img");
    image.className = "cafe-card-image";
    image.src = cafeImages[index % cafeImages.length];
    image.alt = "Cafe interior";
    image.loading = "lazy";

    const content = document.createElement("div");
    content.className = "cafe-card-content";

    const heading = document.createElement("h3");
    heading.textContent = place.displayName || "Cafe";

    const address = document.createElement("p");
    address.textContent =
        "📍 " + (place.formattedAddress || "Address unavailable");

    const type = document.createElement("p");
    type.className = "card-type";
    type.textContent = getCafeType(place);

    const bottom = document.createElement("div");
    bottom.className = "card-bottom";

    const rating = document.createElement("span");

    rating.textContent = place.rating != null
        ? "⭐ " + place.rating +
          (place.userRatingCount != null
              ? " (" + place.userRatingCount + ")"
              : "")
        : "Rating unavailable";

    const view = document.createElement("strong");
    view.textContent = "Explore ↗";

    bottom.append(rating, view);
    content.append(heading, address, type, bottom);
    card.append(image, content);

    card.addEventListener("click", () => openCafeDetails(place));

    card.addEventListener("keydown", event => {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            openCafeDetails(place);
        }
    });

    return card;
}

function displayCafes(places, container) {

    container.replaceChildren();

    if (places.length === 0) {
        const empty = document.createElement("p");
        empty.className = "empty-message";
        empty.textContent = "No cafes found here. Try another search.";
        container.appendChild(empty);
        return;
    }

    places.forEach((place, index) => {
        container.appendChild(createCafeCard(place, index));
    });
}

function removeDuplicates(places) {

    const uniquePlaces = new Map();

    places.forEach(place => {
        if (place.id) uniquePlaces.set(place.id, place);
    });

    return Array.from(uniquePlaces.values());
}

function showResults(topPlaces, otherPlaces) {

    popularPlaces = removeDuplicates(topPlaces);

    const topIds = new Set(popularPlaces.map(place => place.id));

    nearbyPlaces = removeDuplicates(otherPlaces).filter(
        place => !topIds.has(place.id)
    );

    displayCafes(popularPlaces, popularCafes);
    displayCafes(nearbyPlaces, allCafes);

    addMarkers([...popularPlaces, ...nearbyPlaces]);
}

async function findCafes() {

    try {

        locationBtn.disabled = true;
        message.textContent = "Getting your current location...";

        userLocation = await getUserLocation();

        map.setCenter(userLocation);
        map.setZoom(14);

        const radius = Number(radiusSelect.value);

        message.textContent = "Finding nearby cafes...";

        const [popular, nearby] = await Promise.all([
            searchCafes(userLocation, radius, "POPULARITY"),
            searchCafes(userLocation, radius, "DISTANCE")
        ]);

        currentMode = "nearby";
        showResults(popular, nearby);

        const total = removeDuplicates([...popular, ...nearby]).length;

        message.textContent =
            "Found " + total + " unique cafes near your location.";

    } catch (error) {

        console.error(error);
        message.textContent =
            error.message || "Unable to find nearby cafes.";

    } finally {
        locationBtn.disabled = false;
    }
}

async function searchByLocationText() {

    const query = searchInput.value.trim();

    if (!query) {
        message.textContent = "Please enter a city or area name.";
        searchInput.focus();
        return;
    }

    try {

        searchBtn.disabled = true;
        message.textContent = "Searching cafes in " + query + "...";

        const places = await searchCityCafes(query);

        currentMode = "city";

        if (places.length === 0) {
            showResults([], []);
            message.textContent =
                "No cafes found. Try another city or area.";
            return;
        }

        showResults(places.slice(0, 8), places.slice(8));

        message.textContent =
            "Found " + places.length + " cafes for " + query + ".";

    } catch (error) {

        console.error(error);
        message.textContent =
            "Search failed. Please check your API settings and try again.";

    } finally {
        searchBtn.disabled = false;
    }
}

searchBtn.addEventListener("click", searchByLocationText);

searchInput.addEventListener("keydown", event => {
    if (event.key === "Enter") searchByLocationText();
});

locationBtn.addEventListener("click", findCafes);

radiusSelect.addEventListener("change", () => {
    if (currentMode === "nearby" && userLocation) findCafes();
});

async function startApp() {

    try {

        message.textContent = "Loading Google Maps...";

        await loadGoogleMaps();

        message.textContent =
            "Map ready! Search a city or find cafes near you.";

    } catch (error) {

        console.error(error);
        message.textContent =
            error.message || "Google Maps failed to load.";
    }
}

startApp();
let map;
let infoWindow;
let markers = [];

let Place;
let AdvancedMarkerElement;
let LatLngBounds;

let userLocation = null;
let currentMode = "demo";
let demoMode = false;

let popularPlaces = [];
let nearbyPlaces = [];

const message = document.getElementById("message");
const locationBtn = document.getElementById("locationBtn");
const searchBtn = document.getElementById("searchBtn");
const searchInput = document.getElementById("searchInput");
const radiusSelect = document.getElementById("radiusSelect");

const popularCafes = document.getElementById("popularCafes");
const allCafes = document.getElementById("allCafes");
const mapElement = document.getElementById("map");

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

// Illustrative cafe images, not actual business photos.
const cafeImages = [
    "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1559925393-8be0ec4767c8?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=80"
];

// ======================================
// DEMO CAFE DATA
// These are fictional portfolio examples.
// ======================================

const demoCafes = [
    {
        id: "demo-delhi-1",
        displayName: "The Paper Cup - Demo",
        formattedAddress: "Demo location, Connaught Place, Delhi",
        city: "Delhi",
        primaryTypeDisplayName: "Demo cafe listing",
        image: cafeImages[0]
    },
    {
        id: "demo-delhi-2",
        displayName: "Little Window Cafe - Demo",
        formattedAddress: "Demo location, Hauz Khas, Delhi",
        city: "Delhi",
        primaryTypeDisplayName: "Demo cafe listing",
        image: cafeImages[1]
    },
    {
        id: "demo-delhi-3",
        displayName: "Amber and Oak - Demo",
        formattedAddress: "Demo location, Saket, Delhi",
        city: "Delhi",
        primaryTypeDisplayName: "Demo cafe listing",
        image: cafeImages[2]
    },
    {
        id: "demo-gurgaon-1",
        displayName: "Sunday Brew - Demo",
        formattedAddress: "Demo location, Cyber Hub, Gurgaon",
        city: "Gurgaon",
        primaryTypeDisplayName: "Demo cafe listing",
        image: cafeImages[3]
    },
    {
        id: "demo-gurgaon-2",
        displayName: "The Quiet Mug - Demo",
        formattedAddress: "Demo location, Sector 56, Gurgaon",
        city: "Gurgaon",
        primaryTypeDisplayName: "Demo cafe listing",
        image: cafeImages[0]
    },
    {
        id: "demo-jaipur-1",
        displayName: "Pink Courtyard - Demo",
        formattedAddress: "Demo location, C-Scheme, Jaipur",
        city: "Jaipur",
        primaryTypeDisplayName: "Demo cafe listing",
        image: cafeImages[1]
    },
    {
        id: "demo-jaipur-2",
        displayName: "The Jaipur Bean - Demo",
        formattedAddress: "Demo location, Malviya Nagar, Jaipur",
        city: "Jaipur",
        primaryTypeDisplayName: "Demo cafe listing",
        image: cafeImages[2]
    },
    {
        id: "demo-meerut-1",
        displayName: "The Garden Cup - Demo",
        formattedAddress: "Demo location, Ganga Nagar, Meerut",
        city: "Meerut",
        primaryTypeDisplayName: "Demo cafe listing",
        image: cafeImages[3]
    },
    {
        id: "demo-meerut-2",
        displayName: "Old Town Coffee - Demo",
        formattedAddress: "Demo location, Civil Lines, Meerut",
        city: "Meerut",
        primaryTypeDisplayName: "Demo cafe listing",
        image: cafeImages[0]
    }
];

// ======================================
// CAFE TYPE
// ======================================

function getCafeType(place) {

    const type = place.primaryTypeDisplayName;

    if (typeof type === "string") return type;

    return type?.text || "Cafe";
}

// ======================================
// MAP PLACEHOLDER
// ======================================

function showDemoMap() {

    if (!mapElement) return;

    mapElement.replaceChildren();

    const content = document.createElement("div");

    content.style.textAlign = "center";
    content.style.padding = "25px";
    content.style.color = "#76513e";

    const icon = document.createElement("div");
    icon.textContent = "☕";
    icon.style.fontSize = "45px";
    icon.style.marginBottom = "12px";

    const heading = document.createElement("h3");
    heading.textContent = "Your cafe map";

    const description = document.createElement("p");
    description.textContent =
        "Live map and location search will be available when Google Maps is configured.";

    description.style.marginTop = "10px";
    description.style.fontSize = "13px";

    content.append(icon, heading, description);
    mapElement.appendChild(content);

    mapElement.style.display = "flex";
    mapElement.style.alignItems = "center";
    mapElement.style.justifyContent = "center";
}

// ======================================
// LOAD GOOGLE MAPS
// ======================================

async function loadGoogleMaps() {

    if (
        typeof GOOGLE_MAPS_KEY === "undefined" ||
        !GOOGLE_MAPS_KEY ||
        GOOGLE_MAPS_KEY === "PASTE_YOUR_DEMO_KEY_HERE"
    ) {
        throw new Error("Google Maps key is unavailable.");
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

            script.onerror = () => {
                reject(new Error("Google Maps could not load."));
            };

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

    map = new mapsLibrary.Map(mapElement, {
        center: { lat: 22.9734, lng: 78.6569 },
        zoom: 5,
        mapId: "DEMO_MAP_ID",
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: true
    });

    mapElement.style.display = "block";

    infoWindow = new google.maps.InfoWindow();
}

// ======================================
// USER LOCATION
// ======================================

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

// ======================================
// GOOGLE PLACES SEARCH
// ======================================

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

// ======================================
// DEMO MODE SEARCH
// ======================================

function renderDemoResults(query = "") {

    const search = query.trim().toLowerCase();

    const results = search
        ? demoCafes.filter(cafe => {

            return (
                cafe.city.toLowerCase().includes(search) ||
                cafe.displayName.toLowerCase().includes(search) ||
                cafe.formattedAddress.toLowerCase().includes(search)
            );

        })
        : demoCafes;

    currentMode = search ? "demo-city" : "demo-nearby";

    popularPlaces = results.slice(0, 5);
    nearbyPlaces = results.slice(5);

    displayCafes(popularPlaces, popularCafes);
    displayCafes(nearbyPlaces, allCafes);

    clearMarkers();
    showDemoMap();

    if (results.length === 0) {

        message.textContent =
            "No sample cafes found for this search. Try Delhi, Gurgaon, Jaipur or Meerut.";

        return;
    }

    message.textContent =
        "Demo mode: Showing " + results.length +
        " sample cafe listings. Live Google Places search is not connected.";
}

// ======================================
// MAP MARKERS
// ======================================

function clearMarkers() {

    markers.forEach(marker => {
        marker.map = null;
    });

    markers = [];
}

function addMarkers(places) {

    if (!map || !LatLngBounds || !AdvancedMarkerElement) return;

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

// ======================================
// CAFE DETAIL PAGE
// ======================================

function openCafeDetails(place) {

    const cafeData = {

        id: place.id || "",

        name: place.displayName || "Cafe",

        address: place.formattedAddress || "Address unavailable",

        rating: place.rating ?? null,

        userRatingCount: place.userRatingCount ?? null,

        type: getCafeType(place),

        googleMapsURI: place.googleMapsURI || "",

        image: place.image || cafeImages[
            Math.abs((place.displayName || "Cafe").length) %
            cafeImages.length
        ],

        demo: demoMode || place.id?.startsWith("demo-") || false
    };

    try {

        sessionStorage.setItem(
            "selectedCafe",
            JSON.stringify(cafeData)
        );

    } catch (error) {

        console.error("Could not save cafe details:", error);
    }

    window.location.href = "cafe.html";
}

// ======================================
// CREATE CAFE CARD
// ======================================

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

    image.src = place.image || cafeImages[index % cafeImages.length];

    image.alt = "Illustrative cafe image for " +
        (place.displayName || "Cafe");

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

    card.addEventListener("click", () => {
        openCafeDetails(place);
    });

    card.addEventListener("keydown", event => {

        if (event.key === "Enter" || event.key === " ") {

            event.preventDefault();

            openCafeDetails(place);
        }
    });

    return card;
}

// ======================================
// DISPLAY CAFE CARDS
// ======================================

function displayCafes(places, container) {

    container.replaceChildren();

    if (places.length === 0) {

        const empty = document.createElement("p");

        empty.className = "empty-message";

        empty.textContent =
            "No cafes found here. Try another search.";

        container.appendChild(empty);

        return;
    }

    places.forEach((place, index) => {

        container.appendChild(
            createCafeCard(place, index)
        );
    });
}

// ======================================
// REMOVE DUPLICATES
// ======================================

function removeDuplicates(places) {

    const uniquePlaces = new Map();

    places.forEach(place => {

        if (place.id) {
            uniquePlaces.set(place.id, place);
        }
    });

    return Array.from(uniquePlaces.values());
}

// ======================================
// SHOW LIVE RESULTS
// ======================================

function showResults(topPlaces, otherPlaces) {

    popularPlaces = removeDuplicates(topPlaces);

    const topIds = new Set(
        popularPlaces.map(place => place.id)
    );

    nearbyPlaces = removeDuplicates(otherPlaces).filter(
        place => !topIds.has(place.id)
    );

    displayCafes(popularPlaces, popularCafes);

    displayCafes(nearbyPlaces, allCafes);

    addMarkers([
        ...popularPlaces,
        ...nearbyPlaces
    ]);
}

// ======================================
// FIND NEARBY CAFES
// ======================================

async function findCafes() {

    if (demoMode || !Place) {

        renderDemoResults("");

        message.textContent =
            "Demo mode: Showing sample cafes. Live nearby search needs Google Places API.";

        return;
    }

    try {

        locationBtn.disabled = true;

        message.textContent =
            "Getting your current location...";

        userLocation = await getUserLocation();

        map.setCenter(userLocation);
        map.setZoom(14);

        const radius = Number(radiusSelect.value);

        message.textContent = "Finding nearby cafes...";

        const [popular, nearby] = await Promise.all([

            searchCafes(
                userLocation,
                radius,
                "POPULARITY"
            ),

            searchCafes(
                userLocation,
                radius,
                "DISTANCE"
            )
        ]);

        currentMode = "nearby";

        showResults(popular, nearby);

        const total = removeDuplicates([
            ...popular,
            ...nearby
        ]).length;

        message.textContent =
            "Found " + total +
            " unique cafes near your location.";

    } catch (error) {

        console.error(error);

        message.textContent =
            "Live search unavailable. Showing demo cafes instead.";

        demoMode = true;

        renderDemoResults("");

    } finally {

        locationBtn.disabled = false;
    }
}

// ======================================
// SEARCH BY CITY OR AREA
// ======================================

async function searchByLocationText() {

    const query = searchInput.value.trim();

    if (!query) {

        message.textContent =
            "Please enter a city or area name.";

        searchInput.focus();

        return;
    }

    if (demoMode || !Place) {

        renderDemoResults(query);

        return;
    }

    try {

        searchBtn.disabled = true;

        message.textContent =
            "Searching cafes in " + query + "...";

        const places = await searchCityCafes(query);

        currentMode = "city";

        if (places.length === 0) {

            showResults([], []);

            message.textContent =
                "No cafes found. Try another city or area.";

            return;
        }

        showResults(
            places.slice(0, 8),
            places.slice(8)
        );

        message.textContent =
            "Found " + places.length +
            " cafes for " + query + ".";

    } catch (error) {

        console.error(error);

        demoMode = true;

        renderDemoResults(query);
    } finally {

        searchBtn.disabled = false;
    }
}

// ======================================
// EVENT LISTENERS
// ======================================

searchBtn.addEventListener(
    "click",
    searchByLocationText
);

searchInput.addEventListener("keydown", event => {

    if (event.key === "Enter") {
        searchByLocationText();
    }
});

locationBtn.addEventListener(
    "click",
    findCafes
);

radiusSelect.addEventListener("change", () => {

    if (
        currentMode === "nearby" &&
        userLocation &&
        !demoMode
    ) {
        findCafes();
    }
});

// ======================================
// START APPLICATION
// ======================================

async function startApp() {

    try {

        message.textContent =
            "Loading Google Maps...";

        await loadGoogleMaps();

        demoMode = false;

        message.textContent =
            "Map ready! Search a city or find cafes near you.";

    } catch (error) {

        console.warn(
            "Google Maps unavailable. Starting demo mode.",
            error
        );

        demoMode = true;

        renderDemoResults("");

    }
}

startApp();
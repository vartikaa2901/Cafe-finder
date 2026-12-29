const cafeImage = document.getElementById("cafeImage");
const cafeName = document.getElementById("cafeName");
const headingName = document.getElementById("headingName");
const cafeRating = document.getElementById("cafeRating");
const cafeAddress = document.getElementById("cafeAddress");
const cafeType = document.getElementById("cafeType");
const cafeReviews = document.getElementById("cafeReviews");
const mapsLink = document.getElementById("mapsLink");

const savedCafe = sessionStorage.getItem("selectedCafe");

// Load selected cafe details
if (!savedCafe) {

    cafeName.textContent = "Cafe not selected";
    headingName.textContent = "Go back and choose a cafe";
    cafeAddress.textContent = "No cafe information available.";
    cafeRating.textContent = "⭐ --";
    cafeType.textContent = "Not available";
    cafeReviews.textContent = "Not available";

    mapsLink.style.display = "none";

} else {

    try {

        const cafe = JSON.parse(savedCafe);

        cafeName.textContent = cafe.name;
        headingName.textContent = cafe.name;
        cafeAddress.textContent = cafe.address;
        cafeType.textContent = cafe.type || "Cafe";

        cafeRating.textContent =
            cafe.rating != null ? "⭐ " + cafe.rating : "⭐ Not rated";

        cafeReviews.textContent =
            cafe.userRatingCount != null
                ? cafe.userRatingCount + " Google ratings"
                : "Review count unavailable";

        cafeImage.src = cafe.image;
        cafeImage.alt = cafe.name + " illustrative cafe image";

        cafeImage.onerror = () => {
            cafeImage.style.display = "none";
        };

        if (cafe.googleMapsURI) {
            mapsLink.href = cafe.googleMapsURI;
            mapsLink.target = "_blank";
            mapsLink.rel = "noopener noreferrer";
        } else {
            mapsLink.style.display = "none";
        }

        document.title = cafe.name + " | Cafe Finder";

    } catch (error) {

        console.error("Could not load cafe details:", error);
        cafeName.textContent = "Cafe information unavailable";
    }
}


// Explore More Cafes button
const exploreButtons = document.querySelectorAll("a, button");

exploreButtons.forEach(button => {

    const buttonText = button.textContent.trim().toLowerCase();

    if (buttonText.includes("explore more cafes")) {

        button.addEventListener("click", event => {

            event.preventDefault();

            const previousPage = document.referrer;

            // Return to the previous Cafe Finder search page
            if (
                previousPage &&
                new URL(previousPage).origin === window.location.origin &&
                previousPage.includes("index.html")
            ) {

                window.history.back();

            } else {

                // Fallback when cafe.html is opened directly
                window.location.href = "index.html#results";
            }

        });

    }

});
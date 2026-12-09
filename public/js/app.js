
// ==========================================
// EXPLORE RWANDA - DESTINATION DATA
// ==========================================

const destinations = [
    {
        name: "Volcanoes National Park",
        region: "Northern",
        description: "Discover Rwanda's mountain landscapes and extraordinary wildlife.",
        details: "Located in the Virunga Mountains, this park is famous for mountain gorilla trekking and golden monkeys.",
        image: "images/volcanoes.jpg.jpg"
    },
    {
        name: "Musanze Caves",
        region: "Northern",
        description: "Explore fascinating volcanic caves in northern Rwanda.",
        details: "These caves offer visitors an opportunity to explore Rwanda's volcanic geological history.",
        image: "images/musanze.jpg.jpg"
    },
    {
        name: "Nyungwe National Park",
        region: "Southern",
        description: "Experience an ancient rainforest filled with biodiversity.",
        details: "Nyungwe is known for chimpanzee tracking, forest trails and its famous canopy walkway.",
        image: "images/nyungwe.jpg.jpg"
    },
    {
        name: "Akagera National Park",
        region: "Eastern",
        description: "Enjoy wildlife adventures across beautiful savannah landscapes.",
        details: "Akagera offers safari experiences and opportunities to see a variety of wildlife.",
        image: "images/akagera.jpg.jpg"
    },
    {
        name: "Lake Kivu",
        region: "Western",
        description: "Relax beside one of Africa's beautiful freshwater lakes.",
        details: "Enjoy lakeside views, boat trips and relaxing experiences around Rubavu and Karongi.",
        image: "images/lake-kive.jpg.jpg"
    },
    {
        name: "King's Palace Museum",
        region: "Southern",
        description: "Discover Rwanda's royal history and cultural heritage.",
        details: "Located in Nyanza, this museum showcases Rwanda's traditional royal history.",
        image: "images/kings-palace.jpg.jpg"
    },
    {
        name: "Kigali Genocide Memorial",
        region: "Kigali",
        description: "Learn about Rwanda's history and remembrance.",
        details: "A memorial and educational centre dedicated to remembering the 1994 Genocide against the Tutsi.",
        image: "images/memorial.jpg.jpg"
    },
    {
        name: "Inema Arts Center",
        region: "Kigali",
        description: "Experience contemporary Rwandan art and creativity.",
        details: "Explore artwork, exhibitions and creative experiences in Kigali.",
        image: "images/inema.jpg.jpg"
    }
];

// ==========================================
// PAGE ELEMENTS
// ==========================================

const destinationGrid = document.getElementById("destinationGrid");
const searchInput = document.getElementById("searchInput");
const regionFilter = document.getElementById("regionFilter");
const noResults = document.getElementById("noResults");

// Live attractions returned by our backend
let liveDestinations = [];

// Map website regions to backend locations
const regionLocations = {
    "Northern": "musanze",
    "Southern": "nyungwe",
    "Eastern": "akagera",
    "Western": "rubavu",
    "Kigali": "kigali",
    "all": "kigali"
};

// ==========================================
// CREATE FEATURED DESTINATION CARDS
// ==========================================

function createFeaturedCard(destination) {
    const card = document.createElement("article");
    card.className = "destination-card";

    const image = document.createElement("img");
    image.src = destination.image;
    image.alt = destination.name;
    image.loading = "lazy";

    const content = document.createElement("div");
    content.className = "card-content";

    const region = document.createElement("span");
    region.className = "region-label";
    region.textContent = `${destination.region} Rwanda`;

    const heading = document.createElement("h3");
    heading.textContent = destination.name;

    const description = document.createElement("p");
    description.textContent = destination.description;

    const details = document.createElement("details");
    const summary = document.createElement("summary");
    summary.textContent = "Discover more";

    const detailsText = document.createElement("p");
    detailsText.textContent = destination.details;

    details.append(summary, detailsText);
    content.append(region, heading, description, details);
    card.append(image, content);

    return card;
}

// ==========================================
// CREATE LIVE API ATTRACTION CARDS
// ==========================================

function createLiveCard(attraction, location) {
    const card = document.createElement("article");
    card.className = "destination-card live-card";

    const content = document.createElement("div");
    content.className = "card-content";

    const region = document.createElement("span");
    region.className = "region-label";
    region.textContent = `Live attraction · ${location}`;

    const heading = document.createElement("h3");
    heading.textContent = attraction.name || "Unnamed attraction";

    const description = document.createElement("p");
    description.textContent = attraction.kinds
        ? attraction.kinds.split(",").slice(0, 3).join(" · ")
        : "Explore this attraction in Rwanda.";

    const distance = document.createElement("p");
    distance.textContent = `Distance from search centre: ${
        attraction.dist >= 1000
            ? `${(attraction.dist / 1000).toFixed(1)} km`
            : `${Math.round(attraction.dist)} m`
    }`;

    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "View details";

    const detailsText = document.createElement("p");
    detailsText.hidden = true;

    button.addEventListener("click", async () => {
        if (!attraction.xid) {
            detailsText.textContent = "Details are unavailable for this attraction.";
            detailsText.hidden = false;
            return;
        }

        button.disabled = true;
        button.textContent = "Loading...";

        try {
            const response = await fetch(
                `/api/destinations/details/${encodeURIComponent(attraction.xid)}`
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || "Unable to load details.");
            }

            const item = result.attraction;

            detailsText.textContent =
                item.wikipedia_extracts?.text ||
                item.info?.descr ||
                item.address?.road ||
                "Additional description is not available for this attraction.";

            detailsText.hidden = false;
            button.textContent = "Details loaded";

        } catch (error) {
            detailsText.textContent = error.message;
            detailsText.hidden = false;
            button.textContent = "Try again";
        } finally {
            button.disabled = false;
        }
    });

    content.append(region, heading, description, distance, button, detailsText);
    card.appendChild(content);

    return card;
}



function displayDestinations(featuredItems, liveItems, location) {
    destinationGrid.replaceChildren();

    const hasResults = featuredItems.length > 0 || liveItems.length > 0;

    noResults.hidden = hasResults;

    featuredItems.forEach(destination => {
        destinationGrid.appendChild(createFeaturedCard(destination));
    });

    liveItems.forEach(attraction => {
        destinationGrid.appendChild(createLiveCard(attraction, location));
    });
}


function filterDestinations() {
    const searchTerm = searchInput.value.toLowerCase().trim();
    const selectedRegion = regionFilter.value;

    const filteredFeatured = destinations.filter(destination => {
        const matchesSearch =
            destination.name.toLowerCase().includes(searchTerm) ||
            destination.description.toLowerCase().includes(searchTerm) ||
            destination.region.toLowerCase().includes(searchTerm);

        const matchesRegion =
            selectedRegion === "all" ||
            destination.region === selectedRegion;

        return matchesSearch && matchesRegion;
    });

    const filteredLive = liveDestinations.filter(attraction => {
        const name = (attraction.name || "").toLowerCase();
        const kinds = (attraction.kinds || "").toLowerCase();

        return name.includes(searchTerm) || kinds.includes(searchTerm);
    });

    const location = regionLocations[selectedRegion] || "kigali";

    displayDestinations(filteredFeatured, filteredLive, location);
}


async function loadLiveDestinations() {
    const selectedRegion = regionFilter.value;
    const location = regionLocations[selectedRegion] || "kigali";

    noResults.textContent = "Loading attractions...";

    try {
        const response = await fetch(
            `/api/destinations?location=${encodeURIComponent(location)}`
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Unable to load attractions.");
        }

        liveDestinations = result.destinations || [];

        filterDestinations();

        console.log(
            `Loaded ${liveDestinations.length} live attractions from OpenTripMap.`
        );

    } catch (error) {
        console.error("Live destinations error:", error.message);

        liveDestinations = [];
        filterDestinations();

        noResults.textContent =
            "Live attractions could not be loaded. Showing featured destinations instead.";
    }
}


searchInput.addEventListener("input", filterDestinations);

regionFilter.addEventListener("change", loadLiveDestinations);



displayDestinations(destinations, [], "kigali");
loadLiveDestinations();

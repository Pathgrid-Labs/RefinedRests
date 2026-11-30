async function initMap() {
    const bathrooms = await loadBathrooms();

    const map = new google.maps.Map(document.getElementById("map"), {
        center: { lat: 39.71084367645474, lng: -75.12028505092695 },
        zoom: 17,
        mapId: "DEMO_MAP_ID"
    });

    const restroomList = document.getElementById("restroom-list");
    const sidebarSearch = document.getElementById("sidebar-search");
    const mapSearch = document.getElementById("map-search");
    const addLocationButton = document.getElementById("add-location-button");
    const locationPlacement = document.getElementById("location-placement");
    const placementMessage = document.getElementById("location-placement-message");
    const cancelLocationButton = document.getElementById("cancel-location-button");
    const confirmLocationButton = document.getElementById("confirm-location-button");
    const locationInfo = new google.maps.InfoWindow({
        headerContent: "Add a restroom"
    });
    const searchableRestrooms = [];
    let selectedRestroom = null;
    let isAddingLocation = false;
    let temporaryMarker = null;
    let locationForm = null;

    restroomList.replaceChildren();

    function showSelectedCard() {
        if (!selectedRestroom) {
            return;
        }

        const cardBounds = selectedRestroom.card.getBoundingClientRect();
        const listBounds = restroomList.getBoundingClientRect();

        if (cardBounds.top < listBounds.top) {
            restroomList.scrollTop += cardBounds.top - listBounds.top;
        } else if (cardBounds.bottom > listBounds.bottom) {
            restroomList.scrollTop += cardBounds.bottom - listBounds.bottom;
        }
    }

    function clearSelection() {
        if (!selectedRestroom) {
            return;
        }

        const restroom = selectedRestroom;
        selectedRestroom = null;

        restroom.card.classList.remove("selected");
        restroom.card.setAttribute("aria-pressed", "false");
        restroom.info.close();
        restroom.showDetails();
    }

    function startAddingLocation() {
        clearSelection();
        isAddingLocation = true;
        addLocationButton.setAttribute("aria-pressed", "true");
        confirmLocationButton.disabled = true;
        locationPlacement.hidden = false;
        placementMessage.textContent = "Click or tap the map to place your pin.";
        cancelLocationButton.focus();
    }

    function cancelAddingLocation() {
        isAddingLocation = false;
        locationInfo.close();
        locationInfo.setContent("");
        locationForm = null;

        if (temporaryMarker) {
            temporaryMarker.map = null;
            temporaryMarker = null;
        }

        locationPlacement.hidden = true;
        placementMessage.textContent = "";
        addLocationButton.setAttribute("aria-pressed", "false");
        confirmLocationButton.disabled = true;
        addLocationButton.focus();
    }

    function placeLocationPin(position) {
        if (!isAddingLocation || locationPlacement.hidden || !position) {
            return;
        }

        if (temporaryMarker) {
            temporaryMarker.position = position;
        } else {
            temporaryMarker = new google.maps.marker.AdvancedMarkerElement({
                map: map,
                position: position,
                title: "New restroom location",
                zIndex: 1000
            });
        }

        placementMessage.textContent = "Pin placed. Click or tap another spot to move it.";
        confirmLocationButton.disabled = false;
    }

    function moveLocationPin() {
        locationPlacement.hidden = false;
        locationInfo.close();
        confirmLocationButton.focus();
    }

    function showLocationForm() {
        if (!isAddingLocation || !temporaryMarker || locationPlacement.hidden) {
            return;
        }

        if (!locationForm) {
            locationForm = createLocationForm(moveLocationPin, cancelAddingLocation);
        }

        locationPlacement.hidden = true;
        locationInfo.setContent(locationForm);
        locationInfo.open({
            map: map,
            anchor: temporaryMarker,
            shouldFocus: false
        });
    }

    function selectRestroom(restroom) {
        if (isAddingLocation || selectedRestroom === restroom) {
            return;
        }

        clearSelection();

        selectedRestroom = restroom;
        restroom.card.classList.add("selected");
        restroom.card.setAttribute("aria-pressed", "true");

        map.panTo(restroom.marker.position);

        restroom.info.open({
            map: map,
            anchor: restroom.marker,
            shouldFocus: false
        });

        showSelectedCard();
    }

    function addRestroom(bathroom) {
        const card = createRestroomCard(bathroom);
        restroomList.appendChild(card);

        const marker = new google.maps.marker.AdvancedMarkerElement({
            map: map,
            position: {
                lat: bathroom.latitude,
                lng: bathroom.longitude
            },
            title: bathroom.bathroomName
        });

        const info = new google.maps.InfoWindow({
            headerContent: bathroom.bathroomName,
            content: createPopupContent(bathroom)
        });

        function showDetails() {
            const content = createPopupContent(bathroom);
            const reviewButton = document.createElement("button");
            reviewButton.type = "button";
            reviewButton.className = "leave-review-button";
            reviewButton.textContent = "Leave a review";
            reviewButton.addEventListener("click", showReview);
            content.appendChild(reviewButton);
            info.setHeaderContent(bathroom.bathroomName);
            info.setContent(content);
        }

        function showReview() {
            const header = document.createElement("div");
            header.className = "review-popup-header";
            const back = document.createElement("button");
            back.type = "button";
            back.textContent = "← Back";
            back.addEventListener("click", function () {
                showDetails();
                info.getContent().querySelector("button").focus();
            });
            const title = document.createElement("strong");
            title.textContent = "Review " + bathroom.bathroomName;
            header.append(back, title);

            const form = createReviewForm(bathroom.bathroomId, function (updatedBathroom) {
                bathroom.reviews = updatedBathroom.reviews;

                if (info.getContent() === form) {
                    showDetails();
                    const message = document.createElement("p");
                    message.setAttribute("role", "status");
                    message.textContent = "Your review was saved.";
                    info.getContent().appendChild(message);
                    info.getContent().querySelector("button").focus();
                } else if (info.getContent().tagName !== "FORM") {
                    showDetails();
                }
            });
            info.setHeaderContent(header);
            info.setContent(form);
            back.focus();
        }

        showDetails();

        let searchText = bathroom.bathroomName + " " + bathroom.address;
        for (const tag of bathroom.tags || []) {
            searchText += " " + tag;
        }

        const restroom = {
            card: card,
            marker: marker,
            info: info,
            showDetails: showDetails,
            searchText: searchText.toLowerCase()
        };

        card.setAttribute("aria-pressed", "false");

        info.addListener("closeclick", function () {
            if (selectedRestroom === restroom) {
                clearSelection();
            }
        });

        marker.addListener("click", function () {
            if (isAddingLocation) {
                placeLocationPin(marker.position);
                return;
            }

            selectRestroom(restroom);
        });

        card.addEventListener("click", function () {
            if (selectedRestroom === restroom) {
                clearSelection();
                return;
            }

            selectRestroom(restroom);
        });

        searchableRestrooms.push(restroom);
    }

    function updateVisibleMarkers() {
        const bounds = map.getBounds();

        if (!bounds) {
            return;
        }

        const query = sidebarSearch.value.trim().toLowerCase();

        for (const restroom of searchableRestrooms) {
            const matchesSearch = restroom.searchText.includes(query);
            const isInMap = bounds.contains(restroom.marker.position);

            if (matchesSearch && isInMap) {
                if (restroom.marker.map !== map) {
                    restroom.marker.map = map;
                }
                restroom.card.style.display = "";
            } else {
                if (selectedRestroom === restroom) {
                    clearSelection();
                }
                if (restroom.marker.map) {
                    restroom.marker.map = null;
                }
                restroom.card.style.display = "none";
            }
        }

        showSelectedCard();
    }

    function filterRestrooms(value) {
        sidebarSearch.value = value;
        mapSearch.value = value;

        clearSelection();

        updateVisibleMarkers();
    }

    for (const bathroom of bathrooms) {
        addRestroom(bathroom);
    }

    map.addListener("idle", updateVisibleMarkers);
    updateVisibleMarkers();

    addLocationButton.addEventListener("click", function () {
        if (isAddingLocation) {
            cancelAddingLocation();
            return;
        }

        startAddingLocation();
    });

    cancelLocationButton.addEventListener("click", cancelAddingLocation);
    confirmLocationButton.addEventListener("click", showLocationForm);

    locationInfo.addListener("closeclick", cancelAddingLocation);

    locationInfo.addListener("domready", function () {
        if (isAddingLocation && locationForm && locationPlacement.hidden) {
            locationForm.querySelector('input[name="bathroomName"]').focus();
        }
    });

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && isAddingLocation) {
            cancelAddingLocation();
        }
    }, true);

    map.addListener("click", function (event) {
        if (!isAddingLocation) {
            return;
        }

        if (event.placeId) {
            event.stop();
        }

        placeLocationPin(event.latLng);
    });

    sidebarSearch.addEventListener("input", function () {
        filterRestrooms(sidebarSearch.value);
    });

    mapSearch.addEventListener("input", function () {
        filterRestrooms(mapSearch.value);
    });
}

function loadGoogleMaps() {
    const mapsScript = document.createElement("script");
    mapsScript.src =
        "https://maps.googleapis.com/maps/api/js?key=" +
        GOOGLE_MAPS_API_KEY +
        "&loading=async&libraries=marker&callback=initMap";
    mapsScript.async = true;
    document.head.appendChild(mapsScript);
}

loadGoogleMaps();

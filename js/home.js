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
    let isSavingLocation = false;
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
        if (isSavingLocation) {
            return;
        }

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
        if (isSavingLocation) {
            return;
        }

        locationPlacement.hidden = false;
        locationInfo.close();
        confirmLocationButton.focus();
    }

    function showLocationForm() {
        if (!isAddingLocation || !temporaryMarker || locationPlacement.hidden) {
            return;
        }

        if (!locationForm) {
            locationForm = createLocationForm(moveLocationPin, cancelAddingLocation, saveLocation);
        }

        locationPlacement.hidden = true;
        locationInfo.setContent(locationForm);
        locationInfo.open({
            map: map,
            anchor: temporaryMarker,
            shouldFocus: false
        });
    }

    async function saveLocation(details) {
        if (!isAddingLocation || !temporaryMarker || isSavingLocation) {
            throw new Error("Choose a location before saving.");
        }

        const position = temporaryMarker.position;
        if (typeof position.lat === "function") {
            details.latitude = position.lat();
            details.longitude = position.lng();
        } else {
            details.latitude = position.lat;
            details.longitude = position.lng;
        }

        isSavingLocation = true;
        addLocationButton.disabled = true;
        locationInfo.setHeaderDisabled(true);

        let bathroom;
        try {
            bathroom = await saveBathroom(details);
        } finally {
            isSavingLocation = false;
            addLocationButton.disabled = false;
            locationInfo.setHeaderDisabled(false);
        }

        cancelAddingLocation();
        filterRestrooms("");
        const restroom = addRestroom(bathroom);
        selectRestroom(restroom);

        const message = document.createElement("p");
        message.setAttribute("role", "status");
        message.textContent = "Your location was saved.";
        restroom.info.getContent().appendChild(message);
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

    function getSearchText(bathroom) {
        let searchText = bathroom.bathroomName + " " + bathroom.address;
        for (const tag of getBathroomTags(bathroom)) {
            searchText += " " + tag;
        }
        return searchText.toLowerCase();
    }

    function addRestroom(bathroom) {
        const card = createRestroomCard(bathroom);
        restroomList.appendChild(card);

        
const toiletIcon = document.createElement("img");

toiletIcon.src = "/images/pinmarker.png";
toiletIcon.style.width = "35px";
toiletIcon.style.height = "auto";
toiletIcon.style.cursor = "pointer";

const marker = new google.maps.marker.AdvancedMarkerElement({
    map: map,
    position: {
        lat: bathroom.latitude,
        lng: bathroom.longitude
    },
    title: bathroom.bathroomName
});

marker.append(toiletIcon);


        const popupTitle = document.createElement("span");
        popupTitle.textContent = bathroom.bathroomName;

        const info = new google.maps.InfoWindow({
            headerContent: popupTitle,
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


const actions = document.createElement("div");
actions.className = "crud-actions";

const editButton = document.createElement("button");
editButton.type = "button";
editButton.className = "edit-restroom-button";
editButton.textContent = "Edit";

editButton.addEventListener("click", async function () {
    const name = prompt(
        "Edit restroom name:",
        bathroom.bathroomName
    );

    if (name === null) return;

    const address = prompt(
        "Edit restroom address:",
        bathroom.address || ""
    );

    if (address === null) return;

    try {
        await updateBathroom(
            bathroom.bathroomId,
            name,
            address
        );

        alert("Restroom updated successfully.");
        window.location.reload();
    } catch (error) {
        alert(error.message);
    }
});

const deleteButton = document.createElement("button");
deleteButton.type = "button";
deleteButton.className = "delete-restroom-button";
deleteButton.textContent = "Delete";

deleteButton.addEventListener("click", async function () {
    const confirmed = confirm(
        "Are you sure you want to delete " +
        bathroom.bathroomName + "?"
    );

    if (!confirmed) return;

    try {
        await deleteBathroom(bathroom.bathroomId);

        alert("Restroom deleted successfully.");
        window.location.reload();
    } catch (error) {
        alert(error.message);
    }
});

actions.append(editButton, deleteButton);
content.appendChild(actions);


            info.setHeaderContent(popupTitle);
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
                restroom.searchText = getSearchText(bathroom);

                const oldFlairs = card.querySelector(".restroom-flairs");
                if (oldFlairs) {
                    oldFlairs.remove();
                }
                const flairs = createFlairs(getBathroomTags(bathroom));
                if (flairs) {
                    card.appendChild(flairs);
                }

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

        const restroom = {
            card: card,
            marker: marker,
            info: info,
            showDetails: showDetails,
            searchText: getSearchText(bathroom)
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
        return restroom;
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
            if (isSavingLocation) {
                event.preventDefault();
                event.stopPropagation();
                return;
            }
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

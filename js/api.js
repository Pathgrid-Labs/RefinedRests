const API_BASE_URL = "/api";

async function loadBathrooms() {
    const response = await fetch(API_BASE_URL + "/bathrooms");

    if (!response.ok) {
        throw new Error("Could not load restrooms.");
    }

    return await response.json();
}

async function saveBathroom(bathroom) {
    let response;

    try {
        response = await fetch(API_BASE_URL + "/bathrooms", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(bathroom)
        });
    } catch {
        throw new Error("Could not save your location. Check your connection and try again.");
    }

    let result;
    try {
        result = await response.json();
    } catch {
        throw new Error("Could not save your location. Please try again.");
    }

    if (!response.ok) {
        let message = "Could not save your location. Please try again.";
        if (result && typeof result.error === "string") {
            message = result.error;
        }
        throw new Error(message);
    }

    return result;
}

async function saveReview(bathroomId, rating, tags) {
    const response = await fetch(
        API_BASE_URL + "/bathrooms/" + bathroomId + "/reviews",
        {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ rating: rating, tags: tags })
        }
    );

    if (!response.ok) {
        return null;
    }

    return await response.json();
}


async function updateBathroom(bathroomId, bathroomName, address) {
    const response = await fetch(
        API_BASE_URL + "/bathrooms/" + bathroomId,
        {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ bathroomName, address })
        }
    );

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.error || "Could not update restroom.");
    }

    return result;
}

async function deleteBathroom(bathroomId) {
    const response = await fetch(
        API_BASE_URL + "/bathrooms/" + bathroomId,
        {
            method: "DELETE"
        }
    );

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.error || "Could not delete restroom.");
    }

    return result;
}

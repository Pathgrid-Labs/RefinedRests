function createLocationForm(onMovePin, onCancel) {
    const form = document.createElement("form");
    form.className = "review-form location-form";

    const nameLabel = document.createElement("label");
    nameLabel.textContent = "Restroom name";
    const nameInput = document.createElement("input");
    nameInput.type = "text";
    nameInput.name = "bathroomName";
    nameInput.required = true;
    nameInput.maxLength = 100;
    nameLabel.appendChild(nameInput);

    nameInput.addEventListener("input", function () {
        nameInput.setCustomValidity("");

        if (!nameInput.value.trim()) {
            nameInput.setCustomValidity("Enter a restroom name.");
        }
    });

    const addressLabel = document.createElement("label");
    addressLabel.textContent = "Address (optional)";
    const addressInput = document.createElement("input");
    addressInput.type = "text";
    addressInput.name = "address";
    addressInput.maxLength = 250;
    addressLabel.appendChild(addressInput);

    const reviewLabel = document.createElement("label");
    const includeReview = document.createElement("input");
    includeReview.type = "checkbox";
    includeReview.name = "includeReview";
    reviewLabel.append(includeReview, document.createTextNode(" Leave a review (optional)"));

    const reviewFields = createReviewFields();
    reviewFields.ratingGroup.disabled = true;
    reviewFields.ratingGroup.hidden = true;
    reviewFields.tagGroup.disabled = true;
    reviewFields.tagGroup.hidden = true;

    includeReview.addEventListener("change", function () {
        reviewFields.ratingGroup.disabled = !includeReview.checked;
        reviewFields.ratingGroup.hidden = !includeReview.checked;
        reviewFields.tagGroup.disabled = !includeReview.checked;
        reviewFields.tagGroup.hidden = !includeReview.checked;
    });

    const actions = document.createElement("div");
    actions.className = "review-actions";

    const movePin = document.createElement("button");
    movePin.type = "button";
    movePin.textContent = "Move pin";
    movePin.addEventListener("click", onMovePin);

    const cancel = document.createElement("button");
    cancel.type = "button";
    cancel.textContent = "Cancel";
    cancel.addEventListener("click", onCancel);

    const save = document.createElement("button");
    save.type = "submit";
    save.textContent = "Save location";
    save.disabled = true;

    actions.append(movePin, cancel, save);

    form.addEventListener("submit", function (event) {
        event.preventDefault();
    });

    form.append(
        nameLabel,
        addressLabel,
        reviewLabel,
        reviewFields.ratingGroup,
        reviewFields.tagGroup,
        actions
    );

    return form;
}

(() => {
  const imagePicker = document.getElementById("searchImagePicker");
  const imageButton = document.getElementById("searchImagePickerButton");
  const wishlistButton = document.querySelector(".wishlist-icon");

  imageButton?.addEventListener("click", () => imagePicker?.click());
  wishlistButton?.addEventListener("click", () => {
    const isSaved = wishlistButton.getAttribute("aria-pressed") === "true";
    wishlistButton.setAttribute("aria-pressed", String(!isSaved));
  });
})();

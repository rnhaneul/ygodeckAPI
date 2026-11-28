const favoritesContainer = document.getElementById("favorites-container");

async function favorites() {
  try {
    const response = await axios.get("/api/account/favorites");
    const favorites = response.data.currentUser.favorites

    render(favorites, favoritesContainer)
  } catch (error) {
    console.error("ERROR!", error);
  }
}

async function deleteFavorite(element, cardWrapper) {
  try {
    const deleteRequest = await axios.delete("/api/account/favorites", { data: { favoriteImage: element } });
    cardWrapper.remove();
  } catch (error) {
    console.error("Error!?", error)
  }
}

function render(favorites, container) {
  favorites.forEach(element => {
    const cardWrapper = document.createElement("div");
    const cardOptions = document.createElement("div");
    const cardButton = document.createElement("button");
    const divider = document.createElement("br");
    const cardLink = document.createElement("a")
    const img = document.createElement("img");
    const params = new URLSearchParams({ name: element.name });

    cardWrapper.className = "favorite-element";
    cardOptions.className = "element-options";

    console.log(element);

    img.src = element.card_images?.[0]?.image_url;
    img.className = "cardImgs";

    cardButton.textContent = "Remove from favorites";
    cardLink.textContent = "View Details";
    cardLink.href = `/card/details?${params}`;

    cardButton.addEventListener("click", () => {
      if (window.confirm("Delete this card from your favorites?")) {
        deleteFavorite(element, cardWrapper)
      } else {
        console.log("Card kept");
      }
    })

    cardOptions.append(cardButton, divider, cardLink);
    cardWrapper.append(img, cardOptions);
    container.append(cardWrapper);
  });
}

favorites();
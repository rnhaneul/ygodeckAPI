const favoritesContainer = document.getElementById("favorites-container");

function toggleImage(arr, img, index) {
  index++;

  if (index >= arr.length) {
    index = 0;
  }

  img.src = arr[index].image_url;

  return index;
}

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
    const altArtButton = document.createElement("button");
    const divider = document.createElement("br");
    const divider2 = document.createElement("br");
    const cardLink = document.createElement("a")
    const img = document.createElement("img");
    const params = new URLSearchParams({ name: element.name });
    let currentArt = 0;

    cardWrapper.className = "favorite-element";
    cardOptions.className = "element-options";

    console.log(element);

    img.src = element.card_images?.[0]?.image_url;
    img.className = "cardImgs";

    cardButton.textContent = "Remove from favorites";
    cardLink.textContent = "View Details";
    cardLink.href = `/card/details?${params}`;
    altArtButton.textContent = "Change Art";

    altArtButton.addEventListener("click", () => {
      currentArt = toggleImage(element.card_images, img, currentArt);
    })

    cardButton.addEventListener("click", () => {
      if (window.confirm("Delete this card from your favorites?")) {
        deleteFavorite(element, cardWrapper)
      } else {
        console.log("Card kept");
      }
    })

    if (element.card_images.length > 1) {
      cardOptions.append(cardButton, divider, altArtButton, divider2, cardLink);
    } else {
      cardOptions.append(cardButton, divider, cardLink);
    }
    cardWrapper.append(img, cardOptions);
    container.append(cardWrapper);
  });
}

favorites();
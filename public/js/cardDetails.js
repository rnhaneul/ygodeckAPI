let anchors = [];

function renderAltArt(card) {
  const artContainer = document.getElementById("art-container");

  for (let i = 0; i < card.card_images?.length; i++) {
    const element = card.card_images[i];
    const image = document.createElement("img");
    const imageLink = document.createElement("a");
    const imageUrl = element.image_url;

    image.src = imageUrl;
    imageLink.setAttribute("id", `cardArt${i + 1}`);
    imageLink.appendChild(image)

    anchors.push(imageLink)

    artContainer.appendChild(imageLink)
  }
}

async function getCard(name) {
  try {
    const container = document.getElementById("single-card-info");
    if (!container) return;

    const response = await axios.get("https://db.ygoprodeck.com/api/v7/cardinfo.php?", {
      params: { name }
    });

    const card = response.data?.data?.[0];
    if (!card) {
      container.innerHTML = "No details available.";
      return;
    }
    const imgSrc = `https://images.ygoprodeck.com/images/cards/${card.id}.jpg`;

    renderAltArt(card)
    render(card, container, imgSrc)
  } catch (err) {
    console.error(err.message);
  }
}

async function addToFavorite(element) {

  try {
    const response = await axios.post("/api/account/favorites",
      { favoriteImage: element }
    );
    console.log(response.data);

    alert("Added to favorites!");
  } catch (error) {
    if (error.response?.status === 401) {
      alert("You need to log in to add favorites.");
      return;
    }

    console.error("ERROR!!", error);
  }
}

function render(card, container, imgSource) {
  const img = document.createElement("img");
  const imageUrl = card.card_images?.[0]?.image_url ?? imgSource;

  const details = document.createElement("div");
  details.setAttribute("id", "cardFullDetails");

  const list = document.createElement("ul");
  const addToCollection = document.createElement("li");
  const addButton = document.createElement("button");

  addButton.className = "favorite-button";
  addButton.type = "button";
  addButton.textContent = "❤ Add to favorites";

  addButton.addEventListener("click", async () => {
    try {
      const response = await axios.get("/api/account/favorites");
      const favsArray = response.data.currentUser.favorites;
      const alreadyInFavorites = favsArray.some(el => el.name === card.name);

      if (alreadyInFavorites) {
        alert("Card is already in your collection.")
        return;
      }

      await addToFavorite(card);
    } catch (error) {
      console.error(error)
    }
    console.log(card);
  })

  addToCollection.appendChild(addButton)

  list.append(
    addToCollection,
    makeItem("NAME", card.name || "N/A"),
    makeItem("ARCHETYPE", card.archetype),
    makeItem("ATK", card.atk),
    makeItem("DEF", card.def),
    makeItem("LEVEL", card.level),
    makeItem("RACE", card.race),
    makeItem("TYPE", card.type),
    makeItem("ATTRIBUTE", card.attribute),
    makeItem("DESCRIPTION", card.desc)
  );

  img.alt = card.name || "Card image";
  if (imageUrl) img.src = imageUrl;
  img.className = "cardImgs";
  img.title = card.name ?? "card";
  anchors.forEach(anchor => {
    anchor.addEventListener("click", () => {
      img.src = anchor.firstChild.currentSrc;
      window.scrollTo({ top: 0, behavior: 'smooth' })
    })
  });

  details.append(list);
  container.append(img, details);
}

// create list item 
function makeItem(label, value) {
  const item = document.createElement("li");
  const boldLabel = document.createElement("strong");

  boldLabel.textContent = `${label}:`;
  item.append(boldLabel, ` ${value ?? "N/A"}`);

  return item;
}
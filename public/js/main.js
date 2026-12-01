/*
DOM Elements
*/
const resultsContainer = document.getElementById("searchResults");
const myForm = document.getElementById("myForm");
const filterSelect = document.getElementById("card-filters");
const levelFilter = document.getElementById("level_filter");
const searchInput = document.getElementById("searchInput");
const prevButton = document.querySelector(".prev-btn");
const nextButton = document.querySelector(".next-btn");
const pageNumbers = document.getElementById("pageNumbers");
const limitResults = document.getElementById("limitResults");
const paginationContainer = document.getElementById("paginationContainer");
const resultsSummary = document.getElementById("resultsSummary");

paginationContainer.hidden = true;

let sessionCards = [];
let paginationLimit;
let currentPage = 1;

async function addToFavorite(element) {

  try {
    const response = await axios.post("/api/account/favorites",
      { favoriteImage: element }
    );
    // console.log(response.data);

    alert("Added to favorites!");
  } catch (error) {
    if (error.response?.status === 401) {
      alert("You need to log in to add favorites.");
      return;
    }

    console.error("ERROR!!", error);
  }
}

/*
  Functions for pagination and generating image containers with images
*/
function getTotalPages() {
  return Math.ceil(sessionCards.length / paginationLimit);
}

function updateResultsSummary() {
  const start = (currentPage - 1) * paginationLimit + 1;
  const end = Math.min(currentPage * paginationLimit, sessionCards.length);

  resultsSummary.textContent =
    `Showing ${start}-${end} of ${sessionCards.length} cards`;
}

function renderCurrentPage() {
  resultsContainer.innerHTML = "";

  const startIndex = (currentPage - 1) * paginationLimit;
  const cardsToShow = sessionCards.slice(
    startIndex,
    startIndex + paginationLimit
  );

  cardsToShow.forEach((card) => {
    const cardWrapper = document.createElement("div");
    cardWrapper.className = "search-card";

    const imageLink = document.createElement("a");
    const img = document.createElement("img");

    if (Array.isArray(card.card_images) && card.card_images.length > 0) {
      img.src = card.card_images[0].image_url;
    } else {
      img.src = "";
    }

    img.alt = card.name || "Card image";

    const details = document.createElement("div");
    details.className = "card-details";

    const list = document.createElement("ul");

    function makeItem(label, value) {
      const item = document.createElement("li");
      const boldLabel = document.createElement("strong");
      const button = document.createElement("button");

      if (label === "fav") {
        button.type = "button";
        button.className = "favorite-button";
        button.textContent = "❤ Add to favorites";
        button.addEventListener("click", async () => {
          const response = await axios.get("/api/account/favorites");
          const favsArray = response.data.currentUser.favorites;
          const alreadyInFavorites = favsArray.some(el => el.name === card.name);
          try {
            if (alreadyInFavorites) {
              console.log("Already have this in your collection");
              alert("Card is already in your collection.")
              return;
            }
            await addToFavorite(card);
          } catch (error) {
            if (error.response?.status === 401) {
              alert("You need to log in to add favorites.");
              return;
            }
          }
        })

        item.append(button)
      } else {
        boldLabel.textContent = `${label}:`;
        item.append(boldLabel, ` ${value ?? "N/A"}`);
      }

      return item;
    }

    list.append(
      makeItem("fav"),
      makeItem("NAME", card.name || "N/A"),
      makeItem("ATK", card.atk),
      makeItem("DEF", card.def),
      makeItem("LEVEL", card.level)
    );

    const divider = document.createElement("hr");

    const link = document.createElement("a");
    const params = new URLSearchParams({ name: card.name });

    link.href = `/card/details?${params}`;
    imageLink.href = `/card/details?${params}`;
    link.textContent = "View details";

    details.append(list, divider, link);
    imageLink.appendChild(img);
    cardWrapper.appendChild(imageLink);
    cardWrapper.appendChild(details);
    resultsContainer.appendChild(cardWrapper);
  });

  updateResultsSummary();
}

function renderPageButtons() {
  pageNumbers.innerHTML = "";

  const totalPages = getTotalPages();
  const visiblePages = [1];

  if (totalPages > 1) {
    visiblePages.push(totalPages);
  }

  // Show 2 pages before and after the current page
  const startPage = Math.max(2, currentPage - 2);
  const endPage = Math.min(totalPages - 1, currentPage + 2);

  for (let page = startPage; page <= endPage; page++) {
    if (!visiblePages.includes(page)) {
      visiblePages.push(page);
    }
  }

  visiblePages.sort((a, b) => a - b);

  let previousPage = 0;

  visiblePages.forEach((page) => {
    // Add ... where pages are skipped
    if (previousPage && page - previousPage > 1) {
      const ellipsis = document.createElement("span");
      ellipsis.className = "pagination-ellipsis";
      ellipsis.textContent = "...";
      pageNumbers.appendChild(ellipsis);
    }

    const button = document.createElement("button");
    button.type = "button";
    button.textContent = page;
    button.className = "page-btn";
    button.setAttribute("aria-label", `Page ${page}`);

    if (page === currentPage) {
      button.classList.add("active");
      button.setAttribute("aria-current", "page");
    }

    button.addEventListener("click", () => {
      currentPage = page;
      renderCurrentPage();
      renderPageButtons();
      updatePaginationButtons();
    });

    pageNumbers.appendChild(button);
    previousPage = page;
  });
}

function updatePaginationButtons() {
  const pageButtons = document.querySelectorAll(".page-btn");
  const totalPages = getTotalPages();

  pageButtons.forEach((button) => {
    // Buttons may skip page numbers around an ellipsis, so their DOM index is
    // not the page number. Use their displayed number for selection/state.
    const pageNumber = Number(button.textContent);
    const isCurrentPage = pageNumber === currentPage;

    button.classList.toggle("active", isCurrentPage);
    button.toggleAttribute("aria-current", isCurrentPage);
    if (isCurrentPage) {
      button.setAttribute("aria-current", "page");
    }
    button.disabled = pageNumber < 1 || pageNumber > totalPages;
  });

  prevButton.disabled = currentPage === 1;
  nextButton.disabled = currentPage >= totalPages;
}

function resetPaginationState() {
  paginationContainer.hidden = true;
  pageNumbers.innerHTML = "";
  prevButton.disabled = true;
  nextButton.disabled = true;
}

function validateSearchInput(searchType, searchTerm, levelValue) {
  if (searchType === "level" && levelValue === "") {
    return {
      valid: false,
      message: "Please enter a valid level. (0 - 13)",
    };
  }

  if (searchType !== "level" && searchTerm === "") {
    return {
      valid: false,
      message: "Please enter a valid search value.",
    };
  }

  return { valid: true };
}

function buildSearchParams(searchType, searchTerm, levelValue) {
  const params = {};

  if (searchType === "name") {
    params.fname = searchTerm;
  } else if (searchType === "level") {
    params.level = Number(levelValue);
  } else if (searchType === "type") {
    params.type = searchTerm;
  } else if (searchType === "attribute") {
    params.attribute = searchTerm;
  } else if (searchType === "race") {
    params.race = searchTerm;
  }

  return params;
}

/*
  Listeners
*/
function updateSearchFields() {
  const isLevelSearch = filterSelect.value === "level";
  levelFilter.style.display = isLevelSearch ? "block" : "none";
  searchInput.style.display = isLevelSearch ? "none" : "block";
}

filterSelect.addEventListener("change", () => {
  updateSearchFields();

  if (filterSelect.value === "level") {
    searchInput.value = "";
  } else {
    levelFilter.value = "";
  }
});

updateSearchFields();

myForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  resetPaginationState();
  resultsContainer.innerHTML = "";
  resultsSummary.textContent = "";

  const availableLimits = [10, 20, 30, 40, 50];
  const optionValue = Number(limitResults.value);

  if (availableLimits.includes(optionValue)) {
    paginationLimit = optionValue;
  }

  const searchType = filterSelect.value;
  const searchTerm = myForm.elements.search.value.trim();
  const levelValue = myForm.elements.level_filter.value;

  const validation = validateSearchInput(searchType, searchTerm, levelValue);

  if (!validation.valid) {
    resultsSummary.textContent = validation.message;
    return;
  }

  resultsSummary.textContent = "Searching for cards...";

  try {
    const params = buildSearchParams(searchType, searchTerm, levelValue);

    const response = await axios.get(
      "https://db.ygoprodeck.com/api/v7/cardinfo.php",
      { params }
    );

    const cards = response.data.data || [];
    sessionCards = cards;
    currentPage = 1;

    if (!cards.length) {
      resultsSummary.textContent = "No cards found.";
      resetPaginationState();
      return;
    }

    paginationContainer.hidden = false;
    renderCurrentPage();
    renderPageButtons();
    updatePaginationButtons();
  } catch (error) {
    const apiMessage = error.response?.data?.error;

    if (
      error.response?.status === 400 &&
      apiMessage?.includes("No card matching your query was found")
    ) {
      sessionCards = [];
      resultsSummary.textContent = "No cards found.";
      return;
    }

    resultsSummary.textContent = "Unable to load cards. Please try again.";

    console.error(
      "Error fetching cards:",
      error.response?.status || error.message
    );
  }
});

prevButton.addEventListener("click", () => {
  if (currentPage > 1) {
    currentPage--;
    renderCurrentPage();
    renderPageButtons();
    updatePaginationButtons();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
});

nextButton.addEventListener("click", () => {
  if (currentPage < getTotalPages()) {
    currentPage++;
    renderCurrentPage();
    renderPageButtons();
    updatePaginationButtons();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
});

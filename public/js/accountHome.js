document.addEventListener("DOMContentLoaded", async () => {
  const accountUsername = document.getElementById("account-username");
  const accountEmail = document.getElementById("account-email");
  const accountAge = document.getElementById("account-age");

  try {
    const response = await axios.get("/api/account/favorites")
    console.log(response.data);
    const age = new Date(response.data.currentUser.createdAt);
    const formattedDate = age.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      second: "2-digit",
      hour12: true
    })
    accountAge.textContent = formattedDate;
    accountUsername.textContent = response.data.currentUser.username;

  } catch (err) {
    console.error("Error happened!", err)
  }
})
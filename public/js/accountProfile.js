document.addEventListener("DOMContentLoaded", async () => {
  const profileUsername = document.getElementById("profile-username");
  try {
    const response = await axios.get("/api/account/profile")
    console.log(response.data);

    profileUsername.value = response.data.currentUser.username;
  } catch (err) {
    console.error("Error happened!", err)
  }
})
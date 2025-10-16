
    let selectedMode = null;
    let pendingCard = null;

    const modeButtons = document.querySelectorAll(".mode-selector button");
    const modalButtons = document.querySelectorAll(".modal-buttons button");
    const modal = document.getElementById("modeModal");
    const modalPlace = document.getElementById("modalPlace");

    // Header mode buttons
    modeButtons.forEach(btn => {
      btn.addEventListener("click", () => {
        modeButtons.forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        selectedMode = btn.dataset.mode;
      });
    });

    const cards = document.querySelectorAll(".card");

    // Navigate via Google Maps
    function navigateTo(card) {
      if (!navigator.geolocation) {
        alert("Geolocation not supported by your browser");
        return;
      }

      navigator.geolocation.getCurrentPosition(
        position => {
          const startLat = position.coords.latitude;
          const startLng = position.coords.longitude;
          const destLat = card.dataset.lat;
          const destLng = card.dataset.lng;
          const mapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${startLat},${startLng}&destination=${destLat},${destLng}&travelmode=${selectedMode}`;
          window.open(mapsUrl, "_blank");
        },
        () => {
          alert("Unable to fetch your location. Please enable location access.");
        }
      );
    }

    // Handle card click
    cards.forEach(card => {
      card.addEventListener("click", () => {
        if (!selectedMode) {
          pendingCard = card;
          modalPlace.textContent = card.dataset.name;
          modal.style.display = "flex";
          document.body.classList.add("modal-open");
          return;
        }
        navigateTo(card);
      });
    });

    // Modal mode selection
    modalButtons.forEach(btn => {
      btn.addEventListener("click", () => {
        selectedMode = btn.dataset.mode;
        modeButtons.forEach(b => b.classList.remove("active"));
        const headerButton = document.querySelector(`.mode-selector button[data-mode='${selectedMode}']`);
        if (headerButton) headerButton.classList.add("active");

        modal.style.display = "none";
        document.body.classList.remove("modal-open");
        if (pendingCard) navigateTo(pendingCard);
      });
    });

    // Close modal if clicked outside content
    modal.addEventListener("click", (e) => {
      if (e.target === modal) {
        modal.style.display = "none";
        document.body.classList.remove("modal-open");
      }
    });

    // 🔍 Search filter
    const searchInput = document.getElementById("searchInput");
    searchInput.addEventListener("input", () => {
      const query = searchInput.value.toLowerCase();
      cards.forEach(card => {
        const name = card.dataset.name.toLowerCase();
        card.style.display = name.includes(query) ? "block" : "none";
      });
    });


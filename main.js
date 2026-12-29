// =========================================================================
// GALLERY CONFIGURATION — Edit this single list to add or swap shop photos.
// Drop your image files into ./images/gallery/ and match the `src` below.
// Set `featured: true` on up to 3–4 items to display them on the homepage.
// =========================================================================
const GALLERY_PHOTOS = [
  
  {
    src: "images/gallery/piperwork.jpg",
    title: "Working On A Piper",
    category: "Airframe & Engine",
    caption: "",
    featured: true,
  },
  {
    src: "images/gallery/apprentices.jpg",
    title: "Apprentices Learning The Trade",
    category: "Airframe & Engine",
    caption: "",
    featured: true,
  },
  {
    src: "images/gallery/richard&oscar.jpg",
    title: "Richard & Oscar",
    category: "Misc",
    caption: "",
    featured: false,
  },
  {
    src: "images/gallery/thehangar.jpg",
    title: "A Day At The Airport",
    category: "Misc",
    caption: "",
    featured: false,
  },
  {
    src: "images/gallery/tomsplane.jpg",
    title: "Race Plane In The Shop",
    category: "Fleet",
    caption: "",
    featured: true,
  },
  {
    src: "images/gallery/twineng.jpg",
    title: "Twin Engine Aircraft",
    category: "Fleet",
    caption: "",
    featured: false,
  },
];

document.addEventListener("DOMContentLoaded", () => {
  // 1. Mobile Navigation Toggle
  const menuBtn = document.getElementById("mobile-menu-btn");
  const mobileMenu = document.getElementById("mobile-menu");

  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener("click", () => {
      const isHidden = mobileMenu.classList.toggle("hidden");
      mobileMenu.classList.toggle("flex", !isHidden);
      menuBtn.setAttribute("aria-expanded", String(!isHidden));
    });
  }

  // 2. Contact Form Handler (Web3Forms)
  const inquiryForm = document.getElementById("inquiry-form");
  const formStatus = document.getElementById("form-status");

  if (inquiryForm && formStatus) {
    inquiryForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      if (!inquiryForm.checkValidity()) {
        inquiryForm.reportValidity();
        return;
      }

      const formData = new FormData(inquiryForm);
      const accessKey = formData.get("access_key");

      if (!accessKey || accessKey === "PASTE-YOUR-KEY-HERE") {
        formStatus.textContent =
          "Form setup incomplete: add your Web3Forms access key to contact.html.";
        formStatus.className =
          "rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800";
        return;
      }

      const submitBtn = inquiryForm.querySelector('button[type="submit"]');
      const originalBtnHTML = submitBtn.innerHTML;

      submitBtn.disabled = true;
      submitBtn.textContent = "Sending...";
      formStatus.className = "hidden";

      try {
        const response = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(Object.fromEntries(formData.entries())),
        });

        const result = await response.json();

        if (response.ok && result.success) {
          formStatus.textContent =
            "Thank you! Your inquiry has been sent. We'll follow up within one business day.";
          formStatus.className =
            "rounded-lg border border-green-300 bg-green-50 px-4 py-3 text-sm font-medium text-green-800";
          inquiryForm.reset();
        } else {
          throw new Error(result.message || "Submission failed.");
        }
      } catch (error) {
        formStatus.textContent =
          "Something went wrong sending your inquiry. Please try again or call us directly at (816) 525-5996.";
        formStatus.className =
          "rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-800";
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnHTML;
      }
    });
  }

  // 3. Photo Gallery (Homepage Preview + Full Gallery Page + Lightbox)
  const previewGrid = document.getElementById("gallery-preview-grid");
  const fullGrid = document.getElementById("gallery-grid");
  const filterBar = document.getElementById("gallery-filters");

  if (previewGrid || fullGrid) {
    let activePhotos = [];
    let currentIndex = 0;

    // Inject Lightbox Modal once into <body>
    const lightbox = document.createElement("div");
    lightbox.id = "gallery-lightbox";
    lightbox.className =
      "fixed inset-0 z-[100] hidden items-center justify-center bg-black/90 p-4 sm:p-8";
    lightbox.setAttribute("role", "dialog");
    lightbox.setAttribute("aria-modal", "true");
    lightbox.setAttribute("aria-label", "Photo viewer");
    lightbox.innerHTML = `
      <button id="lb-close" type="button" aria-label="Close viewer" class="absolute top-4 right-4 sm:top-6 sm:right-6 text-white/80 hover:text-white p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="h-6 w-6">
          <path d="M18 6 6 18" /><path d="m6 6 12 12" />
        </svg>
      </button>

      <button id="lb-prev" type="button" aria-label="Previous photo" class="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 text-white/80 hover:text-white p-2.5 rounded-full bg-white/10 hover:bg-white/20 transition-colors">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="h-6 w-6">
          <path d="m15 18-6-6 6-6" />
        </svg>
      </button>

      <div class="max-w-4xl w-full flex flex-col items-center">
        <div class="w-full max-h-[72vh] flex items-center justify-center overflow-hidden rounded-lg bg-secondary/40 border border-white/10">
          <img id="lb-img" src="" alt="" class="max-h-[72vh] w-auto object-contain" />
          <div id="lb-placeholder" class="hidden flex-col items-center justify-center text-center py-20 px-6 text-white/75">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="h-12 w-12 text-accent mb-3">
              <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
              <circle cx="9" cy="9" r="2" />
              <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
            </svg>
            <p class="text-sm font-semibold uppercase tracking-widest text-white">Photo Slot Ready</p>
            <p id="lb-placeholder-path" class="text-xs text-white/60 mt-1 font-mono"></p>
          </div>
        </div>
        <div class="mt-4 text-center max-w-2xl">
          <span id="lb-category" class="inline-block text-xs font-bold tracking-[0.25em] uppercase text-accent mb-1"></span>
          <h3 id="lb-title" class="text-lg sm:text-xl font-bold text-white font-heading"></h3>
          <p id="lb-caption" class="text-sm text-white/75 mt-1"></p>
        </div>
      </div>

      <button id="lb-next" type="button" aria-label="Next photo" class="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 text-white/80 hover:text-white p-2.5 rounded-full bg-white/10 hover:bg-white/20 transition-colors">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="h-6 w-6">
          <path d="m9 18 6-6-6-6" />
        </svg>
      </button>
    `;
    document.body.appendChild(lightbox);

    const lbImg = document.getElementById("lb-img");
    const lbPlaceholder = document.getElementById("lb-placeholder");
    const lbPlaceholderPath = document.getElementById("lb-placeholder-path");
    const lbCategory = document.getElementById("lb-category");
    const lbTitle = document.getElementById("lb-title");
    const lbCaption = document.getElementById("lb-caption");

    lbImg.addEventListener("error", () => {
      lbImg.classList.add("hidden");
      lbPlaceholder.classList.remove("hidden");
      lbPlaceholder.classList.add("flex");
    });

    function showLightboxImage(index) {
      if (!activePhotos.length) return;
      currentIndex = (index + activePhotos.length) % activePhotos.length;
      const photo = activePhotos[currentIndex];

      lbImg.classList.remove("hidden");
      lbPlaceholder.classList.add("hidden");
      lbPlaceholder.classList.remove("flex");

      lbPlaceholderPath.textContent = photo.src;
      lbCategory.textContent = photo.category;
      lbTitle.textContent = photo.title;
      lbCaption.textContent = photo.caption;
      lbImg.alt = photo.title;
      lbImg.src = photo.src;
    }

    function openLightbox(photos, index) {
      activePhotos = photos;
      showLightboxImage(index);
      lightbox.classList.remove("hidden");
      lightbox.classList.add("flex");
      document.body.style.overflow = "hidden";
    }

    function closeLightbox() {
      lightbox.classList.add("hidden");
      lightbox.classList.remove("flex");
      document.body.style.overflow = "";
    }

    document.getElementById("lb-close").addEventListener("click", closeLightbox);
    document.getElementById("lb-prev").addEventListener("click", () => showLightboxImage(currentIndex - 1));
    document.getElementById("lb-next").addEventListener("click", () => showLightboxImage(currentIndex + 1));
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener("keydown", (e) => {
      if (lightbox.classList.contains("hidden")) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") showLightboxImage(currentIndex - 1);
      if (e.key === "ArrowRight") showLightboxImage(currentIndex + 1);
    });

    // Helper to build a single gallery card with automatic placeholder fallback
    function createGalleryCard(photo, photosList, index) {
      const card = document.createElement("article");
      card.className =
        "group relative overflow-hidden bg-card border border-border rounded-xl hover:border-accent/50 transition-all duration-300 cursor-pointer flex flex-col";

      const mediaWrap = document.createElement("div");
      mediaWrap.className = "relative aspect-[4/3] overflow-hidden bg-primary/5";

      const img = document.createElement("img");
      img.alt = photo.title;
      img.loading = "lazy";
      img.className =
        "w-full h-full object-cover group-hover:scale-105 transition-transform duration-500";

      const placeholder = document.createElement("div");
      placeholder.className =
        "hidden w-full h-full flex-col items-center justify-center text-center p-6 bg-primary text-primary-foreground";
      placeholder.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="h-10 w-10 text-accent mb-3">
          <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
          <circle cx="9" cy="9" r="2" />
          <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
        </svg>
        <span class="text-xs font-bold tracking-widest uppercase text-white/90">Photo Coming Soon</span>
        <span class="text-[11px] text-white/50 mt-1 font-mono break-all">${photo.src}</span>
      `;

      img.addEventListener("error", () => {
        img.classList.add("hidden");
        placeholder.classList.remove("hidden");
        placeholder.classList.add("flex");
      });
      img.src = photo.src;

      const badge = document.createElement("span");
      badge.className =
        "absolute top-3 left-3 bg-primary/90 text-white text-[11px] font-bold tracking-widest uppercase px-2.5 py-1 rounded";
      badge.textContent = photo.category;

      mediaWrap.appendChild(img);
      mediaWrap.appendChild(placeholder);
      mediaWrap.appendChild(badge);

      const body = document.createElement("div");
      body.className = "p-5 flex-1 flex flex-col justify-between";
      body.innerHTML = `
        <div>
          <h3 class="text-base font-bold text-primary font-heading mb-1.5">${photo.title}</h3>
          <p class="text-sm text-muted-foreground leading-relaxed">${photo.caption}</p>
        </div>
      `;

      card.appendChild(mediaWrap);
      card.appendChild(body);
      card.addEventListener("click", () => openLightbox(photosList, index));

      return card;
    }

    // Render Homepage Preview Grid (featured items only)
    if (previewGrid) {
      const featuredPhotos = GALLERY_PHOTOS.filter((p) => p.featured);
      featuredPhotos.forEach((photo, idx) => {
        previewGrid.appendChild(createGalleryCard(photo, featuredPhotos, idx));
      });
    }

    // Render Full Gallery Grid + Category Filter Pills
    if (fullGrid && filterBar) {
      const categories = ["All", ...new Set(GALLERY_PHOTOS.map((p) => p.category))];
      let selectedCategory = "All";

      function renderFullGallery() {
        fullGrid.innerHTML = "";
        const filtered =
          selectedCategory === "All"
            ? GALLERY_PHOTOS
            : GALLERY_PHOTOS.filter((p) => p.category === selectedCategory);

        filtered.forEach((photo, idx) => {
          fullGrid.appendChild(createGalleryCard(photo, filtered, idx));
        });
      }

      function renderFilters() {
        filterBar.innerHTML = "";
        categories.forEach((cat) => {
          const isActive = cat === selectedCategory;
          const btn = document.createElement("button");
          btn.type = "button";
          btn.textContent = cat;
          btn.setAttribute("role", "tab");
          btn.setAttribute("aria-selected", String(isActive));
          btn.className = isActive
            ? "px-4 py-2 rounded-lg text-xs font-bold tracking-widest uppercase bg-primary text-white transition-colors"
            : "px-4 py-2 rounded-lg text-xs font-bold tracking-widest uppercase bg-card border border-border text-muted-foreground hover:border-primary hover:text-primary transition-colors";

          btn.addEventListener("click", () => {
            selectedCategory = cat;
            renderFilters();
            renderFullGallery();
          });

          filterBar.appendChild(btn);
        });
      }

      renderFilters();
      renderFullGallery();
    }
  }
});
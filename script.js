
/* =========================================
   NOVAL PORTFOLIO
   MAIN JAVASCRIPT
========================================= */


/* =========================================
   BACKGROUND FILM ROLL
========================================= */

document.querySelectorAll(".film-track").forEach((track) => {
  if (track.dataset.duplicated === "true") return;

  track.innerHTML += track.innerHTML;
  track.dataset.duplicated = "true";
});


/* =========================================
   THEME SWITCH
========================================= */

const themeToggle = document.getElementById("themeToggle");
const themeIcon = document.querySelector(".theme-icon");
const themeLabel = document.querySelector(".theme-label");
const themeMeta = document.querySelector('meta[name="theme-color"]');

let savedTheme = "dark";

try {
  savedTheme = localStorage.getItem("noval-portfolio-theme") || "dark";
} catch (error) {
  savedTheme = "dark";
}

function applyTheme(theme) {
  const isLight = theme === "light";

  document.body.classList.toggle("light-mode", isLight);

  if (themeIcon) {
    themeIcon.textContent = isLight ? "☾" : "☼";
  }

  if (themeLabel) {
    themeLabel.textContent = isLight ? "Dark" : "Light";
  }

  if (themeToggle) {
    themeToggle.setAttribute(
      "aria-label",
      isLight ? "Aktifkan dark mode" : "Aktifkan light mode"
    );
  }

  if (themeMeta) {
    themeMeta.setAttribute(
      "content",
      isLight ? "#f2f3f6" : "#08090b"
    );
  }

  try {
    localStorage.setItem("noval-portfolio-theme", theme);
  } catch (error) {}
}

applyTheme(savedTheme === "light" ? "light" : "dark");

themeToggle?.addEventListener("click", () => {
  const isLight = document.body.classList.contains("light-mode");
  applyTheme(isLight ? "dark" : "light");
});


/* =========================================
   MOBILE NAVIGATION
========================================= */

const menuBtn = document.getElementById("menuBtn");
const navLinks = document.getElementById("navLinks");

menuBtn?.addEventListener("click", () => {
  if (!navLinks) return;

  const isOpen = navLinks.classList.toggle("open");

  menuBtn.textContent = isOpen ? "×" : "☰";

  menuBtn.setAttribute(
    "aria-label",
    isOpen ? "Tutup menu" : "Buka menu"
  );
});

navLinks?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");

    if (menuBtn) {
      menuBtn.textContent = "☰";
      menuBtn.setAttribute("aria-label", "Buka menu");
    }
  });
});


/* =========================================
   ACTIVE NAVIGATION
========================================= */

const sections = document.querySelectorAll("main section[id]");
const navigationLinks = document.querySelectorAll(".nav-links a");

function updateActiveNavigation() {
  let currentSection = "";
  const scrollPosition = window.scrollY + 150;

  sections.forEach((section) => {
    const sectionTop = section.offsetTop;
    const sectionHeight = section.offsetHeight;

    if (
      scrollPosition >= sectionTop &&
      scrollPosition < sectionTop + sectionHeight
    ) {
      currentSection = section.getAttribute("id");
    }
  });

  if (
    window.innerHeight + window.scrollY >=
    document.documentElement.scrollHeight - 5
  ) {
    currentSection = "personal";
  }

  navigationLinks.forEach((link) => {
    link.classList.remove("active");

    if (link.getAttribute("href") === `#${currentSection}`) {
      link.classList.add("active");
    }
  });
}

window.addEventListener("scroll", updateActiveNavigation);
window.addEventListener("resize", updateActiveNavigation);
window.addEventListener("load", updateActiveNavigation);


/* =========================================
   REVEAL ANIMATION
========================================= */

const revealElements = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12
    }
  );

  revealElements.forEach((element) => {
    revealObserver.observe(element);
  });

} else {
  revealElements.forEach((element) => {
    element.classList.add("visible");
  });
}


/* =========================================
   MODAL SYSTEM
========================================= */

const modalTriggers = document.querySelectorAll("[data-modal]");
const modals = document.querySelectorAll(".modal");

let lastModalTrigger = null;

function closeAllModals() {
  modals.forEach((modal) => {
    modal.classList.remove("active");
    modal.setAttribute("aria-hidden", "true");
  });

  document.body.classList.remove("modal-open");
}

function openModal(modalId, trigger = null) {
  const targetModal = document.getElementById(modalId);

  if (!targetModal) return;

  closeAllModals();

  lastModalTrigger = trigger;

  targetModal.classList.add("active");
  targetModal.setAttribute("aria-hidden", "false");

  document.body.classList.add("modal-open");

  targetModal.querySelector(".modal-close")?.focus();
}

function closeModal(modal) {
  if (!modal) return;

  modal.classList.remove("active");
  modal.setAttribute("aria-hidden", "true");

  const anotherModalOpen = document.querySelector(".modal.active");

  if (!anotherModalOpen) {
    document.body.classList.remove("modal-open");
  }

  if (lastModalTrigger && typeof lastModalTrigger.focus === "function") {
    lastModalTrigger.focus();
  }

  lastModalTrigger = null;
}

modalTriggers.forEach((trigger) => {
  trigger.addEventListener("click", () => {
    openModal(trigger.dataset.modal, trigger);
  });
});

modals.forEach((modal) => {
  modal.querySelector(".modal-close")?.addEventListener("click", () => {
    closeModal(modal);
  });

  modal.addEventListener("click", (event) => {
    if (event.target === modal) {
      closeModal(modal);
    }
  });
});


/* =========================================
   EXPERIENCE SUBMENU
========================================= */

document.querySelectorAll(".experience-submenu").forEach((submenu) => {
  submenu.addEventListener("toggle", () => {
    if (!submenu.open) return;

    const parent = submenu.parentElement;

    parent.querySelectorAll(".experience-submenu").forEach((other) => {
      if (other !== submenu) {
        other.open = false;
      }
    });
  });
});


/* =========================================
   EDUCATION GALLERY DATABASE
========================================= */

const EDUCATION_DB_NAME = "NovalEducationGallery";
const EDUCATION_DB_VERSION = 1;

let educationDB = null;

const educationObjectURLs = new Map();


function openEducationDatabase() {
  return new Promise((resolve, reject) => {
    if (!("indexedDB" in window)) {
      reject(new Error("IndexedDB tidak tersedia."));
      return;
    }

    const request = indexedDB.open(
      EDUCATION_DB_NAME,
      EDUCATION_DB_VERSION
    );

    request.onupgradeneeded = (event) => {
      const db = event.target.result;

      if (!db.objectStoreNames.contains("photos")) {
        db.createObjectStore("photos", {
          keyPath: "key"
        });
      }
    };

    request.onsuccess = () => {
      educationDB = request.result;

      educationDB.onversionchange = () => {
        educationDB.close();
        educationDB = null;
      };

      resolve(educationDB);
    };

    request.onerror = () => {
      reject(request.error);
    };
  });
}


/* =========================================
   SAVE EDUCATION PHOTO
========================================= */

function saveEducationPhoto(key, file) {
  return new Promise((resolve, reject) => {
    if (!educationDB) {
      reject(new Error("Database belum siap."));
      return;
    }

    const transaction = educationDB.transaction(
      ["photos"],
      "readwrite"
    );

    transaction.objectStore("photos").put({
      key,
      blob: file,
      updatedAt: Date.now()
    });

    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () => reject(transaction.error);
  });
}


/* =========================================
   GET EDUCATION PHOTO
========================================= */

function getEducationPhoto(key) {
  return new Promise((resolve, reject) => {
    if (!educationDB) {
      resolve(null);
      return;
    }

    const transaction = educationDB.transaction(
      ["photos"],
      "readonly"
    );

    const request = transaction
      .objectStore("photos")
      .get(key);

    request.onsuccess = () => {
      resolve(request.result || null);
    };

    request.onerror = () => {
      reject(request.error);
    };
  });
}


/* =========================================
   SET EDUCATION IMAGE SOURCE
========================================= */

function setEducationImageSource(image, blob) {
  const key = image.dataset.educationKey;

  if (key && educationObjectURLs.has(key)) {
    URL.revokeObjectURL(educationObjectURLs.get(key));
    educationObjectURLs.delete(key);
  }

  const objectURL = URL.createObjectURL(blob);

  if (key) {
    educationObjectURLs.set(key, objectURL);
  }

  image.src = objectURL;
  image.style.display = "block";
}


/* =========================================
   EDUCATION GALLERY INITIALIZATION
========================================= */

async function initializeEducationGallery() {
  const educationGalleries = document.querySelectorAll(
    ".education-gallery"
  );

  for (const gallery of educationGalleries) {
    const school = gallery.dataset.school;

    if (!school) continue;

    const photoItems = gallery.querySelectorAll(
      ".education-photo-item"
    );

    for (let index = 0; index < photoItems.length; index++) {
      const item = photoItems[index];
      const image = item.querySelector("img");
      const input = item.querySelector('input[type="file"]');

      if (!image || !input) continue;

      const key = `${school}-${index + 1}`;

      image.dataset.educationKey = key;
      image.dataset.galleryType = "education";

      input.accept = "image/*";

      /* Hindari klik upload membuka lightbox */

      input.addEventListener("click", (event) => {
        event.stopPropagation();
      });

      input.addEventListener("change", async () => {
        const file = input.files?.[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
          alert("Pilih file gambar terlebih dahulu.");
          input.value = "";
          return;
        }

        if (file.size > 10 * 1024 * 1024) {
          alert("Ukuran foto maksimal 10 MB.");
          input.value = "";
          return;
        }

        try {
          await saveEducationPhoto(key, file);

          setEducationImageSource(image, file);

          /* Perbarui daftar lightbox jika galeri sedang aktif */

          if (activeGallery === gallery) {
            updatePhotoList(gallery);
          }

        } catch (error) {
          console.error("Education upload error:", error);
          alert("Foto belum bisa disimpan. Coba lagi.");
        }

        input.value = "";
      });

      /* Muat foto yang pernah di-upload */

      try {
        const savedPhoto = await getEducationPhoto(key);

        if (savedPhoto?.blob) {
          setEducationImageSource(image, savedPhoto.blob);
        }

      } catch (error) {
        console.error("Gagal memuat foto Education:", error);
      }
    }
  }
}


/* =========================================
   PHOTO LIGHTBOX
   PHOTOGRAPHY + EDUCATION
========================================= */

const photoLightbox = document.getElementById("photoLightbox");
const lightboxImage = document.getElementById("lightboxImage");
const lightboxCounter = document.getElementById("lightboxCounter");

const closePhotoLightbox = document.getElementById("closePhotoLightbox");
const previousPhotoButton = document.getElementById("prevPhoto");
const nextPhotoButton = document.getElementById("nextPhoto");

let availablePhotos = [];
let currentPhotoIndex = 0;
let lastPhotoTrigger = null;
let activeGallery = null;


/* =========================================
   GET AVAILABLE PHOTOS
========================================= */

function getAvailablePhotos(gallery) {
  if (!gallery) return [];

  return Array.from(gallery.querySelectorAll("img")).filter((image) => {
    return (
      image.getAttribute("src") &&
      image.style.display !== "none" &&
      image.naturalWidth > 0
    );
  });
}


/* =========================================
   UPDATE PHOTO LIST
========================================= */

function updatePhotoList(gallery = activeGallery) {
  availablePhotos = getAvailablePhotos(gallery);
}


/* =========================================
   DISPLAY PHOTO
========================================= */

function displayPhoto(index) {
  if (!availablePhotos.length || !lightboxImage) return;

  currentPhotoIndex =
    (index + availablePhotos.length) % availablePhotos.length;

  const selectedPhoto = availablePhotos[currentPhotoIndex];

  lightboxImage.src = selectedPhoto.src;
  lightboxImage.alt = selectedPhoto.alt || "Gallery preview";

  if (lightboxCounter) {
    const currentNumber = String(currentPhotoIndex + 1).padStart(2, "0");
    const totalNumber = String(availablePhotos.length).padStart(2, "0");

    lightboxCounter.textContent =
      `${currentNumber} / ${totalNumber}`;
  }
}


/* =========================================
   OPEN LIGHTBOX
========================================= */

function openPhotoLightbox(index, trigger = null, gallery = null) {
  if (!photoLightbox) return;

  activeGallery = gallery;

  updatePhotoList(activeGallery);

  if (!availablePhotos.length) return;

  lastPhotoTrigger = trigger;

  displayPhoto(index);

  photoLightbox.classList.add("active");
  photoLightbox.setAttribute("aria-hidden", "false");

  document.body.classList.add("lightbox-open");

  closePhotoLightbox?.focus();
}


/* =========================================
   CLOSE LIGHTBOX
========================================= */

function closeLightbox() {
  if (!photoLightbox) return;

  photoLightbox.classList.remove("active");
  photoLightbox.setAttribute("aria-hidden", "true");

  document.body.classList.remove("lightbox-open");

  lightboxImage?.removeAttribute("src");

  if (lastPhotoTrigger && typeof lastPhotoTrigger.focus === "function") {
    lastPhotoTrigger.focus();
  }

  lastPhotoTrigger = null;
  activeGallery = null;
  availablePhotos = [];
}


/* =========================================
   PREVIOUS & NEXT PHOTO
========================================= */

function showPreviousPhoto() {
  if (!availablePhotos.length) return;

  displayPhoto(currentPhotoIndex - 1);
}

function showNextPhoto() {
  if (!availablePhotos.length) return;

  displayPhoto(currentPhotoIndex + 1);
}


/* =========================================
   INITIALIZE ALL PHOTO GALLERIES
========================================= */

function initializePhotoGallery() {
  const galleries = document.querySelectorAll(".photo-gallery");

  galleries.forEach((gallery) => {
    const galleryImages = gallery.querySelectorAll("img");

    galleryImages.forEach((image) => {
      if (image.dataset.lightboxReady === "true") return;

      image.dataset.lightboxReady = "true";

      image.setAttribute("tabindex", "0");
      image.setAttribute("role", "button");

      image.addEventListener("click", (event) => {
        /* Jangan buka lightbox ketika pengguna memilih upload */

        if (event.target.closest(".education-upload-label")) return;

        const currentPhotos = getAvailablePhotos(gallery);
        const index = currentPhotos.indexOf(image);

        if (index !== -1) {
          openPhotoLightbox(index, image, gallery);
        }
      });

      image.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();

          const currentPhotos = getAvailablePhotos(gallery);
          const index = currentPhotos.indexOf(image);

          if (index !== -1) {
            openPhotoLightbox(index, image, gallery);
          }
        }
      });

      image.addEventListener("error", () => {
        image.style.display = "none";

        if (activeGallery === gallery) {
          updatePhotoList(gallery);
        }
      });
    });
  });
}


/* =========================================
   LIGHTBOX BUTTONS
========================================= */

closePhotoLightbox?.addEventListener("click", closeLightbox);

previousPhotoButton?.addEventListener(
  "click",
  showPreviousPhoto
);

nextPhotoButton?.addEventListener(
  "click",
  showNextPhoto
);

photoLightbox?.addEventListener("click", (event) => {
  if (event.target === photoLightbox) {
    closeLightbox();
  }
});


/* =========================================
   KEYBOARD SHORTCUTS
========================================= */

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    if (photoLightbox?.classList.contains("active")) {
      closeLightbox();
      return;
    }

    const activeModal = document.querySelector(".modal.active");

    if (activeModal) {
      closeModal(activeModal);
      return;
    }

    if (navLinks?.classList.contains("open")) {
      navLinks.classList.remove("open");

      if (menuBtn) {
        menuBtn.textContent = "☰";
        menuBtn.setAttribute("aria-label", "Buka menu");
      }
    }
  }

  if (photoLightbox?.classList.contains("active")) {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      showPreviousPhoto();
    }

    if (event.key === "ArrowRight") {
      event.preventDefault();
      showNextPhoto();
    }
  }
});


/* =========================================
   INITIALIZATION
========================================= */

window.addEventListener("load", async () => {
  updateActiveNavigation();

  try {
    await openEducationDatabase();
  } catch (error) {
    console.error("Education database error:", error);
  }

  await initializeEducationGallery();

  initializePhotoGallery();
});

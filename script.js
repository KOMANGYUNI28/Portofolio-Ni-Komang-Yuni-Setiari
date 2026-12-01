// ===== Tahun otomatis di footer =====
const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();

// ===== Cetak / simpan sebagai PDF =====
const printButton = document.getElementById("printPortfolio");
if (printButton) printButton.addEventListener("click", () => window.print());

// ===== Menu mobile =====
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

if (menuToggle && navLinks) {
  menuToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });
}

// Keep the navigation pill aligned with the section currently in view.
if (navLinks) {
  const sectionNavigation = Array.from(navLinks.querySelectorAll('a[href^="#"]'))
    .map((link) => {
      const sectionIds = link.hash === "#pengalaman"
        ? ["organisasi", "pengalaman"]
        : [link.hash.slice(1)];
      return {
        link,
        sections: sectionIds.map((id) => document.getElementById(id)).filter(Boolean)
      };
    })
    .filter((item) => item.sections.length);

  const setActiveNavigation = (sectionId) => {
    const activeItem = sectionNavigation.find((item) =>
      item.sections.some((section) => section.id === sectionId)
    );
    if (!activeItem) return;

    sectionNavigation.forEach(({ link }) => {
      const isActive = link === activeItem.link;
      link.classList.toggle("active", isActive);
      if (isActive) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  };

  if (sectionNavigation.length) {
    const initialItem = sectionNavigation.find(({ sections }) =>
      sections.some((section) => `#${section.id}` === window.location.hash)
    ) || sectionNavigation[0];
    setActiveNavigation(initialItem.sections[0].id);
    sectionNavigation.forEach(({ link, sections }) => {
      const linkedSection = sections.find((section) => `#${section.id}` === link.hash) || sections[0];
      link.addEventListener("click", () => setActiveNavigation(linkedSection.id));
    });

    const navigationObserver = new IntersectionObserver((entries) => {
      const visibleSections = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.boundingClientRect.top - a.boundingClientRect.top);
      if (visibleSections.length) setActiveNavigation(visibleSections[0].target.id);
    }, { rootMargin: "-30% 0px -20% 0px", threshold: 0 });

    sectionNavigation.forEach(({ sections }) => {
      sections.forEach((section) => navigationObserver.observe(section));
    });

    const activateLastSectionAtPageEnd = () => {
      const isAtPageEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      if (isAtPageEnd) {
        const lastItem = sectionNavigation[sectionNavigation.length - 1];
        setActiveNavigation(lastItem.sections[lastItem.sections.length - 1].id);
      }
    };
    window.addEventListener("scroll", activateLastSectionAtPageEnd, { passive: true });
    window.addEventListener("resize", activateLastSectionAtPageEnd);
    activateLastSectionAtPageEnd();
  }
}

// ===== Mode gelap / terang =====
const themeToggle = document.getElementById("themeToggle");

function setTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  const themeColor = document.querySelector('meta[name="theme-color"]');
  if (themeColor) themeColor.content = theme === "dark" ? "#151b1b" : "#f3f4f1";
  try { localStorage.setItem("portfolioThemeV4", theme); } catch (e) {}
}

// Tema terang menjadi tampilan awal; pilihan pengguna tetap disimpan.
let savedTheme = null;
try { savedTheme = localStorage.getItem("portfolioThemeV4"); } catch (e) {}
setTheme(savedTheme || "light");

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme");
    setTheme(current === "dark" ? "light" : "dark");
  });
}

// Progress bar follows the reader's position through the portfolio.
const scrollProgress = document.getElementById("scrollProgress");
if (scrollProgress) {
  let progressFrame = 0;
  const updateScrollProgress = () => {
    if (progressFrame) return;
    progressFrame = window.requestAnimationFrame(() => {
      progressFrame = 0;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const progress = maxScroll > 0 ? window.scrollY / maxScroll : 0;
      scrollProgress.style.transform = `scaleX(${Math.min(1, Math.max(0, progress))})`;
    });
  };

  window.addEventListener("scroll", updateScrollProgress, { passive: true });
  window.addEventListener("resize", updateScrollProgress);
  updateScrollProgress();
}

// Ganti foto latar saat bagian baru memasuki area tengah layar.
if (document.body.classList.contains("page-backdrop")) {
  const assetRoot = document.body.dataset.assetRoot;
  if (!assetRoot) {
    console.error("Akar aset foto latar belum ditentukan.");
  } else {
    const backdropPhotos = [
      "foto-latar-wisuda-baru.jpg",
      "foto-latar-wisuda.jpg",
      "wisuda-backdrop.jpg",
      "foto-latar-about.jpg",
      "dokumentasi-magang-yuni.jpeg",
      "dokumentasi-magang-kolaborasi.jpeg",
      "dokumentasi-magang-tim.jpeg",
      "dokumentasi-magang-rapat.jpeg",
      "organisasi/kmhdi/kmhdi-mengajar.jpg",
      "organisasi/kmhdi/mpab-xxvi.jpg",
      "organisasi/kmhdi/mpab-xxv.jpg",
      "organisasi/kmhipo/kmhipo-mengabdi-01.jpg",
      "organisasi/kmhipo/kmhipo-mengabdi-02.jpg",
      "organisasi/formaban/formaban-kegiatan.jpg",
      "organisasi/formaban/seminar-formaban.jpg",
      "organisasi/formaban/formaban-berbagi-buka-bersama.webp"
    ].map((photo) => new URL(`${assetRoot}${photo}`, document.baseURI).href);

    let previousBackdrop = -1;
    let latestBackdropRequest = 0;
    const backdropObserver = new IntersectionObserver(
      (entries) => {
        const activeEntry = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) =>
            Math.abs(a.boundingClientRect.top - window.innerHeight / 2) -
            Math.abs(b.boundingClientRect.top - window.innerHeight / 2)
          )[0];
        if (!activeEntry) return;

        const offset = Math.floor(Math.random() * (backdropPhotos.length - 1)) + 1;
        const nextBackdrop = previousBackdrop < 0
          ? Math.floor(Math.random() * backdropPhotos.length)
          : (previousBackdrop + offset) % backdropPhotos.length;
        previousBackdrop = nextBackdrop;
        const requestId = ++latestBackdropRequest;
        const image = new Image();
        image.addEventListener("load", () => {
          if (requestId === latestBackdropRequest) {
            document.body.style.setProperty(
              "--page-backdrop-image",
              `url("${backdropPhotos[nextBackdrop]}")`
            );
          }
        }, { once: true });
        image.addEventListener("error", () => {
          console.error(`Foto latar tidak dapat dimuat: ${backdropPhotos[nextBackdrop]}`);
        }, { once: true });
        image.src = backdropPhotos[nextBackdrop];
      },
      { rootMargin: "-42% 0px -42% 0px" }
    );

    document.querySelectorAll(
      ".hero, .section[id], .organization-page-header, .organization-event"
    ).forEach((section) => backdropObserver.observe(section));
  }
}

// ===== Filter proyek =====
const filterButtons = document.querySelectorAll(".filter-btn");
const projectCards = document.querySelectorAll(".project-card");

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    const filter = btn.dataset.filter;
    projectCards.forEach((card) => {
      const match = filter === "semua" || card.dataset.category === filter;
      card.classList.toggle("hidden", !match);
    });
  });
});

// ===== Animasi konten muncul saat masuk ke area scroll =====
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.08, rootMargin: "0px 0px -8% 0px" }
);

document.querySelectorAll(
  ".reveal, .about-profile-grid > *, .education-summary, .skill-card, " +
  ".organization-card, .project-card, .experience-card, .documentation-gallery, " +
  ".contact-box, .contact-icon-link"
).forEach((el) => {
  el.classList.add("scroll-reveal");
  observer.observe(el);
});


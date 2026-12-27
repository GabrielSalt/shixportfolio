const params = new URLSearchParams(window.location.search);
const slug = params.get("p") || window.SHIKS_PROJECTS[0].slug;
const projects = window.SHIKS_PROJECTS;
const index = Math.max(
  0,
  projects.findIndex((project) => project.slug === slug)
);
const project = projects[index];
const root = document.getElementById("project");
const pager = document.getElementById("pager");

document.title = `Shiks - ${project.pageTitle}`;

const gallery = Array.from({ length: project.images }, (_, i) => {
  const n = String(i + 1).padStart(2, "0");
  return `<button class="gallery-item" type="button"><img src="assets/projects/${project.slug}/${n}.jpg" alt="${project.pageTitle} image ${i + 1}" /></button>`;
}).join("");

const links = (project.links || [])
  .map((link) => `<a href="${link.href}" target="_blank" rel="noreferrer">${link.label}</a>`)
  .join("");

root.innerHTML = `
  <header class="project-head">
    <h1>${project.pageTitle}</h1>
    <div class="project-meta">
      <div>date_[${project.date}]</div>
      <div>role_[${project.role}]</div>
      <div>location_[${project.location}]</div>
      <div>project type_[${project.type}]</div>
    </div>
  </header>
  ${project.kicker ? `<p class="project-kicker">${project.kicker}</p>` : ""}
  <div class="project-body">
    ${project.body.map((paragraph) => `<p>${paragraph}</p>`).join("")}
  </div>
  ${links ? `<p class="project-links">${links}</p>` : ""}
  <div class="gallery">${gallery}</div>
`;

const prev = projects[(index - 1 + projects.length) % projects.length];
const next = projects[(index + 1) % projects.length];
pager.innerHTML = `
  <a href="project.html?p=${prev.slug}">&lt;- ${prev.title}</a>
  <a href="project.html?p=${next.slug}">${next.title} -&gt;</a>
`;

const lightbox = document.getElementById("lightbox");
const lightboxImage = lightbox.querySelector("img");
const lightboxClose = lightbox.querySelector(".lightbox-close");
const lightboxPrev = lightbox.querySelector(".lightbox-prev");
const lightboxNext = lightbox.querySelector(".lightbox-next");
const galleryImages = [...root.querySelectorAll(".gallery-item img")];
let lightboxIndex = 0;

function showLightboxImage(nextIndex) {
  lightboxIndex = (nextIndex + galleryImages.length) % galleryImages.length;
  const img = galleryImages[lightboxIndex];
  lightboxImage.src = img.src;
  lightboxImage.alt = img.alt;
}

function openLightbox(img) {
  const start = galleryImages.indexOf(img);
  showLightboxImage(start < 0 ? 0 : start);
  lightbox.hidden = false;
  document.body.classList.add("is-lightbox");
}

function closeLightbox() {
  lightbox.hidden = true;
  document.body.classList.remove("is-lightbox");
  lightboxImage.removeAttribute("src");
}

function slideLightbox(step) {
  if (lightbox.hidden) return;
  showLightboxImage(lightboxIndex + step);
}

root.querySelectorAll(".gallery-item").forEach((button) => {
  button.addEventListener("click", () => openLightbox(button.querySelector("img")));
});

lightboxPrev.addEventListener("click", (event) => {
  event.stopPropagation();
  slideLightbox(-1);
});

lightboxNext.addEventListener("click", (event) => {
  event.stopPropagation();
  slideLightbox(1);
});

lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox || event.target === lightboxClose) closeLightbox();
});

window.addEventListener("keydown", (event) => {
  if (lightbox.hidden) return;
  if (event.key === "Escape") closeLightbox();
  if (event.key === "ArrowLeft") slideLightbox(-1);
  if (event.key === "ArrowRight") slideLightbox(1);
});

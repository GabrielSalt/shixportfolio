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
  return `<img src="assets/projects/${project.slug}/${n}.jpg" alt="${project.pageTitle} image ${i + 1}" />`;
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

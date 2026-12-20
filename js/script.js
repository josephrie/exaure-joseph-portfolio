"use strict";

const byId = (id) => document.getElementById(id);

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function link(text, url, className) {
  const node = element("a", text, className);
  node.href = url;
  return node;
}

function photo(src, alt) {
  const node = element("img");
  node.src = src;
  node.alt = alt;
  return node;
}

function card(...children) {
  const article = element("article", undefined, "card");
  const body = element("div", undefined, "card-body");
  body.append(...children);
  article.append(body);
  return article;
}

function renderProjects(projects) {
  const filter = byId("project-filter");
  const technologies = [...new Set(projects.flatMap((project) => project.technologies))].sort();
  technologies.forEach((technology) => filter.add(new Option(technology, technology)));

  function update() {
    const visible = projects.filter((project) => !filter.value || project.technologies.includes(filter.value));
    byId("project-list").replaceChildren(...visible.map((project) => {
      const tags = element("ul", undefined, "tags");
      tags.append(...project.technologies.map((technology) => element("li", technology)));
      const entry = card(element("h3", project.title), element("p", project.description), tags,
        link(project.linkLabel || "View project", project.link));
      const image = photo(project.image, project.alt);
      image.loading = "lazy";
      entry.prepend(image);
      return entry;
    }));
    byId("project-count").textContent = `${visible.length} of ${projects.length} projects`;
  }

  filter.addEventListener("change", update);
  update();
}

function renderPortfolio(data) {
  const { personalInfo: person, skills, projects, education, socialLinks } = data;
  document.title = `${person.name} | Portfolio`;
  byId("brand").textContent = person.shortName;
  const intro = element("div");
  intro.append(element("p", person.role, "role"), element("h1", person.name),
    element("p", person.tagline), link(person.cta.label, person.cta.href, "cta"));
  byId("home").classList.add("hero");
  byId("home").append(intro, photo(person.image, person.alt));
  byId("about-content").append(...person.about.map((paragraph) => element("p", paragraph)));
  byId("skill-list").append(...skills.map(({ category, items }) => {
    const list = element("ul");
    list.append(...items.map((item) => element("li", item)));
    return card(element("h3", category), list);
  }));
  byId("education-list").append(...education.map((record) => card(
    element("h3", record.institution), element("p", `${record.program} · ${record.dates}`),
    element("p", record.description))));
  const contacts = element("ul");
  contacts.append(...socialLinks.map(({ label, url }) => {
    const item = element("li");
    item.append(link(label, url));
    return item;
  }));
  byId("contact-content").append(link(person.email, `mailto:${person.email}`), contacts);
  byId("copyright").textContent = `© ${new Date().getFullYear()} ${person.name}`;
  renderProjects(projects);
}

async function loadPortfolio() {
  const status = byId("status");
  try {
    const response = await fetch("data/portfolio.json");
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    renderPortfolio(await response.json());
    byId("portfolio").hidden = false;
    status.hidden = true;
  } catch {
    status.setAttribute("role", "alert");
    status.textContent = "The portfolio could not load. Refresh the page to try again.";
  }
}

const menu = byId("menu");
const navigation = byId("navigation");
function setMenu(open) {
  navigation.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", String(open));
}
menu.addEventListener("click", () => setMenu(menu.getAttribute("aria-expanded") !== "true"));
navigation.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    menu.focus();
  }
});

const theme = byId("theme");
function setTheme(dark) {
  document.documentElement.classList.toggle("dark", dark);
  theme.setAttribute("aria-pressed", String(dark));
  theme.textContent = dark ? "Light mode" : "Dark mode";
}
try { setTheme(localStorage.getItem("portfolio-theme") === "dark"); } catch { setTheme(false); }
theme.addEventListener("click", () => {
  const dark = theme.getAttribute("aria-pressed") !== "true";
  setTheme(dark);
  try { localStorage.setItem("portfolio-theme", dark ? "dark" : "light"); } catch {}
});

byId("back-top").addEventListener("click", () => {
  byId("brand").focus({ preventScroll: true });
  window.scrollTo({ top: 0 });
});

loadPortfolio();

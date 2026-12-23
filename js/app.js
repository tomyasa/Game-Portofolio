const el = (tag, props = {}, ...kids) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...kids.filter(Boolean));
  return node;
};
const $ = id => document.getElementById(id);

// Turns [label](url) and plain web addresses into links. Line breaks are kept by CSS.
const rich = (text = "") => {
  const pattern = /\[([^\]]+)\]\(((?:https?:|mailto:)[^\s)]+)\)|(https?:\/\/[^\s<]*[^\s<.,!?)])/g;
  const parts = [];
  let last = 0;
  for (const m of text.trim().matchAll(pattern)) {
    parts.push(text.trim().slice(last, m.index),
      el("a", { className: "text-link", href: m[2] || m[3], target: "_blank", rel: "noopener", textContent: m[1] || m[3] }));
    last = m.index + m[0].length;
  }
  parts.push(text.trim().slice(last));
  return parts;
};

// A video file path, or a YouTube address.
const videoPlayer = src => {
  const style = "display:block;width:100%;margin-top:12px";
  const id = src.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/|embed\/))([\w-]{11})/)?.[1];
  if (!id) return el("video", { src, controls: true, preload: "metadata", playsInline: true, style });
  // YouTube refuses to play inside a page opened by double-click, so show a link there.
  if (location.protocol === "file:") return el("a", { className: "btn", href: src, target: "_blank", rel: "noopener", textContent: "Watch on YouTube" });
  return el("iframe", { src: `https://www.youtube.com/embed/${id}`, title: "Project video", allow: "fullscreen; encrypted-media; picture-in-picture",
    referrerPolicy: "strict-origin-when-cross-origin", style: style + ";aspect-ratio:16/9;border:0" });
};

class Project {
  static art = { game: ["cad", "vessel"], "2d": ["model", "cube"], "3d": ["model", "cube"], shader: ["shader", "wave"] };
  constructor(data) { Object.assign(this, { type: "", tag: "", gallery: [] }, data); }
  card(onOpen) {
    const [style, shape] = Project.art[this.category] || Project.art.game;
    const art = this.image
      ? el("img", { src: this.image, alt: this.title, loading: "lazy", onerror: e => e.target.replaceWith(el("div", { className: shape })) })
      : el("div", { className: shape });
    return el("article", { className: "project" },
      el("div", { className: `thumb ${style}` }, this.tag && el("span", { className: "tag", textContent: this.tag }), art),
      el("div", { className: "project-body" },
        el("div", { className: "project-meta", textContent: this.type }),
        el("h3", { textContent: this.title }),
        el("p", { className: "rich" }, ...rich(this.description)),
        el("button", { textContent: "VIEW PROJECT ↗", onclick: () => onOpen(this) })));
  }
}

class Modal {
  constructor(viewer) {
    this.viewer = viewer;
    this.root = $("modal");
    $("closeModal").onclick = () => this.close();
    this.root.onclick = e => { if (e.target === this.root) this.close(); };
    document.addEventListener("keydown", e => { if (e.key === "Escape") this.close(); });
  }
  open(p) {
    $("modalType").textContent = p.type;
    $("modalTitle").textContent = p.title;
    $("modalText").replaceChildren(...rich(p.details || p.description));
    $("modalExtra").replaceChildren(...[
      ...[].concat(p.video || []).map(videoPlayer),
      ...p.gallery.map(src => el("img", { src, alt: p.title })),
      p.link && el("a", { className: "btn", href: p.link, target: "_blank", rel: "noopener", textContent: "Open link" }),
      p.model && this.viewer.view && el("button", { className: "btn", textContent: "View in 3D", onclick: () => {
        this.close();
        this.viewer.load(p.model, p.title);
        $("viewer").scrollIntoView({ behavior: "smooth" });
      } })
    ].filter(Boolean));
    this.root.classList.add("show");
  }
  close() {
    this.root.classList.remove("show");
    $("modalExtra").replaceChildren(); // stops any playing video
  }
}

class ModelViewer {
  constructor() {
    this.view = $("modelViewer");
    this.status = $("modelStatus");
    if (!this.view) return; // the 3D viewer section is optional
    this.view.addEventListener("load", () => this.status.textContent = `LOADED · ${this.name}`);
    this.view.addEventListener("error", () => this.status.textContent = "COULD NOT LOAD · TRY A SINGLE .GLB FILE");
    $("modelFile").onchange = e => {
      const file = e.target.files[0];
      if (!file) return;
      if (this.url) URL.revokeObjectURL(this.url);
      this.url = URL.createObjectURL(file);
      this.load(this.url, file.name);
    };
  }
  load(src, name) {
    this.name = name;
    this.status.textContent = "LOADING…";
    this.view.src = src;
  }
}

class Portfolio {
  constructor({ categories, projects }) {
    this.categories = categories;
    this.projects = projects.map(p => new Project(p));
    this.modal = new Modal(new ModelViewer());
  }
  render(filter = "all") {
    const buttons = Object.entries({ all: "ALL WORK", ...this.categories }).map(([key, label]) =>
      el("button", { className: key === filter ? "filter active" : "filter", textContent: label, onclick: () => this.render(key) }));
    $("filters").replaceChildren(...buttons);
    const list = this.projects.filter(p => filter === "all" || p.category === filter);
    $("projectGrid").replaceChildren(...list.map(p => p.card(x => this.modal.open(x))));
    $("projectCount").textContent = `SELECTED PROJECTS / ${list.length}`;
  }
}

if (window.PORTFOLIO) new Portfolio(window.PORTFOLIO).render();
else $("projectGrid").textContent = "Projects could not load. Check resources.js for a missing comma or quote.";

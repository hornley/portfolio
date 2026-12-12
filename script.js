const menu = document.querySelector(".menu");
const nav = document.querySelector("nav");

function setMenu(open) {
  nav.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", String(open));
}

document.addEventListener("click", (event) => {
  setMenu(menu.contains(event.target) && !nav.classList.contains("open"));
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && nav.classList.contains("open")) {
    setMenu(false);
    menu.focus();
  }
});

const projects = document.querySelector(".project-grid");
const layouts = document.querySelectorAll(".switch button");
layouts.forEach((button, index) => {
  button.addEventListener("click", () => {
    projects.classList.toggle("list", index === 1);
    layouts.forEach((option) => option.setAttribute("aria-pressed", String(option === button)));
  });
});

const viewer = document.querySelector("dialog");
const photo = viewer.querySelector("img");
const controls = viewer.querySelector(".controls");

const galleries = {
  "hack-it-up": [
    "Two teammates at the train station",
    "Hackathon venue",
    "Team selfie at the venue",
    "Hack-It-UP awards",
    "AyudaPay project preview",
  ],
  codekada: [
    "Coding workspace",
    "Pizza and coffee break",
    "Team working on laptops",
    "Rekado Lens on a laptop",
    "Sci-Coders certificate of recognition",
  ],
  "acm-comp": ["Code Relay award ceremony", "First place certificate"],
};
let slides;
let current;

function showPhoto(index) {
  current = (index + slides.length) % slides.length;
  photo.src = slides[current].src;
  photo.alt = slides[current].alt;
  controls.querySelector("span").textContent = current + 1 + " / " + slides.length;
}

document.querySelectorAll(".project-image-trigger, .gallery").forEach((button) => {
  button.addEventListener("click", () => {
    const source = button.querySelector("img");
    const descriptions = galleries[button.dataset.gallery] || [];
    slides = [
      source,
      ...descriptions.map((alt, i) => ({
        src: new URL(
          i === descriptions.length - 1 ? "focal_photo.jpg" : "photo_" + (i + 1) + ".jpg",
          source.src,
        ).href,
        alt,
      })),
    ];
    controls.hidden = slides.length === 1;
    showPhoto(0);
    button.focus({ preventScroll: true });
    viewer.showModal();
  });
});

controls.firstElementChild.onclick = () => showPhoto(current - 1);
controls.lastElementChild.onclick = () => showPhoto(current + 1);
viewer.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft") showPhoto(current - 1);
  if (event.key === "ArrowRight") showPhoto(current + 1);
});
viewer.addEventListener("click", (event) => {
  if (event.target === viewer) viewer.close();
});

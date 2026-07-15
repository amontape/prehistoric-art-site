const progress = document.querySelector(".progress");
const zoomableImages = document.querySelectorAll("main img");
const lightbox = document.querySelector(".lightbox");
const lightboxImage = document.querySelector(".lightbox img");
const lightboxStage = document.querySelector(".lightbox-stage");
const lightboxClose = document.querySelector(".lightbox-close");
const zoomInButton = document.querySelector(".zoom-in");
const zoomOutButton = document.querySelector(".zoom-out");
const zoomResetButton = document.querySelector(".zoom-reset");

let zoom = 1;
let panX = 0;
let panY = 0;
let dragStart = null;

function updateProgress() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const percent = max > 0 ? (window.scrollY / max) * 100 : 0;
  progress.style.width = `${percent}%`;
}

function applyZoom() {
  lightbox.style.setProperty("--zoom", zoom.toFixed(2));
  lightbox.style.setProperty("--pan-x", `${panX}px`);
  lightbox.style.setProperty("--pan-y", `${panY}px`);
  lightbox.classList.toggle("is-zoomed", zoom > 1);
  zoomResetButton.textContent = `${Math.round(zoom * 100)}%`;
}

function resetZoom() {
  zoom = 1;
  panX = 0;
  panY = 0;
  applyZoom();
}

function setZoom(nextZoom, originX = 0, originY = 0) {
  const previousZoom = zoom;
  zoom = Math.min(4, Math.max(1, nextZoom));

  if (zoom === 1) {
    panX = 0;
    panY = 0;
  } else if (previousZoom !== zoom) {
    const ratio = zoom / previousZoom;
    panX = originX + (panX - originX) * ratio;
    panY = originY + (panY - originY) * ratio;
  }

  applyZoom();
}

function openLightbox(img) {
  lightboxImage.src = img.src;
  lightboxImage.alt = img.alt;
  lightbox.classList.add("is-open");
  lightbox.setAttribute("aria-hidden", "false");
  resetZoom();
}

function closeLightbox() {
  lightbox.classList.remove("is-open");
  lightbox.classList.remove("is-dragging");
  lightbox.setAttribute("aria-hidden", "true");
  lightboxImage.removeAttribute("src");
  resetZoom();
}

window.addEventListener("scroll", updateProgress, { passive: true });
window.addEventListener("resize", updateProgress);
updateProgress();

zoomableImages.forEach((img) => {
  img.addEventListener("click", () => openLightbox(img));
});

lightboxClose.addEventListener("click", closeLightbox);
zoomInButton.addEventListener("click", () => setZoom(zoom + 0.5));
zoomOutButton.addEventListener("click", () => setZoom(zoom - 0.5));
zoomResetButton.addEventListener("click", resetZoom);

lightboxImage.addEventListener("click", (event) => {
  event.stopPropagation();
  const originX = event.offsetX - lightboxImage.clientWidth / 2;
  const originY = event.offsetY - lightboxImage.clientHeight / 2;
  setZoom(zoom > 1 ? 1 : 2, originX, originY);
});

lightboxStage.addEventListener(
  "wheel",
  (event) => {
    if (!lightbox.classList.contains("is-open")) return;
    event.preventDefault();
    const rect = lightboxStage.getBoundingClientRect();
    const originX = event.clientX - rect.left - rect.width / 2;
    const originY = event.clientY - rect.top - rect.height / 2;
    setZoom(zoom + (event.deltaY < 0 ? 0.25 : -0.25), originX, originY);
  },
  { passive: false }
);

lightboxStage.addEventListener("pointerdown", (event) => {
  if (zoom <= 1 || event.target !== lightboxImage) return;
  event.preventDefault();
  lightboxStage.setPointerCapture(event.pointerId);
  lightbox.classList.add("is-dragging");
  dragStart = {
    pointerId: event.pointerId,
    x: event.clientX,
    y: event.clientY,
    panX,
    panY,
  };
});

lightboxStage.addEventListener("pointermove", (event) => {
  if (!dragStart || dragStart.pointerId !== event.pointerId) return;
  panX = dragStart.panX + event.clientX - dragStart.x;
  panY = dragStart.panY + event.clientY - dragStart.y;
  applyZoom();
});

function stopDragging(event) {
  if (!dragStart || dragStart.pointerId !== event.pointerId) return;
  lightbox.classList.remove("is-dragging");
  dragStart = null;
}

lightboxStage.addEventListener("pointerup", stopDragging);
lightboxStage.addEventListener("pointercancel", stopDragging);
lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) closeLightbox();
});

window.addEventListener("keydown", (event) => {
  if (!lightbox.classList.contains("is-open")) return;
  if (event.key === "Escape") closeLightbox();
  if (event.key === "+" || event.key === "=") setZoom(zoom + 0.5);
  if (event.key === "-") setZoom(zoom - 0.5);
  if (event.key === "0") resetZoom();
});

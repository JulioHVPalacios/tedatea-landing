/**
 * TEDATEA — Motor de la Landing Page
 * - Vincula dinámicamente los enlaces de registro desde TEDATEA_CONFIG
 * - Gestiona el previsualizador interno de PDFs (selector, iframe, pantalla completa, descarga)
 * - Parsea, previsualiza, auto-organiza y auto-ordena links de videos (YouTube, Vimeo, Drive, MP4)
 */

(function () {
  "use strict";

  const config = window.TEDATEA_CONFIG || {
    registerUrl: "https://tedatea.com/login",
    termsUrl: "https://tedatea.com/legal/terminos",
    pdfs: [],
    videos: [],
    videoAutoSort: "smart"
  };

  /* ------------------------------------------------------------------------
   * 1. Enlaces de registro y navegación móvil
   * ------------------------------------------------------------------------ */
  function initLinksAndNav() {
    document.querySelectorAll("[data-register-link]").forEach((el) => {
      el.setAttribute("href", config.registerUrl || "https://tedatea.com/login");
    });

    document.querySelectorAll("[data-terms-link]").forEach((el) => {
      el.setAttribute("href", config.termsUrl || "https://tedatea.com/legal/terminos");
    });

    const menuBtn = document.getElementById("mobile-menu-btn");
    const mainNav = document.getElementById("main-nav");
    if (menuBtn && mainNav) {
      menuBtn.addEventListener("click", () => {
        const isOpen = mainNav.classList.toggle("open");
        menuBtn.setAttribute("aria-expanded", String(isOpen));
      });
      mainNav.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
          mainNav.classList.remove("open");
          menuBtn.setAttribute("aria-expanded", "false");
        });
      });
    }
  }

  /* ------------------------------------------------------------------------
   * 2. Previsualizador Interno de PDFs
   * ------------------------------------------------------------------------ */
  function formatDate(dateStr) {
    if (!dateStr) return "";
    const parsed = new Date(dateStr + "T00:00:00");
    if (Number.isNaN(parsed.getTime())) return dateStr;
    return parsed.toLocaleDateString("es-PE", {
      year: "numeric",
      month: "short",
      day: "numeric"
    });
  }

  function initPdfViewer() {
    const pdfs = Array.isArray(config.pdfs) ? config.pdfs : [];
    const workspace = document.getElementById("pdf-workspace");
    const sidebar = document.getElementById("pdf-sidebar");
    const listEl = document.getElementById("pdf-list");
    const countEl = document.getElementById("pdf-count");
    const titleEl = document.getElementById("pdf-active-title");
    const frameEl = document.getElementById("pdf-frame");
    const openLink = document.getElementById("pdf-open-new");
    const downloadLink = document.getElementById("pdf-download");
    const fullscreenBtn = document.getElementById("pdf-fullscreen");
    const viewerCard = document.getElementById("pdf-viewer-card");

    if (!workspace || !frameEl) return;

    if (countEl) countEl.textContent = `${pdfs.length} ${pdfs.length === 1 ? "archivo" : "archivos"}`;

    if (pdfs.length === 0) {
      if (sidebar) sidebar.style.display = "none";
      workspace.classList.add("single-doc");
      if (titleEl) titleEl.textContent = "Sin documentos configurados";
      frameEl.parentElement.innerHTML = `
        <div class="pdf-empty-state">
          <span class="material-symbols-rounded" style="font-size:42px;color:#1A2E8A;">description</span>
          <p style="margin-top:0.75rem;font-weight:600;color:#111827;">Agrega tus archivos PDF en <code>config.js</code></p>
          <p style="font-size:0.875rem;margin-top:0.35rem;">Añade objetos dentro de <code>TEDATEA_CONFIG.pdfs</code> para previsualizarlos aquí.</p>
        </div>`;
      return;
    }

    if (pdfs.length === 1 && sidebar) {
      sidebar.style.display = "none";
      workspace.classList.add("single-doc");
    }

    function selectPdf(index) {
      const doc = pdfs[index];
      if (!doc) return;

      const src = doc.src;
      const viewerUrl = src.includes("#") ? src : `${src}#toolbar=1&navpanes=0&view=FitH`;

      if (titleEl) titleEl.textContent = doc.titulo || "Documento PDF";
      frameEl.setAttribute("src", viewerUrl);
      frameEl.setAttribute("title", doc.titulo || "Previsualizador PDF");

      if (openLink) openLink.setAttribute("href", src);
      if (downloadLink) {
        downloadLink.setAttribute("href", src);
        downloadLink.setAttribute("download", (doc.id || "documento") + ".pdf");
      }

      if (listEl) {
        listEl.querySelectorAll(".pdf-item").forEach((btn, idx) => {
          btn.classList.toggle("active", idx === index);
          btn.setAttribute("aria-selected", String(idx === index));
        });
      }
    }

    if (listEl) {
      listEl.innerHTML = "";
      pdfs.forEach((doc, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "pdf-item" + (idx === 0 ? " active" : "");
        btn.setAttribute("role", "tab");
        btn.setAttribute("aria-selected", String(idx === 0));
        btn.innerHTML = `
          <div class="pdf-item-meta">
            <span class="pdf-cat">${escapeHtml(doc.categoria || "PDF")}</span>
            <span class="pdf-date">${escapeHtml(formatDate(doc.fecha))}</span>
          </div>
          <div class="pdf-item-title">${escapeHtml(doc.titulo || "Documento sin título")}</div>
          ${doc.descripcion ? `<div class="pdf-item-desc">${escapeHtml(doc.descripcion)}</div>` : ""}
        `;
        btn.addEventListener("click", () => selectPdf(idx));
        listEl.appendChild(btn);
      });
    }

    if (fullscreenBtn && viewerCard) {
      fullscreenBtn.addEventListener("click", () => {
        if (!document.fullscreenElement) {
          viewerCard.requestFullscreen?.().catch(() => {});
        } else {
          document.exitFullscreen?.().catch(() => {});
        }
      });
    }

    selectPdf(0);
  }

  /* ------------------------------------------------------------------------
   * 3. Motor de Videos: Parser + Auto-organización + Auto-ordenamiento
   * ------------------------------------------------------------------------ */
  function parseVideoUrl(rawUrl) {
    const url = (rawUrl || "").trim();
    if (!url) return { platform: "Enlace", type: "link", embedUrl: "", thumbUrl: "" };

    // YouTube (watch, youtu.be, shorts, embed)
    const ytMatch = url.match(
      /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
    );
    if (ytMatch) {
      const id = ytMatch[1];
      return {
        platform: "YouTube",
        type: "iframe",
        embedUrl: `https://www.youtube.com/embed/${id}?autoplay=1&rel=0`,
        thumbUrl: `https://img.youtube.com/vi/${id}/hqdefault.jpg`
      };
    }

    // Vimeo
    const vimeoMatch = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
    if (vimeoMatch) {
      const id = vimeoMatch[1];
      return {
        platform: "Vimeo",
        type: "iframe",
        embedUrl: `https://player.vimeo.com/video/${id}?autoplay=1`,
        thumbUrl: ""
      };
    }

    // Google Drive
    const driveMatch = url.match(/drive\.google\.com\/file\/d\/([^/]+)/);
    if (driveMatch) {
      const id = driveMatch[1];
      return {
        platform: "Google Drive",
        type: "iframe",
        embedUrl: `https://drive.google.com/file/d/${id}/preview`,
        thumbUrl: ""
      };
    }

    // Video directo MP4 / WebM / OGG
    if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(url)) {
      return {
        platform: "Video MP4",
        type: "video",
        embedUrl: url,
        thumbUrl: ""
      };
    }

    return { platform: "Video", type: "link", embedUrl: url, thumbUrl: "" };
  }

  function sortVideos(items, mode) {
    const list = [...items];
    switch (mode) {
      case "date_desc":
        return list.sort((a, b) => (b.fecha || "").localeCompare(a.fecha || ""));
      case "title_asc":
        return list.sort((a, b) => (a.titulo || "").localeCompare(b.titulo || "", "es"));
      case "category":
        return list.sort((a, b) => {
          const catCmp = (a.categoria || "").localeCompare(b.categoria || "", "es");
          if (catCmp !== 0) return catCmp;
          return (a.titulo || "").localeCompare(b.titulo || "", "es");
        });
      case "smart":
      default:
        return list.sort((a, b) => {
          // 1. Destacados primero
          if (Boolean(b.destacado) !== Boolean(a.destacado)) {
            return b.destacado ? 1 : -1;
          }
          // 2. Prioridad numérica explícita (orden)
          const oa = typeof a.orden === "number" ? a.orden : 9999;
          const ob = typeof b.orden === "number" ? b.orden : 9999;
          if (oa !== ob) return oa - ob;
          // 3. Fecha más reciente
          const dateCmp = (b.fecha || "").localeCompare(a.fecha || "");
          if (dateCmp !== 0) return dateCmp;
          // 4. Alfabético
          return (a.titulo || "").localeCompare(b.titulo || "", "es");
        });
    }
  }

  function initVideos() {
    const rawVideos = Array.isArray(config.videos) ? config.videos : [];
    const gridEl = document.getElementById("videos-grid");
    const pillsEl = document.getElementById("video-category-pills");
    const sortSelect = document.getElementById("video-sort-select");
    const modal = document.getElementById("video-modal");
    const modalTitle = document.getElementById("video-modal-title");
    const modalBody = document.getElementById("video-modal-body");
    const modalClose = document.getElementById("video-modal-close");

    if (!gridEl) return;

    const normalized = rawVideos.map((v, idx) => ({
      ...v,
      categoria: v.categoria || "General",
      titulo: v.titulo || `Video ${idx + 1}`,
      parsed: parseVideoUrl(v.url)
    }));

    let activeCategory = "Todos";
    let activeSort = config.videoAutoSort || "smart";
    if (sortSelect) sortSelect.value = activeSort;

    // Construir pestañas de categorías automáticamente
    const categories = ["Todos", ...new Set(normalized.map((v) => v.categoria))];
    if (pillsEl) {
      pillsEl.innerHTML = "";
      categories.forEach((cat) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "filter-pill" + (cat === activeCategory ? " active" : "");
        btn.textContent = cat;
        btn.addEventListener("click", () => {
          activeCategory = cat;
          pillsEl.querySelectorAll(".filter-pill").forEach((b) =>
            b.classList.toggle("active", b.textContent === cat)
          );
          renderGrid();
        });
        pillsEl.appendChild(btn);
      });
    }

    if (sortSelect) {
      sortSelect.addEventListener("change", (e) => {
        activeSort = e.target.value;
        renderGrid();
      });
    }

    function openVideoModal(video) {
      if (!modal || !modalBody) return;
      if (video.parsed.type === "link") {
        window.open(video.url, "_blank", "noopener,noreferrer");
        return;
      }
      if (modalTitle) modalTitle.textContent = video.titulo;
      if (video.parsed.type === "video") {
        modalBody.innerHTML = `<video src="${escapeAttr(video.parsed.embedUrl)}" controls autoplay playsinline></video>`;
      } else {
        modalBody.innerHTML = `<iframe src="${escapeAttr(video.parsed.embedUrl)}" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>`;
      }
      modal.classList.add("open");
      modal.setAttribute("aria-hidden", "false");
    }

    function closeVideoModal() {
      if (!modal || !modalBody) return;
      modal.classList.remove("open");
      modal.setAttribute("aria-hidden", "true");
      modalBody.innerHTML = "";
    }

    if (modalClose) modalClose.addEventListener("click", closeVideoModal);
    if (modal) {
      modal.addEventListener("click", (e) => {
        if (e.target === modal) closeVideoModal();
      });
    }
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeVideoModal();
    });

    function renderGrid() {
      const filtered =
        activeCategory === "Todos"
          ? normalized
          : normalized.filter((v) => v.categoria === activeCategory);
      const ordered = sortVideos(filtered, activeSort);

      gridEl.setAttribute("data-count", String(ordered.length));
      gridEl.innerHTML = "";

      if (ordered.length === 0) {
        gridEl.innerHTML = `
          <div class="pdf-empty-state" style="grid-column:1/-1;background:#fff;border:1px solid var(--color-border);border-radius:12px;">
            <p style="font-weight:600;color:#111827;">No hay videos en esta categoría.</p>
            <p style="font-size:0.875rem;margin-top:0.25rem;">Agrega enlaces en <code>TEDATEA_CONFIG.videos</code> dentro de <code>config.js</code>.</p>
          </div>`;
        return;
      }

      ordered.forEach((video) => {
        const card = document.createElement("article");
        card.className = "video-card";

        const thumbHtml = video.parsed.thumbUrl
          ? `<img class="video-thumb" src="${escapeAttr(video.parsed.thumbUrl)}" alt="${escapeAttr(video.titulo)}" loading="lazy" />`
          : `<div class="video-thumb-fallback">
               <span class="material-symbols-rounded" style="font-size:40px;color:#F5A623;">smart_display</span>
               <span style="font-size:0.8125rem;font-weight:600;opacity:0.9;">${escapeHtml(video.parsed.platform)}</span>
             </div>`;

        card.innerHTML = `
          <div class="video-thumb-wrap" role="button" tabindex="0" aria-label="Reproducir ${escapeAttr(video.titulo)}">
            ${thumbHtml}
            <div class="video-badges">
              <span class="video-badge">${escapeHtml(video.parsed.platform)}</span>
              ${video.destacado ? `<span class="video-badge featured">Destacado</span>` : ""}
            </div>
            <button type="button" class="video-play-btn" aria-label="Reproducir video">
              <span class="material-symbols-rounded">play_arrow</span>
            </button>
          </div>
          <div class="video-body">
            <div class="video-meta-row">
              <span class="video-cat-tag">${escapeHtml(video.categoria)}</span>
              <span class="video-date">${escapeHtml(formatDate(video.fecha))}</span>
            </div>
            <h3 class="video-title">${escapeHtml(video.titulo)}</h3>
            <p class="video-desc">${escapeHtml(video.descripcion || "")}</p>
            <div class="video-footer">
              <button type="button" class="video-link-action">
                <span class="material-symbols-rounded" style="font-size:18px;">play_circle</span>
                Reproducir aquí
              </button>
              <a class="video-external" href="${escapeAttr(video.url)}" target="_blank" rel="noopener noreferrer">
                Abrir enlace
                <span class="material-symbols-rounded" style="font-size:15px;">open_in_new</span>
              </a>
            </div>
          </div>
        `;

        const thumbWrap = card.querySelector(".video-thumb-wrap");
        const playAction = card.querySelector(".video-link-action");

        thumbWrap.addEventListener("click", () => openVideoModal(video));
        thumbWrap.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openVideoModal(video);
          }
        });
        playAction.addEventListener("click", () => openVideoModal(video));

        gridEl.appendChild(card);
      });
    }

    renderGrid();
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function escapeAttr(str) {
    return escapeHtml(str).replace(/'/g, "&#39;");
  }

  document.addEventListener("DOMContentLoaded", () => {
    initLinksAndNav();
    initPdfViewer();
    initVideos();
  });
})();

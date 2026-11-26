document.addEventListener("DOMContentLoaded", () => {
  if (!window.OrgStore) return;

  const grid = document.getElementById("publications-grid");
  const searchInput = document.getElementById("pub-search");
  const yearSelect = document.getElementById("pub-year");
  const categoryBar = document.getElementById("pub-categories");
  const countEl = document.getElementById("pub-count");
  const modal = document.getElementById("pub-modal");

  if (!grid) return;

  let activeCategory = "All";

  function getPublished() {
    return window.OrgStore.getPublications().filter((item) => item.status === "published");
  }

  function populateFilters() {
    const items = getPublished();
    const categories = ["All", ...new Set(items.map((item) => item.category))];
    if (categoryBar) {
      categoryBar.innerHTML = "";
      categories.forEach((cat) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "filter-pill" + (cat === activeCategory ? " active" : "");
        btn.textContent = cat;
        btn.addEventListener("click", () => {
          activeCategory = cat;
          populateFilters();
          render();
        });
        categoryBar.appendChild(btn);
      });
    }

    if (yearSelect) {
      const currentVal = yearSelect.value || "all";
      const years = [...new Set(items.map((item) => String(item.year)))].sort((a, b) => Number(b) - Number(a));
      yearSelect.innerHTML = '<option value="all">All years</option>';
      years.forEach((yr) => {
        const opt = document.createElement("option");
        opt.value = yr;
        opt.textContent = yr;
        yearSelect.appendChild(opt);
      });
      if ([...yearSelect.options].some((o) => o.value === currentVal)) {
        yearSelect.value = currentVal;
      }
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function openModal(item) {
    if (!modal) return;
    document.getElementById("modal-category").textContent = item.category;
    document.getElementById("modal-title").textContent = item.title;
    const sizeSuffix = item.fileSize ? ` (${item.fileSize})` : "";
    document.getElementById("modal-meta").textContent = `${item.year} • ${item.fileName}${sizeSuffix}`;
    document.getElementById("modal-summary").textContent = item.summary;

    const actionLink = document.getElementById("modal-download");
    const note = document.getElementById("modal-note");
    if (item.fileUrl) {
      actionLink.href = item.fileUrl;
      actionLink.target = "_blank";
      actionLink.rel = "noopener noreferrer";
      actionLink.style.display = "inline-flex";
      note.textContent = "Opens the linked publication file in a new tab.";
    } else {
      actionLink.removeAttribute("href");
      actionLink.style.display = "none";
      note.textContent =
        "Preview mode: attach a real PDF/document URL in the Admin Publications page (or connect Supabase Storage) to enable direct downloads.";
    }

    modal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = "";
  }

  function render() {
    const query = (searchInput ? searchInput.value : "").trim().toLowerCase();
    const yearVal = yearSelect ? yearSelect.value : "all";

    const filtered = getPublished().filter((item) => {
      const matchesCat = activeCategory === "All" || item.category === activeCategory;
      const matchesYear = yearVal === "all" || String(item.year) === yearVal;
      const matchesQuery =
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.summary.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query);
      return matchesCat && matchesYear && matchesQuery;
    });

    if (countEl) {
      countEl.textContent = `${filtered.length} publication${filtered.length === 1 ? "" : "s"}`;
    }

    if (!filtered.length) {
      grid.innerHTML =
        '<div class="empty-content"><span class="empty-icon">▤</span><div><h3>No matching publications found.</h3><p>Try clearing your search or selecting another category or year.</p></div></div>';
      return;
    }

    grid.innerHTML = filtered
      .map(
        (item) => `
      <article class="pub-card">
        <div class="pub-card-top">
          <span class="pub-badge">${escapeHtml(item.category)}</span>
          <span class="pub-year">${escapeHtml(item.year)}</span>
        </div>
        <h3>${escapeHtml(item.title)}</h3>
        <p>${escapeHtml(item.summary)}</p>
        <div class="pub-card-foot">
          <span class="pub-file">${escapeHtml(item.fileName)}${item.fileSize ? ` · ${escapeHtml(item.fileSize)}` : ""}</span>
          <button type="button" class="card-link pub-view-btn" data-id="${escapeHtml(item.id)}">View details →</button>
        </div>
      </article>`
      )
      .join("");

    grid.querySelectorAll(".pub-view-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = filtered.find((p) => p.id === btn.dataset.id);
        if (target) openModal(target);
      });
    });
  }

  if (searchInput) searchInput.addEventListener("input", render);
  if (yearSelect) yearSelect.addEventListener("change", render);

  if (modal) {
    modal.querySelectorAll("[data-close-modal]").forEach((el) => {
      el.addEventListener("click", closeModal);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !modal.hidden) closeModal();
    });
  }

  populateFilters();
  render();
});

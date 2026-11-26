document.addEventListener("DOMContentLoaded", () => {
  const sidebar = document.getElementById("admin-sidebar");
  const menuToggle = document.querySelector(".admin-menu-toggle");
  if (sidebar && menuToggle) {
    const setOpen = (open) => {
      sidebar.classList.toggle("open", open);
      menuToggle.setAttribute("aria-expanded", String(open));
      menuToggle.textContent = open ? "✕" : "☰";
    };

    menuToggle.addEventListener("click", () => {
      setOpen(!sidebar.classList.contains("open"));
    });

    sidebar.querySelectorAll(".side-link").forEach((link) => {
      link.addEventListener("click", () => setOpen(false));
    });

    document.addEventListener("click", (e) => {
      if (sidebar.classList.contains("open") && !sidebar.contains(e.target)) {
        setOpen(false);
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && sidebar.classList.contains("open")) {
        setOpen(false);
        menuToggle.focus();
      }
    });
  }

  const form = document.getElementById("login-form");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const message = document.getElementById("form-message");
      message.textContent =
        "Authentication is not connected yet. Supabase Auth will be configured in Stage 3.";
    });
  }

  const forgot = document.getElementById("forgot-link");
  if (forgot) {
    forgot.addEventListener("click", (e) => {
      e.preventDefault();
      document.getElementById("form-message").textContent =
        "Password recovery will be enabled after Supabase Auth setup.";
    });
  }

  if (!window.OrgStore) return;

  function formatFileSize(bytes) {
    if (!Number.isFinite(bytes) || bytes <= 0) return "";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // Dashboard overview live counts
  const dashPublished = document.getElementById("dash-published-count");
  const dashDraft = document.getElementById("dash-draft-count");
  if (dashPublished || dashDraft) {
    const pubs = window.OrgStore.getPublications();
    if (dashPublished) {
      dashPublished.textContent = String(pubs.filter((p) => p.status === "published").length);
    }
    if (dashDraft) {
      dashDraft.textContent = String(pubs.filter((p) => p.status === "draft").length);
    }
  }

  // Admin publications manager
  const pubForm = document.getElementById("pub-form");
  const pubList = document.getElementById("admin-pub-list");
  if (pubForm && pubList) {

  const idInput = document.getElementById("pub-id");
  const titleInput = document.getElementById("pub-title");
  const catInput = document.getElementById("pub-category");
  const yearInput = document.getElementById("pub-year-input");
  const summaryInput = document.getElementById("pub-summary");
  const fileInput = document.getElementById("pub-file-input");
  const fileMetaEl = document.getElementById("pub-file-meta");
  const fileUrlInput = document.getElementById("pub-file-url");
  const statusInput = document.getElementById("pub-status");
  const formHeading = document.getElementById("form-heading");
  const editBadge = document.getElementById("edit-badge");
  const submitBtn = document.getElementById("pub-submit-btn");
  const cancelBtn = document.getElementById("pub-cancel-btn");
  const formMsg = document.getElementById("pub-form-msg");
  const searchInput = document.getElementById("admin-pub-search");
  const statusFilter = document.getElementById("admin-pub-status");
  const resetBtn = document.getElementById("reset-demo-btn");

  let selectedFileName = "";
  let selectedFileSize = "";

  function updateFileMetaText() {
    if (!fileMetaEl) return;
    if (selectedFileName && selectedFileSize) {
      fileMetaEl.textContent = `${selectedFileName} (${selectedFileSize})`;
    } else if (selectedFileName) {
      fileMetaEl.textContent = selectedFileName;
    } else {
      fileMetaEl.textContent = "No file chosen yet";
    }
  }

  if (fileInput) {
    fileInput.addEventListener("change", () => {
      const file = fileInput.files && fileInput.files[0];
      if (!file) return;
      selectedFileName = file.name;
      selectedFileSize = formatFileSize(file.size);
      updateFileMetaText();
    });
  }

  function resetForm() {
    pubForm.reset();
    idInput.value = "";
    yearInput.value = String(new Date().getFullYear());
    selectedFileName = "";
    selectedFileSize = "";
    updateFileMetaText();
    formHeading.textContent = "Add publication";
    submitBtn.textContent = "Save publication";
    editBadge.hidden = true;
    cancelBtn.hidden = true;
  }

  function updateStats(items) {
    const published = items.filter((i) => i.status === "published").length;
    const drafts = items.length - published;
    const categories = new Set(items.map((i) => i.category)).size;
    document.getElementById("stat-total").textContent = String(items.length);
    document.getElementById("stat-published").textContent = String(published);
    document.getElementById("stat-drafts").textContent = String(drafts);
    document.getElementById("stat-categories").textContent = String(categories);
  }

  function renderList() {
    const items = window.OrgStore.getPublications();
    updateStats(items);

    const query = (searchInput.value || "").trim().toLowerCase();
    const statusVal = statusFilter.value;

    const filtered = items.filter((item) => {
      const matchesStatus = statusVal === "all" || item.status === statusVal;
      const matchesQuery =
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query);
      return matchesStatus && matchesQuery;
    });

    if (!filtered.length) {
      pubList.innerHTML =
        '<p class="muted">No publications match the current filter.</p>';
      return;
    }

    pubList.innerHTML = filtered
      .map(
        (item) => `
      <div class="admin-pub-item">
        <div class="admin-pub-info">
          <div class="admin-pub-meta">
            <span class="status-badge ${item.status === "published" ? "is-live" : "is-draft"}">${
          item.status === "published" ? "Published" : "Draft"
        }</span>
            <span>${escapeHtml(item.category)} · ${escapeHtml(item.year)}</span>
          </div>
          <strong>${escapeHtml(item.title)}</strong>
          <small>${escapeHtml(item.fileName)}${item.fileSize ? ` (${escapeHtml(item.fileSize)})` : ""}</small>
        </div>
        <div class="admin-pub-actions">
          <button type="button" class="mini-btn" data-action="toggle" data-id="${escapeHtml(item.id)}">${
          item.status === "published" ? "Unpublish" : "Publish"
        }</button>
          <button type="button" class="mini-btn" data-action="edit" data-id="${escapeHtml(item.id)}">Edit</button>
          <button type="button" class="mini-btn is-danger" data-action="delete" data-id="${escapeHtml(item.id)}">Delete</button>
        </div>
      </div>`
      )
      .join("");
  }

  pubForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const urlVal = fileUrlInput.value.trim();
    const fallbackName = urlVal ? urlVal.split("/").pop().split("?")[0] || "Linked document" : "document.pdf";
    const payload = {
      title: titleInput.value,
      category: catInput.value,
      year: yearInput.value,
      summary: summaryInput.value,
      fileName: selectedFileName || fallbackName,
      fileSize: selectedFileSize,
      fileUrl: urlVal,
      status: statusInput.value
    };

    if (idInput.value) {
      window.OrgStore.updatePublication(idInput.value, payload);
      formMsg.textContent = "Publication updated in local preview store.";
    } else {
      window.OrgStore.addPublication(payload);
      formMsg.textContent = "Publication added to local preview store.";
    }
    resetForm();
    renderList();
  });

  cancelBtn.addEventListener("click", () => {
    resetForm();
    formMsg.textContent = "";
  });

  pubList.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;
    const id = btn.dataset.id;
    const action = btn.dataset.action;
    const items = window.OrgStore.getPublications();
    const target = items.find((i) => i.id === id);
    if (!target) return;

    if (action === "toggle") {
      const nextStatus = target.status === "published" ? "draft" : "published";
      window.OrgStore.updatePublication(id, { status: nextStatus });
      formMsg.textContent =
        nextStatus === "published"
          ? `"${target.title}" is now live on the public page.`
          : `"${target.title}" moved to drafts.`;
      renderList();
    } else if (action === "edit") {
      idInput.value = target.id;
      titleInput.value = target.title;
      catInput.value = target.category;
      yearInput.value = String(target.year);
      summaryInput.value = target.summary;
      selectedFileName = target.fileName || "";
      selectedFileSize = target.fileSize || "";
      if (fileInput) fileInput.value = "";
      updateFileMetaText();
      fileUrlInput.value = target.fileUrl || "";
      statusInput.value = target.status;
      formHeading.textContent = "Edit publication";
      submitBtn.textContent = "Update publication";
      editBadge.hidden = false;
      cancelBtn.hidden = false;
      formMsg.textContent = "";
      titleInput.focus();
    } else if (action === "delete") {
      window.OrgStore.deletePublication(id);
      if (idInput.value === id) resetForm();
      formMsg.textContent = `"${target.title}" deleted.`;
      renderList();
    }
  });

  searchInput.addEventListener("input", renderList);
  statusFilter.addEventListener("change", renderList);
  resetBtn.addEventListener("click", () => {
    window.OrgStore.resetPublications();
    resetForm();
    formMsg.textContent = "Demo publications restored.";
    renderList();
  });

    renderList();
  }

  // Admin media library
  const mediaForm = document.getElementById("media-form");
  const mediaGrid = document.getElementById("media-grid");
  if (mediaForm && mediaGrid) {
    const mediaFileInput = document.getElementById("media-file-input");
    const mediaFileMeta = document.getElementById("media-file-meta");
    const mediaAltInput = document.getElementById("media-alt");
    const mediaUrlInput = document.getElementById("media-url");
    const mediaMsg = document.getElementById("media-form-msg");
    const mediaSearch = document.getElementById("media-search");
    const mediaTypeFilter = document.getElementById("media-type-filter");
    const mediaResetBtn = document.getElementById("media-reset-btn");

    if (mediaFileInput && mediaFileMeta) {
      mediaFileInput.addEventListener("change", () => {
        const files = Array.from(mediaFileInput.files || []);
        if (!files.length) {
          mediaFileMeta.textContent = "Select one or more files to read name and size automatically.";
          return;
        }
        const total = files.reduce((sum, f) => sum + f.size, 0);
        mediaFileMeta.textContent =
          files.length === 1
            ? `${files[0].name} (${formatFileSize(files[0].size)})`
            : `${files.length} files selected (${formatFileSize(total)})`;
      });
    }

    function updateMediaStats(items) {
      const images = items.filter((i) => i.type === "image").length;
      const docs = items.length - images;
      const totalBytes = items.reduce((sum, i) => sum + (Number(i.sizeBytes) || 0), 0);
      document.getElementById("media-stat-total").textContent = String(items.length);
      document.getElementById("media-stat-images").textContent = String(images);
      document.getElementById("media-stat-docs").textContent = String(docs);
      document.getElementById("media-stat-size").textContent = formatFileSize(totalBytes) || "0 KB";
    }

    function renderMedia() {
      const items = window.OrgStore.getMedia();
      updateMediaStats(items);

      const query = (mediaSearch.value || "").trim().toLowerCase();
      const typeVal = mediaTypeFilter.value;
      const filtered = items.filter((item) => {
        const matchesType = typeVal === "all" || item.type === typeVal;
        const matchesQuery =
          !query ||
          item.name.toLowerCase().includes(query) ||
          (item.alt && item.alt.toLowerCase().includes(query));
        return matchesType && matchesQuery;
      });

      if (!filtered.length) {
        mediaGrid.innerHTML = '<p class="muted">No media assets match the current filter.</p>';
        return;
      }

      mediaGrid.innerHTML = filtered
        .map((item) => {
          const thumb =
            item.type === "image" && item.url
              ? `<img src="${escapeHtml(item.url)}" alt="${escapeHtml(item.alt || item.name)}">`
              : `<span class="media-type-pill">${item.type === "image" ? "IMG" : "DOC"}</span>`;
          return `
          <article class="media-card">
            <div class="media-thumb">${thumb}</div>
            <div class="media-body">
              <strong title="${escapeHtml(item.name)}">${escapeHtml(item.name)}</strong>
              <small>${escapeHtml(item.alt || "No label")}</small>
              <span class="media-meta">${item.size ? escapeHtml(item.size) + " · " : ""}${escapeHtml(item.uploadedAt)}</span>
            </div>
            <div class="media-actions">
              <button type="button" class="mini-btn" data-media-action="copy" data-id="${escapeHtml(item.id)}">Copy ref</button>
              <button type="button" class="mini-btn is-danger" data-media-action="delete" data-id="${escapeHtml(item.id)}">Delete</button>
            </div>
          </article>`;
        })
        .join("");
    }

    function readImagePreview(file) {
      return new Promise((resolve) => {
        if (!file.type.startsWith("image/") || file.size > 300 * 1024) {
          resolve("");
          return;
        }
        const reader = new FileReader();
        reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
        reader.onerror = () => resolve("");
        reader.readAsDataURL(file);
      });
    }

    mediaForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const files = Array.from((mediaFileInput && mediaFileInput.files) || []);
      const altVal = mediaAltInput.value.trim();
      const urlVal = mediaUrlInput.value.trim();

      if (!files.length && !urlVal) {
        mediaMsg.textContent = "Choose at least one file or enter an external URL.";
        return;
      }

      if (files.length) {
        for (const file of files) {
          const isImage = file.type.startsWith("image/");
          const previewUrl = await readImagePreview(file);
          window.OrgStore.addMedia({
            name: file.name,
            type: isImage ? "image" : "document",
            size: formatFileSize(file.size),
            sizeBytes: file.size,
            url: previewUrl || urlVal,
            alt: altVal || file.name
          });
        }
        mediaMsg.textContent = `Added ${files.length} file${files.length === 1 ? "" : "s"} to the media library.`;
      } else {
        const inferredName = urlVal.split("/").pop().split("?")[0] || "linked-asset";
        const isImgUrl = /\.(png|jpe?g|gif|webp|svg)$/i.test(inferredName);
        window.OrgStore.addMedia({
          name: inferredName,
          type: isImgUrl ? "image" : "document",
          size: "",
          sizeBytes: 0,
          url: urlVal,
          alt: altVal || inferredName
        });
        mediaMsg.textContent = "External asset link added to the media library.";
      }

      mediaForm.reset();
      if (mediaFileMeta) {
        mediaFileMeta.textContent = "Select one or more files to read name and size automatically.";
      }
      renderMedia();
    });

    mediaGrid.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-media-action]");
      if (!btn) return;
      const id = btn.dataset.id;
      const action = btn.dataset.mediaAction;
      const item = window.OrgStore.getMedia().find((m) => m.id === id);
      if (!item) return;

      if (action === "delete") {
        window.OrgStore.deleteMedia(id);
        mediaMsg.textContent = `"${item.name}" removed from library.`;
        renderMedia();
      } else if (action === "copy") {
        const valueToCopy = item.url && !item.url.startsWith("data:") ? item.url : item.name;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(valueToCopy).catch(() => {});
        }
        mediaMsg.textContent = `Copied "${valueToCopy}" to clipboard.`;
      }
    });

    mediaSearch.addEventListener("input", renderMedia);
    mediaTypeFilter.addEventListener("change", renderMedia);
    mediaResetBtn.addEventListener("click", () => {
      window.OrgStore.resetMedia();
      mediaMsg.textContent = "Demo media assets restored.";
      renderMedia();
    });

    renderMedia();
  }
});

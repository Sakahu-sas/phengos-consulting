(function (global) {
  const PUBLICATIONS_KEY = "org_site_publications_v1";
  const MEDIA_KEY = "org_site_media_v1";

  const DEFAULT_MEDIA = [
    {
      id: "med-annual-pdf",
      name: "annual-impact-report-2025.pdf",
      type: "document",
      size: "2.4 MB",
      sizeBytes: 2516582,
      url: "",
      alt: "Annual Impact & Transparency Report 2025",
      uploadedAt: "2025-11-12"
    },
    {
      id: "med-brief-pdf",
      name: "digital-inclusion-brief-2025.pdf",
      type: "document",
      size: "1.1 MB",
      sizeBytes: 1153433,
      url: "",
      alt: "Community Access & Digital Inclusion Policy Brief",
      uploadedAt: "2025-09-04"
    },
    {
      id: "med-hero-banner",
      name: "organisation-hero-banner.svg",
      type: "image",
      size: "14 KB",
      sizeBytes: 14336,
      url: "",
      alt: "Homepage architectural hero visual",
      uploadedAt: "2025-08-19"
    },
    {
      id: "med-workshop-photo",
      name: "community-workshop-session.jpg",
      type: "image",
      size: "680 KB",
      sizeBytes: 696320,
      url: "",
      alt: "Community stakeholder workshop session",
      uploadedAt: "2025-07-10"
    }
  ];

  const DEFAULT_PUBLICATIONS = [
    {
      id: "pub-annual-2025",
      title: "Annual Impact & Transparency Report 2025",
      category: "Annual Report",
      year: 2025,
      summary:
        "Overview of our programmes, community partnerships, governance milestones, and financial stewardship over the past year.",
      fileName: "annual-impact-report-2025.pdf",
      fileSize: "2.4 MB",
      fileUrl: "",
      status: "published",
      updatedAt: "2025-11-12"
    },
    {
      id: "pub-policy-2025",
      title: "Community Access & Digital Inclusion Policy Brief",
      category: "Policy Brief",
      year: 2025,
      summary:
        "Practical recommendations for expanding equitable access to public resources, local infrastructure, and civic participation.",
      fileName: "digital-inclusion-brief-2025.pdf",
      fileSize: "1.1 MB",
      fileUrl: "",
      status: "published",
      updatedAt: "2025-09-04"
    },
    {
      id: "pub-guide-2024",
      title: "Partner & Stakeholder Collaboration Guide",
      category: "Guide",
      year: 2024,
      summary:
        "A step-by-step handbook for organisations, volunteers, and institutions working alongside our programme teams.",
      fileName: "collaboration-guide-2024.pdf",
      fileSize: "1.8 MB",
      fileUrl: "",
      status: "published",
      updatedAt: "2024-06-18"
    },
    {
      id: "pub-research-2024",
      title: "Regional Service Delivery Baseline Study",
      category: "Research",
      year: 2024,
      summary:
        "Empirical findings and survey benchmarks evaluating service reach, accessibility gaps, and priority outcomes.",
      fileName: "baseline-study-2024.pdf",
      fileSize: "3.2 MB",
      fileUrl: "",
      status: "published",
      updatedAt: "2024-03-22"
    },
    {
      id: "pub-draft-2026",
      title: "2026 Strategic Priorities Draft Framework",
      category: "Policy Brief",
      year: 2026,
      summary:
        "Internal working draft outlining upcoming programme priorities and stakeholder consultation timelines.",
      fileName: "strategic-priorities-2026-draft.pdf",
      fileSize: "940 KB",
      fileUrl: "",
      status: "draft",
      updatedAt: "2026-11-20"
    }
  ];

  function cloneDefaults() {
    return DEFAULT_PUBLICATIONS.map((item) => ({ ...item }));
  }

  function getPublications() {
    try {
      const raw = global.localStorage.getItem(PUBLICATIONS_KEY);
      if (!raw) {
        const seeded = cloneDefaults();
        savePublications(seeded);
        return seeded;
      }
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : cloneDefaults();
    } catch {
      return cloneDefaults();
    }
  }

  function savePublications(items) {
    try {
      global.localStorage.setItem(PUBLICATIONS_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota/availability errors in restricted contexts.
    }
    return items;
  }

  function addPublication(data) {
    const items = getPublications();
    const record = {
      id: "pub-" + Date.now(),
      title: String(data.title || "").trim(),
      category: String(data.category || "Report").trim(),
      year: Number(data.year) || new Date().getFullYear(),
      summary: String(data.summary || "").trim(),
      fileName: String(data.fileName || "document.pdf").trim(),
      fileSize: String(data.fileSize || "").trim(),
      fileUrl: String(data.fileUrl || "").trim(),
      status: data.status === "draft" ? "draft" : "published",
      updatedAt: new Date().toISOString().slice(0, 10)
    };
    items.unshift(record);
    savePublications(items);
    return record;
  }

  function updatePublication(id, patch) {
    const items = getPublications();
    const idx = items.findIndex((item) => item.id === id);
    if (idx === -1) return null;
    items[idx] = {
      ...items[idx],
      ...patch,
      year: patch.year !== undefined ? Number(patch.year) || items[idx].year : items[idx].year,
      updatedAt: new Date().toISOString().slice(0, 10)
    };
    savePublications(items);
    return items[idx];
  }

  function deletePublication(id) {
    const items = getPublications().filter((item) => item.id !== id);
    savePublications(items);
    return items;
  }

  function resetPublications() {
    return savePublications(cloneDefaults());
  }

  function cloneDefaultMedia() {
    return DEFAULT_MEDIA.map((item) => ({ ...item }));
  }

  function getMedia() {
    try {
      const raw = global.localStorage.getItem(MEDIA_KEY);
      if (!raw) {
        const seeded = cloneDefaultMedia();
        saveMedia(seeded);
        return seeded;
      }
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : cloneDefaultMedia();
    } catch {
      return cloneDefaultMedia();
    }
  }

  function saveMedia(items) {
    try {
      global.localStorage.setItem(MEDIA_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors in restricted contexts.
    }
    return items;
  }

  function addMedia(data) {
    const items = getMedia();
    const record = {
      id: "med-" + Date.now() + "-" + Math.floor(Math.random() * 1000),
      name: String(data.name || "untitled-file").trim(),
      type: data.type === "image" ? "image" : "document",
      size: String(data.size || "").trim(),
      sizeBytes: Number(data.sizeBytes) || 0,
      url: String(data.url || "").trim(),
      alt: String(data.alt || "").trim(),
      uploadedAt: new Date().toISOString().slice(0, 10)
    };
    items.unshift(record);
    saveMedia(items);
    return record;
  }

  function deleteMedia(id) {
    const items = getMedia().filter((item) => item.id !== id);
    saveMedia(items);
    return items;
  }

  function resetMedia() {
    return saveMedia(cloneDefaultMedia());
  }

  global.OrgStore = {
    getPublications,
    savePublications,
    addPublication,
    updatePublication,
    deletePublication,
    resetPublications,
    getMedia,
    saveMedia,
    addMedia,
    deleteMedia,
    resetMedia
  };
})(window);

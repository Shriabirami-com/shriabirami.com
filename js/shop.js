/**
 * Shri Abirami Enterprises — Shop Catalog Controller
 * Supports URL query filtering, grouped (17 families) vs expanded (51 listings) view mode,
 * live category counts, color swatch filtering, price slider, sorting, and mobile filter drawer.
 */

(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {
    if (document.body.dataset.page !== "shop") return;

    const params = new URLSearchParams(window.location.search);
    const catalogMaxPrice = Math.max(7500, ...(window.ABIRAMI_PRODUCTS || []).map((p) => Number(p.price || 0)));
    const filterState = {
      category: params.get("category") || "all",
      color: "all",
      search: params.get("q") || "",
      maxPrice: catalogMaxPrice,
      sort: "featured",
      viewMode: params.get("view") === "expanded" ? "expanded" : "grouped"
    };

    const grid = document.getElementById("shop-product-grid");
    const countLabel = document.getElementById("shop-results-count");
    const catListEl = document.getElementById("category-filter-list");
    const colorListEl = document.getElementById("color-filter-list");
    const searchInput = document.getElementById("shop-search-input");
    const priceInput = document.getElementById("shop-price-range");
    const priceDisplay = document.getElementById("price-range-display");
    const sortSelect = document.getElementById("shop-sort-select");
    const activeChipsEl = document.getElementById("active-filter-chips");
    const viewModeBtns = document.querySelectorAll("[data-view-mode]");

    if (priceInput) {
      priceInput.max = String(catalogMaxPrice);
      priceInput.value = String(catalogMaxPrice);
    }
    if (priceDisplay) {
      priceDisplay.textContent = `Up to ₹${catalogMaxPrice.toLocaleString("en-IN")}`;
    }
    if (searchInput && filterState.search) searchInput.value = filterState.search;
    viewModeBtns.forEach((b) => b.classList.toggle("is-active", b.dataset.viewMode === filterState.viewMode));

    function getSourcePool() {
      return filterState.viewMode === "expanded"
        ? window.getExpandedCatalogItems()
        : window.ABIRAMI_PRODUCTS;
    }

    function renderCategoryFilters() {
      if (!catListEl) return;
      const pool = getSourcePool();
      catListEl.innerHTML = window.ABIRAMI_CATEGORIES.map((cat) => {
        const count =
          cat.id === "all"
            ? pool.length
            : pool.filter((p) => p.category === cat.id).length;
        const checked = filterState.category === cat.id ? "checked" : "";
        return `
          <div class="filter-check">
            <label>
              <input type="radio" name="shop-cat" value="${cat.id}" ${checked} />
              <span>${cat.label}</span>
            </label>
            <span class="filter-count">${count}</span>
          </div>
        `;
      }).join("");

      catListEl.querySelectorAll('input[name="shop-cat"]').forEach((radio) => {
        radio.addEventListener("change", (e) => {
          filterState.category = e.target.value;
          applyFilters();
        });
      });
    }

    function renderColorFilters() {
      if (!colorListEl) return;
      const colors = ["all", "Blue", "Green", "Red", "Yellow", "Metallic", "Grey", "White", "Mustard", "Maroon"];
      colorListEl.innerHTML = colors
        .map((c) => {
          if (c === "all") {
            return `<button type="button" class="tab-pill ${filterState.color === "all" ? "is-active" : ""}" style="padding: 0.25rem 0.6rem; font-size: 0.76rem;" data-filter-color="all">All</button>`;
          }
          const hex = window.ABIRAMI_COLOR_HEX[c] || "#888";
          return `<button type="button" class="swatch-btn ${filterState.color === c ? "is-active" : ""}" data-filter-color="${c}" style="background-color: ${hex}; width: 26px; height: 26px;" title="${c}" aria-label="Filter ${c}"></button>`;
        })
        .join("");

      colorListEl.querySelectorAll("[data-filter-color]").forEach((btn) => {
        btn.addEventListener("click", () => {
          filterState.color = btn.dataset.filterColor;
          renderColorFilters();
          applyFilters();
        });
      });
    }

    function renderActiveChips() {
      if (!activeChipsEl) return;
      const chips = [];
      if (filterState.category !== "all") {
        const cat = window.ABIRAMI_CATEGORIES.find((c) => c.id === filterState.category);
        chips.push({ key: "category", label: `Category: ${cat ? cat.label : filterState.category}` });
      }
      if (filterState.color !== "all") {
        chips.push({ key: "color", label: `Color: ${filterState.color}` });
      }
      if (filterState.search.trim()) {
        chips.push({ key: "search", label: `Search: "${filterState.search.trim()}"` });
      }
      if (filterState.maxPrice < 7500) {
        chips.push({ key: "price", label: `Up to ${window.AbiramiApp.formatPrice(filterState.maxPrice)}` });
      }

      activeChipsEl.innerHTML = chips
        .map(
          (ch) => `
        <button type="button" class="tab-pill" style="padding: 0.28rem 0.75rem; font-size: 0.78rem; background: var(--brand-soft); border-color: var(--brand-soft-border); color: var(--brand-primary);" data-clear-chip="${ch.key}">
          ${ch.label} ✕
        </button>`
        )
        .join("");

      activeChipsEl.querySelectorAll("[data-clear-chip]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const k = btn.dataset.clearChip;
          if (k === "category") filterState.category = "all";
          if (k === "color") filterState.color = "all";
          if (k === "search") {
            filterState.search = "";
            if (searchInput) searchInput.value = "";
          }
          if (k === "price") {
            filterState.maxPrice = 7500;
            if (priceInput) priceInput.value = "7500";
            if (priceDisplay) priceDisplay.textContent = "₹7,500";
          }
          renderCategoryFilters();
          renderColorFilters();
          applyFilters();
        });
      });
    }

    function applyFilters() {
      const pool = getSourcePool();
      const q = filterState.search.trim().toLowerCase();

      let filtered = pool.filter((p) => {
        if (filterState.category !== "all" && p.category !== filterState.category) return false;
        if (p.price > filterState.maxPrice) return false;
        if (filterState.color !== "all") {
          const hasColor = p.variants.some((v) => v.color.toLowerCase().includes(filterState.color.toLowerCase()));
          if (!hasColor) return false;
        }
        if (q) {
          const hay = [
            p.name,
            p.sku,
            p.categoryLabel,
            p.power,
            p.capacity,
            p.safetyLevel,
            p.description,
            ...p.variants.map((v) => `${v.color} ${v.model} ${v.sku}`)
          ]
            .join(" ")
            .toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      if (filterState.sort === "price-asc") {
        filtered.sort((a, b) => a.price - b.price);
      } else if (filterState.sort === "price-desc") {
        filtered.sort((a, b) => b.price - a.price);
      } else if (filterState.sort === "name-asc") {
        filtered.sort((a, b) => a.name.localeCompare(b.name));
      } else {
        filtered.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
      }

      if (countLabel) {
        const modeText = filterState.viewMode === "expanded" ? "individual listings" : "model families";
        countLabel.textContent = `Showing ${filtered.length} of ${pool.length} ${modeText}`;
      }

      renderActiveChips();

      if (!grid) return;
      grid.innerHTML = "";
      if (filtered.length === 0) {
        grid.innerHTML = `
          <div style="grid-column: 1 / -1; background: var(--bg-surface); border: 1px solid var(--border); border-radius: var(--radius-md); padding: 3rem 1.5rem; text-align: center;">
            <h3 style="margin-bottom: 0.4rem;">No appliances match those filters</h3>
            <p style="color: var(--text-secondary); margin-bottom: 1.25rem;">Try clearing your color, price cap, or search query.</p>
            <button type="button" class="btn btn-primary btn-sm" id="empty-reset-btn">Reset All Filters</button>
          </div>
        `;
        document.getElementById("empty-reset-btn")?.addEventListener("click", resetAll);
        return;
      }

      filtered.forEach((product) => {
        grid.appendChild(window.AbiramiApp.renderProductCard(product));
      });
    }

    function resetAll() {
      filterState.category = "all";
      filterState.color = "all";
      filterState.search = "";
      filterState.maxPrice = 7500;
      filterState.sort = "featured";
      if (searchInput) searchInput.value = "";
      if (priceInput) priceInput.value = "7500";
      if (priceDisplay) priceDisplay.textContent = "₹7,500";
      if (sortSelect) sortSelect.value = "featured";
      renderCategoryFilters();
      renderColorFilters();
      applyFilters();
    }

    searchInput?.addEventListener("input", (e) => {
      filterState.search = e.target.value;
      applyFilters();
    });

    priceInput?.addEventListener("input", (e) => {
      filterState.maxPrice = Number(e.target.value);
      if (priceDisplay) priceDisplay.textContent = window.AbiramiApp.formatPrice(filterState.maxPrice);
      applyFilters();
    });

    sortSelect?.addEventListener("change", (e) => {
      filterState.sort = e.target.value;
      applyFilters();
    });

    viewModeBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        filterState.viewMode = btn.dataset.viewMode;
        viewModeBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
        renderCategoryFilters();
        applyFilters();
      });
    });

    document.getElementById("reset-filters-btn")?.addEventListener("click", resetAll);

    // Mobile filter drawer toggles
    document.getElementById("open-mobile-filter-btn")?.addEventListener("click", () => {
      document.getElementById("drawer-backdrop")?.classList.add("is-open");
      document.getElementById("shop-sidebar")?.classList.add("is-mobile-open");
    });

    document.getElementById("close-mobile-filter-btn")?.addEventListener("click", () => {
      document.getElementById("drawer-backdrop")?.classList.remove("is-open");
      document.getElementById("shop-sidebar")?.classList.remove("is-mobile-open");
    });

    renderCategoryFilters();
    renderColorFilters();
    applyFilters();

    window.addEventListener("abirami:catalog-synced", () => {
      const nextMax = Math.max(
        7500,
        ...(window.ABIRAMI_PRODUCTS || []).map((p) => Number(p.price || 0))
      );
      if (nextMax !== catalogMaxPrice) {
        catalogMaxPrice = nextMax;
        if (filterState.maxPrice >= 7500) filterState.maxPrice = catalogMaxPrice;
        if (priceRangeInput) {
          priceRangeInput.max = String(catalogMaxPrice);
          priceRangeInput.value = String(filterState.maxPrice);
        }
        if (priceRangeDisplay) {
          priceRangeDisplay.textContent = `Up to ₹${filterState.maxPrice.toLocaleString("en-IN")}`;
        }
      }
      renderCategoryFilters();
      renderColorFilters();
      applyFilters();
    });
  });
})();

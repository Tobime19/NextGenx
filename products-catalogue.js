/**
 * NextGen Engineering Works - Industrial Product Catalogue Controller
 * Handles dynamic product rendering, search, category & subcategory filters,
 * unit-aware sorting, pagination, CAD blueprint SVG generation, and modal views.
 */

(function () {
  'use strict';

  // Configuration
  const ITEMS_PER_PAGE = 24;
  const WHATSAPP_PHONE = '919217484565';

  // State
  let allProducts = [];
  let filteredProducts = [];
  let currentPage = 1;
  let activeCategory = 'all';
  let activeSubCategory = 'all';
  let activeUnit = 'all';
  let activeSort = 'default';
  let searchQuery = '';

  // Blueprint SVG Generator: Creates a crisp industrial CAD technical drawing for moulds/machinery
  function createBlueprintSvg(product) {
    const isMachinery = product.category.includes('Machinery');
    const isTile = product.category.includes('Tile');
    const isKerb = product.category.includes('Kerb') || product.category.includes('Drain');
    const isBrick = product.category.includes('Brick') || product.category.includes('Construction');

    let drawingGraphic = '';

    if (isMachinery) {
      // Machinery: Drum & Heavy Chassis Diagram
      drawingGraphic = `
        <rect x="70" y="80" width="160" height="90" rx="8" fill="none" stroke="#00AEEF" stroke-width="2.5" stroke-dasharray="6 3"/>
        <circle cx="150" cy="125" r="34" fill="none" stroke="#00AEEF" stroke-width="2.5"/>
        <line x1="116" y1="125" x2="184" y2="125" stroke="#00AEEF" stroke-width="2"/>
        <line x1="150" y1="91" x2="150" y2="159" stroke="#00AEEF" stroke-width="2"/>
        <rect x="50" y="170" width="200" height="14" fill="#0F172A" stroke="#00AEEF" stroke-width="2"/>
        <line x1="75" y1="184" x2="60" y2="215" stroke="#00AEEF" stroke-width="3"/>
        <line x1="225" y1="184" x2="240" y2="215" stroke="#00AEEF" stroke-width="3"/>
        <!-- Dimension Callout -->
        <line x1="45" y1="80" x2="45" y2="170" stroke="#94A3B8" stroke-width="1.2"/>
        <line x1="40" y1="80" x2="50" y2="80" stroke="#94A3B8" stroke-width="1.2"/>
        <line x1="40" y1="170" x2="50" y2="170" stroke="#94A3B8" stroke-width="1.2"/>
        <text x="32" y="130" fill="#64748B" font-size="9" font-family="monospace" text-anchor="middle" transform="rotate(-90 32 130)">HEAVY CHASSIS</text>
      `;
    } else if (isTile) {
      // Tile Mould: Chequered / Geometric Bevel Die
      drawingGraphic = `
        <rect x="75" y="55" width="150" height="150" rx="6" fill="#F1F5F9" stroke="#00AEEF" stroke-width="2.5"/>
        <rect x="90" y="70" width="120" height="120" fill="none" stroke="#0F172A" stroke-width="1.5"/>
        <!-- Chequered grid patterns -->
        <line x1="90" y1="110" x2="210" y2="110" stroke="#00AEEF" stroke-width="1.5"/>
        <line x1="90" y1="150" x2="210" y2="150" stroke="#00AEEF" stroke-width="1.5"/>
        <line x1="130" y1="70" x2="130" y2="190" stroke="#00AEEF" stroke-width="1.5"/>
        <line x1="170" y1="70" x2="170" y2="190" stroke="#00AEEF" stroke-width="1.5"/>
        <!-- Texture hatch -->
        <rect x="90" y="70" width="40" height="40" fill="#00AEEF" fill-opacity="0.15"/>
        <rect x="170" y="70" width="40" height="40" fill="#00AEEF" fill-opacity="0.15"/>
        <rect x="130" y="110" width="40" height="40" fill="#00AEEF" fill-opacity="0.15"/>
        <rect x="90" y="150" width="40" height="40" fill="#00AEEF" fill-opacity="0.15"/>
        <rect x="170" y="150" width="40" height="40" fill="#00AEEF" fill-opacity="0.15"/>
        <!-- Outer chamfers -->
        <path d="M75 55 L90 70 M225 55 L210 70 M75 205 L90 190 M225 205 L210 190" stroke="#94A3B8" stroke-width="1.2"/>
        <text x="150" y="222" fill="#64748B" font-size="9" font-family="monospace" text-anchor="middle">PRECISION DIE PROFILE</text>
      `;
    } else if (isKerb) {
      // Kerbstone & Drain: Chamfer Profile & Channel Die
      drawingGraphic = `
        <path d="M70 175 L70 95 L115 65 L225 65 L225 175 Z" fill="#F1F5F9" stroke="#00AEEF" stroke-width="2.5"/>
        <path d="M85 160 L85 105 L120 80 L210 80 L210 160 Z" fill="none" stroke="#0F172A" stroke-width="1.5" stroke-dasharray="4 2"/>
        <!-- Dimension Arrows -->
        <line x1="70" y1="195" x2="225" y2="195" stroke="#94A3B8" stroke-width="1.5"/>
        <polyline points="75,192 70,195 75,198" fill="none" stroke="#94A3B8" stroke-width="1.5"/>
        <polyline points="220,192 225,195 220,198" fill="none" stroke="#94A3B8" stroke-width="1.5"/>
        <text x="147" y="210" fill="#64748B" font-size="9" font-family="monospace" text-anchor="middle">LENGTH TOLERANCE ±0.2mm</text>
        <path d="M70 95 Q 92 80 115 65" fill="none" stroke="#00AEEF" stroke-width="1.5" stroke-dasharray="2 2"/>
        <text x="147" y="125" fill="#0F172A" font-size="10" font-family="monospace" font-weight="bold" text-anchor="middle">KERB / DRAIN DIE</text>
      `;
    } else if (isBrick) {
      // Brick & Construction: Dual Cavity Mould
      drawingGraphic = `
        <rect x="65" y="70" width="170" height="110" rx="4" fill="#F1F5F9" stroke="#00AEEF" stroke-width="2.5"/>
        <rect x="80" y="85" width="65" height="80" rx="3" fill="#FFFFFF" stroke="#0F172A" stroke-width="1.8"/>
        <rect x="155" y="85" width="65" height="80" rx="3" fill="#FFFFFF" stroke="#0F172A" stroke-width="1.8"/>
        <line x1="150" y1="70" x2="150" y2="180" stroke="#00AEEF" stroke-width="2"/>
        <text x="112" y="130" fill="#00AEEF" font-size="10" font-family="monospace" font-weight="bold" text-anchor="middle">CAVITY 1</text>
        <text x="187" y="130" fill="#00AEEF" font-size="10" font-family="monospace" font-weight="bold" text-anchor="middle">CAVITY 2</text>
        <text x="150" y="202" fill="#64748B" font-size="9" font-family="monospace" text-anchor="middle">STANDARD CONSTRUCTION MOULD</text>
      `;
    } else {
      // Paver Mould / Default: Isometric Paver Die Geometry
      drawingGraphic = `
        <!-- Isometric interlocking paver mould -->
        <path d="M150 55 L225 98 L225 158 L150 200 L75 158 L75 98 Z" fill="#F1F5F9" stroke="#00AEEF" stroke-width="2.5"/>
        <path d="M150 55 L150 115 L225 158" fill="none" stroke="#0F172A" stroke-width="1.8"/>
        <path d="M150 115 L75 158" fill="none" stroke="#0F172A" stroke-width="1.8"/>
        <!-- Inner Cavity -->
        <path d="M150 78 L200 106 L150 134 L100 106 Z" fill="#00AEEF" fill-opacity="0.12" stroke="#00AEEF" stroke-width="1.5" stroke-dasharray="3 2"/>
        <!-- Dimension line -->
        <line x1="237" y1="98" x2="237" y2="158" stroke="#94A3B8" stroke-width="1.2"/>
        <polyline points="234,103 237,98 240,103" fill="none" stroke="#94A3B8" stroke-width="1.2"/>
        <polyline points="234,153 237,158 240,153" fill="none" stroke="#94A3B8" stroke-width="1.2"/>
        <text x="252" y="132" fill="#64748B" font-size="8" font-family="monospace" text-anchor="middle" transform="rotate(90 252 132)">THICKNESS</text>
        <text x="150" y="222" fill="#64748B" font-size="9" font-family="monospace" text-anchor="middle">INTERLOCKING PAVER SPEC</text>
      `;
    }

    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 240" width="100%" height="100%">
        <defs>
          <pattern id="grid-${product.id}" width="15" height="15" patternUnits="userSpaceOnUse">
            <path d="M 15 0 L 0 0 0 15" fill="none" stroke="#E2E8F0" stroke-width="0.75"/>
          </pattern>
        </defs>
        <!-- Background Grid -->
        <rect width="300" height="240" fill="#F8FAFC"/>
        <rect width="300" height="240" fill="url(#grid-${product.id})"/>
        
        <!-- Header Banner -->
        <rect x="0" y="0" width="300" height="26" fill="#0F172A"/>
        <text x="12" y="17" fill="#00AEEF" font-size="10" font-family="monospace" font-weight="bold">NEXTGEN CAD</text>
        <text x="288" y="17" fill="#94A3B8" font-size="9" font-family="monospace" text-anchor="end">${product.id}</text>
        
        <!-- Graphic -->
        ${drawingGraphic}
        
        <!-- Footer Blueprint Info -->
        <rect x="0" y="226" width="300" height="14" fill="#E2E8F0"/>
        <text x="8" y="236" fill="#475569" font-size="8" font-family="sans-serif">SPECIFICATION BLUEPRINT • AWAITING USER PHOTO</text>
        <text x="292" y="236" fill="#0F172A" font-size="8" font-family="monospace" font-weight="bold" text-anchor="end">ISO 9001</text>
      </svg>
    `;

    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg.trim());
  }

  // Format safe URL-encoded WhatsApp Link
  function getWhatsAppUrl(product) {
    const message = `Hello NextGen Engineering Works, I am interested in ${product.name} (${product.id}). Please share the latest price, minimum order quantity, and availability.`;
    return `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(message)}`;
  }

  // Format Quote URL
  function getQuoteUrl(product) {
    return `contact.html?product=${encodeURIComponent(product.name)}#inquiry-form-section`;
  }

  // Filter & Search Logic
  function applyFilters() {
    filteredProducts = allProducts.filter((product) => {
      // 1. Category Filter
      if (activeCategory !== 'all') {
        if (product.category !== activeCategory) {
          return false;
        }
      }

      // 2. Subcategory Filter
      if (activeSubCategory !== 'all') {
        if (product.subCategory !== activeSubCategory) {
          return false;
        }
      }

      // 3. Unit Filter
      if (activeUnit !== 'all') {
        if (product.priceUnit !== activeUnit) {
          return false;
        }
      }

      // 4. Search Filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase().trim();
        const nameMatch = product.name.toLowerCase().includes(query);
        const idMatch = product.id.toLowerCase().includes(query);
        const catMatch = product.category.toLowerCase().includes(query);
        const subMatch = product.subCategory.toLowerCase().includes(query);
        const matMatch = (product.material || '').toLowerCase().includes(query);
        const shapeMatch = (product.shape || '').toLowerCase().includes(query);
        const thickMatch = (product.thickness || '').toLowerCase().includes(query);

        // Also search in specs keys and values
        let specMatch = false;
        if (product.specs) {
          for (const [k, v] of Object.entries(product.specs)) {
            if (String(k).toLowerCase().includes(query) || String(v).toLowerCase().includes(query)) {
              specMatch = true;
              break;
            }
          }
        }

        if (!nameMatch && !idMatch && !catMatch && !subMatch && !matMatch && !shapeMatch && !thickMatch && !specMatch) {
          return false;
        }
      }

      return true;
    });

    // Sort Logic (Handles per-piece and per-kg distinctly without incorrect equivalence)
    if (activeSort === 'price-asc') {
      filteredProducts.sort((a, b) => {
        // Group by unit first if different, then compare price
        if (a.priceUnit !== b.priceUnit) {
          return a.priceUnit.localeCompare(b.priceUnit);
        }
        return (a.referencePriceNum || 0) - (b.referencePriceNum || 0);
      });
    } else if (activeSort === 'price-desc') {
      filteredProducts.sort((a, b) => {
        if (a.priceUnit !== b.priceUnit) {
          return b.priceUnit.localeCompare(a.priceUnit);
        }
        return (b.referencePriceNum || 0) - (a.referencePriceNum || 0);
      });
    } else if (activeSort === 'name-asc') {
      filteredProducts.sort((a, b) => a.name.localeCompare(b.name));
    } else if (activeSort === 'name-desc') {
      filteredProducts.sort((a, b) => b.name.localeCompare(a.name));
    }

    currentPage = 1;
    renderCatalogue();
    renderPagination();
    updateResultCounts();
    updateActiveFilterBadges();
  }

  // Render Product Card
  function createProductCardHtml(product) {
    const blueprintUri = createBlueprintSvg(product);
    const waUrl = getWhatsAppUrl(product);
    const quoteUrl = getQuoteUrl(product);

    // Formatted key specs
    const material = product.material && product.material !== '-' ? product.material : 'Industrial Polymer / Steel';
    const thickness = product.thickness && product.thickness !== '-' ? product.thickness : null;
    const shape = product.shape && product.shape !== '-' ? product.shape : null;
    const moq = product.moq && product.moq !== '-' ? product.moq : 'Contact for MOQ';

    return `
      <article class="catalogue-card" data-id="${product.id}" id="${product.id}">
        <!-- Image Box with Blueprint Fallback -->
        <div class="catalogue-card-media" onclick="window.NextGenCatalogue.openModal('${product.id}')" role="button" tabindex="0" aria-label="View specifications for ${product.name}">
          <img 
            src="${product.image}" 
            alt="${product.name} - NextGen Engineering Works" 
            class="catalogue-card-img"
            loading="lazy"
            onerror="this.onerror=null; this.src='${blueprintUri}';"
          >
          <div class="catalogue-media-overlay">
            <span class="catalogue-overlay-btn">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
              Quick Specs
            </span>
          </div>
          <div class="catalogue-card-badges">
            <span class="catalogue-sku-badge">${product.id}</span>
          </div>
        </div>

        <!-- Card Body -->
        <div class="catalogue-card-body">
          <div class="catalogue-cat-row">
            <span class="catalogue-chip">${escapeHtml(product.subCategory || product.category)}</span>
            <span class="catalogue-unit-pill">Per ${escapeHtml(product.priceUnit)}</span>
          </div>

          <h3 class="catalogue-card-title" title="${escapeHtml(product.name)}">
            <a href="javascript:void(0)" onclick="window.NextGenCatalogue.openModal('${product.id}')">${escapeHtml(product.name)}</a>
          </h3>

          <!-- Price Display -->
          <div class="catalogue-price-container">
            <div class="catalogue-price-main">
              <span class="catalogue-price-amount">${escapeHtml(product.referencePrice)}</span>
              <span class="catalogue-price-ref-tag" title="Public baseline reference price. Contact NextGen for bulk contractor volume discounts.">Ref. Price</span>
            </div>
            <div class="catalogue-moq-text">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/></svg>
              MOQ: ${escapeHtml(moq)}
            </div>
          </div>

          <!-- Specs Snippet Table -->
          <div class="catalogue-specs-table">
            <div class="catalogue-spec-row">
              <span class="spec-label">Material</span>
              <span class="spec-val" title="${escapeHtml(material)}">${escapeHtml(material)}</span>
            </div>
            ${thickness ? `
            <div class="catalogue-spec-row">
              <span class="spec-label">Thickness</span>
              <span class="spec-val">${escapeHtml(thickness)}</span>
            </div>` : ''}
            ${shape ? `
            <div class="catalogue-spec-row">
              <span class="spec-label">Shape/Pattern</span>
              <span class="spec-val">${escapeHtml(shape)}</span>
            </div>` : ''}
          </div>

          <!-- 3 Working Action Buttons -->
          <div class="catalogue-card-actions">
            <button type="button" class="cat-btn cat-btn-details" onclick="window.NextGenCatalogue.openModal('${product.id}')" title="View Full Technical Specifications">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
              View Details
            </button>
            <a href="${quoteUrl}" class="cat-btn cat-btn-quote" title="Request Official Quote">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
              Get Quote
            </a>
            <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="cat-btn cat-btn-wa" title="Instant Inquiry via WhatsApp">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17.472 14.382c-.301-.15-1.78-.878-2.056-.979-.275-.1-.476-.15-.677.15-.2.301-.777.979-.953 1.18-.175.201-.351.226-.652.075-.301-.15-1.271-.469-2.42-1.494-.894-.798-1.498-1.784-1.674-2.085-.175-.301-.019-.464.132-.614.136-.135.301-.351.452-.527.15-.175.201-.301.301-.502.1-.201.05-.376-.025-.526-.075-.15-.677-1.632-.928-2.234-.244-.587-.492-.507-.677-.516-.175-.008-.376-.01-.577-.01-.201 0-.527.075-.803.376s-1.054 1.029-1.054 2.509 1.079 2.91 1.229 3.111c.15.201 2.122 3.24 5.141 4.544.718.31 1.279.496 1.716.635.721.23 1.378.197 1.897.12.578-.087 1.78-.727 2.03-1.43.25-.702.25-1.304.175-1.43-.075-.126-.276-.201-.577-.351z"/>
                <path d="M12.004 2C6.484 2 2 6.484 2 12.004c0 1.95.564 3.771 1.541 5.313L2 22l4.828-1.509A9.957 9.957 0 0 0 12.004 22C17.524 22 22 17.524 22 12.004 22 6.484 17.524 2 12.004 2zm0 18.274c-1.644 0-3.167-.478-4.457-1.303l-.32-.206-2.862.894.908-2.778-.225-.339A8.253 8.253 0 0 1 3.731 12.004c0-4.562 3.711-8.273 8.273-8.273 4.562 0 8.273 3.711 8.273 8.273 0 4.562-3.711 8.274-8.273 8.274z"/>
              </svg>
              WhatsApp
            </a>
          </div>
        </div>
      </article>
    `;
  }

  // Render the Grid
  function renderCatalogue() {
    const gridEl = document.getElementById('products-catalogue-grid');
    if (!gridEl) return;

    if (filteredProducts.length === 0) {
      gridEl.innerHTML = `
        <div class="catalogue-empty-state">
          <div class="empty-icon-box">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
          </div>
          <h3>No matching products found</h3>
          <p>We couldn't find any industrial products matching your current filters or search query.</p>
          <button type="button" class="btn-primary" onclick="window.NextGenCatalogue.resetAllFilters()">Reset All Filters</button>
        </div>
      `;
      return;
    }

    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const endIndex = Math.min(startIndex + ITEMS_PER_PAGE, filteredProducts.length);
    const paginatedProducts = filteredProducts.slice(startIndex, endIndex);

    gridEl.innerHTML = paginatedProducts.map(createProductCardHtml).join('');
  }

  // Render Pagination
  function renderPagination() {
    const paginationEl = document.getElementById('catalogue-pagination');
    if (!paginationEl) return;

    const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE);

    if (totalPages <= 1) {
      paginationEl.innerHTML = '';
      paginationEl.style.display = 'none';
      return;
    }

    paginationEl.style.display = 'flex';

    let pagesHtml = '';

    // Prev Button
    pagesHtml += `
      <button class="pagination-btn ${currentPage === 1 ? 'disabled' : ''}" 
              ${currentPage === 1 ? 'disabled' : ''} 
              onclick="window.NextGenCatalogue.goToPage(${currentPage - 1})"
              aria-label="Previous Page">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"></polyline></svg>
        Prev
      </button>
    `;

    // Page Numbers (with smart truncation)
    for (let i = 1; i <= totalPages; i++) {
      if (
        i === 1 ||
        i === totalPages ||
        (i >= currentPage - 2 && i <= currentPage + 2)
      ) {
        pagesHtml += `
          <button class="pagination-btn pagination-num ${i === currentPage ? 'active' : ''}" 
                  onclick="window.NextGenCatalogue.goToPage(${i})">
            ${i}
          </button>
        `;
      } else if (i === currentPage - 3 || i === currentPage + 3) {
        pagesHtml += `<span class="pagination-ellipsis">...</span>`;
      }
    }

    // Next Button
    pagesHtml += `
      <button class="pagination-btn ${currentPage === totalPages ? 'disabled' : ''}" 
              ${currentPage === totalPages ? 'disabled' : ''} 
              onclick="window.NextGenCatalogue.goToPage(${currentPage + 1})"
              aria-label="Next Page">
        Next
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"></polyline></svg>
      </button>
    `;

    paginationEl.innerHTML = pagesHtml;
  }

  // Update Dynamic Counts
  function updateResultCounts() {
    const totalEl = document.getElementById('catalogue-total-count');
    const showingEl = document.getElementById('catalogue-showing-text');

    const total = filteredProducts.length;
    const startIndex = total > 0 ? (currentPage - 1) * ITEMS_PER_PAGE + 1 : 0;
    const endIndex = Math.min(currentPage * ITEMS_PER_PAGE, total);

    if (totalEl) {
      totalEl.textContent = `${total} Products`;
    }

    if (showingEl) {
      if (searchQuery) {
        showingEl.innerHTML = `Showing <strong>${startIndex}–${endIndex}</strong> of <strong>${total}</strong> results for &ldquo;${escapeHtml(searchQuery)}&rdquo;`;
      } else {
        showingEl.innerHTML = `Showing <strong>${startIndex}–${endIndex}</strong> of <strong>${total}</strong> Products`;
      }
    }
  }

  // Update Active Filter Badges
  function updateActiveFilterBadges() {
    const barEl = document.getElementById('catalogue-active-filters-bar');
    if (!barEl) return;

    const badges = [];

    if (activeCategory !== 'all') {
      badges.push(`
        <span class="active-filter-pill">
          Category: ${escapeHtml(activeCategory)}
          <button type="button" onclick="window.NextGenCatalogue.setCategory('all')" aria-label="Remove category filter">✕</button>
        </span>
      `);
    }

    if (activeSubCategory !== 'all') {
      badges.push(`
        <span class="active-filter-pill">
          Subcategory: ${escapeHtml(activeSubCategory)}
          <button type="button" onclick="window.NextGenCatalogue.setSubCategory('all')" aria-label="Remove subcategory filter">✕</button>
        </span>
      `);
    }

    if (activeUnit !== 'all') {
      badges.push(`
        <span class="active-filter-pill">
          Unit: Per ${escapeHtml(activeUnit)}
          <button type="button" onclick="window.NextGenCatalogue.setUnit('all')" aria-label="Remove unit filter">✕</button>
        </span>
      `);
    }

    if (searchQuery) {
      badges.push(`
        <span class="active-filter-pill">
          Search: "${escapeHtml(searchQuery)}"
          <button type="button" onclick="window.NextGenCatalogue.clearSearch()" aria-label="Clear search">✕</button>
        </span>
      `);
    }

    if (badges.length > 0) {
      barEl.style.display = 'flex';
      barEl.innerHTML = `
        <div class="active-filters-label">Active Filters:</div>
        <div class="active-filters-list">${badges.join('')}</div>
        <button type="button" class="btn-clear-all" onclick="window.NextGenCatalogue.resetAllFilters()">Reset All</button>
      `;
    } else {
      barEl.style.display = 'none';
      barEl.innerHTML = '';
    }
  }

  // Populate Categories & Subcategories
  function populateCategoryTabs() {
    const tabsContainer = document.getElementById('catalogue-category-tabs');
    if (!tabsContainer) return;

    // Count totals per category
    const counts = { all: allProducts.length };
    allProducts.forEach((p) => {
      counts[p.category] = (counts[p.category] || 0) + 1;
    });

    const categoryKeys = [
      { id: 'all', label: 'All Products' },
      { id: 'Paver Moulds', label: 'Paver Moulds' },
      { id: 'Kerb & Drain Moulds', label: 'Kerb & Drain Moulds' },
      { id: 'Tile Moulds', label: 'Tile Moulds' },
      { id: 'Brick & Construction Moulds', label: 'Construction Moulds' },
      { id: 'Machinery & Equipment', label: 'Machinery & Equipment' },
      { id: 'Raw Materials & Specialty', label: 'Raw Materials & Specialty' }
    ];

    tabsContainer.innerHTML = categoryKeys
      .map(
        (cat) => `
        <button 
          class="cat-filter-tab ${activeCategory === cat.id ? 'active' : ''}" 
          data-category="${cat.id}"
          onclick="window.NextGenCatalogue.setCategory('${cat.id}')"
        >
          <span>${cat.label}</span>
          <span class="cat-tab-badge">${counts[cat.id] || 0}</span>
        </button>
      `
      )
      .join('');
  }

  // Populate Subcategory Filter Dropdown / Pills
  function populateSubcategoryFilter() {
    const subSelect = document.getElementById('catalogue-subcategory-select');
    if (!subSelect) return;

    // Filter relevant products based on activeCategory
    const relevant = activeCategory === 'all'
      ? allProducts
      : allProducts.filter((p) => p.category === activeCategory);

    const subCounts = {};
    relevant.forEach((p) => {
      if (p.subCategory) {
        subCounts[p.subCategory] = (subCounts[p.subCategory] || 0) + 1;
      }
    });

    const sortedSubs = Object.keys(subCounts).sort();

    let optionsHtml = `<option value="all">All Subcategories (${relevant.length})</option>`;
    sortedSubs.forEach((sub) => {
      const selected = activeSubCategory === sub ? 'selected' : '';
      optionsHtml += `<option value="${escapeHtml(sub)}" ${selected}>${escapeHtml(sub)} (${subCounts[sub]})</option>`;
    });

    subSelect.innerHTML = optionsHtml;
  }

  // Product Details Modal
  function openModal(productId) {
    const product = allProducts.find((p) => p.id === productId);
    if (!product) return;

    const modal = document.getElementById('product-detail-modal');
    if (!modal) return;

    const blueprintUri = createBlueprintSvg(product);
    const waUrl = getWhatsAppUrl(product);
    const quoteUrl = getQuoteUrl(product);

    // Modal Content Population
    document.getElementById('modal-product-name').textContent = product.name;
    document.getElementById('modal-product-sku').textContent = product.id;
    document.getElementById('modal-product-category').textContent = `${product.category} • ${product.subCategory}`;
    document.getElementById('modal-product-price').textContent = product.referencePrice;
    document.getElementById('modal-product-unit').textContent = `/ ${product.priceUnit}`;
    document.getElementById('modal-product-moq').textContent = product.moq || '100 Pieces';

    // Image Setup
    const imgEl = document.getElementById('modal-product-img');
    imgEl.src = product.image;
    imgEl.onerror = function () {
      this.onerror = null;
      this.src = blueprintUri;
    };

    // Render Specifications Table
    const specsTableEl = document.getElementById('modal-specs-table');
    let specRows = [];

    // Core Specs
    if (product.material && product.material !== '-') {
      specRows.push(`<tr><th>Material</th><td>${escapeHtml(product.material)}</td></tr>`);
    }
    if (product.thickness && product.thickness !== '-') {
      specRows.push(`<tr><th>Thickness</th><td>${escapeHtml(product.thickness)}</td></tr>`);
    }
    if (product.dimensions && product.dimensions !== '-') {
      specRows.push(`<tr><th>Dimensions</th><td>${escapeHtml(product.dimensions)}</td></tr>`);
    }
    if (product.shape && product.shape !== '-') {
      specRows.push(`<tr><th>Shape / Pattern</th><td>${escapeHtml(product.shape)}</td></tr>`);
    }
    if (product.moq && product.moq !== '-') {
      specRows.push(`<tr><th>Minimum Order Qty</th><td>${escapeHtml(product.moq)}</td></tr>`);
    }
    if (product.mouldLife && product.mouldLife !== '-') {
      specRows.push(`<tr><th>Mould Durability</th><td>${escapeHtml(product.mouldLife)}</td></tr>`);
    }

    // Additional specific attributes from extracted reference data
    if (product.specs) {
      for (const [key, val] of Object.entries(product.specs)) {
        if (
          !['Material', 'Thickness', 'Dimensions', 'Shape', 'Design/Pattern', 'Minimum Order Quantity'].includes(key) &&
          val &&
          val !== '-' &&
          val !== 'N/A'
        ) {
          specRows.push(`<tr><th>${escapeHtml(key)}</th><td>${escapeHtml(String(val))}</td></tr>`);
        }
      }
    }

    specsTableEl.innerHTML = `
      <table class="specs-data-table">
        <tbody>
          ${specRows.join('')}
        </tbody>
      </table>
    `;

    // Action links
    const modalWaBtn = document.getElementById('modal-wa-btn');
    if (modalWaBtn) modalWaBtn.href = waUrl;

    const modalQuoteBtn = document.getElementById('modal-quote-btn');
    if (modalQuoteBtn) modalQuoteBtn.href = quoteUrl;

    // Show Modal
    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    const modal = document.getElementById('product-detail-modal');
    if (!modal) return;
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  // Utilities
  function escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // Initialize
  function initCatalogue() {
    if (!window.NEXTGEN_PRODUCTS || !Array.isArray(window.NEXTGEN_PRODUCTS)) {
      console.warn('NextGen Catalogue: NEXTGEN_PRODUCTS dataset not loaded.');
      return;
    }

    allProducts = window.NEXTGEN_PRODUCTS;
    filteredProducts = [...allProducts];

    // Check URL parameters for direct category or search links
    const urlParams = new URLSearchParams(window.location.search);
    const catParam = urlParams.get('category');
    const searchParam = urlParams.get('search');
    const idParam = urlParams.get('id') || window.location.hash.replace('#', '');

    if (catParam) {
      const match = allProducts.find(
        (p) => p.category.toLowerCase().replace(/[^a-z0-9]/g, '-') === catParam.toLowerCase() || p.category.toLowerCase() === catParam.toLowerCase()
      );
      if (match) activeCategory = match.category;
    }

    if (searchParam) {
      searchQuery = searchParam;
      const searchInput = document.getElementById('catalogue-search-input');
      if (searchInput) searchInput.value = searchParam;
    }

    // Populate Initial Elements
    populateCategoryTabs();
    populateSubcategoryFilter();
    applyFilters();

    // Direct modal deep-link
    if (idParam && idParam.startsWith('NXG-')) {
      setTimeout(() => openModal(idParam), 300);
    }

    // Event Bindings
    setupEventListeners();
  }

  function setupEventListeners() {
    // Search Input
    const searchInput = document.getElementById('catalogue-search-input');
    const clearSearchBtn = document.getElementById('catalogue-search-clear');

    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value;
        if (clearSearchBtn) {
          clearSearchBtn.style.display = searchQuery ? 'block' : 'none';
        }
        applyFilters();
      });
    }

    if (clearSearchBtn) {
      clearSearchBtn.addEventListener('click', () => {
        if (searchInput) searchInput.value = '';
        searchQuery = '';
        clearSearchBtn.style.display = 'none';
        applyFilters();
      });
    }

    // Subcategory Select
    const subSelect = document.getElementById('catalogue-subcategory-select');
    if (subSelect) {
      subSelect.addEventListener('change', (e) => {
        activeSubCategory = e.target.value;
        applyFilters();
      });
    }

    // Unit Filter Pills
    const unitPills = document.querySelectorAll('.unit-filter-pill');
    unitPills.forEach((pill) => {
      pill.addEventListener('click', () => {
        unitPills.forEach((p) => p.classList.remove('active'));
        pill.classList.add('active');
        activeUnit = pill.getAttribute('data-unit') || 'all';
        applyFilters();
      });
    });

    // Sort Select
    const sortSelect = document.getElementById('catalogue-sort-select');
    if (sortSelect) {
      sortSelect.addEventListener('change', (e) => {
        activeSort = e.target.value;
        applyFilters();
      });
    }

    // Modal Events
    const modal = document.getElementById('product-detail-modal');
    if (modal) {
      const closeBtn = modal.querySelector('.modal-close-btn');
      if (closeBtn) closeBtn.addEventListener('click', closeModal);

      modal.addEventListener('click', (e) => {
        if (e.target === modal || e.target.classList.contains('modal-backdrop')) {
          closeModal();
        }
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('active')) {
          closeModal();
        }
      });
    }
  }

  // Public Interface for Inline Handlers
  window.NextGenCatalogue = {
    setCategory: function (catId) {
      activeCategory = catId;
      activeSubCategory = 'all'; // reset subcategory on category change
      populateCategoryTabs();
      populateSubcategoryFilter();
      applyFilters();
    },
    setSubCategory: function (subId) {
      activeSubCategory = subId;
      const subSelect = document.getElementById('catalogue-subcategory-select');
      if (subSelect) subSelect.value = subId;
      applyFilters();
    },
    setUnit: function (unit) {
      activeUnit = unit;
      const unitPills = document.querySelectorAll('.unit-filter-pill');
      unitPills.forEach((p) => {
        if (p.getAttribute('data-unit') === unit) {
          p.classList.add('active');
        } else {
          p.classList.remove('active');
        }
      });
      applyFilters();
    },
    clearSearch: function () {
      const searchInput = document.getElementById('catalogue-search-input');
      const clearSearchBtn = document.getElementById('catalogue-search-clear');
      if (searchInput) searchInput.value = '';
      if (clearSearchBtn) clearSearchBtn.style.display = 'none';
      searchQuery = '';
      applyFilters();
    },
    resetAllFilters: function () {
      activeCategory = 'all';
      activeSubCategory = 'all';
      activeUnit = 'all';
      activeSort = 'default';
      searchQuery = '';

      const searchInput = document.getElementById('catalogue-search-input');
      const clearSearchBtn = document.getElementById('catalogue-search-clear');
      const sortSelect = document.getElementById('catalogue-sort-select');
      const subSelect = document.getElementById('catalogue-subcategory-select');
      const unitPills = document.querySelectorAll('.unit-filter-pill');

      if (searchInput) searchInput.value = '';
      if (clearSearchBtn) clearSearchBtn.style.display = 'none';
      if (sortSelect) sortSelect.value = 'default';
      if (subSelect) subSelect.value = 'all';

      unitPills.forEach((p) => {
        if (p.getAttribute('data-unit') === 'all') p.classList.add('active');
        else p.classList.remove('active');
      });

      populateCategoryTabs();
      populateSubcategoryFilter();
      applyFilters();
    },
    goToPage: function (page) {
      currentPage = page;
      renderCatalogue();
      renderPagination();
      updateResultCounts();

      // Smooth scroll back to catalogue top
      const target = document.getElementById('catalogue-main-container');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    },
    openModal: openModal,
    closeModal: closeModal
  };

  // Run on DOM Ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCatalogue);
  } else {
    initCatalogue();
  }
})();

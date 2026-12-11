/* Photo collage column balance -- appearance/layout only (2026-12-11).
   CSS multicol filled columns sequentially, so one column could end far
   above the other (large blank corner). This moves the EXISTING photo
   nodes (never clones, so click handlers and data-photo-idx stay intact)
   into equal columns, each photo going to the currently shortest column
   by its natural aspect ratio. No data, app function or lightbox change.
   If this script ever fails to load, the CSS multicol fallback remains. */
(function () {
  "use strict";

  var GAP_RATIO = 0.06;      // frame + gap, roughly, relative to column width
  var UNKNOWN_RATIO = 0.75;  // lazy image not loaded yet; refined on load

  /* Pure greedy assignment: ratios = height/width per item. Tallest first
     into the shortest column (in-order greedy left visibly uneven ends),
     then each column is shown in original photo order. Returns an array
     of columns, each a list of item indices. */
  function assignColumns(ratios, columnCount) {
    var n = Math.max(1, Math.min(columnCount || 1, ratios.length || 1));
    var columns = [], heights = [], c, shortest;
    var ratio = function (i) { return ratios[i] > 0 ? ratios[i] : UNKNOWN_RATIO; };
    for (c = 0; c < n; c++) { columns.push([]); heights.push(0); }
    ratios.map(function (_, i) { return i; })
      .sort(function (a, b) { return ratio(b) - ratio(a) || a - b; })
      .forEach(function (i) {
        shortest = 0;
        for (c = 1; c < n; c++) if (heights[c] < heights[shortest] - 1e-9) shortest = c;
        columns[shortest].push(i);
        heights[shortest] += ratio(i) + GAP_RATIO;
      });
    /* Greedy alone can still leave an uneven end; a few best move/swap
       passes (collages are small) get the column ends close together. */
    var heightOf = function (column) {
      return column.reduce(function (s, i) { return s + ratio(i) + GAP_RATIO; }, 0);
    };
    var rangeOf = function (cols) {
      var hs = cols.map(heightOf);
      return Math.max.apply(null, hs) - Math.min.apply(null, hs);
    };
    for (var pass = 0; pass < 40 && n > 1; pass++) {
      var best = null, bestRange = rangeOf(columns) - 1e-9;
      var consider = function (cols) {
        if (cols.some(function (col) { return col.length === 0; })) return;
        var r = rangeOf(cols);
        if (r < bestRange) { bestRange = r; best = cols; }
      };
      columns.forEach(function (column, from) {
        column.forEach(function (item, at) {
          columns.forEach(function (other, to) {
            if (to === from) return;
            var moved = columns.map(function (col) { return col.slice(); });
            moved[from].splice(at, 1); moved[to].push(item);
            consider(moved);
            other.forEach(function (otherItem, otherAt) {
              var swapped = columns.map(function (col) { return col.slice(); });
              swapped[from][at] = otherItem; swapped[to][otherAt] = item;
              consider(swapped);
            });
          });
        });
      });
      if (!best) break;
      columns = best;
    }
    columns.forEach(function (column) { column.sort(function (a, b) { return a - b; }); });
    return columns;
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { assignColumns: assignColumns };
  }
  if (typeof document === "undefined") return;

  var CONTAINER_SEL = ".photo-collage:not(.collage-count-1), .modal-photos-gallery-grid";
  var ITEM_SEL = ".photo-collage-item, .act-photo-item";
  var pending = new Set();
  var timer = null;

  function columnCountFor(container) {
    if (window.innerWidth <= 768) return 2;
    if (container.classList.contains("modal-photos-gallery-grid")) return 3;
    return (container.classList.contains("collage-count-4") ||
            container.classList.contains("collage-count-many")) ? 3 : 2;
  }

  function itemsOf(container) {
    var items = Array.prototype.slice.call(container.querySelectorAll(ITEM_SEL));
    items.forEach(function (item, i) {
      if (item.dataset.cdcCollageOrder === undefined) item.dataset.cdcCollageOrder = String(i);
    });
    return items.sort(function (a, b) {
      return Number(a.dataset.cdcCollageOrder) - Number(b.dataset.cdcCollageOrder);
    });
  }

  function ratioOf(item) {
    var img = item.querySelector("img");
    if (img && img.naturalWidth > 0 && img.naturalHeight > 0) {
      return img.naturalHeight / img.naturalWidth;
    }
    return UNKNOWN_RATIO;
  }

  function watchImages(container, items) {
    items.forEach(function (item) {
      var img = item.querySelector("img");
      if (!img || img.dataset.cdcCollageWatched) return;
      img.dataset.cdcCollageWatched = "1";
      /* Not {once:true}: the inline onerror fallback swaps src, and the
         replacement image's load should refine the balance too. */
      img.addEventListener("load", function () { schedule(container); });
      img.addEventListener("error", function () { schedule(container); });
    });
  }

  function balance(container) {
    if (!container.isConnected) return;
    var items = itemsOf(container);
    if (items.length < 2) {                     // single photo untouched
      container.classList.remove("cdc-collage-balanced");
      delete container.dataset.cdcCollageSignature;
      return;
    }
    watchImages(container, items);
    var columns = assignColumns(items.map(ratioOf), columnCountFor(container));
    var signature = columns.map(function (c) { return c.join(","); }).join("|");
    /* Idempotent, but only if these very items are still in column wrappers:
       the modal container is reused with fresh items on every open. */
    var alreadyWrapped = items.every(function (item) {
      return item.parentElement && item.parentElement.classList.contains("cdc-collage-column");
    });
    if (container.dataset.cdcCollageSignature === signature && alreadyWrapped &&
        container.classList.contains("cdc-collage-balanced")) return;
    container.dataset.cdcCollageSignature = signature;

    var columnEls = columns.map(function () {
      var el = document.createElement("div");
      el.className = "cdc-collage-column";
      return el;
    });
    columns.forEach(function (indices, c) {
      indices.forEach(function (i) { columnEls[c].appendChild(items[i]); }); // move, not clone
    });
    /* Drop any previous (now empty) column wrappers, keep nothing else:
       these containers hold only photo items. */
    Array.prototype.slice.call(container.children).forEach(function (child) {
      if (child.classList.contains("cdc-collage-column")) child.remove();
    });
    columnEls.forEach(function (el) { container.appendChild(el); });
    container.classList.add("cdc-collage-balanced");
  }

  function schedule(container) {
    if (container) pending.add(container);
    if (timer) return;
    /* Short debounce: a collage's lazy photos usually arrive together,
       so this settles in one move instead of jumping per photo. */
    timer = setTimeout(function () {
      timer = null;
      var batch = Array.from(pending);
      pending.clear();
      batch.forEach(balance);
    }, 120);
  }

  function collect(node) {
    if (!node || node.nodeType !== 1) return;
    if (node.matches && node.matches(CONTAINER_SEL)) schedule(node);
    if (node.querySelectorAll) {
      node.querySelectorAll(CONTAINER_SEL).forEach(schedule);
    }
    var host = node.closest && node.closest(CONTAINER_SEL);
    if (host) schedule(host);
  }

  function scanAll() {
    document.querySelectorAll(CONTAINER_SEL).forEach(schedule);
  }

  function init() {
    scanAll();
    /* Dynamically rendered tabs/cards and the modal photo list. Our own
       moves re-trigger this once, then the signature check makes the
       follow-up a no-op, so there is no observer loop. */
    new MutationObserver(function (mutations) {
      mutations.forEach(function (m) {
        m.addedNodes.forEach(collect);
      });
    }).observe(document.body, { childList: true, subtree: true });

    var wasPhone = window.innerWidth <= 768;
    var resizeTimer = null;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        var isPhone = window.innerWidth <= 768;
        if (isPhone !== wasPhone) { wasPhone = isPhone; scanAll(); }
      }, 180);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

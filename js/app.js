/*
  Image, PDF, Excel Converter - app logic
  (c) 2026 Tanvir. All rights reserved.

  Readable development version for testing in VS Code.
  Everything runs locally in the browser; files are not uploaded.
  PDF / Excel / ZIP / QR / Word features load open-source libraries
  (PDF-Lib, PDF.js, SheetJS, JSZip, Mammoth, QRCode.js) from cdnjs
  on demand, so those tools need an internet connection.

  Note: variable names are short because this file was formatted from
  the minified production build. The structure and indentation are
  clean, but renaming variables was intentionally not done, so the
  logic stays exactly the same as the working version.
*/
(function () {
  var a = function (e) {
      return document.getElementById(e);
    },
    C = function (e, t) {
      return Array.prototype.slice.call((t || document).querySelectorAll(e));
    };
  function E(e) {
    return String(e == null ? "" : e).replace(/[&<>"']/g, function (t) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[t];
    });
  }
  function R(e) {
    if (e < 1024) return e + " B";
    if (e < 1048576) return (e / 1024).toFixed(1) + " KB";
    return (e / 1048576).toFixed(2) + " MB";
  }
  function P(e) {
    return String(e || "file").replace(/\.[^.]+$/, "") || "file";
  }
  var Q = { url: null, blob: null, name: "", file: null };
  function Le() {
    var e = a("saveOverlay");
    (e.classList.remove("show"), (e.hidden = !0));
  }
  function it(e, t, n) {
    Q = { url: n, blob: e, name: t, file: null };
    try {
      Q.file = new File([e], t, { type: e.type || "application/octet-stream" });
    } catch (f) {}
    a("saveName").textContent = t + " · " + R(e.size);
    var i = a("saveDownload");
    ((i.href = n), i.setAttribute("download", t), (a("saveOpen").href = n));
    var r = (e.type || "").indexOf("image/") === 0,
      o = a("savePreview");
    if ((o.classList.toggle("hidden", !r), r)) o.src = n;
    else o.removeAttribute("src");
    var s = a("saveShare"),
      l = !!(
        Q.file &&
        navigator.share &&
        navigator.canShare &&
        navigator.canShare({ files: [Q.file] })
      );
    (s.classList.toggle("hidden", !l),
      (a("saveHint").textContent = r
        ? l
          ? "If Download does nothing in this app, tap Save / Share and choose Save Image — or long-press the picture above and choose Save Image / Download image."
          : "If Download does nothing in this app, long-press the picture above and choose Save Image / Download image, or open it full size and save from there."
        : l
          ? "If Download does nothing in this app, tap Save / Share and choose Save to Files (or your file manager)."
          : "If Download does nothing in this app, open the file full size and save it from there."));
    var u = a("saveOverlay");
    ((u.hidden = !1), u.classList.add("show"));
    try {
      (l ? s : i).focus({ preventScroll: !0 });
    } catch (f) {}
  }
  function T(e, t) {
    if (!e) return;
    var n = URL.createObjectURL(e);
    (setTimeout(function () {
      URL.revokeObjectURL(n);
    }, 600000),
      it(e, t, n));
  }
  (a("saveClose").addEventListener("click", Le),
    a("saveOverlay").addEventListener("click", function (e) {
      if (e.target === this) Le();
    }),
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && a("saveOverlay").classList.contains("show")) Le();
    }),
    a("saveShare").addEventListener("click", function () {
      if (!Q.file || !navigator.share) return;
      navigator.share({ files: [Q.file], title: Q.name }).catch(function (e) {
        if (e && e.name !== "AbortError")
          a("saveHint").textContent =
            "Sharing was blocked here — use Download file, Open full size, or long-press the picture to save it.";
      });
    }));
  function c(e, t, n) {
    var i = a(e);
    ((i.textContent = t), (i.className = "status show " + (n || "ok")));
  }
  function B(e) {
    var t = a(e);
    ((t.textContent = ""), (t.className = "status"));
  }
  function X(e, t) {
    if (!e) {
      c(t, "Nothing to copy yet.", "info");
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText)
      navigator.clipboard.writeText(e).then(
        function () {
          c(t, "Copied to clipboard.");
        },
        function () {
          Ae(e, t);
        },
      );
    else Ae(e, t);
  }
  function Ae(e, t) {
    var n = document.createElement("textarea");
    ((n.value = e), document.body.appendChild(n), n.select());
    try {
      (document.execCommand("copy"), c(t, "Copied to clipboard."));
    } catch (i) {
      c(t, "Copy failed — select the text manually.", "err");
    }
    n.remove();
  }
  var at = {
      pdflib: "https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js",
      pdfjs: "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js",
      xlsx: "https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js",
      jszip: "https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js",
      qr: "https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js",
      mammoth: "https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js",
    },
    se = {};
  function j(e) {
    if (se[e]) return se[e];
    return (
      (se[e] = new Promise(function (t, n) {
        var i = document.createElement("script");
        ((i.src = at[e]),
          (i.onload = function () {
            t();
          }),
          (i.onerror = function () {
            (delete se[e],
              n(Error("Could not load a required library. Check your connection and try again.")));
          }),
          document.head.appendChild(i));
      })),
      se[e]
    );
  }
  function le(e, t, n) {
    return j("jszip")
      .then(function () {
        var i = new JSZip();
        return (
          e.forEach(function (r) {
            i.file(r.name, r.blob);
          }),
          i.generateAsync({ type: "blob" })
        );
      })
      .then(function (i) {
        if ((T(i, t), n)) c(n, "Ready to save: " + t + " (" + e.length + " files).");
      });
  }
  var ue = "panel-image";
  (C(".toolbtn").forEach(function (e) {
    e.addEventListener("click", function () {
      (C(".toolbtn").forEach(function (t) {
        t.setAttribute("aria-selected", "false");
      }),
        e.setAttribute("aria-selected", "true"),
        (ue = e.getAttribute("data-target")),
        C(".panel").forEach(function (t) {
          t.classList.toggle("active", t.id === ue);
        }),
        window.scrollTo({ top: 0, behavior: "smooth" }));
    });
  }),
    a("toolSearch").addEventListener("input", function () {
      var e = this.value.trim().toLowerCase();
      C(".toolbtn").forEach(function (t) {
        var n = (t.textContent + " " + (t.getAttribute("data-keys") || "")).toLowerCase();
        t.classList.toggle("hidden", !!e && n.indexOf(e) === -1);
      });
    }));
  function K(e, t, n, i) {
    var r = a(e),
      o = a(t);
    (a(n).addEventListener("click", function (s) {
      (s.stopPropagation(), o.click());
    }),
      r.addEventListener("click", function (s) {
        if (s.target.closest("button")) return;
        o.click();
      }),
      o.addEventListener("change", function () {
        (i(Array.prototype.slice.call(o.files)), (o.value = ""));
      }),
      ["dragenter", "dragover"].forEach(function (s) {
        r.addEventListener(s, function (l) {
          (l.preventDefault(), r.classList.add("over"));
        });
      }),
      ["dragleave", "drop"].forEach(function (s) {
        r.addEventListener(s, function (l) {
          (l.preventDefault(), r.classList.remove("over"));
        });
      }),
      r.addEventListener("drop", function (s) {
        i(Array.prototype.slice.call(s.dataTransfer.files));
      }));
  }
  var A = [],
    I = [];
  function me() {
    var e = a("imgList");
    if (!A.length) {
      e.innerHTML = '<div class="empty">No images yet. Add some above to get started.</div>';
      return;
    }
    ((e.innerHTML = A.map(function (t, n) {
      return (
        '<div class="fileitem"><img class="thumb" src="' +
        t.url +
        '" alt=""><div class="meta"><div class="name">' +
        E(t.file.name) +
        '</div><div class="sub">' +
        (t.w ? t.w + " × " + t.h + " px" + lt(t.w, t.h) + " · " : "") +
        R(t.file.size) +
        '</div></div><button class="iconbtn" data-remove-img="' +
        n +
        '" aria-label="Remove ' +
        E(t.file.name) +
        '">×</button></div>'
      );
    }).join("")),
      C("[data-remove-img]", e).forEach(function (t) {
        t.addEventListener("click", function () {
          var n = A.splice(+t.getAttribute("data-remove-img"), 1)[0];
          (URL.revokeObjectURL(n.url), _());
        });
      }));
  }
  function ce(e, t, n, i) {
    var r = e.filter(function (o) {
      return o.type.indexOf("image/") === 0;
    });
    if (!r.length) {
      c(i, "Those files don't look like images.", "err");
      return;
    }
    if (
      (r.forEach(function (o) {
        var s = { file: o, url: URL.createObjectURL(o), w: 0, h: 0 };
        t.push(s);
        var l = new Image();
        ((l.onload = function () {
          ((s.w = l.naturalWidth), (s.h = l.naturalHeight), n());
        }),
          (l.src = s.url));
      }),
      n(),
      B(i),
      t === A)
    )
      _();
  }
  (K("imgDrop", "imgInput", "imgPick", function (e) {
    ce(e, A, me, "imgStatus");
  }),
    a("imgQuality").addEventListener("input", function () {
      a("imgQualityVal").textContent = this.value + "%";
    }),
    a("imgClear").addEventListener("click", function () {
      (A.forEach(function (e) {
        URL.revokeObjectURL(e.url);
      }),
        (A = []),
        (I = []),
        (a("imgResults").innerHTML = ""),
        (a("imgZip").disabled = !0),
        _(),
        B("imgStatus"));
    }),
    a("imgSample").addEventListener("click", function () {
      var e = document.createElement("canvas");
      ((e.width = 1200), (e.height = 800));
      var t = e.getContext("2d"),
        n = t.createLinearGradient(0, 0, 1200, 800);
      (n.addColorStop(0, "#0d7a55"),
        n.addColorStop(1, "#f2b04a"),
        (t.fillStyle = n),
        t.fillRect(0, 0, 1200, 800),
        (t.fillStyle = "rgba(255,255,255,.85)"),
        t.beginPath(),
        t.arc(920, 210, 130, 0, 7),
        t.fill(),
        (t.fillStyle = "#123"),
        (t.font = "bold 64px sans-serif"),
        t.fillText("Sample photo", 70, 680),
        e.toBlob(function (i) {
          ce([new File([i], "sample-photo.png", { type: "image/png" })], A, me, "imgStatus");
        }, "image/png"));
    }));
  function Oe(e) {
    if (window.createImageBitmap)
      return createImageBitmap(e).catch(function () {
        return Be(e);
      });
    return Be(e);
  }
  function Be(e) {
    return new Promise(function (t, n) {
      var i = new Image(),
        r = URL.createObjectURL(e);
      ((i.onload = function () {
        t(i);
      }),
        (i.onerror = function () {
          n(Error("Could not read " + e.name));
        }),
        (i.src = r));
    });
  }
  function Z(e, t, n) {
    return new Promise(function (i, r) {
      e.toBlob(
        function (o) {
          o ? i(o) : r(Error("This browser can't create that format."));
        },
        t,
        n,
      );
    });
  }
  function rt(e, t, n) {
    return e.arrayBuffer().then(function (i) {
      var r = new ArrayBuffer(22 + i.byteLength),
        o = new DataView(r),
        s = new Uint8Array(r);
      return (
        o.setUint16(0, 0, !0),
        o.setUint16(2, 1, !0),
        o.setUint16(4, 1, !0),
        (s[6] = t >= 256 ? 0 : t),
        (s[7] = n >= 256 ? 0 : n),
        (s[8] = 0),
        (s[9] = 0),
        o.setUint16(10, 1, !0),
        o.setUint16(12, 32, !0),
        o.setUint32(14, i.byteLength, !0),
        o.setUint32(18, 22, !0),
        s.set(new Uint8Array(i), 22),
        new Blob([r], { type: "image/x-icon" })
      );
    });
  }
  function Ue(e, t, n) {
    if (t === "cm") return (e / 2.54) * n;
    if (t === "inch") return e * n;
    if (t === "mm") return (e / 25.4) * n;
    return e;
  }
  function ot(e, t, n) {
    if (t === "cm") return (e * 2.54) / n;
    if (t === "inch") return e / n;
    if (t === "mm") return (e * 25.4) / n;
    return e;
  }
  function st(e) {
    var t = String(e || "")
      .split(/[,;]+/)
      .map(function (r) {
        return r.trim();
      })
      .filter(Boolean);
    if (!t.length) throw Error("Enter at least one size, e.g. 300x300, 600x600.");
    if (t.length > 20) throw Error("Please enter at most 20 sizes at once.");
    var n = {},
      i = [];
    return (
      t.forEach(function (r) {
        var o = r.match(/^(\d+)\s*[x×]\s*(\d+)$/i) || r.match(/^(\d+)$/);
        if (!o)
          throw Error('Size "' + r + '" is not valid. Use width x height in px, e.g. 300x300.');
        var s = +o[1],
          l = o[2] ? +o[2] : +o[1];
        if (s < 1 || l < 1 || s > 12000 || l > 12000)
          throw Error("Each size must be between 1 and 12000 px per side.");
        var u = s + "x" + l;
        if (!n[u]) ((n[u] = !0), i.push({ w: s, h: l }));
      }),
      i
    );
  }
  function Ee() {
    var e = a("imgResizeMode").value,
      t = a("imgResizeUnit").value,
      n = +a("imgResizeDpi").value || 96,
      i = {
        mode: e,
        unit: t,
        dpi: n,
        fit: a("imgResizeFit").value,
        pos: a("imgResizePos").value,
        upscale: a("imgResizeUpscale").value,
        smoothing: a("imgResizeSmoothing").value,
        suffix: a("imgResizeSuffix").value === "yes",
        format: a("imgFormat").value,
        w: 0,
        h: 0,
        percent: 0,
        mp: 0,
        sizes: [],
      };
    function r(o, s) {
      var l = parseFloat(a(o).value),
        u = Math.round(Ue(l, t, n));
      if (!isFinite(l) || l <= 0 || u < 1) throw Error(s + " must be more than 0.");
      if (u > 12000) throw Error(s + " is too large — the maximum is 12000 px per side.");
      return u;
    }
    if (e === "exact" || e === "width" || e === "longest" || e === "shortest")
      i.w = r("imgResizeW", "Width");
    if (e === "exact" || e === "height") i.h = r("imgResizeH", "Height");
    if (e === "percent") {
      if (
        ((i.percent = parseFloat(a("imgResizePercent").value)),
        !isFinite(i.percent) || i.percent <= 0 || i.percent > 1000)
      )
        throw Error("Percent must be between 1 and 1000.");
    }
    if (e === "megapixels") {
      if (((i.mp = parseFloat(a("imgResizeMp").value)), !isFinite(i.mp) || i.mp <= 0 || i.mp > 100))
        throw Error("Megapixels must be between 0.01 and 100.");
    }
    if (e === "multi") i.sizes = st(a("imgResizeMulti").value);
    return i;
  }
  function Me(e, t, n, i) {
    var r, o, s, l, u;
    function f(p) {
      if (n.upscale === "never") p = Math.min(1, p);
      ((r = Math.max(1, Math.round(e * p))),
        (o = Math.max(1, Math.round(t * p))),
        (s = r),
        (l = o));
    }
    if (n.mode === "none") ((r = s = e), (o = l = t));
    else if (n.mode === "width") f(n.w / e);
    else if (n.mode === "height") f(n.h / t);
    else if (n.mode === "percent") f(n.percent / 100);
    else if (n.mode === "longest") f(n.w / Math.max(e, t));
    else if (n.mode === "shortest") f(n.w / Math.min(e, t));
    else if (n.mode === "megapixels") f(Math.sqrt((n.mp * 1e6) / (e * t)));
    else {
      var h = i ? i.w : n.w,
        v = i ? i.h : n.h;
      if (n.fit === "stretch") ((r = s = h), (o = l = v));
      else if (n.fit === "fit") f(Math.min(h / e, v / t));
      else
        ((r = h),
          (o = v),
          (u = n.fit === "cover" ? Math.max(h / e, v / t) : Math.min(h / e, v / t)),
          (s = e * u),
          (l = t * u));
    }
    if (r > 12000 || o > 12000 || r * o > 80000000)
      throw Error("That resize is too large (" + r + " × " + o + " px). Try a smaller size.");
    var m = 0.5,
      b = 0.5;
    if (n.pos.indexOf("left") > -1) m = 0;
    else if (n.pos.indexOf("right") > -1) m = 1;
    if (n.pos.indexOf("top") > -1) b = 0;
    else if (n.pos.indexOf("bottom") > -1) b = 1;
    var x = { canvasW: r, canvasH: o, drawW: s, drawH: l, dx: (r - s) * m, dy: (o - l) * b };
    if (n.format === "image/x-icon" && (x.canvasW > 256 || x.canvasH > 256)) {
      var d = 256 / Math.max(x.canvasW, x.canvasH);
      ((x.canvasW = Math.max(1, Math.round(x.canvasW * d))),
        (x.canvasH = Math.max(1, Math.round(x.canvasH * d))),
        (x.drawW *= d),
        (x.drawH *= d),
        (x.dx *= d),
        (x.dy *= d));
    }
    return x;
  }
  function He(e) {
    var t = +a("imgRotate").value;
    return t === 90 || t === 270 ? { w: e.canvasH, h: e.canvasW } : { w: e.canvasW, h: e.canvasH };
  }
  function lt(e, t) {
    try {
      var n = Ee();
      if (n.mode === "none") return "";
      if (n.mode === "multi") {
        var i = n.sizes.map(function (o) {
          var s = He(Me(e, t, n, o));
          return s.w + " × " + s.h;
        });
        return (
          " → " +
          i.slice(0, 3).join(", ") +
          (i.length > 3 ? " +" + (i.length - 3) + " more" : "") +
          " px"
        );
      }
      var r = He(Me(e, t, n, null));
      return " → " + r.w + " × " + r.h + " px";
    } catch (o) {
      return "";
    }
  }
  var ut = {
    none: "Images keep their original pixel size. Pick a preset above (like 300 × 300) or choose another option to resize every image in the batch.",
    exact:
      "Your whole photo is kept — nothing is cut from the head or sides. It becomes exactly this width × height (e.g. 300 × 300 for admission); if the shape differs, empty space is padded with the padding color below instead of cropping. Choose Crop yourself only if you really want parts cut off.",
    width: "Every image gets this width; height scales automatically so nothing is distorted.",
    height: "Every image gets this height; width scales automatically so nothing is distorted.",
    percent: "Every image is scaled by this percent — 50% halves both sides, 200% doubles them.",
    longest:
      "The longest side of every image becomes this size; the other side scales to match. Handy for mixed portrait and landscape photos.",
    shortest: "The shortest side of every image becomes this size; the other side scales to match.",
    megapixels:
      "Every image is scaled to about this many megapixels, keeping its shape (2 MP ≈ 1920 × 1080 for a wide photo).",
    multi:
      "Each image is exported once per size listed — e.g. 300x300, 600x600, 1200x630. A single number like 300 means 300 × 300. Your whole photo is kept for every size — no crop; empty space is padded to reach each exact size. Download them individually or all together as a ZIP.",
  };
  function _() {
    var e = a("imgResizeMode").value,
      t = a("imgResizeUnit").value,
      n = a("imgResizeFit").value,
      i = {
        w: ["exact", "width", "longest", "shortest"].indexOf(e) > -1,
        h: ["exact", "height"].indexOf(e) > -1,
        swap: ["exact", "width", "height"].indexOf(e) > -1,
        percent: e === "percent",
        mp: e === "megapixels",
        multi: e === "multi",
        unit: ["exact", "width", "height", "longest", "shortest"].indexOf(e) > -1,
        dpi: ["exact", "width", "height", "longest", "shortest"].indexOf(e) > -1 && t !== "px",
        fit: e === "exact" || e === "multi",
        pos: (e === "exact" || e === "multi") && (n === "cover" || n === "contain"),
      };
    C("[data-resize-field]").forEach(function (f) {
      f.hidden = !i[f.getAttribute("data-resize-field")];
    });
    var r = t === "px" ? "px" : t;
    ((a("imgResizeWLabel").textContent =
      (e === "longest" ? "Longest side" : e === "shortest" ? "Shortest side" : "Width") +
      " (" +
      r +
      ")"),
      (a("imgResizeHLabel").textContent = "Height (" + r + ")"),
      (a("imgResizeHelp").textContent = ut[e] || ""));
    var o = "";
    try {
      var s = Ee(),
        l = A.length,
        u = l ? l + " image" + (l > 1 ? "s" : "") : "All images";
      if (e === "none") o = u + " → original size";
      else if (e === "exact") o = u + " → " + s.w + " × " + s.h + " px";
      else if (e === "width") o = u + " → " + s.w + " px wide";
      else if (e === "height") o = u + " → " + s.h + " px tall";
      else if (e === "percent") o = u + " → " + s.percent + "% of original";
      else if (e === "longest") o = u + " → longest side " + s.w + " px";
      else if (e === "shortest") o = u + " → shortest side " + s.w + " px";
      else if (e === "megapixels") o = u + " → about " + s.mp + " MP";
      else if (e === "multi")
        o =
          "Each image → " +
          s.sizes.length +
          " size" +
          (s.sizes.length > 1 ? "s" : "") +
          ": " +
          s.sizes
            .map(function (f) {
              return f.w + " × " + f.h;
            })
            .join(", ") +
          " px";
      if ((e === "exact" || e === "multi") && n === "cover")
        o += " · crop to fill (cuts head / sides)";
      if ((e === "exact" || e === "multi") && n === "contain") o += " · whole photo, no crop";
      if ((e === "exact" || e === "multi") && n === "stretch") o += " · whole photo, stretched";
      if ((e === "exact" || e === "multi") && n === "fit") o += " · whole photo, fit inside";
    } catch (f) {
      o = f.message;
    }
    ((a("imgResizeSummary").textContent = o),
      C("#imgPresets .chip").forEach(function (f) {
        var h = f.getAttribute("data-preset"),
          v = !1;
        if (h === "none") v = e === "none";
        else if (e === "exact" && t === "px")
          v = +a("imgResizeW").value + "x" + +a("imgResizeH").value === h;
        f.setAttribute("aria-pressed", v ? "true" : "false");
      }),
      me());
  }
  C("#imgPresets .chip").forEach(function (e) {
    e.addEventListener("click", function () {
      var t = e.getAttribute("data-preset");
      if (t === "none") a("imgResizeMode").value = "none";
      else {
        var n = t.split("x");
        ((a("imgResizeMode").value = "exact"),
          (a("imgResizeFit").value = "contain"),
          (a("imgResizeUnit").value = "px"),
          (ze = "px"),
          (a("imgResizeW").value = n[0]),
          (a("imgResizeH").value = n[1]));
      }
      _();
    });
  });
  var ze = "px";
  (a("imgResizeUnit").addEventListener("change", function () {
    var e = +a("imgResizeDpi").value || 96,
      t = this.value;
    (["imgResizeW", "imgResizeH"].forEach(function (n) {
      var i = parseFloat(a(n).value);
      if (isFinite(i) && i > 0) {
        var r = Ue(i, ze, e),
          o = ot(r, t, e);
        a(n).value = t === "px" ? Math.round(o) : Math.round(o * 100) / 100;
      }
    }),
      (ze = t),
      _());
  }),
    a("imgSwapSize").addEventListener("click", function () {
      var e = a("imgResizeMode").value,
        t = a("imgResizeW").value,
        n = a("imgResizeH").value;
      if (e === "width") ((a("imgResizeMode").value = "height"), (a("imgResizeH").value = t));
      else if (e === "height") ((a("imgResizeMode").value = "width"), (a("imgResizeW").value = n));
      else ((a("imgResizeW").value = n), (a("imgResizeH").value = t));
      _();
    }),
    [
      "imgResizeMode",
      "imgResizeW",
      "imgResizeH",
      "imgResizePercent",
      "imgResizeMp",
      "imgResizeMulti",
      "imgResizeDpi",
      "imgResizeFit",
      "imgResizePos",
      "imgResizeUpscale",
      "imgResizeSmoothing",
      "imgResizeSuffix",
      "imgRotate",
      "imgFormat",
    ].forEach(function (e) {
      (a(e).addEventListener("input", _), a(e).addEventListener("change", _));
    }));
  function ct(e, t, n, i) {
    if (!i || t === "image/png" || t === "image/x-icon") return Z(e, t, n);
    return Z(e, t, n).then(function (r) {
      if (r.size <= i) return r;
      var o = 0.05,
        s = n,
        l = null,
        u = r,
        f = 0;
      function h() {
        if (f >= 8) return Promise.resolve(l || u);
        f++;
        var v = (o + s) / 2;
        return Z(e, t, v).then(function (m) {
          if (m.size < u.size) u = m;
          if (m.size <= i) ((l = m), (o = v));
          else s = v;
          return h();
        });
      }
      return h();
    });
  }
  function dt(e, t, n, i) {
    if (!n) return;
    var r = Math.max(14, Math.round(Math.min(t.width, t.height) * 0.045));
    (e.save(),
      (e.font = "700 " + r + "px Manrope, sans-serif"),
      (e.shadowColor = "rgba(0,0,0,.55)"),
      (e.shadowBlur = Math.max(2, r / 8)),
      (e.fillStyle = "rgba(255,255,255,.88)"));
    var o = Math.round(r * 0.7),
      s = e.measureText(n).width;
    if (i === "center")
      ((e.font = "800 " + Math.round(r * 2.2) + "px Manrope, sans-serif"),
        (e.fillStyle = "rgba(255,255,255,.35)"),
        (e.textAlign = "center"),
        (e.textBaseline = "middle"),
        e.translate(t.width / 2, t.height / 2),
        e.rotate(-Math.PI / 10),
        e.fillText(n, 0, 0));
    else if (i === "tile") {
      ((e.fillStyle = "rgba(255,255,255,.30)"),
        (e.textAlign = "left"),
        (e.textBaseline = "middle"));
      var l = s + r * 3,
        u = r * 4;
      for (var f = u / 2; f < t.height + u; f += u)
        for (var h = -l / 2; h < t.width + l; h += l)
          (e.save(), e.translate(h, f), e.rotate(-Math.PI / 10), e.fillText(n, 0, 0), e.restore());
    } else if (((e.textBaseline = "alphabetic"), i === "bl"))
      ((e.textAlign = "left"), e.fillText(n, o, t.height - o));
    else ((e.textAlign = "right"), e.fillText(n, t.width - o, t.height - o));
    e.restore();
  }
  (a("imgConvert").addEventListener("click", function () {
    if (!A.length) {
      c("imgStatus", "Add at least one image first.", "info");
      return;
    }
    var e;
    try {
      e = Ee();
    } catch (d) {
      c("imgStatus", d.message, "err");
      return;
    }
    var t = parseFloat(a("imgMaxKb").value);
    if (a("imgMaxKb").value.trim() !== "" && (!isFinite(t) || t <= 0)) {
      c("imgStatus", "Max file size must be more than 0 KB, or leave it blank.", "err");
      return;
    }
    var n = this;
    ((n.disabled = !0),
      c(
        "imgStatus",
        e.mode === "multi" ? "Resizing to " + e.sizes.length + " sizes…" : "Converting…",
        "info",
      ));
    var i = a("imgFormat").value,
      r = i === "image/jpeg" ? "jpg" : i === "image/x-icon" ? "ico" : i.split("/")[1],
      o = +a("imgQuality").value / 100,
      s = isFinite(t) && t > 0 ? Math.round(t * 1024) : 0,
      l = +a("imgRotate").value,
      u = a("imgEffect").value,
      f = a("imgBg").value,
      h = a("imgWatermark").value.trim(),
      v = a("imgWmPos").value,
      m = e.mode === "multi" ? e.sizes : [null],
      b = {};
    ((I = []), (a("imgResults").innerHTML = ""), (a("imgZip").disabled = !0));
    var x = Promise.resolve();
    (A.forEach(function (d) {
      x = x
        .then(function () {
          return Oe(d.file);
        })
        .then(function (p) {
          var { width: y, height: S } = p,
            g = Promise.resolve();
          return (
            m.forEach(function (w) {
              g = g.then(function () {
                var M = Me(y, S, e, w),
                  L = document.createElement("canvas");
                ((L.width = M.canvasW), (L.height = M.canvasH));
                var D = L.getContext("2d");
                if (
                  i === "image/jpeg" ||
                  (e.fit === "contain" && (e.mode === "exact" || e.mode === "multi"))
                )
                  ((D.fillStyle = f), D.fillRect(0, 0, L.width, L.height));
                if (e.smoothing === "pixelated") D.imageSmoothingEnabled = !1;
                else ((D.imageSmoothingEnabled = !0), (D.imageSmoothingQuality = e.smoothing));
                if (u === "gray") D.filter = "grayscale(1)";
                else if (u === "sepia") D.filter = "sepia(0.85)";
                else if (u === "invert") D.filter = "invert(1)";
                D.drawImage(p, M.dx, M.dy, M.drawW, M.drawH);
                var z = L;
                if (l !== 0 || u === "flip") {
                  var fe = l === 90 || l === 270;
                  ((z = document.createElement("canvas")),
                    (z.width = fe ? L.height : L.width),
                    (z.height = fe ? L.width : L.height));
                  var H = z.getContext("2d");
                  if (i === "image/jpeg") ((H.fillStyle = f), H.fillRect(0, 0, z.width, z.height));
                  if (
                    (H.save(),
                    H.translate(z.width / 2, z.height / 2),
                    H.rotate((l * Math.PI) / 180),
                    u === "flip")
                  )
                    H.scale(-1, 1);
                  (H.drawImage(L, -L.width / 2, -L.height / 2), H.restore());
                }
                dt(z.getContext("2d"), z, h, v);
                var Se =
                  i === "image/x-icon"
                    ? Z(z, "image/png").then(function (O) {
                        return rt(O, z.width, z.height).then(function (he) {
                          return { blob: he, thumb: O };
                        });
                      })
                    : ct(z, i, o, s).then(function (O) {
                        return { blob: O, thumb: O };
                      });
                return Se.then(function (O) {
                  var he = P(d.file.name);
                  if ((e.suffix && e.mode !== "none") || e.mode === "multi")
                    he += "-" + z.width + "x" + z.height;
                  var ye = he + "." + r,
                    nt = 2;
                  while (b[ye]) ((ye = he + "-" + nt + "." + r), nt++);
                  ((b[ye] = !0),
                    I.push({
                      name: ye,
                      blob: O.blob,
                      thumb: O.thumb,
                      from: d.file.size,
                      w: z.width,
                      h: z.height,
                      overLimit: !!s && O.blob.size > s,
                    }));
                });
              });
            }),
            g.then(
              function () {
                if (p.close) p.close();
              },
              function (w) {
                if (p.close) p.close();
                throw w;
              },
            )
          );
        });
    }),
      x
        .then(function () {
          ((a("imgResults").innerHTML = I.map(function (d, p) {
            var y = d.from ? Math.round((1 - d.blob.size / d.from) * 100) : 0,
              S = y > 0 ? y + "% smaller" : y < 0 ? Math.abs(y) + "% larger" : "same size";
            if (d.overLimit) S += " · still over max size at lowest quality";
            return (
              '<div class="result"><img src="' +
              URL.createObjectURL(d.thumb || d.blob) +
              '" alt=""><div class="meta"><div class="name">' +
              E(d.name) +
              '</div><div class="sub">' +
              d.w +
              " × " +
              d.h +
              " px · " +
              R(d.blob.size) +
              " (" +
              S +
              ')</div></div><button class="btn small primary" data-dl-img="' +
              p +
              '">Download / Save</button></div>'
            );
          }).join("")),
            C("[data-dl-img]").forEach(function (d) {
              d.addEventListener("click", function () {
                var p = I[+d.getAttribute("data-dl-img")];
                T(p.blob, p.name);
              });
            }),
            (a("imgZip").disabled = I.length < 2),
            c(
              "imgStatus",
              "Done — " +
                I.length +
                " image" +
                (I.length > 1 ? "s" : "") +
                (e.mode === "multi" ? " (" + e.sizes.length + " sizes each)" : "") +
                (I.length > 1 ? ". Use Download all (.zip) to get them together." : "."),
            ));
        })
        .catch(function (d) {
          c("imgStatus", d.message || "Conversion failed.", "err");
        })
        .then(function () {
          n.disabled = !1;
        }));
  }),
    a("imgZip").addEventListener("click", function () {
      le(I, "converted-images.zip", "imgStatus");
    }),
    _());
  var F = [];
  function ee() {
    var e = a("ipList");
    if (!F.length) {
      e.innerHTML = '<div class="empty">No images yet — each one you add becomes a PDF page.</div>';
      return;
    }
    e.innerHTML = F.map(function (n, i) {
      return (
        '<div class="fileitem"><img class="thumb" src="' +
        n.url +
        '" alt=""><div class="meta"><div class="name">Page ' +
        (i + 1) +
        " — " +
        E(n.file.name) +
        '</div><div class="sub">' +
        (n.w ? n.w + " × " + n.h + " px · " : "") +
        R(n.file.size) +
        '</div></div><button class="iconbtn" data-ip-up="' +
        i +
        '" aria-label="Move page up">↑</button>' +
        '<button class="iconbtn" data-ip-down="' +
        i +
        '" aria-label="Move page down">↓</button>' +
        '<button class="iconbtn" data-ip-del="' +
        i +
        '" aria-label="Remove page">×</button></div>'
      );
    }).join("");
    function t(n, i) {
      var r = n + i;
      if (r < 0 || r >= F.length) return;
      var o = F[n];
      ((F[n] = F[r]), (F[r] = o), ee());
    }
    (C("[data-ip-up]", e).forEach(function (n) {
      n.addEventListener("click", function () {
        t(+n.getAttribute("data-ip-up"), -1);
      });
    }),
      C("[data-ip-down]", e).forEach(function (n) {
        n.addEventListener("click", function () {
          t(+n.getAttribute("data-ip-down"), 1);
        });
      }),
      C("[data-ip-del]", e).forEach(function (n) {
        n.addEventListener("click", function () {
          var i = F.splice(+n.getAttribute("data-ip-del"), 1)[0];
          (URL.revokeObjectURL(i.url), ee());
        });
      }));
  }
  (K("ipDrop", "ipInput", "ipPick", function (e) {
    ce(e, F, ee, "ipStatus");
  }),
    a("ipClear").addEventListener("click", function () {
      (F.forEach(function (e) {
        URL.revokeObjectURL(e.url);
      }),
        (F = []),
        (a("ipResults").innerHTML = ""),
        ee(),
        B("ipStatus"));
    }),
    ee(),
    a("ipMake").addEventListener("click", function () {
      if (!F.length) {
        c("ipStatus", "Add at least one image first.", "info");
        return;
      }
      var e = this;
      ((e.disabled = !0), c("ipStatus", "Building your PDF…", "info"));
      var t = {
          a4: [595.28, 841.89],
          letter: [612, 792],
          legal: [612, 1008],
          a5: [419.53, 595.28],
        },
        n = a("ipSize").value,
        i = a("ipOrient").value,
        r = a("ipFit").value,
        o = Math.max(0, +a("ipMargin").value || 0) * 2.83465;
      j("pdflib")
        .then(function () {
          return PDFLib.PDFDocument.create();
        })
        .then(function (s) {
          var l = Promise.resolve();
          return (
            F.forEach(function (u) {
              l = l
                .then(function () {
                  return Oe(u.file);
                })
                .then(function (f) {
                  var h = u.file.type === "image/png",
                    { width: v, height: m } = f,
                    b = document.createElement("canvas");
                  ((b.width = v), (b.height = m));
                  var x = b.getContext("2d");
                  if (!h) ((x.fillStyle = "#ffffff"), x.fillRect(0, 0, b.width, b.height));
                  if ((x.drawImage(f, 0, 0), f.close)) f.close();
                  return Z(b, h ? "image/png" : "image/jpeg", 0.92).then(function (d) {
                    return d.arrayBuffer().then(function (p) {
                      return (h ? s.embedPng(p) : s.embedJpg(p)).then(function (y) {
                        var S, g;
                        if (n === "fit") ((S = v * 0.75 + o * 2), (g = m * 0.75 + o * 2));
                        else {
                          var w = t[n];
                          ((S = w[0]), (g = w[1]));
                          var M = i === "landscape" || (i === "auto" && v > m);
                          if (M) {
                            var L = S;
                            ((S = g), (g = L));
                          }
                        }
                        var D = s.addPage([S, g]),
                          z = Math.max(10, S - o * 2),
                          fe = Math.max(10, g - o * 2),
                          H =
                            r === "fill"
                              ? Math.max(z / y.width, fe / y.height)
                              : Math.min(z / y.width, fe / y.height),
                          Se = y.width * H,
                          O = y.height * H;
                        D.drawImage(y, { x: (S - Se) / 2, y: (g - O) / 2, width: Se, height: O });
                      });
                    });
                  });
                });
            }),
            l.then(function () {
              return s.save();
            })
          );
        })
        .then(function (s) {
          var l = P(a("ipName").value.trim() || "images") + ".pdf",
            u = new Blob([s], { type: "application/pdf" });
          ((a("ipResults").innerHTML =
            '<div class="result"><div class="meta"><div class="name">' +
            E(l) +
            '</div><div class="sub">' +
            F.length +
            " page" +
            (F.length > 1 ? "s" : "") +
            " · " +
            R(u.size) +
            '</div></div><button class="btn small primary" id="ipDownload">Download PDF</button></div>'),
            a("ipDownload").addEventListener("click", function () {
              T(u, l);
            }),
            c("ipStatus", "Your PDF is ready."));
        })
        .catch(function (s) {
          c("ipStatus", s.message || "Could not create the PDF.", "err");
        })
        .then(function () {
          e.disabled = !1;
        });
    }));
  var k = [],
    V = [];
  function ve() {
    var e = a("pdfList");
    if (!k.length) {
      e.innerHTML = '<div class="empty">No PDFs yet. Add one or more above.</div>';
      return;
    }
    ((e.innerHTML = k
      .map(function (t, n) {
        return (
          '<div class="fileitem"><div class="meta"><div class="name">' +
          (n + 1) +
          ". " +
          E(t.name) +
          '</div><div class="sub">' +
          R(t.size) +
          '</div></div><button class="iconbtn" data-pdf-del="' +
          n +
          '" aria-label="Remove ' +
          E(t.name) +
          '">×</button></div>'
        );
      })
      .join("")),
      C("[data-pdf-del]", e).forEach(function (t) {
        t.addEventListener("click", function () {
          (k.splice(+t.getAttribute("data-pdf-del"), 1), ve());
        });
      }));
  }
  function Ie(e) {
    var t = e.filter(function (n) {
      return n.type === "application/pdf" || /\.pdf$/i.test(n.name);
    });
    if (!t.length) {
      c("pdfStatus", "Those files don't look like PDFs.", "err");
      return;
    }
    ((k = k.concat(t)), ve(), B("pdfStatus"));
  }
  (K("pdfDrop", "pdfInput", "pdfPick", Ie),
    a("pdfClear").addEventListener("click", function () {
      ((k = []),
        (V = []),
        (a("pdfResults").innerHTML = ""),
        (a("pdfZip").disabled = !0),
        a("pdfTextWrap").classList.add("hidden"),
        a("pdfTextBtns").classList.add("hidden"),
        ve(),
        B("pdfStatus"));
    }),
    ve(),
    a("pdfSample").addEventListener("click", function () {
      (c("pdfStatus", "Creating a sample PDF…", "info"),
        j("pdflib")
          .then(function () {
            return PDFLib.PDFDocument.create();
          })
          .then(function (e) {
            return e.embedFont(PDFLib.StandardFonts.Helvetica).then(function (t) {
              return (
                ["Sample PDF — page one", "Sample PDF — page two"].forEach(function (n, i) {
                  var r = e.addPage([595.28, 841.89]);
                  (r.drawText(n, { x: 56, y: 760, size: 24, font: t }),
                    r.drawText("This file was generated in your browser so you can try merging,", {
                      x: 56,
                      y: 716,
                      size: 12,
                      font: t,
                    }),
                    r.drawText(
                      "splitting, rotating and text extraction. Page " + (i + 1) + " of 2.",
                      { x: 56, y: 696, size: 12, font: t },
                    ));
                }),
                e.save()
              );
            });
          })
          .then(function (e) {
            (Ie([new File([e], "sample.pdf", { type: "application/pdf" })]),
              c("pdfStatus", "Sample PDF added — pick a tool and press Run."));
          })
          .catch(function (e) {
            c("pdfStatus", e.message, "err");
          }));
    }));
  function ke(e, t) {
    if (((e = (e || "").trim()), !e)) return ft(0, t);
    var n = [],
      i = {};
    if (
      (e.split(",").forEach(function (r) {
        if (((r = r.trim()), !r)) return;
        var o = r.match(/^(\d*)\s*-\s*(\d*)$/);
        if (o) {
          var s = o[1] ? +o[1] : 1,
            l = o[2] ? +o[2] : t;
          for (var u = Math.min(s, l); u <= Math.max(s, l); u++) f(u);
        } else if (/^\d+$/.test(r)) f(+r);
        else throw Error('Could not understand page range "' + r + '". Use something like 1-3, 5.');
        function f(h) {
          if (h >= 1 && h <= t && !i[h]) ((i[h] = 1), n.push(h - 1));
        }
      }),
      n.sort(function (r, o) {
        return r - o;
      }),
      !n.length)
    )
      throw Error("No valid pages selected (this PDF has " + t + " pages).");
    return n;
  }
  function ft(e, t) {
    var n = [];
    for (var i = e; i < t; i++) n.push(i);
    return n;
  }
  function Ne(e) {
    return String(e == null ? "" : e)
      .replace(/[‘’]/g, "'")
      .replace(/[“”]/g, '"')
      .replace(/[–—]/g, "-")
      .replace(/…/g, "...")
      .replace(/•/g, "-")
      .replace(/[^\x20-\x7E\xA0-\xFF\n\t]/g, "?");
  }
  function te(e, t, n) {
    ((a("pdfResults").innerHTML =
      '<div class="result"><div class="meta"><div class="name">' +
      E(t) +
      '</div><div class="sub">' +
      E(n) +
      " · " +
      R(e.size) +
      '</div></div><button class="btn small primary" id="pdfDownload">Download</button></div>'),
      a("pdfDownload").addEventListener("click", function () {
        T(e, t);
      }));
  }
  function We(e) {
    return j("pdfjs")
      .then(function () {
        return (
          (pdfjsLib.GlobalWorkerOptions.workerSrc =
            "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js"),
          e.arrayBuffer()
        );
      })
      .then(function (t) {
        return pdfjsLib.getDocument({ data: t }).promise;
      });
  }
  (a("pdfRun").addEventListener("click", function () {
    if (!k.length) {
      c("pdfStatus", "Add at least one PDF first.", "info");
      return;
    }
    var e = a("pdfMode").value,
      t = this;
    ((t.disabled = !0),
      c("pdfStatus", "Working…", "info"),
      (a("pdfResults").innerHTML = ""),
      (V = []),
      (a("pdfZip").disabled = !0));
    var n;
    if (e === "merge") {
      if (k.length < 2) {
        (c("pdfStatus", "Add at least two PDFs to merge.", "info"), (t.disabled = !1));
        return;
      }
      n = j("pdflib")
        .then(function () {
          return PDFLib.PDFDocument.create();
        })
        .then(function (s) {
          var l = Promise.resolve(),
            u = 0;
          return (
            k.forEach(function (f) {
              l = l
                .then(function () {
                  return f.arrayBuffer();
                })
                .then(function (h) {
                  return PDFLib.PDFDocument.load(h);
                })
                .then(function (h) {
                  return s.copyPages(h, h.getPageIndices());
                })
                .then(function (h) {
                  h.forEach(function (v) {
                    (s.addPage(v), u++);
                  });
                });
            }),
            l
              .then(function () {
                return s.save();
              })
              .then(function (f) {
                te(
                  new Blob([f], { type: "application/pdf" }),
                  "merged.pdf",
                  k.length + " files · " + u + " pages",
                );
              })
          );
        });
    } else if (
      e === "split-one" ||
      e === "split-each" ||
      e === "rotate" ||
      e === "watermark" ||
      e === "pagenumbers" ||
      e === "metadata" ||
      e === "compress"
    )
      n = j("pdflib")
        .then(function () {
          return k[0].arrayBuffer();
        })
        .then(function (s) {
          return PDFLib.PDFDocument.load(s);
        })
        .then(function (s) {
          var l = s.getPageCount(),
            u = ke(a("pdfPages").value, l);
          if (e === "compress")
            return s.save({ useObjectStreams: !0 }).then(function (d) {
              var p = new Blob([d], { type: "application/pdf" }),
                y = k[0].size ? Math.round((1 - p.size / k[0].size) * 100) : 0;
              te(
                p,
                P(k[0].name) + "-smaller.pdf",
                y > 0 ? y + "% smaller than the original" : "re-saved (embedded images unchanged)",
              );
            });
          if (e === "metadata") {
            var f = a("pdfStampText").value.trim(),
              h = a("pdfAuthor").value.trim();
            if (!f && !h) throw Error("Enter a title and/or author first.");
            if (f) s.setTitle(f);
            if (h) s.setAuthor(h);
            return (
              s.setModificationDate(new Date()),
              s.save().then(function (d) {
                te(
                  new Blob([d], { type: "application/pdf" }),
                  P(k[0].name) + "-info.pdf",
                  "document info updated",
                );
              })
            );
          }
          if (e === "watermark" || e === "pagenumbers") {
            var v = Ne(a("pdfStampText").value.trim());
            if (e === "watermark" && !v) throw Error("Enter the watermark text first.");
            return s
              .embedFont(PDFLib.StandardFonts.HelveticaBold)
              .then(function (d) {
                return (
                  u.forEach(function (p) {
                    var y = s.getPage(p),
                      S = y.getSize();
                    if (e === "watermark") {
                      var g = Math.min(72, Math.max(20, (S.width * 0.85) / (0.62 * v.length))),
                        w = d.widthOfTextAtSize(v, g);
                      y.drawText(v, {
                        x: S.width / 2 - (w / 2) * Math.cos(Math.PI / 6),
                        y: S.height / 2 - (w / 2) * Math.sin(Math.PI / 6),
                        size: g,
                        font: d,
                        color: PDFLib.rgb(0.55, 0.55, 0.55),
                        opacity: 0.22,
                        rotate: PDFLib.degrees(30),
                      });
                    } else {
                      var M = p + 1 + " / " + l,
                        L = 10;
                      y.drawText(M, {
                        x: S.width / 2 - d.widthOfTextAtSize(M, L) / 2,
                        y: 28,
                        size: L,
                        font: d,
                        color: PDFLib.rgb(0.35, 0.35, 0.35),
                      });
                    }
                  }),
                  s.save()
                );
              })
              .then(function (d) {
                te(
                  new Blob([d], { type: "application/pdf" }),
                  P(k[0].name) + (e === "watermark" ? "-watermarked.pdf" : "-numbered.pdf"),
                  u.length + " page(s) stamped",
                );
              });
          }
          if (e === "rotate") {
            var m = +a("pdfRotateDeg").value;
            return (
              u.forEach(function (d) {
                var p = s.getPage(d);
                p.setRotation(PDFLib.degrees((((p.getRotation().angle + m) % 360) + 360) % 360));
              }),
              s.save().then(function (d) {
                te(
                  new Blob([d], { type: "application/pdf" }),
                  P(k[0].name) + "-rotated.pdf",
                  u.length + " page(s) rotated",
                );
              })
            );
          }
          if (e === "split-one")
            return PDFLib.PDFDocument.create()
              .then(function (d) {
                return d.copyPages(s, u).then(function (p) {
                  return (
                    p.forEach(function (y) {
                      d.addPage(y);
                    }),
                    d.save()
                  );
                });
              })
              .then(function (d) {
                te(
                  new Blob([d], { type: "application/pdf" }),
                  P(k[0].name) + "-pages.pdf",
                  u.length + " page(s) extracted",
                );
              });
          var b = [],
            x = Promise.resolve();
          return (
            u.forEach(function (d) {
              x = x
                .then(function () {
                  return PDFLib.PDFDocument.create();
                })
                .then(function (p) {
                  return p.copyPages(s, [d]).then(function (y) {
                    return (p.addPage(y[0]), p.save());
                  });
                })
                .then(function (p) {
                  b.push({
                    name: P(k[0].name) + "-page-" + (d + 1) + ".pdf",
                    blob: new Blob([p], { type: "application/pdf" }),
                  });
                });
            }),
            x
              .then(function () {
                return le(b, P(k[0].name) + "-pages.zip");
              })
              .then(function () {
                c("pdfStatus", "Ready to save: " + b.length + " single-page PDFs as a ZIP.");
              })
          );
        });
    else if (e === "images") {
      var i = a("pdfImgFormat").value,
        r = i === "image/jpeg" ? "jpg" : "png",
        o = +a("pdfScale").value;
      n = We(k[0])
        .then(function (s) {
          var l = ke(a("pdfPages").value, s.numPages),
            u = Promise.resolve();
          return (
            l.forEach(function (f) {
              u = u
                .then(function () {
                  return s.getPage(f + 1);
                })
                .then(function (h) {
                  var v = h.getViewport({ scale: o }),
                    m = document.createElement("canvas");
                  ((m.width = Math.round(v.width)), (m.height = Math.round(v.height)));
                  var b = m.getContext("2d");
                  return (
                    (b.fillStyle = "#ffffff"),
                    b.fillRect(0, 0, m.width, m.height),
                    h
                      .render({ canvasContext: b, viewport: v })
                      .promise.then(function () {
                        return Z(m, i, 0.92);
                      })
                      .then(function (x) {
                        V.push({
                          name: P(k[0].name) + "-page-" + (f + 1) + "." + r,
                          blob: x,
                          w: m.width,
                          h: m.height,
                        });
                      })
                  );
                });
            }),
            u
          );
        })
        .then(function () {
          ((a("pdfResults").innerHTML = V.map(function (s, l) {
            return (
              '<div class="result"><img src="' +
              URL.createObjectURL(s.blob) +
              '" alt=""><div class="meta"><div class="name">' +
              E(s.name) +
              '</div><div class="sub">' +
              s.w +
              " × " +
              s.h +
              " px · " +
              R(s.blob.size) +
              '</div></div><button class="btn small primary" data-dl-pdfimg="' +
              l +
              '">Download</button></div>'
            );
          }).join("")),
            C("[data-dl-pdfimg]").forEach(function (s) {
              s.addEventListener("click", function () {
                var l = V[+s.getAttribute("data-dl-pdfimg")];
                T(l.blob, l.name);
              });
            }),
            (a("pdfZip").disabled = V.length < 2),
            c("pdfStatus", "Rendered " + V.length + " page image(s)."));
        });
    } else
      n = We(k[0])
        .then(function (s) {
          var l = ke(a("pdfPages").value, s.numPages),
            u = [],
            f = Promise.resolve();
          return (
            l.forEach(function (h) {
              f = f
                .then(function () {
                  return s.getPage(h + 1);
                })
                .then(function (v) {
                  return v.getTextContent();
                })
                .then(function (v) {
                  var m = {},
                    b = [];
                  (v.items.forEach(function (x) {
                    var d = Math.round(x.transform[5]);
                    if (!m[d]) ((m[d] = []), b.push(d));
                    m[d].push(x.str);
                  }),
                    b.sort(function (x, d) {
                      return d - x;
                    }),
                    u.push(
                      "— Page " +
                        (h + 1) +
                        ` —
` +
                        b.map(function (x) {
                          return m[x].join(" ");
                        }).join(`
`),
                    ));
                });
            }),
            f.then(function () {
              return u.join(`

`);
            })
          );
        })
        .then(function (s) {
          ((a("pdfText").value = s),
            a("pdfTextWrap").classList.remove("hidden"),
            a("pdfTextBtns").classList.remove("hidden"),
            c(
              "pdfStatus",
              s.replace(/\s/g, "").length
                ? "Text extracted below."
                : "No selectable text found — this PDF may be scanned images.",
              "info",
            ));
        });
    n.then(function () {
      if (e !== "images" && e !== "text" && e !== "split-each")
        c("pdfStatus", "Done — your file is ready below.");
    })
      .catch(function (s) {
        c(
          "pdfStatus",
          (s && s.message) || "Something went wrong. The PDF may be password-protected.",
          "err",
        );
      })
      .then(function () {
        t.disabled = !1;
      });
  }),
    a("pdfZip").addEventListener("click", function () {
      le(V, "pdf-pages.zip", "pdfStatus");
    }),
    a("pdfTextCopy").addEventListener("click", function () {
      X(a("pdfText").value, "pdfStatus");
    }),
    a("pdfTextDownload").addEventListener("click", function () {
      T(new Blob([a("pdfText").value], { type: "text/plain" }), "extracted-text.txt");
    }),
    document.addEventListener("paste", function (e) {
      if (ue !== "panel-image" && ue !== "panel-imgpdf") return;
      var t = Array.prototype.slice.call((e.clipboardData || {}).files || []);
      if (!t.length) return;
      if (ue === "panel-image") ce(t, A, me, "imgStatus");
      else ce(t, F, ee, "ipStatus");
    }));
  var N = null,
    ne = "spreadsheet";
  function $e(e) {
    return XLSX.utils.sheet_to_json(N.Sheets[e], { header: 1, defval: "", raw: !1 });
  }
  function _e() {
    var e = a("sheetSelect").value;
    if (!N || !e) return;
    var t = $e(e),
      n = t.reduce(function (r, o) {
        return Math.max(r, o.length);
      }, 0);
    a("sheetInfo").innerHTML =
      '<p style="margin:14px 0 0"><b>' +
      E(ne) +
      "</b> · sheet “" +
      E(e) +
      "” · " +
      t.length +
      " rows × " +
      n +
      " columns" +
      (t.length > 50 || n > 8
        ? " (preview shows first " +
          Math.min(50, t.length) +
          " rows, " +
          Math.min(8, n) +
          " columns)"
        : "") +
      "</p>";
    var i = t
      .slice(0, 50)
      .map(function (r, o) {
        return (
          "<tr>" +
          r
            .slice(0, 8)
            .map(function (s) {
              var l = o === 0 ? "th" : "td";
              return "<" + l + ">" + E(s) + "</" + l + ">";
            })
            .join("") +
          "</tr>"
        );
      })
      .join("");
    ((a("sheetPreview").innerHTML = i || "<tr><td>This sheet is empty.</td></tr>"),
      a("sheetPreviewWrap").classList.remove("hidden"));
  }
  function qe(e, t) {
    ((N = e),
      (ne = t),
      (a("sheetSelect").innerHTML = e.SheetNames.map(function (n) {
        return '<option value="' + E(n) + '">' + E(n) + "</option>";
      }).join("")),
      _e(),
      c(
        "sheetStatus",
        "Loaded " + e.SheetNames.length + " sheet(s). Choose an output format and convert.",
      ));
  }
  (K("sheetDrop", "sheetInput", "sheetPick", function (e) {
    var t = e[0];
    if (!t) return;
    (c("sheetStatus", "Reading " + t.name + "…", "info"),
      j("xlsx")
        .then(function () {
          return t.arrayBuffer();
        })
        .then(function (n) {
          if (/\.json$/i.test(t.name)) {
            var i = JSON.parse(new TextDecoder().decode(n)),
              r = Array.isArray(i) ? XLSX.utils.json_to_sheet(i) : XLSX.utils.json_to_sheet([i]),
              o = XLSX.utils.book_new();
            return (XLSX.utils.book_append_sheet(o, r, "Sheet1"), o);
          }
          return XLSX.read(n, { type: "array" });
        })
        .then(function (n) {
          qe(n, t.name);
        })
        .catch(function (n) {
          c("sheetStatus", "Could not read that file: " + (n.message || n), "err");
        }));
  }),
    a("sheetSelect").addEventListener("change", _e),
    a("sheetSample").addEventListener("click", function () {
      ((a("sheetPaste").value = `name,city,score
Ada,Dhaka,92
Rahim,Chattogram,88
Mina,Khulna,95
Tanvir,Sylhet,90`),
        a("sheetPasteLoad").click());
    }),
    a("sheetPasteLoad").addEventListener("click", function () {
      var e = a("sheetPaste").value.trim();
      if (!e) {
        c("sheetStatus", "Paste some CSV or JSON first.", "info");
        return;
      }
      j("xlsx")
        .then(function () {
          var t;
          if (e.charAt(0) === "[" || e.charAt(0) === "{") {
            var n = JSON.parse(e),
              i = Array.isArray(n) ? XLSX.utils.json_to_sheet(n) : XLSX.utils.json_to_sheet([n]);
            ((t = XLSX.utils.book_new()), XLSX.utils.book_append_sheet(t, i, "Sheet1"));
          } else t = XLSX.read(e, { type: "string" });
          qe(t, "pasted-data");
        })
        .catch(function (t) {
          c("sheetStatus", "Could not parse that data: " + (t.message || t), "err");
        });
    }));
  function Ce(e, t) {
    var n = N.Sheets[e];
    if (t === "csv") return XLSX.utils.sheet_to_csv(n);
    if (t === "tsv") return XLSX.utils.sheet_to_csv(n, { FS: "\t" });
    if (t === "json") return JSON.stringify(XLSX.utils.sheet_to_json(n, { defval: "" }), null, 2);
    var i = $e(e);
    if (t === "html")
      return (
        `<table>
` +
        i.map(function (l, u) {
          return (
            "  <tr>" +
            l
              .map(function (f) {
                var h = u === 0 ? "th" : "td";
                return "<" + h + ">" + E(f) + "</" + h + ">";
              })
              .join("") +
            "</tr>"
          );
        }).join(`
`) +
        `
</table>`
      );
    if (t === "md") {
      if (!i.length) return "";
      var r = function (l) {
          return String(l).replace(/\|/g, "\\|").replace(/\n/g, " ");
        },
        o = i[0],
        s = o.map(function () {
          return "---";
        });
      return [o, s].concat(i.slice(1)).map(function (l) {
        return "| " + l.map(r).join(" | ") + " |";
      }).join(`
`);
    }
    return "";
  }
  (a("sheetConvert").addEventListener("click", function () {
    if (!N) {
      c("sheetStatus", "Load a spreadsheet or paste data first.", "info");
      return;
    }
    var e = a("sheetFormat").value,
      t = a("sheetScope").value,
      n = a("sheetSelect").value,
      i = { xlsx: "xlsx", csv: "csv", tsv: "tsv", json: "json", html: "html", md: "md" }[e],
      r =
        {
          csv: "text/csv",
          tsv: "text/tab-separated-values",
          json: "application/json",
          html: "text/html",
          md: "text/markdown",
        }[e] || "text/plain";
    try {
      if (e === "xlsx") {
        var o = N;
        if (t === "current")
          ((o = XLSX.utils.book_new()), XLSX.utils.book_append_sheet(o, N.Sheets[n], n));
        var s = XLSX.write(o, { bookType: "xlsx", type: "array" });
        (T(
          new Blob([s], {
            type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          }),
          P(ne) + ".xlsx",
        ),
          c("sheetStatus", "Excel file ready to save."));
      } else if (t === "all" && N.SheetNames.length > 1) {
        var l = N.SheetNames.map(function (u) {
          return { name: P(ne) + "-" + u + "." + i, blob: new Blob([Ce(u, e)], { type: r }) };
        });
        le(l, P(ne) + "-sheets.zip", "sheetStatus");
      } else
        (T(new Blob([Ce(n, e)], { type: r }), P(ne) + "." + i),
          c("sheetStatus", "Ready to save as ." + i + "."));
    } catch (u) {
      c("sheetStatus", "Conversion failed: " + (u.message || u), "err");
    }
  }),
    a("sheetCopy").addEventListener("click", function () {
      if (!N) {
        c("sheetStatus", "Load a spreadsheet first.", "info");
        return;
      }
      X(Ce(a("sheetSelect").value, "tsv"), "sheetStatus");
    }));
  function Xe(e) {
    var t = [],
      n = [],
      i = "",
      r = !1;
    for (var o = 0; o < e.length; o++) {
      var s = e[o],
        l = e[o + 1];
      if (r)
        if (s === '"' && l === '"') ((i += '"'), o++);
        else if (s === '"') r = !1;
        else i += s;
      else if (s === '"') r = !0;
      else if (s === ",") (n.push(i), (i = ""));
      else if (
        s ===
          `
` ||
        s === "\r"
      ) {
        if (
          s === "\r" &&
          l ===
            `
`
        )
          o++;
        (n.push(i), (i = ""), t.push(n), (n = []));
      } else i += s;
    }
    if (i !== "" || n.length) (n.push(i), t.push(n));
    return t.filter(function (u) {
      return u.length > 1 || u[0] !== "";
    });
  }
  function ht(e) {
    return e.map(function (t) {
      return t
        .map(function (n) {
          return (
            (n = String(n == null ? "" : n)),
            /[",\n]/.test(n) ? '"' + n.replace(/"/g, '""') + '"' : n
          );
        })
        .join(",");
    }).join(`
`);
  }
  function mt(e) {
    return e.toLowerCase().replace(/\b\w/g, function (t) {
      return t.toUpperCase();
    });
  }
  (a("textRun").addEventListener("click", function () {
    var e = a("textMode").value,
      t = a("textIn").value,
      n = "";
    if (!t.trim() && e !== "count") {
      c("textStatus", "Type or paste something first.", "info");
      return;
    }
    var i = function (g, w) {
      ((a("textOut").value = g), c("textStatus", w || "Done."));
    };
    try {
      if (e === "json") {
        var r = JSON.parse(t);
        i(JSON.stringify(r, null, 2), "Valid JSON — formatted.");
      } else if (e === "json-min") i(JSON.stringify(JSON.parse(t)), "Valid JSON — minified.");
      else if (e === "csv-json") {
        var o = Xe(t),
          s = o[0] || [];
        i(
          JSON.stringify(
            o.slice(1).map(function (g) {
              var w = {};
              return (
                s.forEach(function (M, L) {
                  w[M] = g[L] == null ? "" : g[L];
                }),
                w
              );
            }),
            null,
            2,
          ),
          "Converted " + Math.max(0, o.length - 1) + " row(s) to JSON.",
        );
      } else if (e === "json-csv") {
        var l = JSON.parse(t);
        if (!Array.isArray(l)) l = [l];
        var u = [];
        (l.forEach(function (g) {
          Object.keys(g || {}).forEach(function (w) {
            if (u.indexOf(w) === -1) u.push(w);
          });
        }),
          i(
            ht(
              [u].concat(
                l.map(function (g) {
                  return u.map(function (w) {
                    return g ? g[w] : "";
                  });
                }),
              ),
            ),
            "Converted " + l.length + " record(s) to CSV.",
          ));
      } else if (e === "b64-enc") i(btoa(unescape(encodeURIComponent(t))));
      else if (e === "b64-dec") i(decodeURIComponent(escape(atob(t.replace(/\s/g, "")))));
      else if (e === "url-enc") i(encodeURIComponent(t));
      else if (e === "url-dec") i(decodeURIComponent(t));
      else if (e === "case")
        i(
          [
            "UPPERCASE: " + t.toUpperCase(),
            "lowercase: " + t.toLowerCase(),
            "Title Case: " + mt(t),
            "Sentence case: " +
              t.toLowerCase().replace(/(^\s*\w|[.!?]\s*\w)/g, function (g) {
                return g.toUpperCase();
              }),
            "camelCase: " +
              t
                .toLowerCase()
                .replace(/[^a-zA-Z0-9]+(.)/g, function (g, w) {
                  return w.toUpperCase();
                })
                .replace(/^./, function (g) {
                  return g.toLowerCase();
                }),
            "snake_case: " +
              t
                .trim()
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, "_")
                .replace(/^_|_$/g, ""),
            "kebab-case: " +
              t
                .trim()
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, "-")
                .replace(/^-|-$/g, ""),
          ].join(`

`),
        );
      else if (e === "count") {
        var f = t.trim() ? t.trim().split(/\s+/).length : 0;
        i(
          "Words: " +
            f +
            `
Characters: ` +
            t.length +
            `
Characters (no spaces): ` +
            t.replace(/\s/g, "").length +
            `
Lines: ` +
            (t
              ? t.split(`
`).length
              : 0) +
            `
Sentences: ` +
            (t.match(/[.!?]+(\s|$)/g) || []).length +
            `
Reading time: ~` +
            Math.max(1, Math.round(f / 200)) +
            " min",
        );
      } else if (e === "sort") {
        var h = t
            .split(
              `
`,
            )
            .map(function (g) {
              return g.trim();
            })
            .filter(Boolean),
          v = Array.from(new Set(h)).sort(function (g, w) {
            return g.localeCompare(w);
          });
        i(
          v.join(`
`),
          h.length + " line(s) → " + v.length + " unique, sorted.",
        );
      } else if (e === "html-enc") i(E(t), "Encoded as HTML entities.");
      else if (e === "html-dec") {
        var m = document.createElement("textarea");
        ((m.innerHTML = t), i(m.value, "Decoded HTML entities."));
      } else if (e === "slug")
        i(
          t
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-+|-+$/g, ""),
          "Slug created.",
        );
      else if (e === "extract") {
        var b = Array.from(
            new Set(t.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g) || []),
          ),
          x = Array.from(new Set(t.match(/https?:\/\/[^\s<>"')]+/g) || []));
        i(
          "Emails (" +
            b.length +
            `):
` +
            (b.join(`
`) || "none") +
            `

URLs (` +
            x.length +
            `):
` +
            (x.join(`
`) || "none"),
        );
      } else if (e === "tidy")
        i(
          t
            .split(
              `
`,
            )
            .map(function (g) {
              return g.replace(/[ \t]+/g, " ").trim();
            })
            .filter(Boolean).join(`
`),
          "Extra spaces and blank lines removed.",
        );
      else if (e === "reverse")
        i(
          t
            .split(
              `
`,
            )
            .reverse().join(`
`),
          "Line order reversed.",
        );
      else if (e === "md-table") {
        var d = Xe(t);
        if (!d.length) throw Error("No CSV rows found.");
        var p = d.reduce(function (w, M) {
            return Math.max(w, M.length);
          }, 0),
          y = function (w) {
            while (w.length < p) w.push("");
            return w;
          },
          S = function (w) {
            return String(w).replace(/\|/g, "\\|");
          },
          h = [
            "| " + y(d[0].slice()).map(S).join(" | ") + " |",
            "| " +
              y([])
                .map(function () {
                  return "---";
                })
                .join(" | ") +
              " |",
          ];
        (d.slice(1).forEach(function (w) {
          h.push("| " + y(w.slice()).map(S).join(" | ") + " |");
        }),
          i(
            h.join(`
`),
            "Markdown table created from " + d.length + " row(s).",
          ));
      } else if (e === "hash") {
        if (!crypto.subtle) {
          c("textStatus", "Hashing needs a secure (https) page in this browser.", "err");
          return;
        }
        crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)).then(function (g) {
          i(
            Array.prototype.map
              .call(new Uint8Array(g), function (w) {
                return w.toString(16).padStart(2, "0");
              })
              .join(""),
            "SHA-256 hash computed.",
          );
        });
      }
    } catch (g) {
      c("textStatus", "Couldn't convert that: " + (g.message || g), "err");
    }
  }),
    a("textCopy").addEventListener("click", function () {
      X(a("textOut").value, "textStatus");
    }),
    a("textSwap").addEventListener("click", function () {
      ((a("textIn").value = a("textOut").value), B("textStatus"));
    }),
    a("textDownload").addEventListener("click", function () {
      if (!a("textOut").value) {
        c("textStatus", "Nothing to download yet.", "info");
        return;
      }
      T(new Blob([a("textOut").value], { type: "text/plain" }), "converted.txt");
    }),
    a("textClear").addEventListener("click", function () {
      ((a("textIn").value = ""), (a("textOut").value = ""), B("textStatus"));
    }),
    a("qrMake").addEventListener("click", function () {
      var e = a("qrText").value.trim();
      if (!e) {
        c("utilStatus", "Enter text or a URL for the QR code.", "info");
        return;
      }
      j("qr")
        .then(function () {
          var t = a("qrBox");
          ((t.innerHTML = ""),
            new QRCode(t, {
              text: e,
              width: 240,
              height: 240,
              correctLevel: QRCode.CorrectLevel.M,
            }),
            (a("qrDownload").disabled = !1),
            c("utilStatus", "QR code ready."));
        })
        .catch(function (t) {
          c("utilStatus", t.message, "err");
        });
    }),
    a("qrDownload").addEventListener("click", function () {
      var e = a("qrBox").querySelector("canvas"),
        t = a("qrBox").querySelector("img");
      if (e)
        e.toBlob(function (n) {
          T(n, "qr-code.png");
        }, "image/png");
      else if (t)
        fetch(t.src)
          .then(function (n) {
            return n.blob();
          })
          .then(function (n) {
            T(n, "qr-code.png");
          })
          .catch(function () {
            c("utilStatus", "Could not prepare the QR image — long-press it to save.", "err");
          });
    }));
  function vt(e, t) {
    var n = "",
      i = new Uint32Array(e);
    crypto.getRandomValues(i);
    for (var r = 0; r < e; r++) n += t[i[r] % t.length];
    return n;
  }
  (a("pwMake").addEventListener("click", function () {
    var e = {
        all: "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%^&*()-_=+",
        alnum: "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789",
        lower: "abcdefghijkmnpqrstuvwxyz23456789",
        pin: "0123456789",
      },
      t = Math.min(128, Math.max(6, +a("pwLen").value || 20));
    a("pwOut").textContent = vt(t, e[a("pwChars").value]);
  }),
    a("pwCopy").addEventListener("click", function () {
      var e = a("pwOut").textContent;
      X(e === "—" ? "" : e, "utilStatus");
    }),
    a("uuidMake").addEventListener("click", function () {
      a("pwOut").textContent = crypto.randomUUID
        ? crypto.randomUUID()
        : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (e) {
            var t = (Math.random() * 16) | 0;
            return (e === "x" ? t : (t & 3) | 8).toString(16);
          });
    }));
  function Ke() {
    var e = a("colorPick").value,
      t = parseInt(e.slice(1, 3), 16),
      n = parseInt(e.slice(3, 5), 16),
      i = parseInt(e.slice(5, 7), 16),
      r = Math.max(t, n, i) / 255,
      o = Math.min(t, n, i) / 255,
      s = (r + o) / 2,
      l = r - o,
      u = 0,
      f = 0;
    if (l) {
      if (((f = s > 0.5 ? l / (2 - r - o) : l / (r + o)), r === t / 255))
        u = (n - i) / 255 / l + (n < i ? 6 : 0);
      else if (r === n / 255) u = (i - t) / 255 / l + 2;
      else u = (t - n) / 255 / l + 4;
      u *= 60;
    }
    a("colorOut").textContent =
      "HEX  " +
      e.toUpperCase() +
      `
RGB  rgb(` +
      t +
      ", " +
      n +
      ", " +
      i +
      `)
HSL  hsl(` +
      Math.round(u) +
      ", " +
      Math.round(f * 100) +
      "%, " +
      Math.round(s * 100) +
      "%)";
  }
  (a("colorPick").addEventListener("input", Ke),
    Ke(),
    a("colorCopy").addEventListener("click", function () {
      X(a("colorPick").value.toUpperCase(), "utilStatus");
    }));
  function Ze(e) {
    var t = new Date(e);
    if (isNaN(t)) {
      a("tsOut").textContent = "That doesn't look like a valid timestamp.";
      return;
    }
    a("tsOut").textContent =
      "Local:  " +
      t.toLocaleString() +
      `
UTC:    ` +
      t.toUTCString() +
      `
ISO:    ` +
      t.toISOString() +
      `
Unix:   ` +
      Math.floor(e / 1000) +
      " s / " +
      e +
      " ms";
  }
  (a("tsConvert").addEventListener("click", function () {
    var e = +a("tsIn").value.trim();
    if (!e) {
      c("utilStatus", "Enter a Unix timestamp first.", "info");
      return;
    }
    (Ze(Math.abs(e) < 1000000000000 ? e * 1000 : e), B("utilStatus"));
  }),
    a("tsNow").addEventListener("click", function () {
      ((a("tsIn").value = Math.floor(Date.now() / 1000)), Ze(Date.now()));
    }));
  function G(e) {
    var t = [];
    return (
      (e = e.replace(/`([^`]+)`/g, function (n, i) {
        return (t.push(i), "\x01" + (t.length - 1) + "\x02");
      })),
      (e = E(e)),
      (e = e.replace(
        /!\[([^\]]*)\]\((https?:[^)\s]+|data:image\/[^)\s]+)\)/g,
        '<img alt="$1" src="$2">',
      )),
      (e = e.replace(
        /\[([^\]]+)\]\((https?:[^)\s]+|mailto:[^)\s]+|#[^)\s]*)\)/g,
        '<a href="$2">$1</a>',
      )),
      (e = e.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")),
      (e = e.replace(/__([^_]+)__/g, "<strong>$1</strong>")),
      (e = e.replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>")),
      (e = e.replace(/~~([^~]+)~~/g, "<del>$1</del>")),
      (e = e.replace(/\u0001(\d+)\u0002/g, function (n, i) {
        return "<code>" + E(t[+i]) + "</code>";
      })),
      e
    );
  }
  function Pe(e) {
    return e
      .trim()
      .replace(/^\||\|$/g, "")
      .split("|")
      .map(function (t) {
        return t.trim();
      });
  }
  function pt(e) {
    var t = String(e).replace(
        /\r\n?/g,
        `
`,
      ).split(`
`),
      n = [],
      i = 0;
    function r(d) {
      return (
        /^#{1,6}\s/.test(d) ||
        /^```/.test(d) ||
        /^>\s?/.test(d) ||
        /^\s*[-*+]\s+/.test(d) ||
        /^\s*\d+[.)]\s+/.test(d) ||
        /^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(d)
      );
    }
    while (i < t.length) {
      var o = t[i];
      if (!o.trim()) {
        i++;
        continue;
      }
      if (/^```/.test(o)) {
        var s = [];
        i++;
        while (i < t.length && !/^```/.test(t[i])) s.push(t[i++]);
        (i++,
          n.push(
            "<pre><code>" +
              E(
                s.join(`
`),
              ) +
              "</code></pre>",
          ));
        continue;
      }
      var l = o.match(/^(#{1,6})\s+(.*)$/);
      if (l) {
        var u = l[1].length;
        (n.push("<h" + u + ">" + G(l[2]) + "</h" + u + ">"), i++);
        continue;
      }
      if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(o)) {
        (n.push("<hr>"), i++);
        continue;
      }
      if (
        o.indexOf("|") > -1 &&
        i + 1 < t.length &&
        /^\s*\|?[\s:|-]+\|?\s*$/.test(t[i + 1]) &&
        t[i + 1].indexOf("-") > -1
      ) {
        var f = Pe(o);
        i += 2;
        var h = [];
        while (i < t.length && t[i].trim() && t[i].indexOf("|") > -1) h.push(Pe(t[i++]));
        n.push(
          "<table><thead><tr>" +
            f
              .map(function (d) {
                return "<th>" + G(d) + "</th>";
              })
              .join("") +
            "</tr></thead><tbody>" +
            h
              .map(function (d) {
                return (
                  "<tr>" +
                  d
                    .map(function (p) {
                      return "<td>" + G(p) + "</td>";
                    })
                    .join("") +
                  "</tr>"
                );
              })
              .join("") +
            "</tbody></table>",
        );
        continue;
      }
      if (/^>\s?/.test(o)) {
        var v = [];
        while (i < t.length && /^>\s?/.test(t[i])) v.push(t[i++].replace(/^>\s?/, ""));
        n.push("<blockquote><p>" + G(v.join(" ")) + "</p></blockquote>");
        continue;
      }
      if (/^\s*[-*+]\s+/.test(o)) {
        var m = [];
        while (i < t.length && /^\s*[-*+]\s+/.test(t[i]))
          m.push(t[i++].replace(/^\s*[-*+]\s+/, ""));
        n.push(
          "<ul>" +
            m
              .map(function (d) {
                return "<li>" + G(d) + "</li>";
              })
              .join("") +
            "</ul>",
        );
        continue;
      }
      if (/^\s*\d+[.)]\s+/.test(o)) {
        var b = [];
        while (i < t.length && /^\s*\d+[.)]\s+/.test(t[i]))
          b.push(t[i++].replace(/^\s*\d+[.)]\s+/, ""));
        n.push(
          "<ol>" +
            b
              .map(function (d) {
                return "<li>" + G(d) + "</li>";
              })
              .join("") +
            "</ol>",
        );
        continue;
      }
      var x = [o.trim()];
      i++;
      while (i < t.length && t[i].trim() && !r(t[i])) x.push(t[i++].trim());
      n.push("<p>" + G(x.join(" ")) + "</p>");
    }
    return n.join(`
`);
  }
  function gt(e) {
    var t = new DOMParser().parseFromString(String(e), "text/html");
    return (
      C("script,style,iframe,object,embed,link,meta,form,input,button,base", t).forEach(
        function (n) {
          n.remove();
        },
      ),
      C("*", t).forEach(function (n) {
        Array.prototype.slice.call(n.attributes).forEach(function (i) {
          var r = i.name.toLowerCase(),
            o = i.value.trim().toLowerCase();
          if (
            r.indexOf("on") === 0 ||
            ((r === "href" || r === "src" || r === "xlink:href") && o.indexOf("javascript:") === 0)
          )
            n.removeAttribute(i.name);
        });
      }),
      t.body.innerHTML
    );
  }
  function bt(e) {
    var t = new DOMParser().parseFromString(String(e), "text/html");
    function n(r) {
      var o = "";
      return (
        Array.prototype.forEach.call(r.childNodes, function (s) {
          if (s.nodeType === 3) o += s.textContent;
          else if (s.nodeType === 1) {
            var l = s.tagName.toLowerCase(),
              u = n(s);
            if (l === "strong" || l === "b") o += "**" + u + "**";
            else if (l === "em" || l === "i") o += "*" + u + "*";
            else if (l === "code") o += "`" + u + "`";
            else if (l === "a") o += "[" + u + "](" + (s.getAttribute("href") || "") + ")";
            else if (l === "img")
              o +=
                "![" + (s.getAttribute("alt") || "") + "](" + (s.getAttribute("src") || "") + ")";
            else if (l === "br")
              o += `
`;
            else o += u;
          }
        }),
        o
      );
    }
    function i(r) {
      var o = [];
      return (
        Array.prototype.forEach.call(r.childNodes, function (s) {
          if (s.nodeType === 3) {
            if (s.textContent.trim()) o.push(s.textContent.trim());
            return;
          }
          if (s.nodeType !== 1) return;
          var l = s.tagName.toLowerCase();
          if (/^h[1-6]$/.test(l)) o.push("######".slice(0, +l[1]) + " " + n(s).trim());
          else if (l === "p" || l === "div") o.push(n(s).trim());
          else if (l === "ul" || l === "ol") {
            var u = C("li", s).map(function (m, b) {
              return (l === "ol" ? b + 1 + ". " : "- ") + n(m).trim();
            });
            o.push(
              u.join(`
`),
            );
          } else if (l === "blockquote")
            o.push(
              "> " +
                n(s)
                  .trim()
                  .replace(
                    /\n/g,
                    `
> `,
                  ),
            );
          else if (l === "pre") o.push("```\n" + s.textContent + "\n```");
          else if (l === "hr") o.push("---");
          else if (l === "table") {
            var f = C("tr", s).map(function (m) {
              return (
                "| " +
                C("th,td", m)
                  .map(function (b) {
                    return n(b).trim();
                  })
                  .join(" | ") +
                " |"
              );
            });
            if (f.length > 1) {
              var h = f[0].split("|").length - 2,
                v = "| " + Array(h).fill("---").join(" | ") + " |";
              f.splice(1, 0, v);
            }
            o.push(
              f.join(`
`),
            );
          } else o.push(n(s).trim());
        }),
        o.filter(Boolean).join(`

`)
      );
    }
    return i(t.body);
  }
  function Y() {
    return a("docSource").value;
  }
  function pe() {
    var e = a("docKind").value,
      t = Y();
    if (e === "md") return pt(t);
    if (e === "html") return gt(t);
    return t
      .split(/\n\s*\n/)
      .filter(function (n) {
        return n.trim();
      })
      .map(function (n) {
        return "<p>" + E(n.trim()).replace(/\n/g, "<br>") + "</p>";
      }).join(`
`);
  }
  function Te() {
    if (a("docKind").value === "text") return Y();
    var e = document.createElement("div");
    return (
      (e.innerHTML = pe()),
      (e.innerText || e.textContent || "")
        .replace(
          /\n{3,}/g,
          `

`,
        )
        .trim()
    );
  }
  function wt() {
    var e = a("docKind").value;
    if (e === "html") return bt(Y());
    return Y();
  }
  function ie() {
    return P(a("docName").value.trim() || "document");
  }
  function ae() {
    if (!Y().trim())
      return (c("docStatus", "Write something or drop a document first.", "info"), !1);
    return !0;
  }
  function de() {
    if (!ae()) return;
    a("docPreview").innerHTML = pe();
    var e = Te(),
      t = e.trim() ? e.trim().split(/\s+/).length : 0;
    ((a("docStats").textContent =
      t +
      " words · " +
      e.length +
      " characters · about " +
      Math.max(1, Math.round(t / 200)) +
      " min read"),
      c("docStatus", "Preview updated."));
  }
  (a("docPreviewBtn").addEventListener("click", de),
    a("docKind").addEventListener("change", function () {
      if (Y().trim()) de();
    }),
    a("docSample").addEventListener("click", function () {
      ((a("docKind").value = "md"),
        (a("docName").value = "sample-notes"),
        (a("docSource").value = `# Meeting notes

A short **sample** document with *Markdown* formatting.

## Action items

- Review the converter
- Share the file
- Celebrate

| Item | Status |
| --- | --- |
| Images | Done |
| Documents | New |

> Everything runs locally in your browser.
`),
        de());
    }),
    K("docDrop", "docInput", "docPick", function (e) {
      var t = e[0];
      if (!t) return;
      if (((a("docName").value = P(t.name)), /\.docx$/i.test(t.name))) {
        (c("docStatus", "Reading " + t.name + "…", "info"),
          j("mammoth")
            .then(function () {
              return t.arrayBuffer();
            })
            .then(function (n) {
              return mammoth.convertToHtml({ arrayBuffer: n });
            })
            .then(function (n) {
              ((a("docKind").value = "html"),
                (a("docSource").value = n.value),
                de(),
                c(
                  "docStatus",
                  "Loaded " +
                    t.name +
                    (n.messages.length
                      ? " (" + n.messages.length + " formatting note(s) from Word)"
                      : "") +
                    ". Download it as HTML, PDF, text or Markdown.",
                ));
            })
            .catch(function (n) {
              c("docStatus", "Could not read that Word file: " + (n.message || n), "err");
            }));
        return;
      }
      if (/\.doc$/i.test(t.name)) {
        c("docStatus", "Old .doc files aren't supported — save it as .docx first.", "err");
        return;
      }
      t.arrayBuffer()
        .then(function (n) {
          var i = new TextDecoder().decode(n);
          ((a("docKind").value = /\.html?$/i.test(t.name)
            ? "html"
            : /\.(md|markdown)$/i.test(t.name)
              ? "md"
              : "text"),
            (a("docSource").value = i),
            de(),
            c("docStatus", "Loaded " + t.name + "."));
        })
        .catch(function (n) {
          c("docStatus", "Could not read that file: " + (n.message || n), "err");
        });
    }),
    a("docDlHtml").addEventListener("click", function () {
      if (!ae()) return;
      var e = E(ie()),
        t =
          `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>` +
          e +
          `</title><style>body{font-family:system-ui,sans-serif;line-height:1.6;max-width:760px;margin:40px auto;padding:0 20px;color:#1c2420}img{max-width:100%}table{border-collapse:collapse}th,td{border:1px solid #ccc;padding:6px 10px;text-align:left}pre{background:#f2f2f2;padding:12px;overflow-x:auto}blockquote{border-left:3px solid #0d7a55;margin-left:0;padding-left:14px;color:#555}</style></head><body>
` +
          pe() +
          `
</body></html>
`;
      (T(new Blob([t], { type: "text/html" }), ie() + ".html"),
        c("docStatus", "HTML file ready to save."));
    }),
    a("docDlTxt").addEventListener("click", function () {
      if (!ae()) return;
      (T(new Blob([Te()], { type: "text/plain" }), ie() + ".txt"),
        c("docStatus", "Text file ready to save."));
    }),
    a("docDlMd").addEventListener("click", function () {
      if (!ae()) return;
      (T(new Blob([wt()], { type: "text/markdown" }), ie() + ".md"),
        c("docStatus", "Markdown file ready to save."));
    }),
    a("docCopyHtml").addEventListener("click", function () {
      if (!ae()) return;
      X(pe(), "docStatus");
    }),
    a("docClear").addEventListener("click", function () {
      ((a("docSource").value = ""),
        (a("docPreview").innerHTML = ""),
        (a("docStats").textContent = ""),
        B("docStatus"));
    }),
    a("docDlPdf").addEventListener("click", function () {
      if (!ae()) return;
      var e = this;
      ((e.disabled = !0), c("docStatus", "Building your PDF…", "info"));
      var t = a("docKind").value === "md",
        n = (t ? Y() : Te()).split(`
`),
        i = 0;
      j("pdflib")
        .then(function () {
          return PDFLib.PDFDocument.create();
        })
        .then(function (r) {
          return Promise.all([
            r.embedFont(PDFLib.StandardFonts.Helvetica),
            r.embedFont(PDFLib.StandardFonts.HelveticaBold),
          ]).then(function (o) {
            var s = o[0],
              l = o[1],
              u = a("docPdfSize").value === "letter" ? [612, 792] : [595.28, 841.89],
              f = 56,
              h = u[0] - f * 2,
              v = null,
              m = 0;
            function b() {
              ((v = r.addPage(u)), (m = u[1] - f));
            }
            function x(p, y, S) {
              var g = p.split(/\s+/).filter(Boolean),
                w = [],
                M = "";
              if (
                (g.forEach(function (L) {
                  while (y.widthOfTextAtSize(L, S) > h && L.length > 1) {
                    var D = L.length - 1;
                    while (D > 1 && y.widthOfTextAtSize(L.slice(0, D), S) > h) D--;
                    if (M) (w.push(M), (M = ""));
                    (w.push(L.slice(0, D)), (L = L.slice(D)));
                  }
                  var z = M ? M + " " + L : L;
                  if (y.widthOfTextAtSize(z, S) <= h) M = z;
                  else {
                    if (M) w.push(M);
                    M = L;
                  }
                }),
                M)
              )
                w.push(M);
              return w.length ? w : [""];
            }
            function d(p, y, S, g) {
              (x(p, y, S).forEach(function (w) {
                if (!v || m < f + S) b();
                if (w)
                  v.drawText(w, {
                    x: f,
                    y: m - S,
                    size: S,
                    font: y,
                    color: PDFLib.rgb(0.11, 0.14, 0.12),
                  });
                m -= S * 1.45;
              }),
                (m -= g || 0));
            }
            return (
              b(),
              n.forEach(function (p) {
                var y = p
                    .replace(/\*\*([^*]+)\*\*/g, "$1")
                    .replace(/\*([^*\n]+)\*/g, "$1")
                    .replace(/`([^`]+)`/g, "$1")
                    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1"),
                  S = Ne(y);
                i += (S.match(/\?/g) || []).length - (y.match(/\?/g) || []).length;
                var g = t && S.match(/^(#{1,6})\s+(.*)$/);
                if (g)
                  ((m -= 6), d(g[2], l, g[1].length === 1 ? 20 : g[1].length === 2 ? 16 : 13, 6));
                else if (!S.trim()) m -= 8;
                else if (t && /^\s*[-*+]\s+/.test(S))
                  d("- " + S.replace(/^\s*[-*+]\s+/, ""), s, 11, 2);
                else if (t && /^\s*\|.*\|\s*$/.test(S)) {
                  if (/^\s*\|[\s:|-]+\|\s*$/.test(S)) return;
                  d(Pe(S).join("   |   "), s, 10.5, 2);
                } else d(S.replace(/^>\s?/, ""), s, 11, 3);
              }),
              r.setTitle(ie()),
              r.save()
            );
          });
        })
        .then(function (r) {
          (T(new Blob([r], { type: "application/pdf" }), ie() + ".pdf"),
            c(
              "docStatus",
              "PDF ready to save." +
                (i > 0
                  ? " Note: " +
                    i +
                    " character(s) outside the PDF font's range were replaced with ?."
                  : ""),
            ));
        })
        .catch(function (r) {
          c("docStatus", "Could not build the PDF: " + (r.message || r), "err");
        })
        .then(function () {
          e.disabled = !1;
        });
    }));
  var q = null,
    J = null,
    re = null,
    oe = 0;
  function Re(e) {
    if (!isFinite(e) || e < 0) return "unknown length";
    e = Math.round(e);
    var t = Math.floor(e / 3600),
      n = Math.floor((e % 3600) / 60),
      i = e % 60;
    return (t ? t + ":" : "") + (t && n < 10 ? "0" : "") + n + ":" + (i < 10 ? "0" : "") + i;
  }
  function De(e, t, n, i) {
    ((a("mediaResults").innerHTML =
      '<div class="result">' +
      (i ? '<img src="' + URL.createObjectURL(i) + '" alt="">' : "") +
      '<div class="meta"><div class="name">' +
      E(t) +
      '</div><div class="sub">' +
      E(n) +
      " · " +
      R(e.size) +
      '</div></div><button class="btn small primary" id="mediaDownload">Download</button></div>'),
      a("mediaDownload").addEventListener("click", function () {
        T(e, t);
      }));
  }
  function ge(e) {
    if (!q) return (c("mediaStatus", "Add an audio or video file first.", "info"), !1);
    if (e === "video" && re !== "video")
      return (
        c("mediaStatus", "That tool needs a video file — the current file is audio.", "info"),
        !1
      );
    return !0;
  }
  (K("mediaDrop", "mediaInput", "mediaPick", function (e) {
    var t = e[0];
    if (!t) return;
    var n = t.type.indexOf("video/") === 0 || /\.(mp4|webm|mov|m4v|ogv)$/i.test(t.name),
      i = t.type.indexOf("audio/") === 0 || /\.(mp3|wav|m4a|ogg|oga|flac|aac)$/i.test(t.name);
    if (!n && !i) {
      c("mediaStatus", "That doesn't look like an audio or video file.", "err");
      return;
    }
    if (J) URL.revokeObjectURL(J);
    ((q = t),
      (re = n ? "video" : "audio"),
      (J = URL.createObjectURL(t)),
      (oe = 0),
      (a("mediaResults").innerHTML = ""));
    var r = document.createElement(re);
    if (((r.controls = !0), (r.src = J), (r.preload = "metadata"), re === "video"))
      r.playsInline = !0;
    ((a("mediaBox").innerHTML = ""),
      a("mediaBox").appendChild(r),
      (a("mediaInfo").innerHTML =
        '<p style="margin:14px 0 0"><b>' +
        E(t.name) +
        "</b> · " +
        R(t.size) +
        (t.type ? " · " + E(t.type) : "") +
        "</p>"),
      r.addEventListener("loadedmetadata", function () {
        if (
          ((oe = r.duration),
          (a("mediaInfo").innerHTML =
            '<p style="margin:14px 0 0"><b>' +
            E(t.name) +
            "</b> · " +
            R(t.size) +
            " · " +
            Re(r.duration) +
            (re === "video" && r.videoWidth
              ? " · " + r.videoWidth + " × " + r.videoHeight + " px"
              : "") +
            "</p>"),
          isFinite(r.duration) && r.duration > 0)
        )
          a("mediaFrameAt").value = Math.min(1, Math.max(0, r.duration / 2)).toFixed(1);
      }),
      r.addEventListener("error", function () {
        c(
          "mediaStatus",
          "This browser can't play that format. Try MP3/WAV audio or MP4/WebM video.",
          "err",
        );
      }),
      c("mediaStatus", "Loaded " + t.name + "."));
  }),
    a("mediaClear").addEventListener("click", function () {
      if (J) URL.revokeObjectURL(J);
      ((q = null),
        (J = null),
        (re = null),
        (oe = 0),
        (a("mediaBox").innerHTML = ""),
        (a("mediaInfo").innerHTML = ""),
        (a("mediaResults").innerHTML = ""),
        B("mediaStatus"));
    }));
  function Ve() {
    return q.arrayBuffer().then(function (e) {
      var t = window.AudioContext || window.webkitAudioContext;
      if (!t) throw Error("This browser has no Web Audio support.");
      var n = new t();
      return new Promise(function (i, r) {
        var o = n.decodeAudioData(
          e.slice(0),
          function (s) {
            i(s);
          },
          function () {
            r(Error("Could not decode the audio in that file. Try MP3, WAV or M4A."));
          },
        );
        if (o && o.catch) o.catch(function () {});
      }).then(function (i) {
        if (n.close) n.close();
        return i;
      });
    });
  }
  function Je(e) {
    var t = Math.max(0, +a("mediaStart").value || 0),
      n = +a("mediaEnd").value || 0;
    if (n <= 0 || n > e.duration) n = e.duration;
    if (t >= n)
      throw Error("Trim start must be before the trim end (" + Re(e.duration) + " total).");
    var i = e.sampleRate,
      r = Math.floor(t * i),
      o = Math.min(e.length, Math.ceil(n * i)),
      s = a("mediaChannels").value,
      l = s === "keep" ? Math.min(2, e.numberOfChannels) : +s,
      u = [],
      f,
      h;
    for (f = 0; f < l; f++) {
      var v = e.getChannelData(Math.min(f, e.numberOfChannels - 1));
      u.push(v.slice(r, o));
    }
    if (l === 1 && e.numberOfChannels > 1 && s !== "keep") {
      var m = e.getChannelData(1).slice(r, o);
      for (h = 0; h < u[0].length; h++) u[0][h] = (u[0][h] + m[h]) / 2;
    }
    if (a("mediaNormalize").value === "yes") {
      var b = 0;
      if (
        (u.forEach(function (d) {
          for (var p = 0; p < d.length; p++) b = Math.max(b, Math.abs(d[p]));
        }),
        b > 0)
      ) {
        var x = 0.891 / b;
        u.forEach(function (d) {
          for (var p = 0; p < d.length; p++) d[p] *= x;
        });
      }
    }
    return { chans: u, sampleRate: i, seconds: (o - r) / i };
  }
  function xt(e, t) {
    var n = e[0].length,
      i = e.length,
      r = new ArrayBuffer(44 + n * i * 2),
      o = new DataView(r);
    function s(v, m) {
      for (var b = 0; b < m.length; b++) o.setUint8(v + b, m.charCodeAt(b));
    }
    (s(0, "RIFF"),
      o.setUint32(4, 36 + n * i * 2, !0),
      s(8, "WAVE"),
      s(12, "fmt "),
      o.setUint32(16, 16, !0),
      o.setUint16(20, 1, !0),
      o.setUint16(22, i, !0),
      o.setUint32(24, t, !0),
      o.setUint32(28, t * i * 2, !0),
      o.setUint16(32, i * 2, !0),
      o.setUint16(34, 16, !0),
      s(36, "data"),
      o.setUint32(40, n * i * 2, !0));
    var l = 44;
    for (var u = 0; u < n; u++)
      for (var f = 0; f < i; f++) {
        var h = Math.max(-1, Math.min(1, e[f][u]));
        (o.setInt16(l, h < 0 ? h * 32768 : h * 32767, !0), (l += 2));
      }
    return new Blob([r], { type: "audio/wav" });
  }
  (a("mediaWav").addEventListener("click", function () {
    if (!ge()) return;
    var e = this;
    ((e.disabled = !0),
      c("mediaStatus", "Decoding and converting to WAV…", "info"),
      Ve()
        .then(function (t) {
          var n = Je(t),
            i = xt(n.chans, n.sampleRate);
          (De(
            i,
            P(q.name) + ".wav",
            Re(n.seconds) + " · " + n.chans.length + " channel(s) · " + n.sampleRate + " Hz",
          ),
            c("mediaStatus", "WAV file ready below."));
        })
        .catch(function (t) {
          c("mediaStatus", t.message || "Audio conversion failed.", "err");
        })
        .then(function () {
          e.disabled = !1;
        }));
  }),
    a("mediaWave").addEventListener("click", function () {
      if (!ge()) return;
      var e = this;
      ((e.disabled = !0),
        c("mediaStatus", "Drawing the waveform…", "info"),
        Ve()
          .then(function (t) {
            var n = Je(t),
              i = n.chans[0],
              r = document.createElement("canvas");
            ((r.width = 1200), (r.height = 360));
            var o = r.getContext("2d");
            ((o.fillStyle = "#ffffff"),
              o.fillRect(0, 0, r.width, r.height),
              (o.strokeStyle = "#d8e0d7"),
              o.beginPath(),
              o.moveTo(0, 180),
              o.lineTo(1200, 180),
              o.stroke(),
              (o.fillStyle = "#0d7a55"));
            var s = 300,
              l = Math.max(1, Math.floor(i.length / s));
            for (var u = 0; u < s; u++) {
              var f = 0,
                h = u * l;
              for (var v = 0; v < l && h + v < i.length; v++) f = Math.max(f, Math.abs(i[h + v]));
              var m = Math.max(2, f * 330);
              o.fillRect(u * 4 + 1, (360 - m) / 2, 2.5, m);
            }
            return Z(r, "image/png");
          })
          .then(function (t) {
            (De(t, P(q.name) + "-waveform.png", "1200 × 360 px", t),
              c("mediaStatus", "Waveform image ready below."));
          })
          .catch(function (t) {
            c("mediaStatus", t.message || "Could not draw the waveform.", "err");
          })
          .then(function () {
            e.disabled = !1;
          }));
    }));
  function Qe(e) {
    return new Promise(function (t, n) {
      var i = document.createElement("video");
      ((i.muted = !0), (i.playsInline = !0), (i.preload = "auto"), (i.src = J));
      var r = !1,
        o = setTimeout(function () {
          if (!r) ((r = !0), n(Error("Timed out reading that video frame.")));
        }, 15000);
      (i.addEventListener("loadedmetadata", function () {
        var s = Math.max(0, Math.min(e, isFinite(i.duration) ? Math.max(0, i.duration - 0.05) : e));
        i.currentTime = s;
      }),
        i.addEventListener("seeked", function () {
          if (r) return;
          ((r = !0), clearTimeout(o));
          var s = document.createElement("canvas");
          ((s.width = i.videoWidth || 640),
            (s.height = i.videoHeight || 360),
            s.getContext("2d").drawImage(i, 0, 0, s.width, s.height),
            Z(s, "image/png").then(function (l) {
              t({ blob: l, w: s.width, h: s.height });
            }, n));
        }),
        i.addEventListener("error", function () {
          if (!r)
            ((r = !0),
              clearTimeout(o),
              n(Error("This browser can't read that video. Try MP4 or WebM.")));
        }));
    });
  }
  (a("mediaFrame").addEventListener("click", function () {
    if (!ge("video")) return;
    var e = this,
      t = Math.max(0, +a("mediaFrameAt").value || 0);
    ((e.disabled = !0),
      c("mediaStatus", "Capturing the frame at " + t + "s…", "info"),
      Qe(t)
        .then(function (n) {
          (De(
            n.blob,
            P(q.name) + "-frame-" + t + "s.png",
            n.w + " × " + n.h + " px at " + t + "s",
            n.blob,
          ),
            c("mediaStatus", "Frame captured below."));
        })
        .catch(function (n) {
          c("mediaStatus", n.message, "err");
        })
        .then(function () {
          e.disabled = !1;
        }));
  }),
    a("mediaFramesZip").addEventListener("click", function () {
      if (!ge("video")) return;
      if (!isFinite(oe) || oe <= 0) {
        c(
          "mediaStatus",
          "Wait for the video to load so its length is known, then try again.",
          "info",
        );
        return;
      }
      var e = Math.max(1, +a("mediaFrameEvery").value || 5),
        t = [];
      for (var n = 0; n < oe && t.length < 30; n += e) t.push(Math.round(n * 10) / 10);
      var i = this;
      ((i.disabled = !0), c("mediaStatus", "Capturing " + t.length + " frame(s)…", "info"));
      var r = [],
        o = Promise.resolve();
      (t.forEach(function (s, l) {
        o = o
          .then(function () {
            return Qe(s);
          })
          .then(function (u) {
            (r.push({
              name: P(q.name) + "-frame-" + String(l + 1).padStart(2, "0") + "-" + s + "s.png",
              blob: u.blob,
            }),
              c("mediaStatus", "Captured " + r.length + " of " + t.length + " frame(s)…", "info"));
          });
      }),
        o
          .then(function () {
            return le(r, P(q.name) + "-frames.zip", "mediaStatus");
          })
          .catch(function (s) {
            c("mediaStatus", s.message || "Frame capture failed.", "err");
          })
          .then(function () {
            i.disabled = !1;
          }));
    }));
  var W = [],
    U = [],
    Fe = "";
  function be() {
    var e = a("zipMakeList");
    if (!W.length) {
      e.innerHTML = '<div class="empty">No files yet — add some above to bundle them.</div>';
      return;
    }
    var t = W.reduce(function (n, i) {
      return n + i.size;
    }, 0);
    ((e.innerHTML =
      W.map(function (n, i) {
        return (
          '<div class="fileitem"><div class="meta"><div class="name">' +
          E(n.name) +
          '</div><div class="sub">' +
          R(n.size) +
          '</div></div><button class="iconbtn" data-zip-del="' +
          i +
          '" aria-label="Remove ' +
          E(n.name) +
          '">×</button></div>'
        );
      }).join("") +
      '<p class="subnote">' +
      W.length +
      " file(s) · " +
      R(t) +
      " before compression</p>"),
      C("[data-zip-del]", e).forEach(function (n) {
        n.addEventListener("click", function () {
          (W.splice(+n.getAttribute("data-zip-del"), 1), be());
        });
      }));
  }
  (K("zipMakeDrop", "zipMakeInput", "zipMakePick", function (e) {
    if (!e.length) return;
    ((W = W.concat(e)), be(), B("archiveStatus"));
  }),
    a("zipMakeClear").addEventListener("click", function () {
      ((W = []), be());
    }),
    be(),
    a("zipMakeBtn").addEventListener("click", function () {
      if (!W.length) {
        c("archiveStatus", "Add at least one file to zip.", "info");
        return;
      }
      var e = this,
        t = +a("zipLevel").value;
      ((e.disabled = !0),
        c("archiveStatus", "Compressing…", "info"),
        j("jszip")
          .then(function () {
            var n = new JSZip(),
              i = {};
            return (
              W.forEach(function (r) {
                var o = r.name;
                if (i[o]) {
                  var s = o.lastIndexOf("."),
                    l = s > 0 ? o.slice(0, s) : o,
                    u = s > 0 ? o.slice(s) : "",
                    f = 2;
                  while (i[l + " (" + f + ")" + u]) f++;
                  o = l + " (" + f + ")" + u;
                }
                ((i[o] = 1), n.file(o, r));
              }),
              n.generateAsync(
                t === 0
                  ? { type: "blob", compression: "STORE" }
                  : { type: "blob", compression: "DEFLATE", compressionOptions: { level: t } },
                function (r) {
                  c("archiveStatus", "Compressing… " + Math.round(r.percent) + "%", "info");
                },
              )
            );
          })
          .then(function (n) {
            var i = P(a("zipMakeName").value.trim() || "archive") + ".zip";
            (T(n, i), c("archiveStatus", "Ready to save: " + i + " (" + R(n.size) + ")."));
          })
          .catch(function (n) {
            c("archiveStatus", "Could not create the ZIP: " + (n.message || n), "err");
          })
          .then(function () {
            e.disabled = !1;
          }));
    }));
  function je() {
    var e = a("zipOpenList");
    if (!U.length) {
      e.innerHTML = '<div class="empty">No ZIP opened yet.</div>';
      return;
    }
    ((e.innerHTML = U.map(function (t, n) {
      var i = /\.(txt|md|markdown|json|csv|tsv|html?|xml|log|ya?ml)$/i.test(t.name);
      return (
        '<div class="fileitem"><div class="meta"><div class="name">' +
        E(t.name) +
        '</div><div class="sub">' +
        (t.size == null ? "" : R(t.size)) +
        "</div></div>" +
        (i ? '<button class="btn small" data-zip-prev="' + n + '">Preview</button>' : "") +
        '<button class="btn small primary" data-zip-get="' +
        n +
        '">Download</button></div>'
      );
    }).join("")),
      C("[data-zip-get]", e).forEach(function (t) {
        t.addEventListener("click", function () {
          var n = U[+t.getAttribute("data-zip-get")];
          n.entry
            .async("blob")
            .then(function (i) {
              (T(i, n.name.split("/").pop() || "file"),
                c("archiveStatus", "Ready to save: " + n.name + "."));
            })
            .catch(function (i) {
              c("archiveStatus", "Could not extract that entry: " + (i.message || i), "err");
            });
        });
      }),
      C("[data-zip-prev]", e).forEach(function (t) {
        t.addEventListener("click", function () {
          var n = U[+t.getAttribute("data-zip-prev")];
          n.entry
            .async("string")
            .then(function (i) {
              (a("zipPreviewWrap").classList.remove("hidden"),
                (a("zipPreview").value =
                  i.length > 20000
                    ? i.slice(0, 20000) +
                      `
… (preview truncated)`
                    : i),
                c("archiveStatus", "Previewing " + n.name + "."));
            })
            .catch(function (i) {
              c("archiveStatus", "Could not preview that entry: " + (i.message || i), "err");
            });
        });
      }));
  }
  (K("zipOpenDrop", "zipOpenInput", "zipOpenPick", function (e) {
    var t = e[0];
    if (!t) return;
    (c("archiveStatus", "Opening " + t.name + "…", "info"),
      j("jszip")
        .then(function () {
          return JSZip.loadAsync(t);
        })
        .then(function (n) {
          ((U = []),
            n.forEach(function (i, r) {
              if (r.dir) return;
              var o =
                r._data && typeof r._data.uncompressedSize === "number"
                  ? r._data.uncompressedSize
                  : null;
              U.push({ name: i, entry: r, size: o });
            }),
            U.sort(function (i, r) {
              return i.name.localeCompare(r.name);
            }),
            je(),
            c(
              "archiveStatus",
              U.length
                ? t.name + " contains " + U.length + " file(s)."
                : "That ZIP has no files inside.",
              U.length ? "ok" : "info",
            ));
        })
        .catch(function (n) {
          ((U = []),
            je(),
            c(
              "archiveStatus",
              "Could not open that ZIP (it may be corrupt or password-protected).",
              "err",
            ));
        }));
  }),
    je());
  function Ge() {
    var e = a("fileToolInput").files[0];
    if (!e) c("archiveStatus", "Choose a file first.", "info");
    return e || null;
  }
  (a("fileHashBtn").addEventListener("click", function () {
    var e = Ge();
    if (!e) return;
    if (!crypto.subtle) {
      c("archiveStatus", "Hashing needs a secure (https) page in this browser.", "err");
      return;
    }
    var t = a("fileHashAlgo").value;
    (c("archiveStatus", "Hashing " + e.name + "…", "info"),
      e
        .arrayBuffer()
        .then(function (n) {
          return crypto.subtle.digest(t, n);
        })
        .then(function (n) {
          var i = Array.prototype.map
            .call(new Uint8Array(n), function (r) {
              return r.toString(16).padStart(2, "0");
            })
            .join("");
          ((Fe = i),
            (a("fileToolOut").textContent =
              e.name +
              " (" +
              R(e.size) +
              `)
` +
              t +
              `:
` +
              i),
            c("archiveStatus", "Hash computed — copy it to compare with a published checksum."));
        })
        .catch(function (n) {
          c("archiveStatus", "Hashing failed: " + (n.message || n), "err");
        }));
  }),
    a("fileB64Btn").addEventListener("click", function () {
      var e = Ge();
      if (!e) return;
      if (e.size > 5242880) {
        c(
          "archiveStatus",
          "That file is over 5 MB — Base64 text that large can freeze the tab. Zip it instead.",
          "err",
        );
        return;
      }
      e.arrayBuffer()
        .then(function (t) {
          var n = new Uint8Array(t),
            i = "";
          for (var r = 0; r < n.length; r += 32768)
            i += String.fromCharCode.apply(null, n.subarray(r, r + 32768));
          var o = btoa(i);
          ((Fe = o),
            (a("fileToolOut").textContent =
              e.name +
              " (" +
              R(e.size) +
              ") as Base64 (" +
              o.length +
              ` characters):
` +
              (o.length > 600 ? o.slice(0, 600) + "…" : o)),
            (a("b64In").value = o),
            (a("b64Name").value = e.name),
            (a("b64Mime").value = e.type || "application/octet-stream"),
            c("archiveStatus", "Base64 ready — Copy result grabs the full text."));
        })
        .catch(function (t) {
          c("archiveStatus", "Could not read that file: " + (t.message || t), "err");
        });
    }),
    a("fileHashCopy").addEventListener("click", function () {
      X(Fe, "archiveStatus");
    }),
    a("b64DecodeBtn").addEventListener("click", function () {
      var e = a("b64In").value.trim();
      if (!e) {
        c("archiveStatus", "Paste some Base64 first.", "info");
        return;
      }
      var t = a("b64Mime").value.trim() || "application/octet-stream",
        n = e.match(/^data:([^;,]+)?(;base64)?,([\s\S]*)$/);
      if (n) {
        if (n[1]) t = n[1];
        e = n[3];
      }
      try {
        var i = atob(e.replace(/\s/g, "")),
          r = new Uint8Array(i.length);
        for (var o = 0; o < i.length; o++) r[o] = i.charCodeAt(o);
        var s = a("b64Name").value.trim() || "decoded-file.bin";
        (T(new Blob([r], { type: t }), s),
          c("archiveStatus", "Decoded " + R(r.length) + " — ready to save " + s + "."));
      } catch (l) {
        c("archiveStatus", "That doesn't look like valid Base64.", "err");
      }
    }));
  var Ye = {
      length: {
        label: "Length",
        units: [
          ["Millimetres (mm)", 0.001],
          ["Centimetres (cm)", 0.01],
          ["Metres (m)", 1],
          ["Kilometres (km)", 1000],
          ["Inches (in)", 0.0254],
          ["Feet (ft)", 0.3048],
          ["Yards (yd)", 0.9144],
          ["Miles (mi)", 1609.344],
          ["Nautical miles", 1852],
        ],
        def: [2, 5],
      },
      mass: {
        label: "Weight",
        units: [
          ["Milligrams (mg)", 0.000001],
          ["Grams (g)", 0.001],
          ["Kilograms (kg)", 1],
          ["Tonnes (t)", 1000],
          ["Ounces (oz)", 0.028349523125],
          ["Pounds (lb)", 0.45359237],
        ],
        def: [2, 5],
      },
      temp: {
        label: "Temperature",
        units: [
          ["Celsius (°C)", "C"],
          ["Fahrenheit (°F)", "F"],
          ["Kelvin (K)", "K"],
        ],
        def: [0, 1],
      },
      data: {
        label: "Data",
        units: [
          ["Bytes (B)", 1],
          ["Kilobytes (KB)", 1000],
          ["Megabytes (MB)", 1e6],
          ["Gigabytes (GB)", 1e9],
          ["Terabytes (TB)", 1000000000000],
          ["Kibibytes (KiB)", 1024],
          ["Mebibytes (MiB)", 1048576],
          ["Gibibytes (GiB)", 1073741824],
        ],
        def: [2, 6],
      },
      volume: {
        label: "Volume",
        units: [
          ["Millilitres (ml)", 0.001],
          ["Litres (L)", 1],
          ["Cubic metres (m³)", 1000],
          ["Teaspoons (tsp)", 0.00492892],
          ["Tablespoons (tbsp)", 0.0147868],
          ["Cups", 0.236588],
          ["US pints", 0.473176],
          ["US quarts", 0.946353],
          ["US gallons", 3.78541],
        ],
        def: [1, 8],
      },
      speed: {
        label: "Speed",
        units: [
          ["Metres/second (m/s)", 1],
          ["Kilometres/hour (km/h)", 0.2777778],
          ["Miles/hour (mph)", 0.44704],
          ["Knots", 0.514444],
          ["Feet/second (ft/s)", 0.3048],
        ],
        def: [1, 2],
      },
      area: {
        label: "Area",
        units: [
          ["Square cm (cm²)", 0.0001],
          ["Square metres (m²)", 1],
          ["Hectares (ha)", 1e4],
          ["Square km (km²)", 1e6],
          ["Square inches (in²)", 0.00064516],
          ["Square feet (ft²)", 0.092903],
          ["Square yards (yd²)", 0.836127],
          ["Acres", 4046.86],
        ],
        def: [1, 5],
      },
      time: {
        label: "Time",
        units: [
          ["Milliseconds (ms)", 0.001],
          ["Seconds (s)", 1],
          ["Minutes (min)", 60],
          ["Hours (h)", 3600],
          ["Days", 86400],
          ["Weeks", 604800],
        ],
        def: [3, 2],
      },
    },
    we = "";
  function et(e) {
    if (!isFinite(e)) return "—";
    if (e !== 0 && (Math.abs(e) >= 1000000000000000 || Math.abs(e) < 0.000001))
      return e.toExponential(6);
    return String(parseFloat(e.toPrecision(10)));
  }
  function tt() {
    var e = Ye[a("unitCat").value],
      t = e.units
        .map(function (n, i) {
          return '<option value="' + i + '">' + E(n[0]) + "</option>";
        })
        .join("");
    ((a("unitFrom").innerHTML = t),
      (a("unitTo").innerHTML = t),
      (a("unitFrom").value = e.def[0]),
      (a("unitTo").value = e.def[1]),
      xe());
  }
  function xe() {
    var e = Ye[a("unitCat").value],
      t = parseFloat(a("unitVal").value),
      n = e.units[+a("unitFrom").value],
      i = e.units[+a("unitTo").value];
    if (!n || !i || isNaN(t)) {
      ((a("unitOut").textContent = "—"), (we = ""));
      return;
    }
    var r;
    if (a("unitCat").value === "temp") {
      var o = n[1] === "C" ? t : n[1] === "F" ? ((t - 32) * 5) / 9 : t - 273.15;
      r = i[1] === "C" ? o : i[1] === "F" ? (o * 9) / 5 + 32 : o + 273.15;
    } else r = (t * n[1]) / i[1];
    ((we = et(t) + " " + n[0] + " = " + et(r) + " " + i[0]), (a("unitOut").textContent = we));
  }
  (a("unitCat").addEventListener("change", tt),
    ["unitVal", "unitFrom", "unitTo"].forEach(function (e) {
      (a(e).addEventListener("input", xe), a(e).addEventListener("change", xe));
    }),
    a("unitSwap").addEventListener("click", function () {
      var e = a("unitFrom").value;
      ((a("unitFrom").value = a("unitTo").value), (a("unitTo").value = e), xe());
    }),
    a("unitCopy").addEventListener("click", function () {
      X(we, "utilStatus");
    }),
    tt(),
    a("jwtDecode").addEventListener("click", function () {
      var e = a("jwtIn").value.trim(),
        t = e.split(".");
      if (t.length !== 3) {
        c("utilStatus", "A JWT has three dot-separated parts — that doesn't look like one.", "err");
        return;
      }
      function n(s) {
        s = s.replace(/-/g, "+").replace(/_/g, "/");
        while (s.length % 4) s += "=";
        return JSON.parse(decodeURIComponent(escape(atob(s))));
      }
      try {
        var i = n(t[0]),
          r = n(t[1]),
          o = ["Header:", JSON.stringify(i, null, 2), "", "Payload:", JSON.stringify(r, null, 2)];
        (["iat", "nbf", "exp"].forEach(function (s) {
          if (typeof r[s] === "number")
            o.push(
              "",
              s +
                " = " +
                new Date(r[s] * 1000).toLocaleString() +
                (s === "exp"
                  ? r[s] * 1000 < Date.now()
                    ? " (expired)"
                    : " (not yet expired)"
                  : ""),
            );
        }),
          (a("jwtOut").textContent = o.join(`
`)),
          c("utilStatus", "Decoded. The signature was not verified."));
      } catch (s) {
        c("utilStatus", "Could not decode that token: " + (s.message || s), "err");
      }
    }));
})();

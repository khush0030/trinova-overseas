"use client";

import { useEffect } from "react";

interface Destination {
  x: number;
  y: number;
  name: string;
  country: string;
  code: string;
  transit: string;
}

export default function LandingPage() {
  useEffect(() => {
    let cancelled = false;
    const cleanups: Array<() => void> = [];

    /* ===== NAV ===== */
    const nav = document.getElementById("nav");
    if (nav) {
      const onScroll = () => {
        nav.classList.toggle("scrolled", window.scrollY > 20);
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      cleanups.push(() => window.removeEventListener("scroll", onScroll));
    }

    /* ===== REVEAL ===== */
    const revealIO = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            revealIO.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    document.querySelectorAll(".reveal").forEach((el) => revealIO.observe(el));
    cleanups.push(() => revealIO.disconnect());

    /* ===== COUNTERS ===== */
    const liveIntervals: ReturnType<typeof setInterval>[] = [];

    function animateCounter(el: HTMLElement) {
      const target = parseInt(el.dataset.target ?? "0", 10);
      const suffix = el.dataset.suffix ?? "";
      const duration = 2200;
      const start = performance.now();
      const isLarge = target >= 1000;

      function tick(now: number) {
        if (cancelled) return;
        const t = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        const val = Math.floor(target * eased);
        el.textContent = isLarge
          ? val.toLocaleString("en-IN") + suffix
          : val + suffix;
        if (t < 1) requestAnimationFrame(tick);
        else if (el.closest(".metric.live")) startLiveTick(el, target, suffix);
      }
      requestAnimationFrame(tick);
    }

    function startLiveTick(el: HTMLElement, base: number, suffix: string) {
      let v = base;
      const id = setInterval(() => {
        v += Math.floor(Math.random() * 5) + 2;
        el.textContent = v.toLocaleString("en-IN") + suffix;
      }, 2400);
      liveIntervals.push(id);
    }

    const counterIO = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            animateCounter(e.target as HTMLElement);
            counterIO.unobserve(e.target);
          }
        });
      },
      { threshold: 0.45 }
    );
    document
      .querySelectorAll<HTMLElement>(".counter")
      .forEach((c) => counterIO.observe(c));
    cleanups.push(() => {
      counterIO.disconnect();
      liveIntervals.forEach((id) => clearInterval(id));
    });

    /* ===== MAP ===== */
    const ORIGIN = {
      x: 870,
      y: 410,
      name: "Mundra",
      country: "India",
      code: "INMUN",
    };

    const DESTINATIONS: Destination[] = [
      { x: 660, y: 420, name: "Fujairah", country: "UAE", code: "AEFUJ", transit: "4–6 days" },
      { x: 645, y: 405, name: "Khor Fakkan", country: "UAE", code: "AEKLF", transit: "4–6 days" },
      { x: 625, y: 425, name: "Jebel Ali", country: "UAE", code: "AEJEA", transit: "5–7 days" },
      { x: 695, y: 470, name: "Salalah", country: "Oman", code: "OMSLL", transit: "5–7 days" },
      { x: 660, y: 445, name: "Sohar", country: "Oman", code: "OMSOH", transit: "4–6 days" },
      { x: 565, y: 430, name: "Jeddah", country: "Saudi Arabia", code: "SAJED", transit: "7–9 days" },
      { x: 615, y: 395, name: "Dammam", country: "Saudi Arabia", code: "SADMM", transit: "6–8 days" },
      { x: 605, y: 380, name: "Hamad", country: "Qatar", code: "QAHMD", transit: "6–8 days" },
      { x: 590, y: 365, name: "Shuwaikh", country: "Kuwait", code: "KWKWI", transit: "7–9 days" },
      { x: 600, y: 388, name: "Bahrain", country: "Bahrain", code: "BHKBS", transit: "7–9 days" },
      { x: 350, y: 175, name: "Rotterdam", country: "Europe", code: "NLRTM", transit: "21–25 days" },
      { x: 1100, y: 430, name: "Singapore", country: "Asia", code: "SGSIN", transit: "11–14 days" },
    ];

    const cityG = document.getElementById("cities") as SVGGElement | null;
    const routeG = document.getElementById("routes") as SVGGElement | null;
    const plane = document.getElementById("plane") as SVGPathElement | null;
    const infoCity = document.getElementById("infoCity");
    const infoTransit = document.getElementById("infoTransit");
    const countryList = document.getElementById("countryList");
    const mapWrap = document.querySelector(".map-svg-wrap");

    if (
      !cityG ||
      !routeG ||
      !plane ||
      !infoCity ||
      !infoTransit ||
      !countryList ||
      !mapWrap
    ) {
      return () => cleanups.forEach((fn) => fn());
    }

    function svgEl<K extends keyof SVGElementTagNameMap>(
      tag: K,
      attrs: Record<string, string | number> = {}
    ): SVGElementTagNameMap[K] {
      const el = document.createElementNS(
        "http://www.w3.org/2000/svg",
        tag
      ) as SVGElementTagNameMap[K];
      for (const [k, v] of Object.entries(attrs))
        el.setAttribute(k, String(v));
      return el;
    }

    function curve(a: { x: number; y: number }, b: { x: number; y: number }) {
      const dx = b.x - a.x,
        dy = b.y - a.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const lift = Math.min(dist * 0.22, 90);
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2 - lift;
      return `M ${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}`;
    }

    // Origin dot
    const originG = svgEl("g", {
      class: "city-dot origin",
      transform: `translate(${ORIGIN.x},${ORIGIN.y})`,
    });
    originG.appendChild(
      svgEl("circle", { class: "outer", r: 14, fill: "#b89968", opacity: 0.25 })
    );
    originG.appendChild(
      svgEl("circle", {
        class: "inner",
        r: 6,
        fill: "#b89968",
        stroke: "#faf6ec",
        "stroke-width": 2,
      })
    );
    const originLabel = svgEl("text", {
      class: "city-label",
      x: 0,
      y: -22,
      "text-anchor": "middle",
    });
    originLabel.textContent = "MUNDRA · INDIA";
    originG.appendChild(originLabel);
    cityG.appendChild(originG);

    // Destinations + routes + pills
    const pillCleanups: Array<() => void> = [];
    const dotCleanups: Array<() => void> = [];

    DESTINATIONS.forEach((d, i) => {
      const path = svgEl("path", {
        d: curve(ORIGIN, d),
        class: "route-line visible",
        "data-i": i,
      });
      routeG.appendChild(path);

      const g = svgEl("g", {
        class: "city-dot",
        transform: `translate(${d.x},${d.y})`,
        "data-i": i,
      });
      g.appendChild(svgEl("circle", { class: "pulse", r: 5, fill: "#3d4a35" }));
      g.appendChild(
        svgEl("circle", {
          class: "outer",
          r: 9,
          fill: "#3d4a35",
          opacity: 0.2,
        })
      );
      g.appendChild(
        svgEl("circle", {
          class: "inner",
          r: 4,
          fill: "#3d4a35",
          stroke: "#faf6ec",
          "stroke-width": 1.5,
        })
      );
      const lbl = svgEl("text", {
        class: "city-label",
        x: 0,
        y: -14,
        "text-anchor": "middle",
      });
      lbl.textContent = d.name.toUpperCase();
      g.appendChild(lbl);
      cityG.appendChild(g);

      const pill = document.createElement("button");
      pill.type = "button";
      pill.className = "country-pill";
      pill.textContent = `${d.name} · ${d.country}`;
      pill.dataset.i = String(i);
      pill.setAttribute(
        "aria-label",
        `Trace route from Mundra to ${d.name}, ${d.country}`
      );
      countryList.appendChild(pill);

      const dotEnter = () => userPick(i);
      const dotClick = () => userPick(i);
      g.addEventListener("mouseenter", dotEnter);
      g.addEventListener("click", dotClick);
      dotCleanups.push(() => {
        g.removeEventListener("mouseenter", dotEnter);
        g.removeEventListener("click", dotClick);
      });

      const pillEnter = () => userPick(i);
      const pillClick = () => userPick(i);
      pill.addEventListener("mouseenter", pillEnter);
      pill.addEventListener("click", pillClick);
      pillCleanups.push(() => {
        pill.removeEventListener("mouseenter", pillEnter);
        pill.removeEventListener("click", pillClick);
      });
    });

    // Animation state
    let activeIdx = 0;
    let activePath: SVGPathElement | null = null;
    let pathLength = 0;
    let progress = 0;
    const autoplay = true;
    let lastUserInteraction = 0;

    function setActive(i: number) {
      activeIdx = i;
      progress = 0;

      document
        .querySelectorAll(".route-line")
        .forEach((p) => p.classList.remove("active"));
      document
        .querySelectorAll(".city-dot[data-i]")
        .forEach((d) => d.classList.remove("active"));
      document
        .querySelectorAll(".country-pill")
        .forEach((p) => p.classList.remove("active"));

      const path = document.querySelector<SVGPathElement>(
        `.route-line[data-i="${i}"]`
      );
      const dot = document.querySelector(`.city-dot[data-i="${i}"]`);
      const pill = document.querySelector(`.country-pill[data-i="${i}"]`);
      if (path) {
        path.classList.add("active");
        activePath = path;
        pathLength = path.getTotalLength();
      }
      if (dot) dot.classList.add("active");
      if (pill) pill.classList.add("active");

      const d = DESTINATIONS[i];
      infoCity!.textContent = `${d.name} · ${d.country}`;
      infoTransit!.textContent = d.transit;
    }

    function flyLoop() {
      if (cancelled) return;
      if (!activePath) {
        requestAnimationFrame(flyLoop);
        return;
      }
      progress += 0.0042;
      if (progress >= 1) {
        progress = 0;
        if (autoplay && performance.now() - lastUserInteraction > 4000) {
          setTimeout(() => {
            if (cancelled) return;
            const next = (activeIdx + 1) % DESTINATIONS.length;
            setActive(next);
          }, 700);
        }
        requestAnimationFrame(flyLoop);
        return;
      }
      const point = activePath.getPointAtLength(pathLength * progress);
      const aheadLen = Math.min(pathLength * (progress + 0.01), pathLength);
      const ahead = activePath.getPointAtLength(aheadLen);
      const angle =
        (Math.atan2(ahead.y - point.y, ahead.x - point.x) * 180) / Math.PI;
      plane!.setAttribute(
        "transform",
        `translate(${point.x}, ${point.y}) rotate(${angle})`
      );
      requestAnimationFrame(flyLoop);
    }

    function userPick(i: number) {
      lastUserInteraction = performance.now();
      setActive(i);
    }

    // Start when map enters viewport
    const mapIO = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            setActive(0);
            flyLoop();
            obs.disconnect();
          }
        });
      },
      { threshold: 0.2 }
    );
    mapIO.observe(mapWrap);

    cleanups.push(() => {
      mapIO.disconnect();
      pillCleanups.forEach((fn) => fn());
      dotCleanups.forEach((fn) => fn());
      // Reset imperatively-built children so re-mount starts clean.
      while (cityG.firstChild) cityG.removeChild(cityG.firstChild);
      while (routeG.firstChild) routeG.removeChild(routeG.firstChild);
      while (countryList.firstChild)
        countryList.removeChild(countryList.firstChild);
    });

    return () => {
      cancelled = true;
      cleanups.forEach((fn) => fn());
    };
  }, []);

  return (
    <>
      {/* ==================== NAV ==================== */}
      <nav id="nav">
        <a href="#" className="logo">
          Trinova <span>overseas</span>
        </a>
        <div className="nav-links">
          <a href="#farm">Farm</a>
          <a href="#product">Product</a>
          <a href="#process">Process</a>
          <a href="#map">Markets</a>
          <a href="#contact" className="nav-cta">
            Enquire
          </a>
        </div>
      </nav>

      {/* ==================== HERO ==================== */}
      <section className="hero">
        <div className="hero-content">
          <div className="eyebrow">Indore · Madhya Pradesh · India</div>
          <h1>
            Premium Indian
            <br />
            <em>Cavendish G-9</em>
            <br />
            <span className="accent">bananas</span>, farm to port.
          </h1>
          <p className="hero-sub">
            Direct from our own plantations in the Nimar belt — hand-sorted,
            Grade A+, FSSAI &amp; APEDA certified. Loaded weekly from Mundra
            to importers worldwide.
          </p>
          <div className="hero-cta">
            <a href="#contact" className="btn-primary">
              Request a quote
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path
                  d="M1 7H13M13 7L7 1M13 7L7 13"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
              </svg>
            </a>
            <a href="#product" className="btn-secondary">
              View specifications
            </a>
          </div>
          <div className="hero-meta">
            <div className="hero-meta-item">
              <div className="hero-meta-num">50+</div>
              <div className="hero-meta-label">Acres owned</div>
            </div>
            <div className="hero-meta-item">
              <div className="hero-meta-num">18 MT</div>
              <div className="hero-meta-label">Per reefer</div>
            </div>
            <div className="hero-meta-item">
              <div className="hero-meta-num">4–7 days</div>
              <div className="hero-meta-label">to GCC ports</div>
            </div>
            <div className="hero-meta-item">
              <div className="hero-meta-num">25–30</div>
              <div className="hero-meta-label">Days shelf life</div>
            </div>
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-badge">
            <span className="dot"></span> Harvest Season Live
          </div>
          <div className="hero-img hero-img-1">
            <img
              src="/assets/farm-tree-1.jpg"
              alt="Bunch of Cavendish G-9 on the tree"
            />
          </div>
          <div className="hero-img hero-img-2">
            <img src="/assets/hero-bunch.jpg" alt="Hand-sorted Grade A+ bunch" />
          </div>
          <div className="hero-img hero-img-3">
            <img src="/assets/canopy.jpg" alt="Banana canopy" />
          </div>
        </div>
      </section>

      {/* ==================== METRICS ==================== */}
      <section className="metrics">
        <div className="metrics-head reveal">
          <div>
            <div className="section-label">Live Numbers</div>
            <h2>
              From <em>Indian soil</em>
              <br />
              to the world&apos;s tables.
            </h2>
          </div>
          <p className="metrics-intro">
            Every figure below ticks in real time as you read. Our scale
            isn&apos;t a footnote — it&apos;s the reason buyers in eight
            countries trust us with weekly shipments.
          </p>
        </div>

        <div className="metrics-grid reveal delay-1">
          <div className="metric live">
            <div className="metric-num">
              <span className="counter" data-target="2847500">
                0
              </span>
              <span className="unit">kg</span>
            </div>
            <div className="metric-label">Produce Harvested · 2026</div>
            <div className="metric-context">growing every harvest</div>
          </div>
          <div className="metric live">
            <div className="metric-num">
              <span className="counter" data-target="1962400">
                0
              </span>
              <span className="unit">kg</span>
            </div>
            <div className="metric-label">Exported This Year</div>
            <div className="metric-context">across 8 countries</div>
          </div>
          <div className="metric">
            <div className="metric-num">
              <span className="counter" data-target="50" data-suffix="+">
                0
              </span>
              <span className="unit">acres</span>
            </div>
            <div className="metric-label">Owned Plantations</div>
            <div className="metric-context">Nimar belt, MP</div>
          </div>
          <div className="metric">
            <div className="metric-num">
              <span className="counter" data-target="18">
                0
              </span>
              <span className="unit">MT/reefer</span>
            </div>
            <div className="metric-label">Per 20ft Container</div>
            <div className="metric-context">13–14°C continuous</div>
          </div>
        </div>
      </section>

      {/* ==================== FARM ==================== */}
      <section className="farm" id="farm">
        <div className="farm-text reveal">
          <div className="section-label">Our Plantations</div>
          <h2>
            From the <em>Nimar belt</em>
            <br />
            of Madhya Pradesh.
          </h2>
          <p>
            Our plantations lie in Barwani district, on the fertile black-cotton
            soil along the Narmada river. The combination of mineral-rich earth,
            abundant irrigation, and minimal pest pressure produces some of
            India&apos;s largest, sweetest, longest-shelf-life Cavendish.
          </p>
          <p>
            Every plant is tissue-culture Grand Naine — uniform finger length,
            predictable bunch weight, clean disease history. Drip irrigation
            across the estate. Resident agronomists supervising pruning,
            propping, and harvest timing.
          </p>
          <div className="farm-quote">
            &quot;Every carton, every container, every shipment — direct from
            soil we tend ourselves.&quot;
          </div>
        </div>
        <div className="farm-visual reveal delay-1">
          <div className="farm-img farm-img-1">
            <img src="/assets/farm-tree-2.jpg" alt="Banana bunch on the tree" />
          </div>
          <div className="farm-img farm-img-2">
            <img
              src="/assets/plantation-wide.jpg"
              alt="Wide plantation view"
            />
          </div>
          <div className="farm-tag">
            <span className="farm-tag-num">25–30</span>
            <span className="farm-tag-label">days shelf life</span>
          </div>
        </div>
      </section>

      {/* ==================== SPECS ==================== */}
      <section className="specs" id="product">
        <div className="specs-inner">
          <div className="specs-head reveal">
            <div>
              <div className="section-label">Cavendish G-9</div>
              <h2>
                Hand-sorted,
                <br />
                <em>export grade</em>.
              </h2>
            </div>
            <p className="specs-tagline">
              Each hand is photographed at packhouse before loading. Each carton
              is sealed under direct supervision. Each container is logged at
              13–14°C for the full transit.
            </p>
          </div>

          <div className="specs-layout">
            <div className="specs-grid reveal delay-1">
              <div className="spec-row">
                <div className="spec-key">Variety</div>
                <div className="spec-val">Grand Naine</div>
              </div>
              <div className="spec-row">
                <div className="spec-key">HS Code</div>
                <div className="spec-val">0803 9010</div>
              </div>
              <div className="spec-row">
                <div className="spec-key">Grade</div>
                <div className="spec-val">Export A+</div>
              </div>
              <div className="spec-row">
                <div className="spec-key">Origin</div>
                <div className="spec-val">Madhya Pradesh</div>
              </div>
              <div className="spec-row">
                <div className="spec-key">Finger Length</div>
                <div className="spec-val">18 – 24 cm</div>
              </div>
              <div className="spec-row">
                <div className="spec-key">Colour</div>
                <div className="spec-val">Natural Green</div>
              </div>
              <div className="spec-row">
                <div className="spec-key">Carton Weight</div>
                <div className="spec-val">5 / 7 / 13.5 / 18 kg</div>
              </div>
              <div className="spec-row">
                <div className="spec-key">Shelf Life</div>
                <div className="spec-val">25 – 30 days</div>
              </div>
              <div className="spec-row">
                <div className="spec-key">Loading Port</div>
                <div className="spec-val">Mundra · INMUN</div>
              </div>
            </div>
            <div className="specs-photo reveal delay-2">
              <img
                src="/assets/product-detail.jpg"
                alt="Close-up of Cavendish G-9 hands on the plant"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ==================== PROCESS ==================== */}
      <section className="process" id="process">
        <div className="process-head reveal">
          <div className="section-label">Farm to Container</div>
          <h2>
            Nine steps,
            <br />
            <em>zero quality drift</em>.
          </h2>
        </div>
        <div className="process-grid">
          <div className="proc-card reveal">
            <div className="proc-num">01 / 09</div>
            <h3>Precise green harvest</h3>
            <p>
              Hands cut at colour 1–2 — deep green, full calibre — by trained
              crews to lock in 25–30 days of shelf life.
            </p>
          </div>
          <div className="proc-card reveal delay-1">
            <div className="proc-num">02 / 09</div>
            <h3>De-handing &amp; wash</h3>
            <p>
              Latex removed in shaded de-handing tanks. Hands cleaned and crated
              for transport to the packhouse.
            </p>
          </div>
          <div className="proc-card reveal delay-2">
            <div className="proc-num">03 / 09</div>
            <h3>Hand-sort inspection</h3>
            <p>
              Every hand inspected for finger count, length, curvature, finish,
              defects. Only Grade A+ moves forward.
            </p>
          </div>
          <div className="proc-card reveal">
            <div className="proc-num">04 / 09</div>
            <h3>Sanitisation</h3>
            <p>
              Sanitising rinse to control fungal load. Cut crown sealed before
              packing begins.
            </p>
          </div>
          <div className="proc-card reveal delay-1">
            <div className="proc-num">05 / 09</div>
            <h3>5-ply packing</h3>
            <p>
              Packed in food-grade lined corrugated cartons with 16 ventilation
              holes. 5 / 7 / 13.5 / 18 kg options.
            </p>
          </div>
          <div className="proc-card reveal delay-2">
            <div className="proc-num">06 / 09</div>
            <h3>Pre-cooling</h3>
            <p>
              Cartons brought to 13–14°C in dedicated chambers before container
              loading — critical for reefer integrity.
            </p>
          </div>
          <div className="proc-card reveal">
            <div className="proc-num">07 / 09</div>
            <h3>Reefer load · Mundra</h3>
            <p>
              Air-flow stowage pattern, electronic logger inside container,
              sealed under our supervision.
            </p>
          </div>
          <div className="proc-card reveal delay-1">
            <div className="proc-num">08 / 09</div>
            <h3>9-document pack</h3>
            <p>
              BL, Phyto, COO, FSSAI, APEDA, temperature log — full export
              package issued for every shipment.
            </p>
          </div>
          <div className="proc-card reveal delay-2">
            <div className="proc-num">09 / 09</div>
            <h3>Transit &amp; discharge</h3>
            <p>
              Mundra to GCC ports in 4–7 days. Continuous 13–14°C reefer
              monitoring through to your port.
            </p>
          </div>
        </div>
      </section>

      {/* ==================== MAP ==================== */}
      <section className="map-section" id="map">
        <div className="map-head reveal">
          <div className="section-label">Where We Ship</div>
          <h2>
            From Mundra,
            <br />
            <em>across the world</em>.
          </h2>
          <p>
            Weekly direct reefer service operated by Maersk, CMA CGM, and MSC.
            Hover or tap a destination to trace its route.
          </p>
        </div>

        <div className="map-wrap reveal delay-1">
          <div className="map-info">
            <div className="map-info-block">
              <div className="map-info-label">Origin</div>
              <div className="map-info-value">Mundra · INMUN</div>
            </div>
            <div className="map-info-block">
              <div className="map-info-label">Currently tracking</div>
              <div className="map-info-value" id="infoCity">
                Fujairah · UAE
              </div>
            </div>
            <div className="map-info-block">
              <div className="map-info-label">Transit time</div>
              <div className="map-info-value transit" id="infoTransit">
                4–6 days
              </div>
            </div>
          </div>

          <div className="map-svg-wrap">
            <svg
              viewBox="0 0 1280 720"
              xmlns="http://www.w3.org/2000/svg"
              preserveAspectRatio="xMidYMid meet"
              aria-label="Export route map from Mundra to global destinations"
            >
              {/* Grid lines */}
              <g>
                <line className="grid-line" x1="0" y1="180" x2="1280" y2="180" />
                <line className="grid-line" x1="0" y1="360" x2="1280" y2="360" />
                <line className="grid-line" x1="0" y1="540" x2="1280" y2="540" />
                <line className="grid-line" x1="320" y1="0" x2="320" y2="720" />
                <line className="grid-line" x1="640" y1="0" x2="640" y2="720" />
                <line className="grid-line" x1="960" y1="0" x2="960" y2="720" />
              </g>

              {/* Stylized landmasses */}
              <path
                className="land"
                d="M 220 130 Q 280 100 360 110 Q 430 115 480 145 Q 510 175 495 215 Q 470 250 410 255 Q 340 260 280 240 Q 230 215 215 175 Q 205 145 220 130 Z"
              />
              <path
                className="land"
                d="M 280 280 Q 360 270 430 290 Q 480 310 500 360 Q 510 430 480 510 Q 450 580 400 605 Q 345 615 305 580 Q 270 535 265 470 Q 260 380 270 320 Q 275 295 280 280 Z"
              />
              <path
                className="land"
                d="M 510 320 Q 580 300 640 320 Q 690 345 705 400 Q 700 460 660 495 Q 605 520 560 505 Q 520 480 510 430 Q 500 380 510 320 Z"
              />
              <path
                className="land"
                d="M 700 270 Q 770 250 830 270 Q 870 295 870 335 Q 855 370 810 380 Q 760 385 720 370 Q 695 345 690 310 Q 690 285 700 270 Z"
              />
              <path
                className="india-land"
                d="M 850 300 Q 905 285 955 305 Q 1000 325 1015 365 Q 1015 415 985 460 Q 950 510 915 530 Q 885 525 870 480 Q 855 435 850 390 Q 845 340 850 300 Z"
              />
              <path
                className="land"
                d="M 1030 350 Q 1085 340 1135 360 Q 1175 385 1180 425 Q 1170 465 1130 480 Q 1085 485 1050 465 Q 1025 440 1025 405 Q 1025 375 1030 350 Z"
              />
              <path
                className="land"
                d="M 1010 200 Q 1080 180 1160 200 Q 1220 220 1235 265 Q 1230 310 1190 330 Q 1130 340 1075 325 Q 1025 305 1010 270 Q 1000 230 1010 200 Z"
              />

              {/* Routes (built by JS) */}
              <g id="routes"></g>

              {/* Cities (built by JS) */}
              <g id="cities"></g>

              {/* Plane (built by JS) */}
              <g id="planeGroup">
                <path
                  id="plane"
                  d="M -10 -1.5 L 0 -1.5 L 5 -6 L 8 -6 L 4.5 -1.5 L 11 -1.5 L 11 1.5 L 4.5 1.5 L 8 6 L 5 6 L 0 1.5 L -10 1.5 Z"
                  transform="translate(-100,-100)"
                />
              </g>
            </svg>
          </div>

          <div className="country-list" id="countryList"></div>

          <div className="map-legend">
            <div className="legend-item">
              <span className="legend-dot origin"></span> Mundra (Origin)
            </div>
            <div className="legend-item">
              <span className="legend-dot dest"></span> Destination Port
            </div>
            <div className="legend-item">
              <span className="legend-line"></span> Reefer Route
            </div>
          </div>
        </div>
      </section>

      {/* ==================== WHY ==================== */}
      <section className="why">
        <div className="why-grid">
          <div className="reveal">
            <div className="section-label">Why Us</div>
            <h2>
              Direct, accountable, <em>no drift</em>.
            </h2>
          </div>
          <div className="why-list">
            <div className="why-item reveal">
              <div className="why-num">01</div>
              <div>
                <h3>Direct from our farms</h3>
                <p>
                  We own and operate the plantations. No broker, no
                  intermediary trader. The fruit you receive is the fruit we
                  grew.
                </p>
              </div>
            </div>
            <div className="why-item reveal delay-1">
              <div className="why-num">02</div>
              <div>
                <h3>Hand-sorted Grade A+</h3>
                <p>
                  Every carton hand-sorted for finger length, curvature, finish
                  and calibre. Never machine-graded leftovers.
                </p>
              </div>
            </div>
            <div className="why-item reveal delay-2">
              <div className="why-num">03</div>
              <div>
                <h3>Speed to market</h3>
                <p>
                  Mundra is India&apos;s fastest container port. Container
                  ships within 7–10 days of order; GCC in 4–7 days.
                </p>
              </div>
            </div>
            <div className="why-item reveal">
              <div className="why-num">04</div>
              <div>
                <h3>Flexible packaging</h3>
                <p>
                  Bulk wholesale (13.5 / 18 kg) for traders. Retail-ready (5 /
                  7 kg) for hypermarkets. Custom labelling, your brand or ours.
                </p>
              </div>
            </div>
            <div className="why-item reveal delay-1">
              <div className="why-num">05</div>
              <div>
                <h3>Complete documentation</h3>
                <p>
                  Full 9-document export pack on every shipment. No missing
                  paperwork. No discharge delays.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== CTA ==================== */}
      <section className="cta-section" id="contact">
        <div className="cta-inner reveal">
          <div className="section-label">Get In Touch</div>
          <h2>
            Let&apos;s start a <em>conversation</em>.
          </h2>
          <p>
            We respond to every serious trade enquiry within 12 hours. Tell us
            your destination port, volume, carton size, and target ETA —
            we&apos;ll send a formal proforma invoice within 24 hours.
          </p>
          <div className="cta-row">
            <a
              href="mailto:ysbhatia@trinovaoverseas.com"
              className="btn-primary"
            >
              Email Trade Desk
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path
                  d="M1 7H13M13 7L7 1M13 7L7 13"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
              </svg>
            </a>
            <a href="tel:+918435145000" className="btn-secondary">
              +91 84351 45000
            </a>
          </div>
        </div>
      </section>

      {/* ==================== FOOTER ==================== */}
      <footer>
        <div className="foot-grid">
          <div className="foot-brand">
            <div className="logo">
              Trinova <span>overseas</span>
            </div>
            <p>
              Premium Indian G-9 bananas. Farm to port. Direct from the Nimar
              belt of Madhya Pradesh to international importers worldwide.
            </p>
          </div>
          <div className="foot-col">
            <h4>Trade Desk</h4>
            <a href="mailto:ysbhatia@trinovaoverseas.com">
              ysbhatia@trinovaoverseas.com
            </a>
            <a href="tel:+918435145000">+91 84351 45000</a>
            <p>Y. S. Bhatia · Director</p>
          </div>
          <div className="foot-col">
            <h4>Locations</h4>
            <p>HQ — Indore, MP</p>
            <p>Farm — Barwani, Nimar</p>
            <p>Port — Mundra (INMUN)</p>
          </div>
          <div className="foot-col">
            <h4>Compliance</h4>
            <p>FSSAI · APEDA · IEC</p>
            <p>HACCP · GAP · GSO</p>
            <p>Phyto · COO · BL</p>
          </div>
        </div>
        <div className="foot-bottom">
          <div>© 2026 Trinova Overseas. All rights reserved.</div>
          <div>Indore · Madhya Pradesh · India 452 001</div>
        </div>
      </footer>
    </>
  );
}

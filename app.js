/**
 * PORTFOLIO HERO 3D MASKED EXPERIENCE
 * Interactive 3D Depth, Layered Masked Typography, and Lingering Cursor Light Trails
 */

(function () {
  'use strict';

  // =========================================================
  // STATE & CONFIGURATION
  // =========================================================
  const config = {
    name: 'NIVEDH',
    title: 'Senior Interactive Developer & Visual Designer',
    intro: 'Architecting next-generation digital experiences where high-fidelity 3D spatial design, creative engineering, and intuitive aesthetics merge seamlessly.',
    maxTiltX: 12, // max degrees X rotation
    maxTiltY: 14, // max degrees Y rotation
    tiltMultiplier: 1.0,
    trailDecaySeconds: 2.5,
    trailRadius: 80,
    currentPalette: 'sunset',
    palettes: {
      sunset: {
        r: 255, g: 90, b: 35,
        core: [255, 185, 115],
        edge: [255, 130, 70],
        ambient1: 'rgba(255, 107, 53, 0.18)',
        ambient2: 'rgba(255, 87, 34, 0.12)'
      },
      amber: {
        r: 245, g: 158, b: 11,
        core: [255, 225, 130],
        edge: [251, 185, 45],
        ambient1: 'rgba(245, 158, 11, 0.16)',
        ambient2: 'rgba(217, 119, 6, 0.12)'
      },
      coral: {
        r: 239, g: 68, b: 68,
        core: [255, 175, 165],
        edge: [255, 115, 90],
        ambient1: 'rgba(239, 68, 68, 0.16)',
        ambient2: 'rgba(248, 113, 113, 0.12)'
      },
      electric: {
        r: 2, g: 132, b: 199,
        core: [150, 225, 255],
        edge: [65, 170, 245],
        ambient1: 'rgba(14, 165, 233, 0.16)',
        ambient2: 'rgba(99, 102, 241, 0.12)'
      },
      monochrome: {
        r: 35, g: 45, b: 62,
        core: [130, 145, 168],
        edge: [70, 85, 105],
        ambient1: 'rgba(15, 23, 42, 0.12)',
        ambient2: 'rgba(71, 85, 105, 0.08)'
      }
    }
  };

  // DOM Elements
  const stageViewport = document.getElementById('stageViewport');
  const stage3D = document.getElementById('stage3D');
  const nameCanvas = document.getElementById('nameCanvas');
  const nameCtx = nameCanvas.getContext('2d');
  const portraitImg = document.getElementById('portraitImg');
  const navBrandName = document.getElementById('navBrandName');
  const displayTitle = document.getElementById('displayTitle');
  const displayIntro = document.getElementById('displayIntro');

  // Controls Menu & Drawer Elements
  const controlsMenuWrapper = document.getElementById('controlsMenuWrapper');
  const controlsMenuToggleBtn = document.getElementById('controlsMenuToggleBtn');
  const controlsBtnText = document.getElementById('controlsBtnText');
  const controlsDropdown = document.getElementById('controlsDropdown');
  const dropdownCustomizeBtn = document.getElementById('dropdownCustomizeBtn');
  const dropdownPreviewBtn = document.getElementById('dropdownPreviewBtn');
  const previewToggleSwitch = document.getElementById('previewToggleSwitch');
  const previewModeDesc = document.getElementById('previewModeDesc');
  const closePanelBtn = document.getElementById('closePanelBtn');
  const controlPanel = document.getElementById('controlPanel');
  const inputName = document.getElementById('inputName');
  const inputTitle = document.getElementById('inputTitle');
  const inputIntro = document.getElementById('inputIntro');
  const photoFileInput = document.getElementById('photoFileInput');
  const useDefaultPhotoBtn = document.getElementById('useDefaultPhotoBtn');
  const decaySlider = document.getElementById('decaySlider');
  const decayValDisplay = document.getElementById('decayValDisplay');
  const tiltSlider = document.getElementById('tiltSlider');
  const tiltValDisplay = document.getElementById('tiltValDisplay');
  const paletteSelector = document.getElementById('paletteSelector');

  // Ambient glows
  const ambientGlow1 = document.querySelector('.glow-1');
  const ambientGlow2 = document.querySelector('.glow-2');

  // Offscreen trail canvas for memory & compositing
  const trailCanvas = document.createElement('canvas');
  const trailCtx = trailCanvas.getContext('2d');

  // Offscreen text mask canvas
  const textMaskCanvas = document.createElement('canvas');
  const textMaskCtx = textMaskCanvas.getContext('2d');

  // Interaction State
  let mouse = {
    x: window.innerWidth * 0.5,
    y: window.innerHeight * 0.45,
    targetX: window.innerWidth * 0.5,
    targetY: window.innerHeight * 0.45,
    normX: 0,
    normY: 0,
    currNormX: 0,
    currNormY: 0,
    isHovering: true
  };

  // Lingering Trail Points
  const trailPoints = [];
  let lastPointTime = 0;

  // =========================================================
  // CANVAS SIZING & RESOLUTION HANDLING
  // =========================================================
  let dpr = window.devicePixelRatio || 1;
  let width = 0;
  let height = 0;

  let cachedTypography = { key: '', fontSize: 0, textWidth: 0 };

  function resizeCanvases() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;

    [nameCanvas, trailCanvas, textMaskCanvas].forEach(c => {
      c.width = Math.floor(width * dpr);
      c.height = Math.floor(height * dpr);
    });

    nameCanvas.style.width = width + 'px';
    nameCanvas.style.height = height + 'px';

    nameCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    trailCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    textMaskCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    cachedTypography.key = '';
  }

  window.addEventListener('resize', () => {
    resizeCanvases();
  });

  // Re-calculate font metrics once custom web fonts are fully downloaded
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      cachedTypography.key = '';
    });
  }

  // =========================================================
  // TYPOGRAPHY RENDERING & RESPONSIVE METRICS
  // =========================================================
  function getOptimalTypography(text, targetCtx) {
    const key = `${text}_${width}_${height}`;
    if (cachedTypography.key === key && cachedTypography.fontSize > 0) {
      return cachedTypography;
    }

    // Ample side margins so N's first stroke and H's last stroke are never clipped
    const isMobile = width < 768;
    const maxAllowedWidth = Math.min(width * (isMobile ? 0.92 : 0.82), 1250);
    const maxAllowedHeight = height * 0.36;

    // Bigger, bolder, heroic display typography (prominently visible)
    let size = Math.floor(Math.min(height * 0.28, width * 0.16, 235));
    size = Math.max(size, 44);

    targetCtx.save();
    targetCtx.font = `900 ${size}px 'Syne', 'Space Grotesk', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`;
    if ('letterSpacing' in targetCtx) {
      targetCtx.letterSpacing = '0.04em';
    }

    let measured = targetCtx.measureText(text).width;
    if (measured > 0 && measured > maxAllowedWidth) {
      size = Math.floor(size * (maxAllowedWidth / measured));
    }

    if (size > maxAllowedHeight) {
      size = Math.floor(maxAllowedHeight);
    }
    size = Math.min(Math.max(size, 36), 235);

    targetCtx.font = `900 ${size}px 'Syne', 'Space Grotesk', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`;
    const finalMeasuredWidth = targetCtx.measureText(text).width;
    targetCtx.restore();

    cachedTypography = {
      key,
      fontSize: size,
      textWidth: finalMeasuredWidth
    };

    return cachedTypography;
  }

  function renderNameTypography(targetCtx, fillStyle, strokeStyle = null) {
    const text = config.name.toUpperCase();
    const typo = getOptimalTypography(text, targetCtx);
    const fontSize = typo.fontSize;

    targetCtx.save();
    targetCtx.font = `900 ${fontSize}px 'Syne', 'Space Grotesk', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`;
    targetCtx.textAlign = 'center';
    targetCtx.textBaseline = 'middle';
    if ('letterSpacing' in targetCtx) {
      targetCtx.letterSpacing = '0.04em';
    }

    // Centered at height * 0.29: sits gracefully in upper background behind portrait
    const textY = height * 0.29;

    if (fillStyle) {
      targetCtx.fillStyle = fillStyle;
      targetCtx.fillText(text, width / 2, textY);
    }

    if (strokeStyle) {
      targetCtx.strokeStyle = strokeStyle;
      targetCtx.lineWidth = Math.max(fontSize * 0.018, 2.6);
      targetCtx.strokeText(text, width / 2, textY);
    }

    targetCtx.restore();
  }

  // =========================================================
  // FLUID LIQUID DISPERSION (Milk Mixing in Water Physics)
  // =========================================================
  let lastPos = { x: null, y: null };
  let trackpadVirtualX = null;

  function addFluidDroplet(targetX, targetY) {
    const now = performance.now();
    const activePalette = config.palettes[config.currentPalette];

    if (lastPos.x === null || lastPos.y === null) {
      lastPos.x = targetX;
      lastPos.y = targetY;
    }

    const dx = targetX - lastPos.x;
    const dy = targetY - lastPos.y;
    const dist = Math.hypot(dx, dy);

    // Number of interpolated droplets along the path for seamless fluid continuity
    const steps = Math.max(1, Math.min(Math.floor(dist / 16), 8));

    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const interpX = lastPos.x + dx * t;
      const interpY = lastPos.y + dy * t;

      // Soft natural Brownian fluid swirl / eddy (milk billow in water)
      const angle = Math.random() * Math.PI * 2;
      const curlSpeed = 0.12 + Math.random() * 0.28;
      const momentum = dist > 0 ? 0.05 : 0;

      trailPoints.push({
        x: interpX,
        y: interpY,
        vx: (dx / Math.max(dist, 1)) * momentum + Math.cos(angle) * curlSpeed,
        vy: (dy / Math.max(dist, 1)) * momentum + Math.sin(angle) * curlSpeed - 0.04,
        birth: now,
        maxLife: config.trailDecaySeconds * 1000,
        baseRadius: config.trailRadius * (0.85 + Math.random() * 0.3),
        palette: activePalette
      });
    }

    if (trailPoints.length > 160) {
      trailPoints.splice(0, trailPoints.length - 160);
    }

    lastPos.x = targetX;
    lastPos.y = targetY;
    lastPointTime = now;
  }

  // =========================================================
  // MOUSE & TRACKPAD GESTURE HANDLERS
  // =========================================================
  function handlePointerMove(e) {
    const clientX = e.clientX ?? (e.touches && e.touches[0]?.clientX);
    const clientY = e.clientY ?? (e.touches && e.touches[0]?.clientY);

    if (clientX === undefined || clientY === undefined) return;

    mouse.targetX = clientX;
    mouse.targetY = clientY;

    // Normalized coordinates (-1 to +1) from screen center for 3D stage tilt
    mouse.normX = ((clientX / width) - 0.5) * 2;
    mouse.normY = ((clientY / height) - 0.5) * 2;

    // Direct fluid interaction with text typography:
    // Only illuminate the specific area where the cursor actually moves over or near the name!
    const typo = cachedTypography.fontSize ? cachedTypography : getOptimalTypography(config.name.toUpperCase(), nameCtx);
    const textY = height * 0.29;
    const halfH = (typo.fontSize || 120) * 0.85;
    const halfW = (typo.textWidth || 500) * 0.55;

    // Check if cursor is currently within the name's bounds
    const isOverName = Math.abs(clientY - textY) <= halfH + 45 && Math.abs(clientX - width / 2) <= halfW + 50;

    if (isOverName) {
      addFluidDroplet(clientX, clientY);
    } else {
      // Clear path so re-entering the name starts a fresh local fluid droplet
      lastPos.x = null;
      lastPos.y = null;
    }
  }

  // Two-finger trackpad swipe or wheel scroll
  function handleWheel(e) {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) * 0.8) {
      if (trackpadVirtualX === null) {
        trackpadVirtualX = mouse.targetX || width * 0.5;
      }
      trackpadVirtualX = Math.max(width * 0.15, Math.min(width * 0.85, trackpadVirtualX + e.deltaX * 1.5));
      mouse.normX = ((trackpadVirtualX / width) - 0.5) * 2;
      const textY = height * 0.29;
      addFluidDroplet(trackpadVirtualX, textY);
    }
  }

  window.addEventListener('mousemove', handlePointerMove, { passive: true });
  window.addEventListener('touchmove', handlePointerMove, { passive: true });
  window.addEventListener('pointermove', handlePointerMove, { passive: true });
  window.addEventListener('wheel', handleWheel, { passive: true });

  // =========================================================
  // MAIN ANIMATION RENDER LOOP (60/120 FPS)
  // =========================================================
  function render(now) {
    // 1. Smooth Spring / Lerp for 3D Stage Tilt
    const lerpFactor = 0.08;
    mouse.currNormX += (mouse.normX - mouse.currNormX) * lerpFactor;
    mouse.currNormY += (mouse.normY - mouse.currNormY) * lerpFactor;

    const rotY = mouse.currNormX * config.maxTiltY * config.tiltMultiplier;
    const rotX = -mouse.currNormY * config.maxTiltX * config.tiltMultiplier;

    // Apply 3D perspective tilt to stage based on cursor spring physics
    stage3D.style.transform = `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;

    // Parallax displacement on portrait
    const photoShiftX = mouse.currNormX * 12 * config.tiltMultiplier;
    const photoShiftY = mouse.currNormY * 6 * config.tiltMultiplier;
    portraitImg.style.transform = `translate3d(${photoShiftX.toFixed(1)}px, ${photoShiftY.toFixed(1)}px, 0)`;

    // 2. Clear Main Canvas
    nameCtx.clearRect(0, 0, width, height);

    // 3. Render Base Masked Name Typography onto Main Canvas
    // Clearly visible, prominent architectural slate base (bold, distinct, and visible)
    renderNameTypography(
      nameCtx,
      'rgba(24, 28, 38, 0.28)', // clearly visible architectural slate fill
      'rgba(24, 28, 38, 0.48)'  // crisp, clearly visible contour definition
    );

    // 4. Render Fluid Liquid Milk Trails (only active when user moves trackpad/mouse across name)
    if (trailPoints.length > 0) {
      trailCtx.clearRect(0, 0, width, height);
      textMaskCtx.clearRect(0, 0, width, height);

      trailCtx.save();
      // Additive lighter blending: overlapping fluid clouds melt into a single seamless liquid pool
      trailCtx.globalCompositeOperation = 'lighter';

      for (let i = trailPoints.length - 1; i >= 0; i--) {
        const p = trailPoints[i];
        const age = now - p.birth;

        if (age >= p.maxLife) {
          trailPoints.splice(i, 1);
          continue;
        }

        // Smooth viscous fluid flow (milk swirl in water)
        p.x += p.vx * 0.35;
        p.y += p.vy * 0.35;
        p.vx *= 0.985;
        p.vy *= 0.985;

        // lifeRatio: 1.0 (fresh droplet) -> 0.0 (fully dispersed)
        const lifeRatio = 1 - (age / p.maxLife);

        // FLUID EXPANSION (Milk mixing in water physics):
        // Cloud expands gently and stays focused in the cursor area as it softly disperses
        const expansion = 1.0 + 0.45 * Math.pow(1 - lifeRatio, 0.65);
        const rad = p.baseRadius * expansion;

        // DENSITY DECAY:
        // Smooth sine curve: gentle start, stays creamy, then dissolves cleanly without harsh cutoffs
        const intensity = Math.sin(lifeRatio * Math.PI * 0.5) * Math.pow(lifeRatio, 0.65);

        const pal = p.palette;
        const grad = trailCtx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rad);

        // 7-Stop Gaussian bell-curve falloff: silky smooth liquid milk dispersion
        grad.addColorStop(0.00, `rgba(${pal.core[0]}, ${pal.core[1]}, ${pal.core[2]}, ${(0.82 * intensity).toFixed(3)})`);
        grad.addColorStop(0.18, `rgba(${pal.r}, ${pal.g}, ${pal.b}, ${(0.68 * intensity).toFixed(3)})`);
        grad.addColorStop(0.38, `rgba(${pal.r}, ${pal.g}, ${pal.b}, ${(0.48 * intensity).toFixed(3)})`);
        grad.addColorStop(0.58, `rgba(${pal.r}, ${pal.g}, ${pal.b}, ${(0.28 * intensity).toFixed(3)})`);
        grad.addColorStop(0.76, `rgba(${pal.edge[0]}, ${pal.edge[1]}, ${pal.edge[2]}, ${(0.12 * intensity).toFixed(3)})`);
        grad.addColorStop(0.90, `rgba(${pal.edge[0]}, ${pal.edge[1]}, ${pal.edge[2]}, ${(0.03 * intensity).toFixed(3)})`);
        grad.addColorStop(1.00, `rgba(${pal.edge[0]}, ${pal.edge[1]}, ${pal.edge[2]}, 0)`);

        trailCtx.fillStyle = grad;
        trailCtx.beginPath();
        trailCtx.arc(p.x, p.y, rad, 0, Math.PI * 2);
        trailCtx.fill();
      }
      trailCtx.restore();

      // 5. Mask the Fluid Trail to illuminate STRICTLY inside the text letters
      renderNameTypography(textMaskCtx, '#ffffff', '#ffffff');

      textMaskCtx.save();
      textMaskCtx.globalCompositeOperation = 'source-in';
      textMaskCtx.drawImage(trailCanvas, 0, 0, width, height);
      textMaskCtx.restore();

      // 6. Draw the glowing milk fluid color over the base letters
      nameCtx.save();
      nameCtx.globalCompositeOperation = 'source-over';
      nameCtx.drawImage(textMaskCanvas, 0, 0, width, height);
      nameCtx.restore();

      // 7. Crisp Top Edge Definition
      renderNameTypography(nameCtx, null, 'rgba(24, 28, 38, 0.32)');
    }

    requestAnimationFrame(render);
  }

  // =========================================================
  // CONTROL PANEL & USER CUSTOMIZATION
  // =========================================================
  function initControls() {
    // Dropdown open/close helper
    function closeDropdown() {
      if (controlsDropdown) {
        controlsDropdown.classList.remove('open');
        if (controlsMenuToggleBtn) {
          controlsMenuToggleBtn.setAttribute('aria-expanded', 'false');
        }
      }
    }

    function toggleDropdown(e) {
      if (e) e.stopPropagation();
      if (!controlsDropdown) return;
      const isOpen = controlsDropdown.classList.contains('open');
      if (isOpen) {
        closeDropdown();
      } else {
        controlsDropdown.classList.add('open');
        if (controlsMenuToggleBtn) {
          controlsMenuToggleBtn.setAttribute('aria-expanded', 'true');
        }
      }
    }

    // Toggle dropdown button
    if (controlsMenuToggleBtn) {
      controlsMenuToggleBtn.addEventListener('click', toggleDropdown);
    }

    // Close on click outside
    document.addEventListener('click', (e) => {
      if (controlsDropdown && !controlsDropdown.contains(e.target) && controlsMenuToggleBtn && !controlsMenuToggleBtn.contains(e.target)) {
        closeDropdown();
      }
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeDropdown();
        if (controlPanel) controlPanel.classList.remove('open');
      }
    });

    // Customize option inside dropdown: opens side drawer
    if (dropdownCustomizeBtn) {
      dropdownCustomizeBtn.addEventListener('click', () => {
        closeDropdown();
        if (controlPanel) controlPanel.classList.add('open');
      });
    }

    // Close side drawer button
    if (closePanelBtn) {
      closePanelBtn.addEventListener('click', () => {
        if (controlPanel) controlPanel.classList.remove('open');
      });
    }

    // Preview Mode toggle inside dropdown
    function togglePreviewMode() {
      document.body.classList.toggle('zen-mode');
      const isZen = document.body.classList.contains('zen-mode');
      if (previewToggleSwitch) {
        previewToggleSwitch.setAttribute('aria-checked', isZen ? 'true' : 'false');
      }
      if (previewModeDesc) {
        previewModeDesc.textContent = isZen ? 'Exit clean view' : 'Clean view without cards';
      }
      if (controlsBtnText) {
        controlsBtnText.textContent = isZen ? 'Preview On' : 'Controls';
      }
      if (controlsMenuToggleBtn) {
        controlsMenuToggleBtn.classList.toggle('zen-active', isZen);
      }
    }

    if (dropdownPreviewBtn) {
      dropdownPreviewBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        togglePreviewMode();
      });
    }

    // Real-time Name Input
    inputName.addEventListener('input', (e) => {
      const val = e.target.value.trim() || 'NIVEDH';
      config.name = val;
      navBrandName.textContent = val;
      const displayAuthorName = document.getElementById('displayAuthorName');
      if (displayAuthorName) displayAuthorName.textContent = val;
      cachedTypography.key = '';
      // Trigger a fluid glow over the updated name
      addFluidDroplet(width / 2, height * 0.29);
    });

    // Real-time Title Input
    inputTitle.addEventListener('input', (e) => {
      config.title = e.target.value;
      displayTitle.textContent = config.title;
    });

    // Real-time Intro Input
    inputIntro.addEventListener('input', (e) => {
      config.intro = e.target.value;
      displayIntro.textContent = config.intro;
    });

    // Real-time Degree Input
    const inputDegree = document.getElementById('inputDegree');
    const displayDegreeText = document.getElementById('displayDegreeText');
    if (inputDegree && displayDegreeText) {
      inputDegree.addEventListener('input', (e) => {
        displayDegreeText.textContent = e.target.value || 'Master of Computer Applications (MCA)';
      });
    }

    // Real-time Projects Count Input
    const inputProjectsCount = document.getElementById('inputProjectsCount');
    const displayProjectsCount = document.getElementById('displayProjectsCount');
    if (inputProjectsCount && displayProjectsCount) {
      inputProjectsCount.addEventListener('input', (e) => {
        displayProjectsCount.textContent = e.target.value || '40+';
      });
    }

    // Palette Selector
    paletteSelector.querySelectorAll('.palette-swatch').forEach(btn => {
      btn.addEventListener('click', () => {
        paletteSelector.querySelectorAll('.palette-swatch').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const palKey = btn.getAttribute('data-palette');
        config.currentPalette = palKey;

        // Update ambient backdrops
        const pal = config.palettes[palKey];
        ambientGlow1.style.background = `radial-gradient(circle, ${pal.ambient1} 0%, rgba(255, 154, 60, 0.05) 70%, transparent 100%)`;
        ambientGlow2.style.background = `radial-gradient(circle, ${pal.ambient2} 0%, rgba(255, 183, 77, 0.04) 70%, transparent 100%)`;

        // Add a burst of fluid light at current mouse pos
        addFluidDroplet(mouse.targetX, height * 0.29);
      });
    });

    // Decay Slider
    decaySlider.addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      config.trailDecaySeconds = val;
      decayValDisplay.textContent = `${val.toFixed(1)}s`;
    });

    // Tilt Intensity Slider
    tiltSlider.addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      config.tiltMultiplier = val;
      tiltValDisplay.textContent = val < 0.8 ? 'Subtle' : val > 1.3 ? 'Dynamic' : 'Normal';
    });

    // Card Box Opacity Slider & Quick Presets (Solid 98% / Remove Box 0%)
    const opacitySlider = document.getElementById('opacitySlider');
    const opacityValDisplay = document.getElementById('opacityValDisplay');
    const btnSolidBox = document.getElementById('btnSolidBox');
    const btnNoBox = document.getElementById('btnNoBox');

    function applyCardOpacity(val) {
      if (opacityValDisplay) {
        opacityValDisplay.textContent = val === 0 ? '0% (No Box)' : val >= 95 ? `${val}% (Solid)` : `${val}%`;
      }
      if (opacitySlider) opacitySlider.value = val;

      if (btnSolidBox && btnNoBox) {
        btnSolidBox.classList.toggle('active', val >= 90);
        btnNoBox.classList.toggle('active', val === 0);
      }

      if (val === 0) {
        // Remove box container completely (text floats seamlessly on background)
        document.documentElement.style.setProperty('--glass-bg', 'transparent');
        document.documentElement.style.setProperty('--glass-hover', 'transparent');
        document.documentElement.style.setProperty('--glass-border', 'transparent');
        document.documentElement.style.setProperty('--card-shadow', 'none');
      } else {
        const alpha = (val / 100).toFixed(2);
        const borderAlpha = Math.min(0.14, (0.09 * (val / 100))).toFixed(3);
        document.documentElement.style.setProperty('--glass-bg', `rgba(255, 255, 255, ${alpha})`);
        document.documentElement.style.setProperty('--glass-hover', '#ffffff');
        document.documentElement.style.setProperty('--glass-border', `rgba(12, 13, 18, ${borderAlpha})`);
        document.documentElement.style.setProperty('--card-shadow', '0 18px 46px -12px rgba(12, 13, 18, 0.14), 0 4px 16px rgba(12, 13, 18, 0.04)');
      }
    }

    if (opacitySlider) {
      opacitySlider.addEventListener('input', (e) => {
        applyCardOpacity(parseInt(e.target.value, 10));
      });
    }

    if (btnSolidBox) {
      btnSolidBox.addEventListener('click', () => applyCardOpacity(98));
    }

    if (btnNoBox) {
      btnNoBox.addEventListener('click', () => applyCardOpacity(0));
    }

    // Photo Upload (Custom User Portrait)
    photoFileInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          portraitImg.src = event.target.result;
        };
        reader.readAsDataURL(file);
      }
    });

    // Preset Default Photo
    useDefaultPhotoBtn.addEventListener('click', () => {
      portraitImg.src = 'portrait.png';
    });

    // =========================================================
    // ACTION BUTTONS (Let's Collaborate & Download CV)
    // =========================================================
    const collabBtn = document.getElementById('collabBtn');
    const downloadCvBtn = document.getElementById('downloadCvBtn');

    // =========================================================
    // COLLABORATION MODAL & DOWNLOAD CV ACTIONS
    // =========================================================
    const collabModalOverlay = document.getElementById('collabModalOverlay');
    const closeCollabBtn = document.getElementById('closeCollabBtn');
    const copyEmailBtn = document.getElementById('copyEmailBtn');
    const copyBtnText = document.getElementById('copyBtnText');
    const collabEmailVal = document.getElementById('collabEmailVal');
    const modalDownloadCvBtn = document.getElementById('modalDownloadCvBtn');
    const ctaExploreBtn = document.getElementById('ctaExploreBtn');
    const statusBadge = document.querySelector('.status-badge');

    function openCollabModal() {
      if (collabModalOverlay) {
        collabModalOverlay.classList.add('open');
        collabModalOverlay.setAttribute('aria-hidden', 'false');
      }
    }

    function closeCollabModal() {
      if (collabModalOverlay) {
        collabModalOverlay.classList.remove('open');
        collabModalOverlay.setAttribute('aria-hidden', 'true');
      }
    }

    if (collabBtn) {
      collabBtn.addEventListener('click', (e) => {
        e.preventDefault();
        openCollabModal();
      });
    }

    if (ctaExploreBtn) {
      ctaExploreBtn.addEventListener('click', (e) => {
        e.preventDefault();
        openCollabModal();
      });
    }

    if (statusBadge) {
      statusBadge.style.cursor = 'pointer';
      statusBadge.setAttribute('title', 'Click to connect / collaborate');
      statusBadge.addEventListener('click', () => {
        openCollabModal();
      });
    }

    if (closeCollabBtn) {
      closeCollabBtn.addEventListener('click', closeCollabModal);
    }

    if (collabModalOverlay) {
      collabModalOverlay.addEventListener('click', (e) => {
        if (e.target === collabModalOverlay) {
          closeCollabModal();
        }
      });
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeCollabModal();
        closeProjectsModal();
      }
    });

    if (copyEmailBtn && collabEmailVal) {
      copyEmailBtn.addEventListener('click', () => {
        const email = collabEmailVal.textContent.trim();
        navigator.clipboard.writeText(email).then(() => {
          copyEmailBtn.classList.add('copied');
          if (copyBtnText) copyBtnText.textContent = 'Copied ✓';
          setTimeout(() => {
            copyEmailBtn.classList.remove('copied');
            if (copyBtnText) copyBtnText.textContent = 'Copy Email';
          }, 2000);
        }).catch(() => {
          if (copyBtnText) copyBtnText.textContent = 'nivedh.dev@gmail.com';
        });
      });
    }

    function handleCvDownloadFeedback(btn) {
      if (!btn) return;
      const span = btn.querySelector('span');
      const originalText = span ? span.textContent : 'Download CV';
      if (span) span.textContent = 'Downloaded ✓';
      setTimeout(() => {
        if (span) span.textContent = originalText;
      }, 2200);
    }

    if (downloadCvBtn) {
      downloadCvBtn.addEventListener('click', () => handleCvDownloadFeedback(downloadCvBtn));
    }
    if (modalDownloadCvBtn) {
      modalDownloadCvBtn.addEventListener('click', () => handleCvDownloadFeedback(modalDownloadCvBtn));
    }

    // =========================================================
    // PROJECTS SHOWCASE MODAL ACTIONS
    // =========================================================
    const viewProjectsBtn = document.getElementById('viewProjectsBtn');
    const projectsModalOverlay = document.getElementById('projectsModalOverlay');
    const closeProjectsBtn = document.getElementById('closeProjectsBtn');
    const modalCollabTriggerBtn = document.getElementById('modalCollabTriggerBtn');
    const projectsDownloadCvBtn = document.getElementById('projectsDownloadCvBtn');

    function openProjectsModal() {
      if (projectsModalOverlay) {
        projectsModalOverlay.classList.add('open');
        projectsModalOverlay.setAttribute('aria-hidden', 'false');
      }
    }

    function closeProjectsModal() {
      if (projectsModalOverlay) {
        projectsModalOverlay.classList.remove('open');
        projectsModalOverlay.setAttribute('aria-hidden', 'true');
      }
    }

    if (viewProjectsBtn) {
      viewProjectsBtn.addEventListener('click', (e) => {
        e.preventDefault();
        switchDeck(2);
      });
    }

    if (closeProjectsBtn) {
      closeProjectsBtn.addEventListener('click', closeProjectsModal);
    }

    if (projectsModalOverlay) {
      projectsModalOverlay.addEventListener('click', (e) => {
        if (e.target === projectsModalOverlay) {
          closeProjectsModal();
        }
      });
    }

    if (modalCollabTriggerBtn) {
      modalCollabTriggerBtn.addEventListener('click', () => {
        closeProjectsModal();
        openCollabModal();
      });
    }

    if (projectsDownloadCvBtn) {
      projectsDownloadCvBtn.addEventListener('click', () => handleCvDownloadFeedback(projectsDownloadCvBtn));
    }

    // =========================================================
    // 3D FLOATING DECK SWAP CONTROLLER (HERO <-> ABOUT <-> PROJECTS)
    // =========================================================
    const brandLogo = document.getElementById('brandLogo');
    const navHeroLink = document.getElementById('navHeroLink');
    const navAboutLink = document.getElementById('navAboutLink');
    const navProjectsLink = document.getElementById('navProjectsLink');
    const aboutSection = document.getElementById('aboutSection');
    const projectsSection = document.getElementById('projectsSection');
    const scrollTopBtn = document.getElementById('scrollTopBtn');
    const aboutCollabTriggerBtn = document.getElementById('aboutCollabTriggerBtn');
    const aboutExploreProjectsBtn = document.getElementById('aboutExploreProjectsBtn');
    const scrollBackToAboutBtn = document.getElementById('scrollBackToAboutBtn');
    const projectsScrollTopBtn = document.getElementById('projectsScrollTopBtn');
    const projectsCollabTriggerBtn = document.getElementById('projectsCollabTriggerBtn');
    const interactionHintBtn = document.getElementById('interactionHint');
    const deckDot0 = document.getElementById('deckDot0');
    const deckDot1 = document.getElementById('deckDot1');
    const deckDot2 = document.getElementById('deckDot2');

    let activeDeck = 0; // 0: 3D Hero, 1: About Me, 2: Projects Showcase
    let isSwapping = false;

    function switchDeck(targetDeck) {
      if (targetDeck === activeDeck || isSwapping) return;
      isSwapping = true;
      activeDeck = targetDeck;

      // Update Body deck classes
      document.body.classList.remove('deck-1', 'deck-2', 'deck-about');
      if (activeDeck === 1) {
        document.body.classList.add('deck-1', 'deck-about');
        if (projectsSection) projectsSection.scrollTop = 0;
      } else if (activeDeck === 2) {
        document.body.classList.add('deck-2');
        if (aboutSection) aboutSection.scrollTop = 0;
      } else {
        // Deck 0: Hero
        if (aboutSection) aboutSection.scrollTop = 0;
        if (projectsSection) projectsSection.scrollTop = 0;
      }

      // Update Navigation links
      if (navHeroLink) navHeroLink.classList.toggle('active', activeDeck === 0);
      if (navAboutLink) navAboutLink.classList.toggle('active', activeDeck === 1);
      if (navProjectsLink) navProjectsLink.classList.toggle('active', activeDeck === 2);

      // Update Floating Deck Pagination Dots
      if (deckDot0) deckDot0.classList.toggle('active', activeDeck === 0);
      if (deckDot1) deckDot1.classList.toggle('active', activeDeck === 1);
      if (deckDot2) deckDot2.classList.toggle('active', activeDeck === 2);

      // Update bottom hint
      if (interactionHintBtn) {
        const hintText = interactionHintBtn.querySelector('span');
        if (activeDeck === 0) {
          if (hintText) hintText.textContent = 'Scroll or click to explore About Me';
          interactionHintBtn.style.opacity = '1';
          interactionHintBtn.style.pointerEvents = 'auto';
        } else if (activeDeck === 1) {
          if (hintText) hintText.textContent = 'Scroll down to explore Projects';
          interactionHintBtn.style.opacity = '0.9';
          interactionHintBtn.style.pointerEvents = 'auto';
        } else {
          interactionHintBtn.style.opacity = '0';
          interactionHintBtn.style.pointerEvents = 'none';
        }
      }

      // Debounce gesture cooldown
      setTimeout(() => {
        isSwapping = false;
      }, 750);
    }

    // Direct Clicks
    if (brandLogo) {
      brandLogo.addEventListener('click', () => switchDeck(0));
    }

    if (navHeroLink) {
      navHeroLink.addEventListener('click', (e) => {
        e.preventDefault();
        switchDeck(0);
      });
    }

    if (navAboutLink) {
      navAboutLink.addEventListener('click', (e) => {
        e.preventDefault();
        switchDeck(1);
      });
    }

    if (navProjectsLink) {
      navProjectsLink.addEventListener('click', (e) => {
        e.preventDefault();
        switchDeck(2);
      });
    }

    if (deckDot0) deckDot0.addEventListener('click', () => switchDeck(0));
    if (deckDot1) deckDot1.addEventListener('click', () => switchDeck(1));
    if (deckDot2) deckDot2.addEventListener('click', () => switchDeck(2));

    if (interactionHintBtn) {
      interactionHintBtn.addEventListener('click', () => {
        if (activeDeck === 0) switchDeck(1);
        else if (activeDeck === 1) switchDeck(2);
      });
    }

    if (scrollTopBtn) {
      scrollTopBtn.addEventListener('click', () => switchDeck(0));
    }

    if (aboutExploreProjectsBtn) {
      aboutExploreProjectsBtn.addEventListener('click', () => switchDeck(2));
    }

    if (scrollBackToAboutBtn) {
      scrollBackToAboutBtn.addEventListener('click', () => switchDeck(1));
    }

    if (projectsScrollTopBtn) {
      projectsScrollTopBtn.addEventListener('click', () => switchDeck(0));
    }

    if (aboutCollabTriggerBtn) {
      aboutCollabTriggerBtn.addEventListener('click', openCollabModal);
    }

    if (projectsCollabTriggerBtn) {
      projectsCollabTriggerBtn.addEventListener('click', openCollabModal);
    }

    // Trackpad & Mouse Wheel Floating Swap Controller across 3 Decks
    window.addEventListener('wheel', (e) => {
      // Don't swap if side customizer or modals are open
      if (controlPanel && controlPanel.classList.contains('open')) return;
      const projectsModal = document.getElementById('projectsModalOverlay');
      if (projectsModal && projectsModal.classList.contains('open')) return;
      const collabModal = document.getElementById('collabModalOverlay');
      if (collabModal && collabModal.classList.contains('open')) return;

      if (isSwapping) return;
      const delta = e.deltaY;
      if (Math.abs(delta) < 18) return;

      if (activeDeck === 0) {
        // On Hero: scroll down floats smoothly into About Me deck
        if (delta > 0) {
          switchDeck(1);
        }
      } else if (activeDeck === 1) {
        // On About Me:
        // Scroll up at the top returns to Hero
        if (delta < 0 && (!aboutSection || aboutSection.scrollTop <= 5)) {
          switchDeck(0);
        }
        // Scroll down at the bottom floats into Projects
        else if (delta > 0 && aboutSection && (aboutSection.scrollTop + aboutSection.clientHeight >= aboutSection.scrollHeight - 15)) {
          switchDeck(2);
        }
      } else if (activeDeck === 2) {
        // On Projects: scroll up at the top returns to About Me
        if (delta < 0 && (!projectsSection || projectsSection.scrollTop <= 5)) {
          switchDeck(1);
        }
      }
    }, { passive: true });

    // Touch Swipe Gestures for Mobile & Tablets
    let touchStartY = 0;
    window.addEventListener('touchstart', (e) => {
      touchStartY = e.touches[0].clientY;
    }, { passive: true });

    window.addEventListener('touchend', (e) => {
      if (isSwapping) return;
      if (controlPanel && controlPanel.classList.contains('open')) return;
      const projectsModal = document.getElementById('projectsModalOverlay');
      if (projectsModal && projectsModal.classList.contains('open')) return;
      const collabModal = document.getElementById('collabModalOverlay');
      if (collabModal && collabModal.classList.contains('open')) return;

      const touchEndY = e.changedTouches[0].clientY;
      const diffY = touchStartY - touchEndY;

      if (Math.abs(diffY) > 50) {
        if (activeDeck === 0 && diffY > 0) {
          // Swipe up from Hero -> float to About Me
          switchDeck(1);
        } else if (activeDeck === 1) {
          if (diffY < 0 && (!aboutSection || aboutSection.scrollTop <= 5)) {
            // Swipe down at top of About Me -> float to Hero
            switchDeck(0);
          } else if (diffY > 0 && aboutSection && (aboutSection.scrollTop + aboutSection.clientHeight >= aboutSection.scrollHeight - 15)) {
            // Swipe up at bottom of About Me -> float to Projects
            switchDeck(2);
          }
        } else if (activeDeck === 2) {
          if (diffY < 0 && (!projectsSection || projectsSection.scrollTop <= 5)) {
            // Swipe down at top of Projects -> float to About Me
            switchDeck(1);
          }
        }
      }
    }, { passive: true });

    // Keyboard Arrow & Page Navigation
    window.addEventListener('keydown', (e) => {
      if (controlPanel && controlPanel.classList.contains('open')) return;
      const projectsModal = document.getElementById('projectsModalOverlay');
      if (projectsModal && projectsModal.classList.contains('open')) return;

      if (['ArrowDown', 'PageDown'].includes(e.key)) {
        if (activeDeck === 0) {
          e.preventDefault();
          switchDeck(1);
        } else if (activeDeck === 1 && aboutSection && (aboutSection.scrollTop + aboutSection.clientHeight >= aboutSection.scrollHeight - 15)) {
          e.preventDefault();
          switchDeck(2);
        }
      } else if (['ArrowUp', 'PageUp'].includes(e.key)) {
        if (activeDeck === 2 && (!projectsSection || projectsSection.scrollTop <= 5)) {
          e.preventDefault();
          switchDeck(1);
        } else if (activeDeck === 1 && (!aboutSection || aboutSection.scrollTop <= 5)) {
          e.preventDefault();
          switchDeck(0);
        }
      }
    });

    // =========================================================
    // SECTION 3: PROJECT CATEGORY FILTER TABS
    // =========================================================
    const filterTabBtns = document.querySelectorAll('#projectFilterTabs .filter-tab-btn');
    const projectCards = document.querySelectorAll('.project-showcase-card');

    filterTabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterTabBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const filter = btn.getAttribute('data-filter');
        projectCards.forEach(card => {
          const cat = card.getAttribute('data-category');
          if (filter === 'all' || cat === filter) {
            card.classList.remove('filtered-out');
          } else {
            card.classList.add('filtered-out');
          }
        });
      });
    });

    // System Specs buttons on project cards -> open projects modal for detailed case study
    const caseStudyBtns = document.querySelectorAll('.project-case-study-btn');
    caseStudyBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        openProjectsModal();
      });
    });

    // =========================================================
    // SECTION 2 LIVE CUSTOMIZER INPUTS (About Me Details)
    // =========================================================
    const inputMcaUni = document.getElementById('inputMcaUni');
    const displayMcaUni = document.getElementById('displayMcaUni');
    if (inputMcaUni && displayMcaUni) {
      inputMcaUni.addEventListener('input', (e) => {
        displayMcaUni.textContent = e.target.value || 'LEAD College Autonomous, Palakkad, Kerala';
      });
    }

    const inputBcaUni = document.getElementById('inputBcaUni');
    const displayBcaUni = document.getElementById('displayBcaUni');
    if (inputBcaUni && displayBcaUni) {
      inputBcaUni.addEventListener('input', (e) => {
        displayBcaUni.textContent = e.target.value || 'Koshys Group of Institutions, Bengaluru, Karnataka';
      });
    }

    const inputCareerGoal = document.getElementById('inputCareerGoal');
    const displayCareerTarget = document.querySelector('#displayCareerTarget .target-title');
    if (inputCareerGoal && displayCareerTarget) {
      inputCareerGoal.addEventListener('input', (e) => {
        displayCareerTarget.textContent = e.target.value || 'Software Engineer • Cloud & AI Solutions';
      });
    }

    const inputAboutBio = document.getElementById('inputAboutBio');
    const aboutBioText = document.getElementById('aboutBioText');
    if (inputAboutBio && aboutBioText) {
      inputAboutBio.addEventListener('input', (e) => {
        aboutBioText.textContent = e.target.value;
      });
    }
  }

  // =========================================================
  // BOOTSTRAP INITIALIZATION
  // =========================================================
  function init() {
    resizeCanvases();
    initControls();

    // Start render loop
    requestAnimationFrame(render);
  }

  // Wait for DOM & Fonts
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();

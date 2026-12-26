let currentTexture = 'blanco';
let currentOrientation = 'vertical';
let currentWallType = 'wpcarena';
let currentWallWidthMode = 'full';

let combineFurnitureMode = false;
let activeFurnitureTarget = 'primary';

const furnitureState = {
    primary: { xPx: 0, yPx: 0 },
    secondary: { xPx: 120, yPx: -30 }
};

const tvState = { xPx: 0, yPx: 0 };

let dragInfo = {
    active: false,
    targetKey: null,
    el: null,
    startClientX: 0,
    startClientY: 0,
    currentX: 0,
    currentY: 0,
    rafId: null
};

let tvDragInfo = {
    active: false,
    el: null,
    startClientX: 0,
    startClientY: 0,
    currentX: 0,
    currentY: 0,
    rafId: null
};

function getFurnitureClassByFile(furnitureFile) {
    if (!furnitureFile) return 'mueble-blanco';
    const normalized = furnitureFile.toLowerCase();
    if (normalized.includes('mueble-aereo-b')) return 'mueble-aereo-b';
    if (normalized.includes('mueble-base')) return 'mueble-base';
    if (normalized.includes('bardolino')) return 'mueble-bardolino';
    if (normalized.includes('centro')) return 'centro-aereo-tv';
    if (normalized.includes('modulo')) return 'modulo-aereo';
    if (normalized.includes('biblioteca')) return 'biblioteca';
    return 'mueble-blanco';
}

function applyFurniturePosition(el, state) {
    if (!el || !state) return;
    el.style.setProperty('--furn-x-px', `${Math.round(state.xPx)}px`);
    el.style.setProperty('--furn-y-px', `${Math.round(state.yPx)}px`);
}

function applyTvPosition(el, state) {
    if (!el || !state) return;
    el.style.setProperty('--tv-x-px', `${Math.round(state.xPx)}px`);
    el.style.setProperty('--tv-y-px', `${Math.round(state.yPx)}px`);
}

function syncTargetButtonsUI() {
    document.querySelectorAll('.target-btn').forEach(b => b.classList.remove('active'));
    const activeBtnId = activeFurnitureTarget === 'secondary' ? 'targetSecondaryBtn' : 'targetPrimaryBtn';
    const activeBtn = document.getElementById(activeBtnId);
    if (activeBtn) activeBtn.classList.add('active');
}

function toggleCombineFurniture(btn) {
    combineFurnitureMode = !combineFurnitureMode;
    const combineBtn = btn || document.getElementById('combineFurnitureBtn');
    const selectorRow = document.getElementById('furnitureTargetSelector');
    const secondaryEl = document.getElementById('floatingFurnitureSecondary');

    if (combineBtn) {
        combineBtn.textContent = combineFurnitureMode ? 'Combinar 2º Mueble: ON' : 'Combinar 2º Mueble: OFF';
        combineBtn.classList.toggle('active', combineFurnitureMode);
    }

    if (selectorRow) {
        selectorRow.classList.toggle('hidden', !combineFurnitureMode);
    }

    if (!combineFurnitureMode) {
        activeFurnitureTarget = 'primary';
        if (secondaryEl) {
            secondaryEl.classList.add('hidden');
            secondaryEl.src = '';
        }
        syncTargetButtonsUI();
    }
}

function selectFurnitureTarget(target, btn) {
    activeFurnitureTarget = target;
    if (btn) {
        document.querySelectorAll('.target-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
    } else {
        syncTargetButtonsUI();
    }
}

function resetFurnitureCustomization() {
    const targetEl = activeFurnitureTarget === 'secondary'
        ? document.getElementById('floatingFurnitureSecondary')
        : document.getElementById('floatingFurniture');

    furnitureState[activeFurnitureTarget] = activeFurnitureTarget === 'secondary'
        ? { xPx: 120, yPx: -30 }
        : { xPx: 0, yPx: 0 };

    applyFurniturePosition(targetEl, furnitureState[activeFurnitureTarget]);

    const tvEl = document.getElementById('floatingTv');
    if (tvEl && !tvEl.classList.contains('hidden')) {
        tvState.xPx = 0;
        tvState.yPx = 0;
        applyTvPosition(tvEl, tvState);
    }
}

function renderDragFrame() {
    dragInfo.rafId = null;
    if (!dragInfo.active || !dragInfo.el) return;
    dragInfo.el.style.setProperty('--furn-x-px', `${Math.round(dragInfo.currentX)}px`);
    dragInfo.el.style.setProperty('--furn-y-px', `${Math.round(dragInfo.currentY)}px`);
}

function enableFurnitureDrag(el, targetKey) {
    if (!el) return;

    el.addEventListener('pointerdown', (e) => {
        if (el.classList.contains('hidden')) return;
        e.preventDefault();

        activeFurnitureTarget = targetKey;
        syncTargetButtonsUI();

        if (dragInfo.rafId) {
            cancelAnimationFrame(dragInfo.rafId);
            dragInfo.rafId = null;
        }

        const base = furnitureState[targetKey];
        dragInfo = {
            active: true,
            targetKey,
            el,
            startClientX: e.clientX,
            startClientY: e.clientY,
            currentX: base.xPx,
            currentY: base.yPx,
            rafId: null
        };

        el.classList.add('dragging');
        el.setPointerCapture(e.pointerId);
    });

    el.addEventListener('pointermove', (e) => {
        if (!dragInfo.active || dragInfo.targetKey !== targetKey) return;
        const base = furnitureState[targetKey];
        dragInfo.currentX = base.xPx + (e.clientX - dragInfo.startClientX);
        dragInfo.currentY = base.yPx + (e.clientY - dragInfo.startClientY);

        if (!dragInfo.rafId) {
            dragInfo.rafId = requestAnimationFrame(renderDragFrame);
        }
    });

    const stopDrag = (e) => {
        if (!dragInfo.active || dragInfo.targetKey !== targetKey) return;

        if (dragInfo.rafId) {
            cancelAnimationFrame(dragInfo.rafId);
            dragInfo.rafId = null;
        }

        furnitureState[targetKey] = {
            xPx: dragInfo.currentX,
            yPx: dragInfo.currentY
        };
        applyFurniturePosition(el, furnitureState[targetKey]);

        dragInfo.active = false;
        el.classList.remove('dragging');
        if (e && el.hasPointerCapture && el.hasPointerCapture(e.pointerId)) {
            el.releasePointerCapture(e.pointerId);
        }
    };

    el.addEventListener('pointerup', stopDrag);
    el.addEventListener('pointercancel', stopDrag);
}

function renderTvDragFrame() {
    tvDragInfo.rafId = null;
    if (!tvDragInfo.active || !tvDragInfo.el) return;
    tvDragInfo.el.style.setProperty('--tv-x-px', `${Math.round(tvDragInfo.currentX)}px`);
    tvDragInfo.el.style.setProperty('--tv-y-px', `${Math.round(tvDragInfo.currentY)}px`);
}

function enableTvDrag(el) {
    if (!el) return;

    el.addEventListener('pointerdown', (e) => {
        if (el.classList.contains('hidden')) return;
        e.preventDefault();

        if (tvDragInfo.rafId) {
            cancelAnimationFrame(tvDragInfo.rafId);
            tvDragInfo.rafId = null;
        }

        tvDragInfo = {
            active: true,
            el,
            startClientX: e.clientX,
            startClientY: e.clientY,
            currentX: tvState.xPx,
            currentY: tvState.yPx,
            rafId: null
        };

        el.classList.add('dragging');
        el.setPointerCapture(e.pointerId);
    });

    el.addEventListener('pointermove', (e) => {
        if (!tvDragInfo.active) return;
        tvDragInfo.currentX = tvState.xPx + (e.clientX - tvDragInfo.startClientX);
        tvDragInfo.currentY = tvState.yPx + (e.clientY - tvDragInfo.startClientY);

        if (!tvDragInfo.rafId) {
            tvDragInfo.rafId = requestAnimationFrame(renderTvDragFrame);
        }
    });

    const stopTvDrag = (e) => {
        if (!tvDragInfo.active) return;

        if (tvDragInfo.rafId) {
            cancelAnimationFrame(tvDragInfo.rafId);
            tvDragInfo.rafId = null;
        }

        tvState.xPx = tvDragInfo.currentX;
        tvState.yPx = tvDragInfo.currentY;
        applyTvPosition(el, tvState);

        tvDragInfo.active = false;
        el.classList.remove('dragging');
        if (e && el.hasPointerCapture && el.hasPointerCapture(e.pointerId)) {
            el.releasePointerCapture(e.pointerId);
        }
    };

    el.addEventListener('pointerup', stopTvDrag);
    el.addEventListener('pointercancel', stopTvDrag);
}

function actualizarVisibilidadLucesLaterales() {
    const leftLong = document.getElementById('leftLong');
    const leftShort = document.getElementById('leftShort');
    const rightLong = document.getElementById('rightLong');
    const rightShort = document.getElementById('rightShort');
    const roomScene = document.getElementById('roomScene');

    const esParcial = currentWallWidthMode === 'partial';
    const esCurvo = currentWallWidthMode === 'curve';

    if (roomScene) {
        roomScene.classList.toggle('partial-led-edges', esParcial);
        roomScene.classList.toggle('curve-mode', esCurvo && currentWallType !== 'none');
    }

    if (esCurvo) {
        if (leftLong) leftLong.style.display = 'none';
        if (leftShort) leftShort.style.display = 'none';
        if (rightLong) rightLong.style.display = 'none';
        if (rightShort) rightShort.style.display = 'none';
        return;
    }

    const mostrarIzquierda = currentWallType !== 'none' && currentWallWidthMode !== 'right-only';
    const mostrarDerecha = currentWallType !== 'none' && currentWallWidthMode !== 'left-only';

    if (leftLong) leftLong.style.display = mostrarIzquierda ? 'block' : 'none';
    if (leftShort) leftShort.style.display = (mostrarIzquierda && !esParcial) ? 'block' : 'none';
    if (rightLong) rightLong.style.display = mostrarDerecha ? 'block' : 'none';
    if (rightShort) rightShort.style.display = (mostrarDerecha && !esParcial) ? 'block' : 'none';
}

function syncWpcCurveTheme(wallType) {
    const roomScene = document.getElementById('roomScene');
    if (!roomScene) return;

    roomScene.classList.remove(
        'wpc-theme-wpcarena',
        'wpc-theme-wpcgris',
        'wpc-theme-wpcnegro',
        'wpc-theme-wpcwengue',
        'wpc-theme-wpcblanco',
        'wpc-theme-wpcmaderanegro',
        'wpc-theme-wpcmarron',
        'wpc-theme-none'
    );
    roomScene.classList.add(`wpc-theme-${wallType || 'none'}`);
}

function changeBackgroundWall(wallType, btn) {
    document.querySelectorAll('.wpc-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');

    currentWallType = wallType;
    const backgroundWall = document.getElementById('fullBackgroundWall');

    if (wallType === 'none') {
        backgroundWall.style.backgroundImage = 'none';
        backgroundWall.style.backgroundColor = '#ffffff';
    } else {
        backgroundWall.style.backgroundImage = `url('${wallType}.jpg')`;
    }

    syncWpcCurveTheme(wallType);
    actualizarVisibilidadLucesLaterales();
}

function changeFurniture(furnitureFile, btn) {
    if (!combineFurnitureMode) {
        document.querySelectorAll('.furniture-btn').forEach(b => b.classList.remove('active'));
        if (btn) btn.classList.add('active');
    } else if (btn) {
        btn.classList.add('active');
    }

    const primaryFurniture = document.getElementById('floatingFurniture');
    const secondaryFurniture = document.getElementById('floatingFurnitureSecondary');
    if (!primaryFurniture) return;

    if (furnitureFile === 'none') {
        if (combineFurnitureMode && activeFurnitureTarget === 'secondary' && secondaryFurniture) {
            secondaryFurniture.classList.add('hidden');
            secondaryFurniture.src = '';
            return;
        }
        primaryFurniture.classList.add('hidden');
        primaryFurniture.src = '';
        if (secondaryFurniture) {
            secondaryFurniture.classList.add('hidden');
            secondaryFurniture.src = '';
        }
        return;
    }

    const useSecondary = combineFurnitureMode && primaryFurniture.src && !primaryFurniture.classList.contains('hidden');
    const targetEl = useSecondary && secondaryFurniture ? secondaryFurniture : primaryFurniture;
    const targetKey = targetEl === secondaryFurniture ? 'secondary' : 'primary';

    targetEl.classList.remove(
        'mueble-blanco',
        'mueble-bardolino',
        'centro-aereo-tv',
        'modulo-aereo',
        'mueble-aereo-b',
        'mueble-base',
        'biblioteca'
    );
    const modelClass = getFurnitureClassByFile(furnitureFile);
    targetEl.classList.add(modelClass);

    furnitureState[targetKey] = targetKey === 'secondary'
        ? { xPx: 120, yPx: -30 }
        : { xPx: 0, yPx: 0 };

    targetEl.src = furnitureFile;
    targetEl.classList.remove('hidden');
    applyFurniturePosition(targetEl, furnitureState[targetKey]);

    activeFurnitureTarget = targetKey;
    syncTargetButtonsUI();

    if (furnitureFile.toLowerCase().includes('centro')) {
        changeTexture('none', null);
    }
}

function toggleTv(tvFile, btn) {
    document.querySelectorAll('.tv-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');

    const floatingTv = document.getElementById('floatingTv');
    if (!floatingTv) return;

    if (tvFile === 'none') {
        floatingTv.classList.add('hidden');
        floatingTv.src = '';
    } else {
        tvState.xPx = 0;
        tvState.yPx = 0;
        applyTvPosition(floatingTv, tvState);
        floatingTv.src = tvFile;
        floatingTv.classList.remove('hidden');
    }
}

function setWallWidth(mode, btn) {
    document.querySelectorAll('.width-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');

    currentWallWidthMode = mode;
    const backgroundWall = document.getElementById('fullBackgroundWall');

    backgroundWall.classList.remove(
        'wall-width-full',
        'wall-width-partial',
        'wall-width-left-only',
        'wall-width-right-only',
        'wall-width-curve'
    );

    if (mode === 'full') {
        backgroundWall.classList.add('wall-width-full');
    } else if (mode === 'partial') {
        backgroundWall.classList.add('wall-width-partial');
    } else if (mode === 'left-only') {
        backgroundWall.classList.add('wall-width-left-only');
    } else if (mode === 'right-only') {
        backgroundWall.classList.add('wall-width-right-only');
    } else if (mode === 'curve') {
        backgroundWall.classList.add('wall-width-curve');
    }

    actualizarVisibilidadLucesLaterales();
}

function setPaintColor(colorCode, btn) {
    document.querySelectorAll('.paint-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');

    const roomScene = document.getElementById('roomScene');
    if (roomScene) {
        roomScene.style.backgroundColor = colorCode;
    }
}

function changeTexture(textureName, btn) {
    document.querySelectorAll('.tex-btn').forEach(b => b.classList.remove('active'));

    if (!btn) {
        const matchingBtn = Array.from(document.querySelectorAll('.tex-btn')).find(b => {
            const attr = b.getAttribute('onclick') || '';
            return attr.includes(`'${textureName}'`);
        });
        if (matchingBtn) matchingBtn.classList.add('active');
    } else {
        btn.classList.add('active');
    }

    currentTexture = textureName;
    updatePanelBackground();
}

function setOrientation(orientation, btn) {
    document.querySelectorAll('.orient-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');

    currentOrientation = orientation;

    const panel = document.getElementById('centralPanel');
    panel.classList.remove('vertical', 'horizontal');
    panel.classList.add(orientation);

    updatePanelBackground();
}

function updatePanelBackground() {
    const panel = document.getElementById('centralPanel');
    const ambientGlow = document.getElementById('wallAmbientGlow');
    if (!panel) return;

    if (currentTexture === 'none') {
        panel.style.backgroundImage = 'none';
        panel.style.backgroundColor = 'transparent';
        panel.style.boxShadow = 'none';
        panel.classList.remove('led-warm', 'led-cool');
        if (ambientGlow) ambientGlow.classList.remove('glow-warm', 'glow-cool');
        return;
    }

    panel.style.backgroundColor = '#ffffff';
    panel.style.boxShadow = '';

    let filename = currentTexture;
    if (currentOrientation === 'horizontal') {
        filename = currentTexture + '-h';
    }

    panel.style.backgroundImage = `url('${filename}.jpg')`;
}

function togglePanelLed(ledType, btn) {
    document.querySelectorAll('.panel-led-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');

    const panel = document.getElementById('centralPanel');
    const ambientGlow = document.getElementById('wallAmbientGlow');
    const floatingFurniture = document.getElementById('floatingFurniture');
    const floatingFurnitureSecondary = document.getElementById('floatingFurnitureSecondary');

    panel.classList.remove('led-warm', 'led-cool');
    if (ambientGlow) ambientGlow.classList.remove('glow-warm', 'glow-cool');
    if (floatingFurniture) floatingFurniture.classList.remove('warm-tint');
    if (floatingFurnitureSecondary) floatingFurnitureSecondary.classList.remove('warm-tint');

    if (ledType === 'warm') {
        panel.classList.add('led-warm');
        if (ambientGlow) ambientGlow.classList.add('glow-warm');
        if (floatingFurniture) floatingFurniture.classList.add('warm-tint');
        if (floatingFurnitureSecondary) floatingFurnitureSecondary.classList.add('warm-tint');
    } else if (ledType === 'cool') {
        panel.classList.add('led-cool');
        if (ambientGlow) ambientGlow.classList.add('glow-cool');
    }
}

function toggleSideLed(ledType, btn) {
    document.querySelectorAll('.side-led-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');

    const roomScene = document.getElementById('roomScene');
    if (roomScene) {
        roomScene.classList.remove('curve-led-warm', 'curve-led-cool');
        if (ledType === 'warm') {
            roomScene.classList.add('curve-led-warm');
        } else if (ledType === 'cool') {
            roomScene.classList.add('curve-led-cool');
        }
    }

    const lights = [
        document.getElementById('leftLong'),
        document.getElementById('leftShort'),
        document.getElementById('rightLong'),
        document.getElementById('rightShort')
    ];

    lights.forEach(light => {
        if (!light) return;
        light.classList.remove('side-led-warm', 'side-led-cool');

        if (ledType === 'warm') {
            light.classList.add('side-led-warm');
        } else if (ledType === 'cool') {
            light.classList.add('side-led-cool');
        }
    });
}

function toggleMobileCatalog() {
    const sidebar = document.getElementById('catalog-sidebar');
    sidebar.classList.toggle('mobile-open');
}

function switchScreen(screenName) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));

    if (screenName === 'simulator') {
        document.body.classList.add('in-simulator');
    } else {
        document.body.classList.remove('in-simulator');
    }

    if (screenName === 'home') {
        document.getElementById('home-screen').classList.add('active');
    } else if (screenName === 'calculator') {
        document.getElementById('calculator-screen').classList.add('active');
    } else if (screenName === 'simulator') {
        document.getElementById('simulator-screen').classList.add('active');
    }
}

function calculatePanels() {
    registrarAccionEnSheet("Uso de Calculadora", "Cálculo de Materiales");

    const heightInput = document.getElementById('wallHeight').value;
    const widthInput = document.getElementById('wallWidth').value;

    const height = parseFloat(heightInput);
    const width = parseFloat(widthInput);

    if (isNaN(height) || isNaN(width) || height <= 0 || width <= 0) {
        alert('Por favor, ingresa medidas válidas mayores a cero.');
        return;
    }

    const totalArea = height * width;
    const pvcSheetArea = 2.97;

    if (totalArea <= pvcSheetArea) {
        alert('La pared es muy pequeña para esta configuración (debe ser mayor al área de la lámina central de PVC de 2.97 m²).');
        return;
    }

    const remainingArea = totalArea - pvcSheetArea;
    const wallPanelCoverage = 0.46;
    const exactWallPanels = remainingArea / wallPanelCoverage;
    const roundedWallPanels = Math.ceil(exactWallPanels);

    const panelsWithWaste = Math.ceil(roundedWallPanels * 1.05);

    document.getElementById('res-area').textContent = totalArea.toFixed(2);
    document.getElementById('res-panels').textContent = `1 Lámina de PVC Central (2.97 m²) + ${roundedWallPanels} Wall Panels (${remainingArea.toFixed(2)} m² restantes)`;
    document.getElementById('res-panels-extra').textContent = panelsWithWaste + ' piezas';

    document.getElementById('calc-results').classList.remove('hidden');
}

const WEB_APP_URL = "https://script.google.com/macros/s/AKfycbwN4ZJe2ZJ3tBU2VFbCouyhLrTz1W0vtnvAMvAtNSQsRu3630BgpnaDk8eNUZk4vCDtwQ/exec";

function registrarAccionEnSheet(categoria, detalle) {
    if (!WEB_APP_URL || WEB_APP_URL.includes("TU_URL")) return;

    fetch(WEB_APP_URL, {
        method: "POST",
        mode: "no-cors",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            categoria: categoria,
            detalle: detalle,
            timestamp: new Date().toLocaleString()
        })
    }).catch(() => {});
}

document.addEventListener("DOMContentLoaded", () => {
    syncWpcCurveTheme(currentWallType);
    actualizarVisibilidadLucesLaterales();
    enableFurnitureDrag(document.getElementById('floatingFurniture'), 'primary');
    enableFurnitureDrag(document.getElementById('floatingFurnitureSecondary'), 'secondary');
    enableTvDrag(document.getElementById('floatingTv'));

    document.querySelectorAll(".tex-btn").forEach(boton => {
        boton.addEventListener("click", (e) => {
            registrarAccionEnSheet("Selección en Simulador", `Panel Central: ${e.target.innerText.trim()}`);
        });
    });

    document.querySelectorAll(".orient-btn").forEach(boton => {
        boton.addEventListener("click", (e) => {
            registrarAccionEnSheet("Selección en Simulador", `Orientación: ${e.target.innerText.trim()}`);
        });
    });

    document.querySelectorAll(".furniture-btn").forEach(boton => {
        boton.addEventListener("click", (e) => {
            registrarAccionEnSheet("Selección en Simulador", `Mueble: ${e.target.innerText.trim()}`);
        });
    });

    document.querySelectorAll(".tv-btn").forEach(boton => {
        boton.addEventListener("click", (e) => {
            registrarAccionEnSheet("Selección en Simulador", `Televisor: ${e.target.innerText.trim()}`);
        });
    });

    document.querySelectorAll(".wpc-btn").forEach(boton => {
        boton.addEventListener("click", (e) => {
            registrarAccionEnSheet("Selección en Simulador", `Pared WPC: ${e.target.innerText.trim()}`);
        });
    });

    document.querySelectorAll(".width-btn").forEach(boton => {
        boton.addEventListener("click", (e) => {
            registrarAccionEnSheet("Selección en Simulador", `Ancho WPC: ${e.target.innerText.trim()}`);
        });
    });

    document.querySelectorAll(".paint-btn").forEach(boton => {
        boton.addEventListener("click", (e) => {
            registrarAccionEnSheet("Selección en Simulador", `Pintura Fondo: ${e.target.innerText.trim()}`);
        });
    });

    document.querySelectorAll(".panel-led-btn").forEach(boton => {
        boton.addEventListener("click", (e) => {
            registrarAccionEnSheet("Selección en Simulador", `Luz Panel Central: ${e.target.innerText.trim()}`);
        });
    });

    document.querySelectorAll(".side-led-btn").forEach(boton => {
        boton.addEventListener("click", (e) => {
            registrarAccionEnSheet("Selección en Simulador", `Luz Lateral WPC: ${e.target.innerText.trim()}`);
        });
    });
});

let currentTexture = 'blanco'; 
let currentOrientation = 'vertical';
let currentWallType = 'blanco';
let currentWallWidthMode = 'full';

let combineFurnitureMode = false;
let activeFurnitureTarget = 'primary';

const furnitureBaseDefaults = {
    'mueble-blanco': { bottom: -12, scale: 100 },
    'mueble-bardolino': { bottom: -9, scale: 100 },
    'centro-aereo-tv': { bottom: 6, scale: 100 }
};

const furnitureState = {
    primary: { bottom: -12, scale: 100 },
    secondary: { bottom: 6, scale: 100 }
};

function getFurnitureClassByFile(furnitureFile) {
    if (!furnitureFile) return 'mueble-blanco';
    if (furnitureFile.includes('bardolino')) return 'mueble-bardolino';
    if (furnitureFile.includes('centro')) return 'centro-aereo-tv';
    return 'mueble-blanco';
}

function getDefaultForFile(furnitureFile) {
    const cls = getFurnitureClassByFile(furnitureFile);
    return furnitureBaseDefaults[cls] || { bottom: -12, scale: 100 };
}

function applyFurnitureVisuals(el, state) {
    if (!el || !state) return;
    el.style.setProperty('--furn-bottom', `${state.bottom}%`);
    el.style.setProperty('--furn-scale-custom', (state.scale / 100).toFixed(2));
}

function syncSlidersToActiveTarget() {
    const state = furnitureState[activeFurnitureTarget];
    const bottomSlider = document.getElementById('furnitureBottomSlider');
    const scaleSlider = document.getElementById('furnitureScaleSlider');
    const bottomVal = document.getElementById('furnitureBottomValue');
    const scaleVal = document.getElementById('furnitureScaleValue');

    if (bottomSlider && state) bottomSlider.value = state.bottom;
    if (scaleSlider && state) scaleSlider.value = state.scale;
    if (bottomVal && state) bottomVal.textContent = `${state.bottom}%`;
    if (scaleVal && state) scaleVal.textContent = `${state.scale}%`;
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
        const primaryBtn = document.getElementById('targetPrimaryBtn');
        const secondaryBtn = document.getElementById('targetSecondaryBtn');
        if (primaryBtn) primaryBtn.classList.add('active');
        if (secondaryBtn) secondaryBtn.classList.remove('active');
        syncSlidersToActiveTarget();
    }
}

function selectFurnitureTarget(target, btn) {
    activeFurnitureTarget = target;
    document.querySelectorAll('.target-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    syncSlidersToActiveTarget();
}

function updateFurnitureTransform() {
    const bottomSlider = document.getElementById('furnitureBottomSlider');
    const scaleSlider = document.getElementById('furnitureScaleSlider');
    const bottomVal = document.getElementById('furnitureBottomValue');
    const scaleVal = document.getElementById('furnitureScaleValue');

    const bottom = bottomSlider ? parseInt(bottomSlider.value, 10) : 0;
    const scale = scaleSlider ? parseInt(scaleSlider.value, 10) : 100;

    furnitureState[activeFurnitureTarget] = { bottom, scale };

    if (bottomVal) bottomVal.textContent = `${bottom}%`;
    if (scaleVal) scaleVal.textContent = `${scale}%`;

    const targetEl = activeFurnitureTarget === 'secondary'
        ? document.getElementById('floatingFurnitureSecondary')
        : document.getElementById('floatingFurniture');

    applyFurnitureVisuals(targetEl, furnitureState[activeFurnitureTarget]);
}

function resetFurnitureCustomization() {
    const targetEl = activeFurnitureTarget === 'secondary'
        ? document.getElementById('floatingFurnitureSecondary')
        : document.getElementById('floatingFurniture');

    const file = targetEl ? targetEl.getAttribute('src') : '';
    const defaults = getDefaultForFile(file);

    furnitureState[activeFurnitureTarget] = { bottom: defaults.bottom, scale: defaults.scale };
    syncSlidersToActiveTarget();
    applyFurnitureVisuals(targetEl, furnitureState[activeFurnitureTarget]);
}

function actualizarVisibilidadLucesLaterales() {
    const leftLong = document.getElementById('leftLong');
    const leftShort = document.getElementById('leftShort');
    const rightLong = document.getElementById('rightLong');
    const rightShort = document.getElementById('rightShort');

    const mostrarIzquierda = currentWallType !== 'none' && currentWallWidthMode !== 'right-only';
    const mostrarDerecha = currentWallType !== 'none' && currentWallWidthMode !== 'left-only';

    if (leftLong) leftLong.style.display = mostrarIzquierda ? 'block' : 'none';
    if (leftShort) leftShort.style.display = mostrarIzquierda ? 'block' : 'none';
    if (rightLong) rightLong.style.display = mostrarDerecha ? 'block' : 'none';
    if (rightShort) rightShort.style.display = mostrarDerecha ? 'block' : 'none';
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

    actualizarVisibilidadLucesLaterales();
}

// Función para cambiar el Mueble de TV (PNG transparente) con dimensiones por modelo y soporte para 2 muebles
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

    targetEl.classList.remove('mueble-blanco', 'mueble-bardolino', 'centro-aereo-tv');
    const modelClass = getFurnitureClassByFile(furnitureFile);
    targetEl.classList.add(modelClass);

    const defaults = getDefaultForFile(furnitureFile);
    furnitureState[targetKey] = {
        bottom: targetKey === 'secondary' ? Math.min(defaults.bottom + 8, 30) : defaults.bottom,
        scale: defaults.scale
    };

    targetEl.src = furnitureFile;
    targetEl.classList.remove('hidden');
    applyFurnitureVisuals(targetEl, furnitureState[targetKey]);

    if (targetKey === 'secondary') {
        activeFurnitureTarget = 'secondary';
        document.querySelectorAll('.target-btn').forEach(b => b.classList.remove('active'));
        const secBtn = document.getElementById('targetSecondaryBtn');
        if (secBtn) secBtn.classList.add('active');
    } else {
        activeFurnitureTarget = 'primary';
        document.querySelectorAll('.target-btn').forEach(b => b.classList.remove('active'));
        const priBtn = document.getElementById('targetPrimaryBtn');
        if (priBtn) priBtn.classList.add('active');
    }

    syncSlidersToActiveTarget();

    if (furnitureFile.includes('centro')) {
        changeTexture('none', null);
    }
}

// Función para mostrar u ocultar el Televisor (Tv.png transparente)
function toggleTv(tvFile, btn) {
    document.querySelectorAll('.tv-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');

    const floatingTv = document.getElementById('floatingTv');
    if (!floatingTv) return;

    if (tvFile === 'none') {
        floatingTv.classList.add('hidden');
        floatingTv.src = '';
    } else {
        floatingTv.src = tvFile;
        floatingTv.classList.remove('hidden');
    }
}

// Función para alternar el Ancho del Wall Panel
function setWallWidth(mode, btn) {
    document.querySelectorAll('.width-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');

    currentWallWidthMode = mode;
    const backgroundWall = document.getElementById('fullBackgroundWall');

    backgroundWall.classList.remove('wall-width-full', 'wall-width-partial', 'wall-width-left-only', 'wall-width-right-only');

    if (mode === 'full') {
        backgroundWall.classList.add('wall-width-full');
    } else if (mode === 'partial') {
        backgroundWall.classList.add('wall-width-partial');
    } else if (mode === 'left-only') {
        backgroundWall.classList.add('wall-width-left-only');
    } else if (mode === 'right-only') {
        backgroundWall.classList.add('wall-width-right-only');
    }

    actualizarVisibilidadLucesLaterales();
}

// Función para cambiar el color de pintura de la pared de fondo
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

// --- CONFIGURACIÓN DE GOOGLE SHEETS ---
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
    actualizarVisibilidadLucesLaterales();
    syncSlidersToActiveTarget();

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

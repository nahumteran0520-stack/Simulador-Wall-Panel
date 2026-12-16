let currentTexture = 'blanco'; 
let currentOrientation = 'vertical';
let currentWallType = 'blanco';
let currentWallWidthMode = 'full';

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

// Función para cambiar el Mueble de TV (PNG transparente) con dimensiones por modelo
function changeFurniture(furnitureFile, btn) {
    document.querySelectorAll('.furniture-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');

    const floatingFurniture = document.getElementById('floatingFurniture');
    if (!floatingFurniture) return;

    floatingFurniture.classList.remove('mueble-blanco', 'mueble-bardolino', 'centro-aereo-tv');

    if (furnitureFile === 'none') {
        floatingFurniture.classList.add('hidden');
        floatingFurniture.src = '';
    } else {
        floatingFurniture.src = furnitureFile;
        floatingFurniture.classList.remove('hidden');

        if (furnitureFile.includes('bardolino')) {
            floatingFurniture.classList.add('mueble-bardolino');
        } else if (furnitureFile.includes('centro')) {
            floatingFurniture.classList.add('centro-aereo-tv');
            changeTexture('none', null);
        } else {
            floatingFurniture.classList.add('mueble-blanco');
        }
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
    
    panel.classList.remove('led-warm', 'led-cool');
    if (ambientGlow) ambientGlow.classList.remove('glow-warm', 'glow-cool');
    if (floatingFurniture) floatingFurniture.classList.remove('warm-tint');
    
    if (ledType === 'warm') {
        panel.classList.add('led-warm');
        if (ambientGlow) ambientGlow.classList.add('glow-warm');
        if (floatingFurniture) floatingFurniture.classList.add('warm-tint');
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

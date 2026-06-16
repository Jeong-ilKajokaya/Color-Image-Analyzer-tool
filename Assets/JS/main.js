const input = document.querySelector('input[type="file"]');
const img = document.getElementById('uploadedImage');
const imagePanel = document.getElementById('imagePanel');
const colorPanel = document.getElementById('colorPanel');
const colorGrid = document.querySelector('.color-grid');
const placeholderTexts = document.querySelectorAll('.placeholder');

input.addEventListener('change', handleImage);

function handleImage(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = function (e) {
        img.src = e.target.result;

        img.onload = function () {
            displayImage();
            extractColors(img);
        };
    };

    reader.readAsDataURL(file);
}

/* ===== Show image in panel ===== */
function displayImage() {
    img.style.display = "block";
    placeholderTexts.forEach(p => p.style.display = "none");
}

/* ===== Core color extraction ===== */
function extractColors(image) {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    // Resize for performance (important)
    const maxSize = 150;
    const scale = Math.min(maxSize / image.width, maxSize / image.height);

    canvas.width = image.width * scale;
    canvas.height = image.height * scale;

    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const pixels = imageData.data;

    const colorMap = {};

    // ===== STEP 1: bucket colors =====
    for (let i = 0; i < pixels.length; i += 4) {
        let r = pixels[i];
        let g = pixels[i + 1];
        let b = pixels[i + 2];
        let a = pixels[i + 3];

        if (a < 125) continue; // ignore transparent

        // reduce precision (group similar colors)
        r = Math.floor(r / 32) * 32;
        g = Math.floor(g / 32) * 32;
        b = Math.floor(b / 32) * 32;

        const key = `${r},${g},${b}`;

        colorMap[key] = (colorMap[key] || 0) + 1;
    }

    // ===== STEP 2: sort by frequency =====
    const sortedColors = Object.entries(colorMap)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 8); // top 8 colors

    renderColors(sortedColors);
}

/* ===== Convert RGB → HEX ===== */
function rgbToHex(r, g, b) {
    return (
        "#" +
        [r, g, b]
            .map(x => x.toString(16).padStart(2, "0"))
            .join("")
    );
}

/* ===== Render UI ===== */
function renderColors(colors) {
    colorGrid.innerHTML = "";

    colors.forEach(([rgb, count]) => {
        const [r, g, b] = rgb.split(",").map(Number);
        const hex = rgbToHex(r, g, b);

        const box = document.createElement("div");
        box.className = "color-box";
        box.style.background = hex;

        box.innerHTML = `
            <div style="
                font-size: 0.75rem;
                color: white;
                background: rgba(0,0,0,0.35);
                padding: 4px;
                border-radius: 6px;
                text-align: center;
                margin-top: 60px;
            ">
                ${hex}
            </div>
        `;

        colorGrid.appendChild(box);
    });
}

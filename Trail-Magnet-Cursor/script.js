const config = {
    images: [
        "https://i.pinimg.com/736x/88/a0/1c/88a01c53d69357549b72ae086c539003.jpg",
        "https://i.pinimg.com/1200x/3f/83/10/3f8310acfe908cb1582ea14a2d7dce86.jpg",
        "https://i.pinimg.com/736x/a4/1a/20/a41a201398c4630607ec7f636dcb2b15.jpg",
        "https://i.pinimg.com/1200x/68/93/6d/68936dafa4fa85cc9844f5b8f17ae909.jpg",
        "https://i.pinimg.com/736x/b2/f1/62/b2f1622c2fc705014edf5c13cb5a66fb.jpg",
        "https://i.pinimg.com/736x/b1/62/b7/b162b783ac3e538b2b583a3a630976e6.jpg",
        "https://i.pinimg.com/1200x/31/c7/37/31c737a65bcd61c7626f655ae187fa59.jpg",
        "https://i.pinimg.com/1200x/85/1e/88/851e880a4deec1905d90e98fabef575a.jpg",
        "https://i.pinimg.com/1200x/34/d6/ab/34d6ab90da2746caa272426517132f5e.jpg",
        "https://i.pinimg.com/736x/b8/86/29/b886298c949be523c89c36dbbad7e985.jpg",
        "https://i.pinimg.com/736x/a5/0e/f9/a50ef9541db795bc8350025929384b1f.jpg",
        "https://i.pinimg.com/1200x/d7/ba/62/d7ba62e4285d78078ddb595d6e6b4bb1.jpg"
    ],

    gridSizeDesktop: 0.075,
    gridSizeMobile: 0.05,
    gridSpacing: 0.05,
    mobileBreakpoint: 1000,
    cursorReach: 0.35,
    maxImageScale: 3.5,
    driftSpeed: 75,
    followSpeed: 5,
    revealDuration: 0.5,
}


// Canvas initialization

const spotlightSection = document.querySelector('.spotlight');

if (!spotlightSection) {
    throw new Error('Spotlight section not found');
}

const clustercanvas = document.createElement('canvas');

clustercanvas.className = 'cluster-canvas';

spotlightSection.prepend(clustercanvas);

const ctx = clustercanvas.getContext('2d');

if (!ctx) {
    throw new Error('Canvas context could not be initialized');
}


// Grid variables

let imageBaseSize, spacing, gridStep, gridColumns, gridRows, cursorReach;


function calculateGridLayout() {

    const viewW = innerWidth;
    const viewH = innerHeight;

    imageBaseSize =
        viewW >= config.mobileBreakpoint
            ? viewH * config.gridSizeDesktop
            : viewW * config.gridSizeMobile;

    spacing = viewH * config.gridSpacing;

    gridStep = imageBaseSize + spacing;

    gridColumns = Math.ceil(viewW / gridStep) + 2;
    gridRows = Math.ceil(viewH / gridStep) + 2;

    cursorReach = Math.min(viewW, viewH) * config.cursorReach;

}


function resizeClustercanvas() {

    const dpr = devicePixelRatio || 1;

    clustercanvas.width = innerWidth * dpr;
    clustercanvas.height = innerHeight * dpr;

    clustercanvas.style.width = innerWidth + 'px';
    clustercanvas.style.height = innerHeight + 'px';

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    calculateGridLayout();

}


window.addEventListener('resize', resizeClustercanvas);

resizeClustercanvas();


// Image loading

const loadedImages = [];

config.images.forEach((url) => {

    const img = new Image();

    // img.crossOrigin = 'anonymous';

    img.onload = () => {
        loadedImages.push(img);
    };

    img.onerror = () => {
        console.error(`Failed to load image: ${url}`);
    };

    img.src = url;


});


function imageAtGridPosition(col, row) {

    if (!loadedImages.length) return null;

    const index = Math.abs(col * 11 + row * 7) % loadedImages.length;

    return loadedImages[index];

}


// Cursor tracking

const mousePosition = {
    x: innerWidth / 2,
    y: innerHeight / 2
};

const focalPoint = {
    x: mousePosition.x,
    y: mousePosition.y
};


window.addEventListener(
    'mousemove',
    (e) => {
        mousePosition.x = e.clientX;
        mousePosition.y = e.clientY;
    },
    { passive: true }
);


function wrapAround(value, min, max) {

    const range = max - min;

    return ((((value - min) % range) + range) % range) + min;

}


function cursorInfluence(distanceFromCursor, maxDistance) {

    if (distanceFromCursor >= maxDistance) return 0;

    const normalized = distanceFromCursor / maxDistance;

    const falloff = 1 - normalized * normalized;

    return falloff * falloff;

}


// Reveal animation

const clusterReveal = {
    intensity: 0
};


// Canvas rendering

function drawCluster(elapsed, deltaMs) {

    const viewW = innerWidth;
    const viewH = innerHeight;

    const dt = Math.min(deltaMs / 1000, 0.05);


    focalPoint.x +=
        (mousePosition.x - focalPoint.x) * dt * config.followSpeed;

    focalPoint.y +=
        (mousePosition.y - focalPoint.y) * dt * config.followSpeed;


    ctx.clearRect(0, 0, viewW, viewH);

    if (!loadedImages.length) return;


    const driftX = elapsed * config.driftSpeed;
    const driftY = elapsed * -config.driftSpeed;

    const wrapMinX = -gridStep;
    const wrapMaxX = viewW + gridStep;

    const wrapMinY = -gridStep;
    const wrapMaxY = viewH + gridStep;


    for (let row = -1; row < gridRows; row++) {

        for (let col = -1; col < gridColumns; col++) {

            const cellX = wrapAround(
                col * gridStep + driftX,
                wrapMinX,
                wrapMaxX
            );

            const cellY = wrapAround(
                row * gridStep + driftY,
                wrapMinY,
                wrapMaxY
            );


            const image = imageAtGridPosition(col, row);

            if (!image) continue;


            const aspectRatio = image.naturalWidth / image.naturalHeight;

            const imageWidth =
                aspectRatio >= 1
                    ? imageBaseSize
                    : imageBaseSize * aspectRatio;

            const imageHeight =
                aspectRatio >= 1
                    ? imageBaseSize / aspectRatio
                    : imageBaseSize;


            const cellCenterX = cellX + imageBaseSize / 2;
            const cellCenterY = cellY + imageBaseSize / 2;

            const distanceX = cellCenterX - focalPoint.x;
            const distanceY = cellCenterY - focalPoint.y;

            const distanceFromCursor = Math.sqrt(
                distanceX * distanceX + distanceY * distanceY
            );


            if (distanceFromCursor >= cursorReach) continue;


            const imageScale =
                cursorInfluence(distanceFromCursor, cursorReach) *
                config.maxImageScale *
                clusterReveal.intensity;


            if (imageScale < 0.02) continue;


            const scaledWidth = imageWidth * imageScale;
            const scaledHeight = imageHeight * imageScale;


            ctx.drawImage(
                image,
                cellX + (imageBaseSize - scaledWidth) / 2,
                cellY + (imageBaseSize - scaledHeight) / 2,
                scaledWidth,
                scaledHeight
            );

        }

    }

}


// GSAP

gsap.ticker.add(drawCluster);

gsap.to(clusterReveal, {
    intensity: 1,
    duration: config.revealDuration,
    ease: 'power2.out'
});

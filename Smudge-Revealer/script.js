const config = {
    smoothing: 0.18,
    movementThreshold: 1,
    sizeFromSpeed: 0.5,
    expandMultiplier: 1.1,
    expandTime: 0.3,
    expandEase: 'power1.out',
    dissolveStart: 0.3,
    dissolveTime: 1.5,
    dissolveEase: 'power2.inOut',
    dripDistance: 30
}



const heroSection = document.querySelector('.hero')
const smudgeSVG = document.querySelector('.smudge-revealer')
const smudgeContainer = document.querySelector('.smudge-blobs')

const pointer = { x: 0, y: 0 }
const smoothPointer = { x: 0, y: 0 }

let hasStarted = false

function onPointerMove(x, y) {
    if (!hasStarted) {
        pointer.x = smoothPointer.x = x
        pointer.y = smoothPointer.y = y
        hasStarted = true
        return
    }

    pointer.x = x
    pointer.y = y
}

heroSection.addEventListener('mousemove', function (e) {
    const rect = heroSection.getBoundingClientRect()
    onPointerMove(e.clientX - rect.left, e.clientY - rect.top)
})

heroSection.addEventListener(
    'touchstart',
    function (e) {
        e.preventDefault()
        const rect = heroSection.getBoundingClientRect()
        onPointerMove(
            e.touches[0].clientX - rect.left,
            e.touches[0].clientY - rect.top
        )
    },
    { passive: false }
)

heroSection.addEventListener(
    'touchmove',
    function (e) {
        e.preventDefault()
        const rect = heroSection.getBoundingClientRect()
        onPointerMove(
            e.touches[0].clientX - rect.left,
            e.touches[0].clientY - rect.top
        )
    },
    { passive: false }
)

function matchSvgToViewport() {
    const rect = heroSection.getBoundingClientRect()

    smudgeSVG.style.width = rect.width + 'px'
    smudgeSVG.style.height = rect.height + 'px'
}

matchSvgToViewport()
window.addEventListener('resize', matchSvgToViewport)

function stampSmudgeAt(x, y, radius) {
    const circle = document.createElementNS(
        'http://www.w3.org/2000/svg',
        'circle'
    )

    circle.setAttribute('cx', x)
    circle.setAttribute('cy', y)
    circle.setAttribute('r', radius)
    circle.setAttribute('fill', '#ffffff')

    smudgeContainer.prepend(circle)

    const animatedRadius = { current: radius }

    const timeline = gsap.timeline({
        onUpdate() {
            circle.setAttribute(
                'r',
                Math.max(0, animatedRadius.current)
            )
        },
        onComplete() {
            timeline.kill()
            circle.remove()
        }
    })

    timeline.to(animatedRadius, {
        current: radius * config.expandMultiplier,
        duration: config.expandTime,
        ease: config.expandEase
    })

    timeline.to(
        animatedRadius,
        {
            current: 0,
            duration: config.dissolveTime,
            ease: config.dissolveEase
        },
        config.dissolveStart
    )
}

function update() {
    if (hasStarted) {
        smoothPointer.x +=
            (pointer.x - smoothPointer.x) * config.smoothing

        smoothPointer.y +=
            (pointer.y - smoothPointer.y) * config.smoothing

        const speed = Math.hypot(
            pointer.x - smoothPointer.x,
            pointer.y - smoothPointer.y
        )

        if (speed > config.movementThreshold) {
            stampSmudgeAt(
                smoothPointer.x,
                smoothPointer.y,
                speed * config.sizeFromSpeed
            )
        }
    }

    requestAnimationFrame(update)
}

requestAnimationFrame(update)

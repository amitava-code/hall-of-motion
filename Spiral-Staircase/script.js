gsap.registerPlugin(ScrollTrigger)

const lenis = new Lenis()
lenis.on('scroll', ScrollTrigger.update)

gsap.ticker.add((time)=>{
    lenis.raf(time * 1000)
})

gsap.ticker.lagSmoothing(0)


const config = {
    itemCount : 30,
    innerRadius: 18,
    angleGap: 18,
    risePerDegree: 0.22,
    pathStart: 170,
    pathEnd: 650,
    pinLength: 4
}


const images = [
    'https://i.pinimg.com/736x/00/9c/61/009c610b0c4581f69d0356baccf5067a.jpg',
    'https://i.pinimg.com/736x/7e/cb/91/7ecb91bb33c891eebe7372a274e15e4d.jpg',
    'https://i.pinimg.com/736x/a6/9a/74/a69a74ac6bc8d802879b5c8d1d507417.jpg',
    'https://i.pinimg.com/736x/05/1a/c8/051ac8686bd1a97fd49b8568d3a4df55.jpg',
    'https://i.pinimg.com/1200x/31/c9/e6/31c9e60ffc4ff30a80934e4b02af4fbd.jpg',
    'https://i.pinimg.com/736x/8a/b5/3d/8ab53d6bb2502e08b31c4d6265ba55f5.jpg',
    'https://i.pinimg.com/1200x/ab/ad/6e/abad6e8bdbb0180a35f29574227fe404.jpg',
    'https://i.pinimg.com/1200x/0b/d1/57/0bd1572d8c819eba949eae6d3a42134e.jpg',
    'https://i.pinimg.com/736x/1f/2a/b1/1f2ab1dd6448970d04aaacb14b75f204.jpg',
    'https://i.pinimg.com/736x/55/5e/5e/555e5e6a40392d3e277b898b3ced7e70.jpg',
    'https://i.pinimg.com/1200x/2e/a6/54/2ea65480fdfcc30d57e84cda93e2f30f.jpg',
    'https://i.pinimg.com/736x/46/1d/bf/461dbfaf9f3b1b36bf39adf299f8ef3f.jpg',
    'https://i.pinimg.com/736x/ce/30/1e/ce301ea41864405b2ad96d981557d480.jpg',
    'https://i.pinimg.com/1200x/ae/a9/c7/aea9c7e5f4bfa14abd628151cc636d08.jpg',
    'https://i.pinimg.com/1200x/ff/b6/4a/ffb64af8dfceaf24689dd6f2729d966f.jpg',
    'https://i.pinimg.com/736x/bf/a3/0f/bfa30ffef09d52a3e99fa1fd2595e9da.jpg',
    'https://i.pinimg.com/736x/18/fd/43/18fd43f332c1f42426353d7bf2f91e7a.jpg',
    'https://i.pinimg.com/736x/f9/6a/9a/f96a9afd562be8dfef065d5ba790b5d8.jpg',
    'https://i.pinimg.com/1200x/94/96/a7/9496a70eca65ffffdd6532bfadbe6917.jpg',
    'https://i.pinimg.com/736x/0e/19/64/0e1964e6a3875aaea54ea260d91a5300.jpg',
    'https://i.pinimg.com/736x/bd/ed/22/bded22f74521d42503216258b63db99a.jpg',
    'https://i.pinimg.com/736x/01/dd/e7/01dde750dbd7481db2878538e79d248b.jpg',
    'https://i.pinimg.com/1200x/9b/d6/51/9bd651a3f9cdcd5bde3100bd705bbe63.jpg',
    'https://i.pinimg.com/1200x/eb/db/33/ebdb333434aea85658b41f75c4c7065f.jpg',
    'https://i.pinimg.com/736x/28/34/6f/28346f884322766408b0cd9a61428242.jpg',
    'https://i.pinimg.com/1200x/cb/2b/8f/cb2b8ff10feaa0cece5a6a0e3d5b43e8.jpg',
    'https://i.pinimg.com/736x/b7/db/36/b7db3680504cf9a1c2042f3666da69e9.jpg',
    'https://i.pinimg.com/736x/72/fb/9c/72fb9c01614372df9e856fda79137b3b.jpg',
    'https://i.pinimg.com/736x/a3/00/2a/a3002a8aef1077e806cff184c85de56a.jpg',
    'https://i.pinimg.com/736x/77/19/4e/77194ed738b28186eb95f2a9f394d001.jpg'
]


const spiral = document.querySelector('.spiral')

const spiralItems = [];

for(let i=0; i<config.itemCount; i++){
    const item = document.createElement('img')
    item.className = 'spiral-item',
    item.src=  images[i]
    // `/img${i + 1}.jpg`,
    item.alt=" ",
    spiral.appendChild(item)
    spiralItems.push(item)
}

ScrollTrigger.create({
    trigger: '.spotlight',
    start: 'top top',
    end: () => `+=${window.innerHeight * config.pinLength}`,
    pin: true,
    onUpdate: (self) => {
        const vw = window.innerWidth / 100;

        const pathLength =config.pathEnd - config.pathStart;
        const pathMiddle = (config.pathStart + config.pathEnd)/ 2;
        const totalTurn = pathLength + (config.itemCount -1) * config.angleGap

        const rise  = Math.max(
            config.risePerDegree * vw,
            (window.innerHeight / 2 + 21 * vw) / (pathLength / 2)
        );

        const leadAngle = config.pathStart + self.progress * totalTurn

        spiralItems.forEach((item, i)=> {
            const angle = leadAngle - i * config.angleGap;
            const y = (pathMiddle - angle) * rise

            gsap.set(item,{
                transform: `translateY(${y}px) rotateY(${angle}deg) translateX(${config.innerRadius * vw}px)`
                
            })
        })
    },
})

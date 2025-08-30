document.addEventListener('DOMContentLoaded', () => {

    
    gsap.registerPlugin(ScrollTrigger);
    const elementsToAnimate = document.querySelectorAll('.animate-gsap');
    elementsToAnimate.forEach(el => {
        gsap.to(el, {
            opacity: 1,
            y: 0,
            duration: 1,
            ease: 'power3.out',
            scrollTrigger: {
                trigger: el,
                start: 'top 85%',
                toggleActions: 'play none none none'
            }
        });
    });

    
    const cursorGlow = document.querySelector('.cursor-glow');
    document.addEventListener('mousemove', (e) => {
        gsap.to(cursorGlow, {
            duration: 0.5,
            x: e.clientX,
            y: e.clientY,
            ease: 'power3.out'
        });
    });

    
    const heroCanvas = document.getElementById('hero-canvas');
    const heroCtx = heroCanvas.getContext('2d');
    let particlesArray;

    function setupCanvas() {
        heroCanvas.width = window.innerWidth;
        heroCanvas.height = window.innerHeight;
    }
    setupCanvas();

    class Particle {
        constructor(x, y, dirX, dirY, size, color) {
            this.x = x; this.y = y; this.dirX = dirX; this.dirY = dirY;
            this.size = size; this.color = color;
        }
        draw() {
            heroCtx.beginPath();
            heroCtx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            heroCtx.fillStyle = 'rgba(247, 37, 133, 0.5)';
            heroCtx.fill();
        }
        update() {
            if (this.x > heroCanvas.width || this.x < 0) this.dirX = -this.dirX;
            if (this.y > heroCanvas.height || this.y < 0) this.dirY = -this.dirY;
            this.x += this.dirX; this.y += this.dirY;
            this.draw();
        }
    }

    function initParticles() {
        particlesArray = [];
        let numParticles = (heroCanvas.height * heroCanvas.width) / 12000;
        if (window.innerWidth < 768) numParticles /= 2; // Optimize for mobile
        for (let i = 0; i < numParticles; i++) {
            let size = (Math.random() * 1.5) + 1;
            let x = Math.random() * (innerWidth - size * 2) + size * 2;
            let y = Math.random() * (innerHeight - size * 2) + size * 2;
            let dirX = (Math.random() * 0.4) - 0.2;
            let dirY = (Math.random() * 0.4) - 0.2;
            particlesArray.push(new Particle(x, y, dirX, dirY, size));
        }
    }

    function connectParticles() {
        for (let a = 0; a < particlesArray.length; a++) {
            for (let b = a; b < particlesArray.length; b++) {
                let distance = Math.sqrt(Math.pow(particlesArray[a].x - particlesArray[b].x, 2) + Math.pow(particlesArray[a].y - particlesArray[b].y, 2));
                if (distance < (heroCanvas.width / 10)) {
                    let opacity = 1 - (distance / 150);
                    heroCtx.strokeStyle = `rgba(76, 201, 240, ${opacity})`;
                    heroCtx.lineWidth = 0.5;
                    heroCtx.beginPath();
                    heroCtx.moveTo(particlesArray[a].x, particlesArray[a].y);
                    heroCtx.lineTo(particlesArray[b].x, particlesArray[b].y);
                    heroCtx.stroke();
                }
            }
        }
    }

    function animateParticles() {
        requestAnimationFrame(animateParticles);
        heroCtx.clearRect(0, 0, innerWidth, innerHeight);
        particlesArray.forEach(p => p.update());
        connectParticles();
    }

    initParticles();
    animateParticles();
    window.addEventListener('resize', () => { setupCanvas(); initParticles(); });


    
    const tiltCards = document.querySelectorAll('.tilt-card');
    tiltCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const { width, height } = rect;
            const rotateX = -10 * ((y - height / 2) / height);
            const rotateY = 10 * ((x - width / 2) / width);
            gsap.to(card, {
                duration: 0.5,
                transform: `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.03, 1.03, 1.03)`,
                ease: 'power3.out'
            });
        });
        card.addEventListener('mouseleave', () => {
            gsap.to(card, {
                duration: 1,
                transform: 'perspective(1000px) rotateX(0) rotateY(0) scale3d(1, 1, 1)',
                ease: 'elastic.out(1, 0.3)'
            });
        });
    });

    
    const simCanvas = document.getElementById('simulation-canvas');
    const simCtx = simCanvas.getContext('2d');
    let waves = [];
    let sources = [];

    function resizeSimCanvas() {
        const wrapper = document.querySelector('.canvas-wrapper');
        simCanvas.width = wrapper.clientWidth;
        simCanvas.height = wrapper.clientHeight;
       
        sources = [
            { x: simCanvas.width / 2 - 40, y: simCanvas.height / 2, color: 'rgba(247, 37, 133, 0.8)' },
            { x: simCanvas.width / 2 + 40, y: simCanvas.height / 2, color: 'rgba(76, 201, 240, 0.8)' }
        ];
    }

    class Wave {
        constructor(x, y, color) {
            this.x = x; this.y = y; this.radius = 0;
            this.color = color; this.alpha = 1;
        }
        update() { this.radius += 1.5; if (this.radius > 50) this.alpha -= 0.02; }
        draw() {
            simCtx.beginPath();
            simCtx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            simCtx.strokeStyle = this.color.replace('0.8', this.alpha);
            simCtx.lineWidth = 2;
            simCtx.stroke();
        }
    }

    function generateWaves() {
        sources.forEach(source => waves.push(new Wave(source.x, source.y, source.color)));
        if (waves.length > 300) waves = waves.slice(waves.length - 300);
    }

    function animateSimulation() {
        simCtx.fillStyle = 'rgba(2, 2, 12, 0.2)';
        simCtx.fillRect(0, 0, simCanvas.width, simCanvas.height);
        
        sources.forEach(source => {
            simCtx.beginPath();
            simCtx.arc(source.x, source.y, 5, 0, Math.PI * 2);
            simCtx.fillStyle = source.color;
            simCtx.fill();
        });

        for (let i = waves.length - 1; i >= 0; i--) {
            waves[i].update();
            waves[i].draw();
            if (waves[i].alpha <= 0) waves.splice(i, 1);
        }
        requestAnimationFrame(animateSimulation);
    }
    
    resizeSimCanvas();
    setInterval(generateWaves, 100);
    animateSimulation();
    window.addEventListener('resize', resizeSimCanvas);
    simCanvas.addEventListener('click', () => { waves = []; });


    
    const soundControl = document.getElementById('sound-control');
    const ambientSound = document.getElementById('ambient-sound');
    ambientSound.volume = 0.2;
    let isPlaying = false;

    soundControl.addEventListener('click', () => {
        isPlaying = !isPlaying;
        if (isPlaying) {
            ambientSound.play();
            soundControl.classList.add('sound-on');
        } else {
            ambientSound.pause();
            soundControl.classList.remove('sound-on');
        }
    });
});




document.addEventListener('DOMContentLoaded', () => {

    

    const heroCanvas = document.getElementById('hero-canvas');
    
    if (!heroCanvas) {
        console.error("Error: Canvas element with ID 'hero-canvas' not found.");
        return;
    }

    const heroCtx = heroCanvas.getContext('2d');
    let particlesArray;

    
    const mouse = {
        x: null,
        y: null
    };

    
    window.addEventListener('mousemove', (event) => {
        mouse.x = event.x;
        mouse.y = event.y;
    });

    
    function setupCanvas() {
        heroCanvas.width = window.innerWidth;
        heroCanvas.height = window.innerHeight;
    }
    setupCanvas();

    
    class Particle {
        constructor(x, y) {
            this.x = x; 
            this.y = y; 
            this.size = Math.random() * 2 + 1; 
            this.baseX = this.x; 
            this.baseY = this.y; 
            this.density = (Math.random() * 40) + 5; 
            
            this.color = `hsl(${250 + Math.random() * 50}, 100%, ${50 + Math.random() * 30}%)`;
        }

        
        draw() {
            heroCtx.fillStyle = this.color;
            heroCtx.beginPath();
            heroCtx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            heroCtx.closePath();
            heroCtx.fill();
        }

        
        update() {
            
            let dx = mouse.x - this.x;
            let dy = mouse.y - this.y;
            let distance = Math.sqrt(dx * dx + dy * dy);

            
            let forceDirectionX = dx / distance;
            let forceDirectionY = dy / distance;

            
            let maxDistance = 200;
            let force = (maxDistance - distance) / maxDistance; 
            
            if (distance < maxDistance) {
                this.x += forceDirectionX * this.density * 0.6;
                this.y += forceDirectionY * this.density * 0.6;
            } else {
                
                if (this.x !== this.baseX) {
                    let dx = this.x - this.baseX;
                    this.x -= dx / 10;
                }
                if (this.y !== this.baseY) {
                    let dy = this.y - this.baseY;
                    this.y -= dy / 10;
                }
            }
        }
    }

    
    function initParticles() {
        particlesArray = [];
       
        let numParticles = (heroCanvas.width * heroCanvas.height) / 5000;
        if (window.innerWidth < 768) numParticles /= 2; 

        for (let i = 0; i < numParticles; i++) {
            let x = Math.random() * heroCanvas.width;
            let y = Math.random() * heroCanvas.height;
            particlesArray.push(new Particle(x, y));
        }
    }

    
    function animateParticles() {
       
heroCtx.fillStyle = 'rgba(2, 2, 12, 0.2)'; 

        
        for (let i = 0; i < particlesArray.length; i++) {
            particlesArray[i].update();
            particlesArray[i].draw();
        }

        
        requestAnimationFrame(animateParticles);
    }

    
    initParticles();
    animateParticles();

    
    window.addEventListener('resize', () => {
        setupCanvas();
        initParticles();
    });
});
// Select DOM Elements
const canvas = document.getElementById('canvas-effect');
const ctx = canvas.getContext('2d');
const bgMusic = document.getElementById('bg-music');
const musicToggle = document.getElementById('music-toggle');
const iconMute = document.getElementById('icon-mute');
const iconPlay = document.getElementById('icon-play');
const envelope = document.getElementById('envelope');
const envelopeContainer = document.getElementById('envelope-container');
const storyContainer = document.getElementById('story-container');
const celebrationContainer = document.getElementById('celebration-container');
const cards = document.querySelectorAll('.card');
const dots = document.querySelectorAll('.dot');
const btnYes = document.getElementById('btn-yes');
const btnNo = document.getElementById('btn-no');
const btnRsvp = document.getElementById('btn-rsvp');

// Application State
let currentSlide = 1;
let musicPlaying = false;
let isCelebration = false;
let heartSpawnRate = 45; // lower is faster (frames between spawns)
let heartFrameCounter = 0;

// Particle arrays
const hearts = [];
const confetti = [];

// Setup Canvas size
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// ==========================================
// 1. Particle Systems (Hearts & Confetti)
// ==========================================

class HeartParticle {
    constructor(isBurst = false, x, y) {
        this.x = x || Math.random() * canvas.width;
        this.y = y || canvas.height + 20;
        this.size = Math.random() * 15 + 8;
        this.speedY = isBurst ? (Math.random() * -6 - 2) : (Math.random() * -1.5 - 0.5);
        this.speedX = isBurst ? (Math.random() * 4 - 2) : (Math.sin(Math.random() * Math.PI * 2) * 0.5);
        this.opacity = 1;
        this.fade = isBurst ? 0.008 : (Math.random() * 0.003 + 0.002);
        this.angle = Math.random() * Math.PI;
        this.rotationSpeed = Math.random() * 0.02 - 0.01;
    }

    update() {
        this.y += this.speedY;
        this.x += this.speedX;
        this.opacity -= this.fade;
        this.angle += this.rotationSpeed;
        
        // Sway effect for normal background hearts
        if (!isCelebration) {
            this.speedX += Math.sin(this.y * 0.01) * 0.02;
        }
    }

    draw() {
        ctx.save();
        ctx.globalAlpha = this.opacity;
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);
        
        // Draw Heart Path
        ctx.beginPath();
        ctx.moveTo(0, 0);
        // Left curve
        ctx.bezierCurveTo(-this.size / 2, -this.size / 2, -this.size, 0, 0, this.size);
        // Right curve
        ctx.bezierCurveTo(this.size, 0, this.size / 2, -this.size / 2, 0, 0);
        
        ctx.fillStyle = '#ff4d6d';
        ctx.fill();
        ctx.restore();
    }
}

class ConfettiParticle {
    constructor() {
        this.x = canvas.width / 2;
        this.y = canvas.height * 0.7;
        
        // Explode outward and upward
        const angle = Math.random() * Math.PI * 1.5 + Math.PI * 1.75; // mostly upwards
        const velocity = Math.random() * 12 + 6;
        
        this.speedX = Math.cos(angle) * velocity;
        this.speedY = Math.sin(angle) * velocity;
        
        this.size = Math.random() * 8 + 6;
        this.color = ['#ff4d6d', '#ff758f', '#ffb5d8', '#ffb703', '#8338ec', '#3a86c8'][Math.floor(Math.random() * 6)];
        this.opacity = 1;
        this.gravity = 0.22;
        this.rotation = Math.random() * 360;
        this.rotationSpeed = Math.random() * 10 - 5;
        this.shape = Math.random() > 0.5 ? 'heart' : 'rectangle';
    }

    update() {
        this.speedY += this.gravity;
        this.x += this.speedX;
        this.y += this.speedY;
        this.rotation += this.rotationSpeed;
        this.opacity -= 0.007;
    }

    draw() {
        ctx.save();
        ctx.globalAlpha = this.opacity;
        ctx.translate(this.x, this.y);
        ctx.rotate((this.rotation * Math.PI) / 180);
        ctx.fillStyle = this.color;

        if (this.shape === 'heart') {
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.bezierCurveTo(-this.size / 2, -this.size / 2, -this.size, 0, 0, this.size);
            ctx.bezierCurveTo(this.size, 0, this.size / 2, -this.size / 2, 0, 0);
            ctx.fill();
        } else {
            ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size * 0.6);
        }
        ctx.restore();
    }
}

// Canvas Animation Loop
function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 1. Handle Background Hearts Spawning
    heartFrameCounter++;
    if (heartFrameCounter >= heartSpawnRate) {
        heartFrameCounter = 0;
        hearts.push(new HeartParticle(false));
    }

    // 2. Update and Draw Background Hearts
    for (let i = hearts.length - 1; i >= 0; i--) {
        hearts[i].update();
        hearts[i].draw();
        if (hearts[i].opacity <= 0 || hearts[i].y < -50) {
            hearts.splice(i, 1);
        }
    }

    // 3. Update and Draw Celebration Confetti
    if (isCelebration) {
        for (let i = confetti.length - 1; i >= 0; i--) {
            confetti[i].update();
            confetti[i].draw();
            if (confetti[i].opacity <= 0 || confetti[i].y > canvas.height + 20) {
                confetti.splice(i, 1);
            }
        }
        
        // Spawn constant trickle of confetti during celebration
        if (confetti.length < 100 && Math.random() > 0.4) {
            confetti.push(new ConfettiParticle());
        }
    }

    requestAnimationFrame(animate);
}
requestAnimationFrame(animate);

// Trigger a burst of particles
function triggerCelebrationBurst() {
    isCelebration = true;
    heartSpawnRate = 8; // Speed up heart spawning significantly
    
    // Initial big explosion of confetti
    for (let i = 0; i < 150; i++) {
        confetti.push(new ConfettiParticle());
    }
    
    // Add some random heart burst particles from random spots
    for (let i = 0; i < 40; i++) {
        const rx = Math.random() * canvas.width;
        const ry = Math.random() * (canvas.height * 0.8) + (canvas.height * 0.2);
        hearts.push(new HeartParticle(true, rx, ry));
    }
}

// ==========================================
// 2. Audio Control System
// ==========================================

function playMusic() {
    bgMusic.play()
        .then(() => {
            musicPlaying = true;
            musicToggle.classList.remove('muted');
            iconMute.classList.add('hidden');
            iconPlay.classList.remove('hidden');
        })
        .catch(err => {
            console.log("Audio play blocked by browser policy. Will play on interaction.", err);
        });
}

function pauseMusic() {
    bgMusic.pause();
    musicPlaying = false;
    musicToggle.classList.add('muted');
    iconMute.classList.remove('hidden');
    iconPlay.classList.add('hidden');
}

musicToggle.addEventListener('click', () => {
    if (musicPlaying) {
        pauseMusic();
    } else {
        playMusic();
    }
});

// ==========================================
// 3. Phase 1: Envelope Opener Logic
// ==========================================

envelope.addEventListener('click', (e) => {
    e.stopPropagation();
    
    // Add open class to trigger CSS 3D opening mechanics
    envelope.classList.add('open');
    
    // Attempt to start music immediately as it's triggered inside user click event
    playMusic();
    
    // Fade out Envelope and reveal Story Deck
    setTimeout(() => {
        envelopeContainer.classList.add('fade-out');
        
        setTimeout(() => {
            envelopeContainer.classList.add('hidden');
            storyContainer.classList.remove('hidden');
            
            // Set up hover spotlight listeners on the active card
            initCardGlowEffects();
        }, 800); // matches CSS fade-out transition duration
    }, 1600); // gives time for letter rising animation
});

// ==========================================
// 4. Phase 2: Card Deck Narrative System
// ==========================================

function initCardGlowEffects() {
    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            card.style.setProperty('--mouse-x', `${x}px`);
            card.style.setProperty('--mouse-y', `${y}px`);
        });
    });
}

// Card Navigation
const nextButtons = document.querySelectorAll('.next-btn');
nextButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        const nextId = parseInt(btn.getAttribute('data-next'));
        goToSlide(nextId);
    });
});

// Dot indicators navigation
dots.forEach(dot => {
    dot.addEventListener('click', () => {
        const targetSlide = parseInt(dot.getAttribute('data-slide'));
        // Prevent going directly to proposal slide (5) without viewing others, for pacing!
        if (targetSlide === 5 && currentSlide < 4) {
            goToSlide(currentSlide + 1);
        } else {
            goToSlide(targetSlide);
        }
    });
});

function goToSlide(slideId) {
    if (slideId === currentSlide) return;
    
    const currentCard = document.querySelector(`.card[data-slide="${currentSlide}"]`);
    const nextCard = document.querySelector(`.card[data-slide="${slideId}"]`);
    
    if (!currentCard || !nextCard) return;

    // Apply sliding classes for animations
    const isForward = slideId > currentSlide;
    
    currentCard.classList.add('leaving');
    nextCard.classList.add(isForward ? 'entering' : 'leaving');
    
    // Wait briefly, then switch active classes
    setTimeout(() => {
        currentCard.classList.remove('active', 'leaving');
        nextCard.classList.remove('entering', 'leaving');
        nextCard.classList.add('active');
        
        // Update indicators
        dots.forEach(d => d.classList.remove('active'));
        document.querySelector(`.dot[data-slide="${slideId}"]`).classList.add('active');
        
        currentSlide = slideId;
    }, 300);
}

// ==========================================
// 5. Runaway "No" Button Evasion Algorithm
// ==========================================

function teleportButton() {
    const btnRect = btnNo.getBoundingClientRect();
    
    // Calculate boundaries in the viewport, leaving margins
    const margin = 20;
    const maxX = window.innerWidth - btnRect.width - margin;
    const maxY = window.innerHeight - btnRect.height - margin;
    
    // Generate a random position
    let newX = Math.random() * (maxX - margin) + margin;
    let newY = Math.random() * (maxY - margin) + margin;
    
    // Convert coordinates relative to viewport since we will switch style to fixed position
    btnNo.style.position = 'fixed';
    btnNo.style.zIndex = '9999';
    btnNo.style.left = `${newX}px`;
    btnNo.style.top = `${newY}px`;
    
    // Add a fun rotational tilt
    const randomAngle = Math.random() * 20 - 10;
    btnNo.style.transform = `rotate(${randomAngle}deg) scale(0.95)`;
    
    // Shrink the button slightly each time to make it look even funnier
    const currentScale = parseFloat(btnNo.getAttribute('data-scale') || '1');
    if (currentScale > 0.4) {
        const nextScale = currentScale - 0.08;
        btnNo.setAttribute('data-scale', nextScale.toString());
        btnNo.style.transform += ` scale(${nextScale})`;
    }
}

// Add desktop and mobile evasive trigger events
btnNo.addEventListener('mouseover', teleportButton);
btnNo.addEventListener('touchstart', (e) => {
    e.preventDefault(); // Prevents triggers of mobile click/tap
    teleportButton();
});

// In case they manage to click it (e.g. keyboard navigation, quick tap), teleport it!
btnNo.addEventListener('click', (e) => {
    e.preventDefault();
    teleportButton();
});

// ==========================================
// 6. "Yes" Celebration Activation
// ==========================================

btnYes.addEventListener('click', () => {
    // Hide main app panel with transition
    storyContainer.classList.add('hidden');
    
    // Reveal Celebration panel
    celebrationContainer.classList.remove('hidden');
    
    // Trigger Canvas particle explosion
    triggerCelebrationBurst();
    
    // Play sound effect/cheers or speed up background track if desired
    // Here we can raise music volume or keep it beautiful
    bgMusic.volume = 1.0;
});

// RSVP Button action
btnRsvp.addEventListener('click', () => {
    btnRsvp.innerHTML = '<span>Date Locked In! ☕❤️</span>';
    btnRsvp.style.background = '#ff4d6d';
    btnRsvp.style.borderColor = '#ff4d6d';
    btnRsvp.style.color = '#fff';
    btnRsvp.disabled = true;
    
    // Spawn another small burst of hearts on click!
    for (let i = 0; i < 20; i++) {
        hearts.push(new HeartParticle(true, canvas.width / 2, canvas.height * 0.7));
    }
});

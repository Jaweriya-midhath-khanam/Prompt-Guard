// =====================================
// PROMPT GUARD - CYBER GALAXY EFFECTS
// =====================================

const canvas = document.getElementById("spaceCanvas");
const ctx = canvas.getContext("2d");

let particles = [];
let animationFrame;

// Canvas size
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

resizeCanvas();
window.addEventListener("resize", resizeCanvas);

// Create particles
const particleCount = window.innerWidth < 600 ? 45 : 100;

class Particle {

    constructor() {
        this.reset();
    }

    reset() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;

        this.size = Math.random() * 2 + 0.4;

        this.speedX = (Math.random() - 0.5) * 0.35;
        this.speedY = Math.random() * 0.35 + 0.08;

        this.opacity = Math.random() * 0.7 + 0.2;
        this.twinkle = Math.random() * 0.025 + 0.005;
    }

    update() {

        this.x += this.speedX;
        this.y += this.speedY;

        this.opacity += this.twinkle;

        if (this.opacity > 1 || this.opacity < 0.15) {
            this.twinkle *= -1;
        }

        if (
            this.y > canvas.height ||
            this.x < 0 ||
            this.x > canvas.width
        ) {
            this.reset();
            this.y = 0;
        }
    }

    draw() {

        ctx.beginPath();

        ctx.arc(
            this.x,
            this.y,
            this.size,
            0,
            Math.PI * 2
        );

        ctx.fillStyle = `rgba(180, 160, 255, ${this.opacity})`;

        ctx.shadowBlur = 12;
        ctx.shadowColor = "#9565ff";

        ctx.fill();

        ctx.shadowBlur = 0;
    }
}

// Initialize particles
for (let i = 0; i < particleCount; i++) {
    particles.push(new Particle());
}

// Animate background
function animateSpace() {

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    particles.forEach(particle => {
        particle.update();
        particle.draw();
    });

    animationFrame = requestAnimationFrame(animateSpace);
}

animateSpace();


// =====================================
// FLOATING SPARKLES
// =====================================

function createSparkle() {

    const sparkle = document.createElement("div");

    sparkle.className = "floating-sparkle";

    sparkle.style.left = Math.random() * 100 + "vw";
    sparkle.style.top = Math.random() * 100 + "vh";

    sparkle.style.animationDuration =
        (2 + Math.random() * 3) + "s";

    document.body.appendChild(sparkle);

    setTimeout(() => {
        sparkle.remove();
    }, 5000);
}

setInterval(createSparkle, 700);


// =====================================
// MUSIC CONTROL
// =====================================


// =====================================
// CONTINUOUS BACKGROUND MUSIC
// =====================================

const music = document.getElementById("backgroundMusic");

if (music) {

    music.volume = 0.18;

    // Try autoplay
    const startMusic = () => {
        music.play().catch(() => {
            console.log("Music will start after user interaction.");
        });
    };

    startMusic();

    // Start after the visitor's first interaction if autoplay was blocked
    document.addEventListener("click", startMusic, { once: true });
    document.addEventListener("keydown", startMusic, { once: true });

}



// SCROLL REVEAL ANIMATION


const revealElements = document.querySelectorAll(
    ".card, .step, .scanner-box, .architecture"
);

revealElements.forEach(element => {
    element.classList.add("reveal");
});

const observer = new IntersectionObserver(entries => {

    entries.forEach(entry => {

        if (entry.isIntersecting) {

            entry.target.classList.add("visible");

            observer.unobserve(entry.target);

        }

    });

}, {
    threshold: 0.12
});

revealElements.forEach(element => {
    observer.observe(element);
});


// =====================================
// MOUSE GLOW EFFECT
// =====================================

if (window.matchMedia("(pointer: fine)").matches) {

    document.addEventListener("mousemove", event => {

        document.documentElement.style.setProperty(
            "--mouse-x",
            event.clientX + "px"
        );

        document.documentElement.style.setProperty(
            "--mouse-y",
            event.clientY + "px"
        );

    });

}
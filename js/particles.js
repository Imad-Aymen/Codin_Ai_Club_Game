/**
 * Particles Animation System
 * Creates floating particles in the background
 */

class ParticleSystem {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        this.particles = [];
        this.particleCount = 50;
        this.init();
    }

    init() {
        // Create particles
        for (let i = 0; i < this.particleCount; i++) {
            this.createParticle();
        }
        
        // Start animation loop
        this.animate();
    }

    createParticle() {
        const particle = document.createElement('div');
        particle.className = 'Particle';
        
        // Random properties
        const size = Math.random() * 4 + 1;
        const x = Math.random() * 100;
        const y = Math.random() * 100;
        const duration = Math.random() * 20 + 10;
        const delay = Math.random() * 5;
        const opacity = Math.random() * 0.5 + 0.1;
        
        // Random color from primary/secondary/accent
        const colors = ['#00d4ff', '#ff006e', '#8338ec', '#06ffa5'];
        const color = colors[Math.floor(Math.random() * colors.length)];
        
        particle.style.cssText = `
            position: absolute;
            width: ${size}px;
            height: ${size}px;
            background: ${color};
            border-radius: 50%;
            left: ${x}%;
            top: ${y}%;
            opacity: ${opacity};
            box-shadow: 0 0 ${size * 3}px ${color};
            animation: floatParticle ${duration}s ease-in-out infinite;
            animation-delay: ${delay}s;
            pointer-events: none;
        `;
        
        this.container.appendChild(particle);
        this.particles.push(particle);
    }

    animate() {
        // Add CSS animation keyframes dynamically
        if (!document.getElementById('particle-animations')) {
            const style = document.createElement('style');
            style.id = 'particle-animations';
            style.textContent = `
                @keyframes floatParticle {
                    0%, 100% {
                        transform: translate(0, 0) scale(1);
                        opacity: 0.1;
                    }
                    25% {
                        transform: translate(20px, -30px) scale(1.2);
                        opacity: 0.5;
                    }
                    50% {
                        transform: translate(-20px, -60px) scale(0.8);
                        opacity: 0.3;
                    }
                    75% {
                        transform: translate(15px, -90px) scale(1.1);
                        opacity: 0.4;
                    }
                }
            `;
            document.head.appendChild(style);
        }
    }
}

/**
 * Confetti Animation for Win Modal
 */
class ConfettiSystem {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        this.confettiCount = 100;
    }

    create() {
        this.container.innerHTML = '';
        
        for (let i = 0; i < this.confettiCount; i++) {
            this.createConfetti();
        }
    }

    createConfetti() {
        const confetti = document.createElement('div');
        
        const colors = ['#00d4ff', '#ff006e', '#8338ec', '#06ffa5', '#ffbe0b'];
        const color = colors[Math.floor(Math.random() * colors.length)];
        
        const size = Math.random() * 10 + 5;
        const startX = Math.random() * 100;
        const duration = Math.random() * 3 + 2;
        const delay = Math.random() * 0.5;
        const rotation = Math.random() * 360;
        
        confetti.style.cssText = `
            position: absolute;
            width: ${size}px;
            height: ${size}px;
            background: ${color};
            top: -10%;
            left: ${startX}%;
            opacity: 0.8;
            animation: confettiFall ${duration}s ease-out forwards;
            animation-delay: ${delay}s;
            transform: rotate(${rotation}deg);
            border-radius: ${Math.random() > 0.5 ? '50%' : '0'};
        `;
        
        this.container.appendChild(confetti);
    }
}

// Add confetti animation styles
const confettiStyle = document.createElement('style');
confettiStyle.textContent = `
    @keyframes confettiFall {
        0% {
            transform: translateY(0) rotate(0deg);
            opacity: 1;
        }
        100% {
            transform: translateY(110vh) rotate(720deg);
            opacity: 0;
        }
    }
`;
document.head.appendChild(confettiStyle);

// Initialize particle system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new ParticleSystem('particles');
    
    // Add confetti to win modal
    const confettiSystem = new ConfettiSystem('confetti');
    
    // Trigger confetti when win modal is shown
    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            if (mutation.type === 'attributes' && mutation.attributeName === 'style') {
                const winMessage = document.getElementById('winMessage');
                if (winMessage && winMessage.style.display === 'flex') {
                    confettiSystem.create();
                }
            }
        });
    });
    
    const winMessage = document.getElementById('winMessage');
    if (winMessage) {
        observer.observe(winMessage, { attributes: true });
    }
});

/**
 * Add ripple effect to buttons
 */
document.addEventListener('DOMContentLoaded', () => {
    const buttons = document.querySelectorAll('button, .difficulty-btn');
    
    buttons.forEach(button => {
        button.addEventListener('click', function(e) {
            const ripple = document.createElement('span');
            const rect = this.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;
            
            ripple.style.cssText = `
                position: absolute;
                width: ${size}px;
                height: ${size}px;
                background: rgba(255, 255, 255, 0.4);
                border-radius: 50%;
                left: ${x}px;
                top: ${y}px;
                pointer-events: none;
                animation: rippleEffect 0.6s ease-out;
            `;
            
            this.style.position = 'relative';
            this.style.overflow = 'hidden';
            this.appendChild(ripple);
            
            setTimeout(() => ripple.remove(), 600);
        });
    });
    
    // Add ripple animation
    const rippleStyle = document.createElement('style');
    rippleStyle.textContent = `
        @keyframes rippleEffect {
            0% {
                transform: scale(0);
                opacity: 1;
            }
            100% {
                transform: scale(2);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(rippleStyle);
});

/**
 * Add card flip sound effect (optional)
 */
function playFlipSound() {
    // You can add audio here if needed
    // const audio = new Audio('sounds/flip.mp3');
    // audio.play();
}

/**
 * Add match success effect
 */
function createMatchEffect(cardElement) {
    const effect = document.createElement('div');
    const rect = cardElement.getBoundingClientRect();
    
    effect.style.cssText = `
        position: fixed;
        left: ${rect.left + rect.width / 2}px;
        top: ${rect.top + rect.height / 2}px;
        width: 100px;
        height: 100px;
        background: radial-gradient(circle, rgba(6, 255, 165, 0.6), transparent);
        border-radius: 50%;
        pointer-events: none;
        z-index: 1500;
        animation: matchEffect 0.8s ease-out forwards;
    `;
    
    document.body.appendChild(effect);
    
    setTimeout(() => effect.remove(), 800);
}

// Add match effect animation
const matchEffectStyle = document.createElement('style');
matchEffectStyle.textContent = `
    @keyframes matchEffect {
        0% {
            transform: translate(-50%, -50%) scale(0);
            opacity: 1;
        }
        100% {
            transform: translate(-50%, -50%) scale(3);
            opacity: 0;
        }
    }
`;
document.head.appendChild(matchEffectStyle);

// Export for use in game.js
window.ParticleEffects = {
    playFlipSound,
    createMatchEffect
};

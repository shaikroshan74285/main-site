// === SPACE INTRO (BLACK BACKGROUND) ===
const introOverlay = document.getElementById('intro-overlay');
const introLogo = document.querySelector('.intro-logo');

function createStars() {
    for (let i = 0; i < 350; i++) {
        const star = document.createElement('div');
        star.className = 'star';
        star.style.width = star.style.height = Math.random() * 3 + 1 + 'px';
        star.dataset.x = (Math.random() - 0.5) * window.innerWidth * 2.5;
        star.dataset.y = (Math.random() - 0.5) * window.innerHeight * 2.5;
        star.dataset.z = Math.random() * 2000;
        introOverlay.appendChild(star);
    }
}

let speed = 6;
function animateStars() {
    const stars = document.querySelectorAll('.star');
    stars.forEach(star => {
        let z = parseFloat(star.dataset.z);
        z -= speed;
        if (z <= 0) {
            z = 2000;
            star.dataset.x = (Math.random() - 0.5) * window.innerWidth * 2.5;
            star.dataset.y = (Math.random() - 0.5) * window.innerHeight * 2.5;
        }
        star.dataset.z = z;
        const k = 600 / z;
        const px = parseFloat(star.dataset.x) * k;
        const py = parseFloat(star.dataset.y) * k;
        const size = (1 - z / 2000) * 5;
        star.style.transform = `translate(${px}px, ${py}px)`;
        star.style.width = star.style.height = size + 'px';
        star.style.opacity = 1 - z / 2000;
    });
    if (introOverlay.style.visibility !== 'hidden') requestAnimationFrame(animateStars);
}



// === SCROLL DIRECTION CONTROL ===
function changeDirection(id, direction) {
    const element = document.getElementById(id);
    if (!element) return;

    // Remove existing direction classes
    element.classList.remove('scroll-forward');
    element.classList.remove('scroll-backward');

    // Add the new direction class
    // Note: Since 'normal' animation goes Left, 'reverse' goes Right.
    // When user clicks 'Right Arrow', they want content to move Left (showing next items), so 'normal'.
    // When user clicks 'Left Arrow', they want content to move Right (showing previous items), so 'reverse'.

    if (direction === 'normal') {
        element.style.animationDirection = 'normal';
    } else {
        element.style.animationDirection = 'reverse';
    }
}

// === CONFETTI BLAST ===
function triggerBlast() {
    const confettiCanvas = document.getElementById('confetti-canvas');
    if (!confettiCanvas) return;
    const cCtx = confettiCanvas.getContext('2d');
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;

    const confettiCount = 300;
    const confetti = [];

    function ConfettiPiece() {
        this.x = window.innerWidth / 2;
        this.y = window.innerHeight / 2;
        this.vx = (Math.random() - 0.5) * 20;
        this.vy = (Math.random() - 0.5) * 20;
        this.gravity = 0.2;
        this.size = Math.random() * 10 + 5;
        this.color = `hsl(${Math.random() * 360}, 100%, 50%)`;
        this.rotation = Math.random() * 360;
        this.rotationSpeed = (Math.random() - 0.5) * 10;
    }

    ConfettiPiece.prototype.update = function () {
        this.x += this.vx;
        this.y += this.vy;
        this.vy += this.gravity;
        this.rotation += this.rotationSpeed;
        this.size *= 0.98; // Fade out by shrinking
    }

    ConfettiPiece.prototype.draw = function () {
        cCtx.save();
        cCtx.translate(this.x, this.y);
        cCtx.rotate(this.rotation * Math.PI / 180);
        cCtx.fillStyle = this.color;
        cCtx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);
        cCtx.restore();
    }

    for (let i = 0; i < confettiCount; i++) {
        confetti.push(new ConfettiPiece());
    }

    function animateConfetti() {
        cCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
        confetti.forEach((p, index) => {
            p.update();
            p.draw();
            if (p.size < 0.5) confetti.splice(index, 1);
        });

        if (confetti.length > 0) requestAnimationFrame(animateConfetti);
        else cCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    }
    animateConfetti();
}

// === 3D GLOBE ANIMATION ===
function initGlobe() {
    const container = document.getElementById('hero-canvas-container');
    if (!container) return;

    const scene = new THREE.Scene();
    // Transparent background
    scene.background = null;

    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 2.5;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    container.appendChild(renderer.domElement);

    // Create Globe (Sphere with Wireframe)
    const geometry = new THREE.IcosahedronGeometry(1.2, 2); // Radius 1.2, Detail 2
    const material = new THREE.MeshBasicMaterial({
        color: 0x3b82f6, // Blue-500
        wireframe: true,
        transparent: true,
        opacity: 0.15
    });
    const globe = new THREE.Mesh(geometry, material);
    scene.add(globe);

    // Add inner particles
    const particlesGeometry = new THREE.BufferGeometry();
    const particlesCount = 300;
    const posArray = new Float32Array(particlesCount * 3);

    for (let i = 0; i < particlesCount * 3; i++) {
        // Random position inside sphere
        posArray[i] = (Math.random() - 0.5) * 2.5;
    }

    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    const particlesMaterial = new THREE.PointsMaterial({
        size: 0.015,
        color: 0x8b5cf6, // Purple-500
        transparent: true,
        opacity: 0.6
    });
    const particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
    scene.add(particlesMesh);

    // Animation Loop
    function animate() {
        requestAnimationFrame(animate);

        globe.rotation.y += 0.002;
        particlesMesh.rotation.y -= 0.001;
        particlesMesh.rotation.x += 0.001;

        // Mouse interaction effect (subtle tilt)
        // (Optional simplified version)

        renderer.render(scene, camera);
    }
    animate();

    // Resize Handler
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });
}

// === FEEDBACK FORM HANDLING (Firebase) ===
const feedbackForm = document.getElementById('feedbackForm');
if (feedbackForm) {
    feedbackForm.addEventListener('submit', async function (e) {
        e.preventDefault();
        const form = e.target;
        const status = document.getElementById('formStatus');
        const btn = form.querySelector('button');
        const messageInput = form.querySelector('input[name="message"]');

        // Visual feedback
        const originalText = btn.textContent;
        btn.textContent = 'Sending...';
        btn.disabled = true;

        try {
            // Save to Firebase Realtime Database
            const feedbackRef = window.firebaseRef(window.firebaseDB, 'website-feedback');
            const newFeedbackRef = window.firebasePush(feedbackRef);
            await window.firebaseSet(newFeedbackRef, {
                message: messageInput.value,
                timestamp: new Date().toISOString(),
                source: 'RemiAI Website'
            });

            status.classList.remove('hidden');
            form.reset();
            setTimeout(() => status.classList.add('hidden'), 5000);
        } catch (error) {
            console.error('Firebase error:', error);
            alert("Oops! There was a problem submitting your feedback.");
        } finally {
            btn.textContent = originalText;
            btn.disabled = false;
        }
    });
}

// === SEQUENCE CONTROL ===
window.addEventListener('load', () => {
    // 1. Initial State: Intro Overlay Visible, Hero Content Hidden
    createStars();
    animateStars();
    // initParticles(); // Removed

    // Initialize Globe immediately so it's ready when revealed
    initGlobe();
    setTimeout(() => {
        introLogo.style.opacity = '1';
        introLogo.style.transform = 'scale(1)';
    }, 400);

    // 3. Zoom Out
    setTimeout(() => {
        speed = 80;
        introLogo.style.transition = 'all 0.8s ease-in';
        introLogo.style.transform = 'scale(4)';
        introLogo.style.opacity = '0';
    }, 2200);

    // 4. Fade Out Data Overlay & Trigger Blast
    setTimeout(() => {
        introOverlay.style.opacity = '0';
        introOverlay.style.visibility = 'hidden';

        // TRIGGER BLAST
        triggerBlast();

        // SHOW HERO CONTENT AFTER BLAST
        const heroContent = document.getElementById('hero-content');
        // Make visible immediately after space intro fades
        if (heroContent) heroContent.classList.remove('intro-hidden');

    }, 3400);


    // Scroll Reveal
    const reveals = document.querySelectorAll('.reveal');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.classList.add('visible');
                }, index * 200); // Stagger effect
            }
        });
    }, { threshold: 0.1 });
    reveals.forEach(el => observer.observe(el));
});



// === SCROLLING ===
function scrollContainer(id, direction) {
    const container = document.getElementById(id);
    const scrollAmount = 320; // card width + gap
    container.scrollBy({ left: direction * scrollAmount, behavior: 'smooth' });
}

// === FAB MENU ===
let fabOpen = false;
function toggleFabMenu() {
    fabOpen = !fabOpen;
    const menu = document.getElementById('fabMenu');
    const icon = document.getElementById('fabIcon');
    const items = menu.querySelectorAll('.fab-menu-item');

    menu.classList.toggle('open', fabOpen);
    icon.style.transform = fabOpen ? 'rotate(45deg)' : 'rotate(0)';

    // Radial Spread
    const count = items.length;
    const radius = 130; // UPDATED: Increased radius to prevent overlapping
    const startAngle = 180; // Left
    const endAngle = 270;   // Up

    items.forEach((item, index) => {
        if (fabOpen) {
            const angle = startAngle + (index * (endAngle - startAngle) / (count - 1));
            const radian = angle * (Math.PI / 180);
            const x = Math.cos(radian) * radius;
            const y = Math.sin(radian) * radius;

            item.style.transform = `translate(${x + 8}px, ${y + 8}px) scale(1)`;
            item.style.transitionDelay = `${index * 50}ms`;
        } else {
            item.style.transform = `translate(8px, 8px) scale(0)`;
            item.style.transitionDelay = '0ms';
        }
    });
}

// === CHATBOT ===
function toggleChat() {
    const chatContainer = document.getElementById('chatContainer');
    if (chatContainer) chatContainer.classList.toggle('open');
}

function sendChatMessage() {
    const input = document.getElementById('chatInput');
    const msg = input.value.trim();
    if (!msg) return;
    addChatMessage(msg, 'user');
    input.value = '';
    // Simulate typing delay
    setTimeout(() => addChatMessage(getBotReply(msg), 'bot'), 600);
}

function handleChatInput(e) {
    if (e.key === 'Enter') {
        sendChatMessage();
    }
}

function addChatMessage(text, sender) {
    const container = document.getElementById('chatMessages');
    const div = document.createElement('div');
    div.className = sender === 'user'
        ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white p-4 rounded-2xl max-w-[85%] text-sm ml-auto shadow-lg'
        : 'bg-gray-100 text-gray-700 p-4 rounded-2xl max-w-[85%] text-sm';
    div.textContent = text;
    container.appendChild(div);
    container.scrollTop = container.scrollHeight;
}

function getBotReply(msg) {
    msg = msg.toLowerCase();

    // Greetings
    if (msg.includes('hello') || msg.includes('hi') || msg.includes('hey')) {
        return "Hello! 👋 Welcome to RemiAI. How can I help you today?";
    }

    // Products
    if (msg.includes('ppt') || msg.includes('presentation') || msg.includes('prabhas')) {
        return "🎨 Prabhas PPT Maker creates stunning presentations using AI. Try it at: prabhas-ppt-maker.pages.dev";
    }
    if (msg.includes('edge') || msg.includes('gallery') || msg.includes('photo')) {
        return "📷 RemiAI Edge Gallery is an offline AI photo manager with local processing. Download it from our Products section!";
    }
    if (msg.includes('framework') || msg.includes('genai') || msg.includes('build')) {
        return "🛠️ RemiAI Framework is our core open-source tool for building GenAI apps on Windows. Find it on Hugging Face!";
    }
    if (msg.includes('resume') || msg.includes('rana') || msg.includes('cv')) {
        return "📄 Rana Resume Builder helps you create professional resumes for free! Visit: rana-resume-builder.skroshan2023.workers.dev";
    }

    // Downloads
    if (msg.includes('download')) {
        return "⬇️ You can download our apps from the Products section above. We have Edge Gallery (.exe) and more!";
    }

    // Research & Models
    if (msg.includes('model') || msg.includes('dataset') || msg.includes('research')) {
        return "🔬 Check out our Research section for open-source datasets and models optimized for low-resource hardware.";
    }
    if (msg.includes('hugging') || msg.includes('hug')) {
        return "🤗 Find all our models and datasets on Hugging Face: huggingface.co/remiai3";
    }

    // Company Info
    if (msg.includes('about') || msg.includes('who') || msg.includes('remiai')) {
        return "🚀 RemiAI is building open-source AI tools for education and research. We empower students with privacy-first, low-resource solutions.";
    }
    if (msg.includes('contact') || msg.includes('email') || msg.includes('reach')) {
        return "📧 Connect with us on LinkedIn ";
    }

    // Help
    if (msg.includes('help') || msg.includes('what can')) {
        return "I can help with: 1️⃣ Products (PPT, Edge Gallery, Framework, Resume) 2️⃣ Downloads 3️⃣ Research & Models 4️⃣ About RemiAI";
    }

    // Thank you
    if (msg.includes('thank') || msg.includes('thanks')) {
        return "You're welcome! 😊 Let me know if you need anything else.";
    }

    // Default
    return "I'm RemiAI Support! Try asking about our products, downloads, or research. Type 'help' for options.";
}


// === DOWNLOAD ===
function triggerDownload(app) {
    if (app === 'loha') {
        window.location.href = 'https://github.com/roshanpingue/Loha_Browser/raw/main/my-private-browser/loha-browser-0.2.0-x86_64.msi';
    } else if (app === 'bujji') {
        alert("Bujji Bot download coming soon!");
    } else if (app === 'edge-gallery') {
        window.location.href = 'https://huggingface.co/datasets/remiai-ship-it/RemiAI-Edge-Gallery-Installer/resolve/main/RemiAI%20Edge%20Gallery%20Setup%201.0.0.exe?download=true';
    }
}

// Make functions global for inline onclick handlers
window.toggleChat = toggleChat;
window.changeDirection = changeDirection;
window.triggerDownload = triggerDownload;
window.sendChatMessage = sendChatMessage;
window.handleChatInput = handleChatInput;
window.toggleFabMenu = toggleFabMenu;

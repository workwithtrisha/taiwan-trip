// Three.js Hero Background Setup
const initThreeJS = () => {
    const canvas = document.querySelector('#webgl-canvas');
    if (!canvas) return;

    // Scene setup
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2('#111111', 0.002);

    // Camera setup
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 100;
    camera.position.y = 20;

    // Renderer setup
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Create a glowing circular texture for the lanterns
    const canvasTexture = document.createElement('canvas');
    canvasTexture.width = 64;
    canvasTexture.height = 64;
    const ctx = canvasTexture.getContext('2d');
    const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    // Center is bright white/yellow, fading out to transparent
    gradient.addColorStop(0, 'rgba(255,255,255,1)');
    gradient.addColorStop(0.3, 'rgba(255,255,200,0.8)');
    gradient.addColorStop(0.6, 'rgba(255,100,50,0.4)');
    gradient.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 64, 64);
    
    const texture = new THREE.CanvasTexture(canvasTexture);

    // Lanterns setup (magical floating lanterns like Jiufen)
    const particlesGeometry = new THREE.BufferGeometry();
    const particlesCount = 600; // Fewer particles since they are larger
    const posArray = new Float32Array(particlesCount * 3);
    const colorsArray = new Float32Array(particlesCount * 3);
    const randomOffsets = new Float32Array(particlesCount); // for unique drifting

    // Colors: Jiufen lantern reds, oranges, and warm yellows
    const color1 = new THREE.Color('#FF3300'); // Bright Red
    const color2 = new THREE.Color('#FF6600'); // Orange
    const color3 = new THREE.Color('#FFCC00'); // Gold

    for(let i = 0; i < particlesCount; i++) {
        const i3 = i * 3;
        // Spread particles across a wide area vertically and horizontally
        posArray[i3] = (Math.random() - 0.5) * 400;     // x
        posArray[i3+1] = (Math.random() - 0.5) * 400;   // y
        posArray[i3+2] = (Math.random() - 0.5) * 400;   // z

        // Randomize colors
        const rand = Math.random();
        let selectedColor = color1;
        if(rand > 0.4) selectedColor = color2;
        if(rand > 0.8) selectedColor = color3;

        colorsArray[i3] = selectedColor.r;
        colorsArray[i3+1] = selectedColor.g;
        colorsArray[i3+2] = selectedColor.b;

        // Unique offset for organic movement
        randomOffsets[i] = Math.random() * 100;
    }

    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    particlesGeometry.setAttribute('color', new THREE.BufferAttribute(colorsArray, 3));

    // Material
    const particlesMaterial = new THREE.PointsMaterial({
        size: 10,
        map: texture,
        vertexColors: true,
        transparent: true,
        opacity: 0.9,
        depthWrite: false, // Prevents transparent artifacts
        blending: THREE.AdditiveBlending
    });

    // Mesh
    const particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
    scene.add(particlesMesh);

    // Animation Loop
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;

    const windowHalfX = window.innerWidth / 2;
    const windowHalfY = window.innerHeight / 2;

    document.addEventListener('mousemove', (event) => {
        mouseX = (event.clientX - windowHalfX) * 0.05;
        mouseY = (event.clientY - windowHalfY) * 0.05;
    });

    const clock = new THREE.Clock();

    const animate = () => {
        requestAnimationFrame(animate);
        const elapsedTime = clock.getElapsedTime();

        // Animate lanterns floating upwards
        const positions = particlesGeometry.attributes.position.array;
        for(let i = 0; i < particlesCount; i++) {
            const i3 = i * 3;
            // Float upwards
            positions[i3+1] += 0.2; 
            
            // Subtle organic horizontal drift
            positions[i3] += Math.sin(elapsedTime * 0.5 + randomOffsets[i]) * 0.05; 
            positions[i3+2] += Math.cos(elapsedTime * 0.3 + randomOffsets[i]) * 0.05; 

            // Reset to bottom when they float too high
            if(positions[i3+1] > 200) {
                positions[i3+1] = -200;
                positions[i3] = (Math.random() - 0.5) * 400; // randomize x slightly on respawn
            }
        }
        particlesGeometry.attributes.position.needsUpdate = true;

        // Smooth mouse follow
        targetX = mouseX * 0.001;
        targetY = mouseY * 0.001;
        
        camera.position.x += (mouseX * 0.2 - camera.position.x) * 0.05;
        camera.position.y += (-mouseY * 0.2 - camera.position.y) * 0.05;
        camera.lookAt(scene.position);

        renderer.render(scene, camera);
    };

    animate();

    // Resize handler
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });
};

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', initThreeJS);

// Active navigation highlight based on scroll position
const sections = document.querySelectorAll('.day-card');
const navLinks = document.querySelectorAll('.nav-link');

window.addEventListener('scroll', () => {
    let current = '';
    const scrollY = window.scrollY;

    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        if (scrollY >= (sectionTop - 200)) {
            current = section.getAttribute('id');
        }
    });

    navLinks.forEach(link => {
        link.style.color = 'var(--text-muted)';
        if (link.getAttribute('href').includes(current) && current !== '') {
            link.style.color = 'var(--primary-color)';
            link.style.fontWeight = '700';
        } else {
            link.style.fontWeight = '600';
        }
    });
});

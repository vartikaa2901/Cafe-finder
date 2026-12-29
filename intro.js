import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

const container = document.getElementById("introCanvas");
const introScreen = document.getElementById("introScreen");
const mainWebsite = document.getElementById("mainWebsite");
const exploreBtn = document.getElementById("exploreBtn");
const skipBtn = document.getElementById("skipIntro");

let scene, camera, renderer;
let steamParticles = [];
let animationFrame;
let introClosed = false;

const objectsToAnimate = [];

function material(color, roughness = 0.7) {
    return new THREE.MeshStandardMaterial({
        color,
        roughness
    });
}

function createBox(width, height, depth, color, x, y, z) {
    const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(width, height, depth),
        material(color)
    );

    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);

    return mesh;
}

function createCylinder(radiusTop, radiusBottom, height, color, x, y, z) {
    const mesh = new THREE.Mesh(
        new THREE.CylinderGeometry(radiusTop, radiusBottom, height, 32),
        material(color)
    );

    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);

    return mesh;
}

function createLight(x, y, z, color, intensity) {
    const light = new THREE.PointLight(color, intensity, 13);
    light.position.set(x, y, z);
    light.castShadow = true;
    light.shadow.mapSize.set(512, 512);
    scene.add(light);

    const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.09, 20, 20),
        new THREE.MeshBasicMaterial({ color })
    );

    bulb.position.copy(light.position);
    scene.add(bulb);
}

function createWindow(x, y, z) {
    // Window frame
    createBox(3.1, 2.5, 0.12, "#4b3024", x, y, z);

    // Glass
    const glass = new THREE.Mesh(
        new THREE.PlaneGeometry(2.85, 2.25),
        new THREE.MeshBasicMaterial({
            color: "#b9a18a",
            transparent: true,
            opacity: 0.65
        })
    );

    glass.position.set(x, y, z + 0.08);
    scene.add(glass);

    // Window divisions
    createBox(0.07, 2.3, 0.08, "#4b3024", x, y, z + 0.12);
    createBox(3, 0.07, 0.08, "#4b3024", x, y, z + 0.12);
}

function createLamp(x, z) {
    createBox(0.035, 0.8, 0.035, "#33251e", x, 4.65, z);

    const lamp = createCylinder(
        0.15, 0.42, 0.35,
        "#c69a70", x, 4.15, z
    );

    createLight(x, 3.95, z, "#ffc58a", 2.2);

    objectsToAnimate.push(lamp);
}

function createPlant(x, z) {
    createCylinder(0.35, 0.28, 0.45, "#a76d4c", x, 0.23, z);

    createCylinder(0.045, 0.045, 1, "#386044", x, 0.9, z);

    for (let i = 0; i < 6; i++) {
        const angle = (Math.PI * 2 * i) / 6;

        const leaf = new THREE.Mesh(
            new THREE.SphereGeometry(0.23, 12, 12),
            material(i % 2 === 0 ? "#526d49" : "#71865b")
        );

        leaf.scale.set(0.6, 1.5, 0.35);

        leaf.position.set(
            x + Math.cos(angle) * 0.35,
            1.15 + (i % 2) * 0.12,
            z + Math.sin(angle) * 0.35
        );

        leaf.rotation.z = Math.cos(angle) * 0.5;
        leaf.castShadow = true;
        scene.add(leaf);
    }
}

function createChair(x, z, rotation = 0) {
    const seat = createBox(
        0.8, 0.12, 0.8,
        "#79533c", x, 0.55, z
    );

    seat.rotation.y = rotation;

    const back = createBox(
        0.8, 0.8, 0.12,
        "#79533c", x, 0.95, z + 0.35
    );

    back.rotation.y = rotation;
}

function createTable(x, z) {
    createCylinder(0.78, 0.78, 0.13, "#bd9069", x, 1, z);
    createCylinder(0.09, 0.12, 1, "#513426", x, 0.5, z);

    // Small coffee cup
    createCylinder(0.14, 0.12, 0.2, "#f3e5d2", x + 0.2, 1.16, z);

    createCylinder(0.11, 0.11, 0.025, "#4a261a", x + 0.2, 1.27, z);
}

function createCafe() {
    // Floor
    createBox(16, 0.2, 16, "#684b39", 0, -0.1, 0);

    // Walls
    createBox(16, 6, 0.2, "#a77c5d", 0, 3, -4);
    createBox(0.2, 6, 16, "#8b644d", -8, 3, 0);
    createBox(0.2, 6, 16, "#8b644d", 8, 3, 0);

    // Decorative floor panels
    for (let i = -6; i <= 6; i += 2) {
        createBox(0.025, 0.015, 15, "#89664f", i, 0.015, 0);
        createBox(15, 0.015, 0.025, "#89664f", 0, 0.015, i);
    }

    // Windows
    createWindow(-3.5, 3.2, -3.86);
    createWindow(3.5, 3.2, -3.86);

    // Cafe counter
    createBox(5, 1.3, 1.5, "#513426", 0, 0.75, -2.1);
    createBox(5.2, 0.12, 1.7, "#d2a77e", 0, 1.45, -2.1);

    // Coffee machine
    createBox(1.2, 1.2, 0.7, "#302b29", -1.4, 2.05, -2.1);
    createBox(0.8, 0.1, 0.5, "#b8a18c", -1.4, 2.68, -2.1);

    // Coffee machine details
    createBox(0.65, 0.12, 0.12, "#d5b99c", -1.4, 2.2, -1.72);
    createBox(0.12, 0.12, 0.12, "#e5c49f", -1.1, 2.4, -1.7);

    // Coffee cup
    createCylinder(0.3, 0.24, 0.48, "#f3e5d2", 0.4, 1.78, -2);

    createCylinder(0.25, 0.25, 0.04, "#4a261a", 0.4, 2.03, -2);

    const handle = new THREE.Mesh(
        new THREE.TorusGeometry(0.16, 0.045, 12, 24),
        material("#f3e5d2")
    );

    handle.position.set(0.7, 1.8, -2);
    scene.add(handle);

    // Shelves
    createBox(3, 0.12, 0.5, "#513426", 3.5, 3.5, -3.7);
    createBox(3, 0.12, 0.5, "#513426", 3.5, 2.4, -3.7);

    // Shelf decorations
    for (let i = 0; i < 4; i++) {
        createBox(
            0.35, 0.55, 0.3,
            i % 2 === 0 ? "#d0a77e" : "#77604a",
            2.4 + i * 0.65, 2.75, -3.6
        );
    }

    // Tables and chairs
    createTable(-3, 0.5);
    createChair(-3, 1.8);
    createChair(-4.3, 0.5, Math.PI / 2);

    createTable(3, 0.5);
    createChair(3, 1.8);
    createChair(4.3, 0.5, Math.PI / 2);

    // Plants
    createPlant(-5.5, -2);
    createPlant(5.5, -2);

    // Hanging lamps
    [-3, 0, 3].forEach(x => createLamp(x, -0.5));

    // Warm lights
    createLight(-3, 4.8, -1, "#ffc58a", 2.5);
    createLight(3, 4.8, -1, "#ffc58a", 2.5);
    createLight(0, 4.8, 2, "#ffdbad", 2);
}

function createSteam() {
    for (let i = 0; i < 14; i++) {
        const particle = new THREE.Mesh(
            new THREE.SphereGeometry(0.045, 8, 8),
            new THREE.MeshBasicMaterial({
                color: "#f5e8db",
                transparent: true,
                opacity: 0.45
            })
        );

        particle.position.set(
            0.4 + (Math.random() - 0.5) * 0.2,
            2.1 + Math.random() * 0.8,
            -2
        );

        particle.userData.startY = particle.position.y;
        particle.userData.offset = Math.random() * 6;

        scene.add(particle);
        steamParticles.push(particle);
    }
}

function init() {
    scene = new THREE.Scene();
    scene.background = new THREE.Color("#241811");
    scene.fog = new THREE.Fog("#241811", 10, 25);

    camera = new THREE.PerspectiveCamera(
        55,
        window.innerWidth / window.innerHeight,
        0.1,
        100
    );

    camera.position.set(0, 2.6, 10);
    camera.lookAt(0, 1.7, -1);

    renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false
    });

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(window.innerWidth, window.innerHeight);

    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.3;

    container.appendChild(renderer.domElement);

    const ambient = new THREE.AmbientLight("#ffe0bd", 1.3);
    scene.add(ambient);

    const mainLight = new THREE.DirectionalLight("#ffe0bd", 2);
    mainLight.position.set(-4, 8, 5);
    mainLight.castShadow = true;
    mainLight.shadow.mapSize.set(1024, 1024);
    scene.add(mainLight);

    createCafe();
    createSteam();

    animate();
}

function animate() {
    animationFrame = requestAnimationFrame(animate);

    const time = performance.now() * 0.001;

    // Cinematic camera movement
    camera.position.z = 10 - Math.min(time * 0.18, 1.8);
    camera.position.x = Math.sin(time * 0.15) * 0.25;
    camera.lookAt(0, 1.7, -1);

    // Steam animation
    steamParticles.forEach(particle => {
        const offset = particle.userData.offset;
        const progress = (time + offset) % 1.7;

        particle.position.y = particle.userData.startY + progress * 0.65;
        particle.position.x = 0.4 + Math.sin(time * 2 + offset) * 0.12;

        particle.material.opacity = 0.45 * (1 - progress / 1.7);
    });

    renderer.render(scene, camera);
}

function enterWebsite() {
    if (introClosed) return;
    introClosed = true;

    introScreen.classList.add("hide");
    mainWebsite.classList.add("visible");

    setTimeout(() => {
        introScreen.style.display = "none";

        cancelAnimationFrame(animationFrame);

        renderer?.dispose();
    }, 1100);
}

exploreBtn?.addEventListener("click", enterWebsite);
skipBtn?.addEventListener("click", enterWebsite);

window.addEventListener("resize", () => {
    if (!camera || !renderer) return;

    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();

    renderer.setSize(window.innerWidth, window.innerHeight);
});

try {
    init();
} catch (error) {
    console.error("3D intro could not load:", error);
    enterWebsite();
}
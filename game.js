
import * as THREE from "three";
import { WorldEngine } from "./src/WorldEngine.js";

// ======================================
// GAME INITIALIZATION
// ======================================

const container = document.getElementById("gameContainer");
const world = new WorldEngine(container);

const scene = world.scene;
const camera = world.camera;

let gameStarted = false;
let gamePaused = false;
let gameEnded = false;
let hasKey = false;
let hasBattery = false;
let health = 100;
let stamina = 100;

let selectedDifficulty = "easy";

const keys = {};
const inventory = [];

const clock = new THREE.Clock();

const raycaster = new THREE.Raycaster();
raycaster.far = 3.5;

const screen = id => document.getElementById(id);

const mainMenu = screen("mainMenu");
const gameScreen = screen("gameScreen");
const pauseScreen = screen("pauseScreen");
const settingsScreen = screen("settingsScreen");
const creditsScreen = screen("creditsScreen");
const gameOverScreen = screen("gameOverScreen");
const winScreen = screen("winScreen");

const messageElement = screen("interactionMessage");

// ======================================
// GAME OBJECTS
// ======================================

const interactables = [];
const collidableObjects = [...world.walls];

function createMaterial(color, roughness = 0.85) {
    return new THREE.MeshStandardMaterial({
        color,
        roughness
    });
}

function registerInteractable(object, data) {
    object.userData.interactionData = data;
    interactables.push(object);
    return object;
}

// ======================================
// PLAYER SETTINGS
// ======================================

const player = {
    speed: 4,
    radius: 0.4,
    eyeHeight: 1.7,
    yaw: 0,
    pitch: 0,
    isMoving: false
};

camera.position.set(0, player.eyeHeight, 8);

// ======================================
// HOUSE OBJECTS
// ======================================

// Table
const table = new THREE.Mesh(
    new THREE.BoxGeometry(3, 0.3, 2),
    createMaterial(0x493020)
);

table.position.set(-8, 1, 7);
scene.add(table);
collidableObjects.push(table);

// Cupboard
const cupboard = new THREE.Mesh(
    new THREE.BoxGeometry(2, 3.5, 1),
    createMaterial(0x302019)
);

cupboard.position.set(-8, 1.75, -7);
scene.add(cupboard);
collidableObjects.push(cupboard);

// ======================================
// KEY PICKUP
// ======================================

const keyObject = new THREE.Group();

const goldMaterial = new THREE.MeshStandardMaterial({
    color: 0xffc400,
    metalness: 0.8,
    roughness: 0.2,
    emissive: 0x332000
});

const keyRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.2, 0.055, 8, 20),
    goldMaterial
);

keyRing.rotation.x = Math.PI / 2;
keyObject.add(keyRing);

const keyStem = new THREE.Mesh(
    new THREE.BoxGeometry(0.65, 0.07, 0.07),
    goldMaterial
);

keyStem.position.x = 0.4;
keyObject.add(keyStem);

keyObject.position.set(8, 1, 8);
scene.add(keyObject);

registerInteractable(keyObject, {
    type: "pickup",
    name: "Old House Key",
    action: collectKey
});

// ======================================
// BATTERY PICKUP
// ======================================

const battery = new THREE.Mesh(
    new THREE.CylinderGeometry(0.13, 0.13, 0.55, 12),
    new THREE.MeshStandardMaterial({
        color: 0x4d9b44,
        metalness: 0.3
    })
);

battery.rotation.z = Math.PI / 2;
battery.position.set(-8, 1.2, 8);

scene.add(battery);

registerInteractable(battery, {
    type: "pickup",
    name: "Flashlight Battery",
    action: collectBattery
});

// ======================================
// EXIT DOOR
// ======================================

const door = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 4, 0.3),
    createMaterial(0x503020)
);

door.position.set(0, 2, -11.55);
scene.add(door);

registerInteractable(door, {
    type: "door",
    name: "Main Exit",
    action: interactDoor
});

// ======================================
// ENEMY
// ======================================

const enemy = new THREE.Group();

const enemyBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.4, 0.55, 1.5, 12),
    createMaterial(0x781717)
);

enemyBody.position.y = 1.2;
enemy.add(enemyBody);

const enemyHead = new THREE.Mesh(
    new THREE.SphereGeometry(0.4, 16, 16),
    createMaterial(0xb8a19a)
);

enemyHead.position.y = 2.15;
enemy.add(enemyHead);

for (const x of [-0.15, 0.15]) {
    const eye = new THREE.Mesh(
        new THREE.SphereGeometry(0.055, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xff0000 })
    );

    eye.position.set(x, 2.18, 0.34);
    enemy.add(eye);
}

enemy.position.set(-8, 0, -8);
scene.add(enemy);

let enemySpeed = 1.2;

// ======================================
// PICKUP FUNCTIONS
// ======================================

function addInventoryItem(name) {
    inventory.push(name);
    renderInventory();
}

function renderInventory() {
    const slots = screen("inventorySlots");
    slots.innerHTML = "";

    for (let i = 0; i < 4; i++) {
        const slot = document.createElement("div");
        slot.className = "inventory-slot";
        slot.textContent = inventory[i] || (i + 1);
        slot.title = inventory[i] || "Empty slot";
        slots.appendChild(slot);
    }
}

function collectKey() {
    if (hasKey) return;

    hasKey = true;

    scene.remove(keyObject);
    addInventoryItem("🔑");

    screen("keyStatus")?.remove();

    screen("objectiveText").textContent =
        "Reach the main exit";

    showMessage("You collected the house key!");
}

function collectBattery() {
    if (hasBattery) return;

    hasBattery = true;

    scene.remove(battery);
    addInventoryItem("🔋");

    showMessage("Battery collected!");
}

function interactDoor() {
    if (!hasKey) {
        showMessage("Locked! Find the house key.");
        return;
    }

    finishGame(true);
}

// ======================================
// IMPROVED PICKING SYSTEM
// ======================================

// Find the nearest object actually under
// the centre of the player's camera.

function getTargetObject() {

    raycaster.setFromCamera(
        new THREE.Vector2(0, 0),
        camera
    );

    const targets = [
        ...world.walls,
        ...interactables
    ];

    const hits = raycaster.intersectObjects(
        targets,
        true
    );

    if (!hits.length) return null;

    const firstHit = hits[0];

    let object = firstHit.object;

    // Find registered interactable parent.
    while (object) {
        if (object.userData.interactionData) {
            return {
                object,
                data: object.userData.interactionData,
                distance: firstHit.distance
            };
        }

        object = object.parent;
    }

    // A wall or other solid object blocks the target.
    return null;
}

let currentTarget = null;

function updatePicking() {

    currentTarget = getTargetObject();

    if (!currentTarget || !gameStarted || gamePaused) {
        messageElement.classList.add("hidden");
        return;
    }

    const data = currentTarget.data;

    let prompt = "PRESS E TO INTERACT";

    if (data.type === "pickup") {
        prompt = `PRESS E TO PICK UP ${data.name.toUpperCase()}`;
    }

    if (data.type === "door") {
        prompt = hasKey
            ? "PRESS E TO ESCAPE"
            : "LOCKED - FIND THE KEY";
    }

    messageElement.textContent = prompt;
    messageElement.classList.remove("hidden");
}

function performInteraction() {

    if (!gameStarted || gamePaused || gameEnded) return;

    // Always refresh target before interaction.
    updatePicking();

    if (!currentTarget) {
        showMessage("Look directly at an object first.");
        return;
    }

    const action = currentTarget.data.action;

    if (typeof action === "function") {
        action();
    }
}

// ======================================
// PLAYER MOVEMENT
// ======================================

function canMoveTo(x, z) {

    const playerBox = new THREE.Box3(
        new THREE.Vector3(
            x - player.radius,
            0,
            z - player.radius
        ),
        new THREE.Vector3(
            x + player.radius,
            2,
            z + player.radius
        )
    );

    for (const object of collidableObjects) {
        const box = new THREE.Box3().setFromObject(object);

        if (playerBox.intersectsBox(box)) {
            return false;
        }
    }

    return (
        x > -11.4 &&
        x < 11.4 &&
        z > -11.4 &&
        z < 11.4
    );
}

function updatePlayer(delta) {

    const forward = new THREE.Vector3(
        -Math.sin(player.yaw),
        0,
        -Math.cos(player.yaw)
    );

    const right = new THREE.Vector3(
        Math.cos(player.yaw),
        0,
        -Math.sin(player.yaw)
    );

    const movement = new THREE.Vector3();

    if (keys.KeyW) movement.add(forward);
    if (keys.KeyS) movement.sub(forward);
    if (keys.KeyD) movement.add(right);
    if (keys.KeyA) movement.sub(right);

    player.isMoving = movement.lengthSq() > 0;

    if (player.isMoving) {
        movement.normalize();

        movement.multiplyScalar(player.speed * delta);

        const nextX = camera.position.x + movement.x;
        const nextZ = camera.position.z + movement.z;

        if (canMoveTo(nextX, camera.position.z)) {
            camera.position.x = nextX;
        }

        if (canMoveTo(camera.position.x, nextZ)) {
            camera.position.z = nextZ;
        }
    }

    camera.position.y = player.eyeHeight;
}

// ======================================
// MOUSE CAMERA
// ======================================

document.addEventListener("mousemove", event => {

    if (document.pointerLockElement !== container) return;

    player.yaw -= event.movementX * 0.002;
    player.pitch -= event.movementY * 0.002;

    player.pitch = THREE.MathUtils.clamp(
        player.pitch,
        -1.4,
        1.4
    );

    camera.rotation.order = "YXZ";
    camera.rotation.y = player.yaw;
    camera.rotation.x = player.pitch;
});

// ======================================
// ENEMY AI
// ======================================

function updateEnemy(delta) {

    if (!gameStarted || gamePaused || gameEnded) return;

    const direction = new THREE.Vector3(
        camera.position.x - enemy.position.x,
        0,
        camera.position.z - enemy.position.z
    );

    const distance = direction.length();

    if (distance > 1.5) {

        direction.normalize();

        enemy.position.addScaledVector(
            direction,
            enemySpeed * delta
        );

        enemy.lookAt(
            camera.position.x,
            0,
            camera.position.z
        );
    } else {
        finishGame(false);
    }
}

// ======================================
// UI HELPERS
// ======================================

let messageTimeout;

function showMessage(text) {

    messageElement.textContent = text;
    messageElement.classList.remove("hidden");

    clearTimeout(messageTimeout);

    messageTimeout = setTimeout(() => {
        messageElement.classList.add("hidden");
    }, 1800);
}

function hideAllScreens() {
    [
        mainMenu,
        pauseScreen,
        settingsScreen,
        creditsScreen,
        gameOverScreen,
        winScreen
    ].forEach(element => element.classList.add("hidden"));
}

// ======================================
// START GAME
// ======================================

function startGame() {

    hideAllScreens();

    gameScreen.classList.remove("hidden");

    gameStarted = true;
    gamePaused = false;
    gameEnded = false;

    camera.position.set(0, 1.7, 8);

    player.yaw = 0;
    player.pitch = 0;

    camera.rotation.set(0, 0, 0);

    world.start();

    container.requestPointerLock?.();
}

screen("playButton").addEventListener("click", () => {

    hasKey = false;
    hasBattery = false;

    health = 100;
    stamina = 100;

    inventory.length = 0;
    renderInventory();

    scene.add(keyObject);
    scene.add(battery);

    enemy.position.set(-8, 0, -8);

    enemySpeed = {
        easy: 1.2,
        normal: 1.7,
        hard: 2.2,
        nightmare: 2.8
    }[selectedDifficulty];

    startGame();
});

// ======================================
// PAUSE AND RESUME
// ======================================

function pauseGame() {

    if (!gameStarted || gameEnded) return;

    gamePaused = true;
    gameScreen.classList.add("hidden");
    pauseScreen.classList.remove("hidden");

    document.exitPointerLock?.();
}

function resumeGame() {

    pauseScreen.classList.add("hidden");
    gameScreen.classList.remove("hidden");

    gamePaused = false;

    container.requestPointerLock?.();
}

screen("pauseButton").addEventListener("click", pauseGame);
screen("resumeButton").addEventListener("click", resumeGame);

document.addEventListener("pointerlockchange", () => {

    if (
        gameStarted &&
        !gamePaused &&
        !gameEnded &&
        document.pointerLockElement !== container
    ) {
        pauseGame();
    }
});

// ======================================
// RESTART AND MAIN MENU
// ======================================

screen("restartButton").addEventListener("click", () => {
    location.reload();
});

function returnToMenu() {

    world.stop();

    gameStarted = false;
    gamePaused = false;
    gameEnded = false;

    document.exitPointerLock?.();

    hideAllScreens();

    gameScreen.classList.add("hidden");
    mainMenu.classList.remove("hidden");
}

screen("mainMenuButton").addEventListener("click", returnToMenu);
screen("gameOverMenuButton").addEventListener("click", returnToMenu);
screen("winMenuButton").addEventListener("click", returnToMenu);

screen("tryAgainButton").addEventListener("click", () => {
    location.reload();
});

// ======================================
// GAME END
// ======================================

function finishGame(won) {

    if (gameEnded) return;

    gameEnded = true;
    gameStarted = false;

    world.stop();
    document.exitPointerLock?.();

    gameScreen.classList.add("hidden");

    if (won) {
        winScreen.classList.remove("hidden");
    } else {
        gameOverScreen.classList.remove("hidden");
    }
}

// ======================================
// SETTINGS
// ======================================

screen("settingsButton").addEventListener("click", () => {
    settingsScreen.classList.remove("hidden");
});

screen("closeSettingsButton").addEventListener("click", () => {
    settingsScreen.classList.add("hidden");
});

screen("creditsButton").addEventListener("click", () => {
    creditsScreen.classList.remove("hidden");
});

screen("closeCreditsButton").addEventListener("click", () => {
    creditsScreen.classList.add("hidden");
});

// ======================================
// DIFFICULTY
// ======================================

document.querySelectorAll(".difficulty").forEach(button => {

    button.addEventListener("click", () => {

        document.querySelectorAll(".difficulty")
            .forEach(item => item.classList.remove("active"));

        button.classList.add("active");

        selectedDifficulty = button.dataset.difficulty;
    });
});

// ======================================
// KEYBOARD
// ======================================

window.addEventListener("keydown", event => {

    keys[event.code] = true;

    if (event.code === "KeyE") {
        performInteraction();
    }

    if (event.code === "Escape" && gameStarted) {
        pauseGame();
    }
});

window.addEventListener("keyup", event => {
    keys[event.code] = false;
});

// ======================================
// GAME LOOP
// ======================================

world.onUpdate(delta => {

    if (!gameStarted || gamePaused || gameEnded) return;

    updatePlayer(delta);
    updateEnemy(delta);
    updatePicking();

    keyObject.rotation.y += delta;

    if (!hasKey) {
        keyObject.position.y =
            1 + Math.sin(performance.now() * 0.002) * 0.12;
    }

    screen("healthBar").style.width = `${health}%`;
    screen("staminaBar").style.width = `${stamina}%`;
});

// ======================================
// LOADING SCREEN
// ======================================

let progress = 0;

const loadingInterval = setInterval(() => {

    progress += 10;

    screen("loadingProgress").style.width = `${progress}%`;
    screen("loadingText").textContent =
        `INITIALIZING WORLD ${progress}%`;

    if (progress >= 100) {

        clearInterval(loadingInterval);

        screen("loadingScreen").classList.add("hidden");
        mainMenu.classList.remove("hidden");
    }

}, 100);

// ======================================
// INITIALIZE
// ======================================

renderInventory();

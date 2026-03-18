import p5 from "p5";
import { PLAYER_1, SYSTEM } from "@rcade/plugin-input-classic";

// Rcade game dimensions
const WIDTH = 336;
const HEIGHT = 262;

interface Collectible {
    x: number;
    y: number;
    size: number;
    points: number;
    color: [number, number, number];
}

const sketch = (p: p5) => {
    let x: number;
    let y: number;
    const speed = 4;
    const ballSize = 20;
    let gameStarted = false;
    let score = 0;
    let collectibles: Collectible[] = [];
    const collectibleSize = 12;
    const maxCollectibles = 5;

    function spawnCollectible() {
        const margin = collectibleSize;
        const isBonus = p.random() < 0.2;
        collectibles.push({
            x: p.random(margin, WIDTH - margin),
            y: p.random(margin + 20, HEIGHT - margin), // avoid score area
            size: isBonus ? 8 : collectibleSize,
            points: isBonus ? 50 : 10,
            color: isBonus ? [255, 215, 0] : [100, 255, 200],
        });
    }

    p.setup = () => {
        p.createCanvas(WIDTH, HEIGHT);
        x = WIDTH / 2;
        y = HEIGHT / 2;
    };

    p.draw = () => {
        p.background(26, 26, 46);

        if (!gameStarted) {
            // Show start screen
            p.fill(255);
            p.textSize(18);
            p.textAlign(p.CENTER, p.CENTER);
            p.text("Press 1P START", WIDTH / 2, HEIGHT / 2);
            p.textSize(12);
            p.text("Use D-PAD to move", WIDTH / 2, HEIGHT / 2 + 30);
            p.text("Collect targets to score!", WIDTH / 2, HEIGHT / 2 + 50);

            if (SYSTEM.ONE_PLAYER) {
                gameStarted = true;
                score = 0;
                collectibles = [];
                for (let i = 0; i < maxCollectibles; i++) {
                    spawnCollectible();
                }
            }
            return;
        }

        // Handle input from arcade controls
        if (PLAYER_1.DPAD.up) {
            y -= speed;
        }
        if (PLAYER_1.DPAD.down) {
            y += speed;
        }
        if (PLAYER_1.DPAD.left) {
            x -= speed;
        }
        if (PLAYER_1.DPAD.right) {
            x += speed;
        }

        // Keep ball in bounds
        x = p.constrain(x, ballSize / 2, WIDTH - ballSize / 2);
        y = p.constrain(y, ballSize / 2, HEIGHT - ballSize / 2);

        // Check collectible collisions
        for (let i = collectibles.length - 1; i >= 0; i--) {
            const c = collectibles[i];
            const dist = p.dist(x, y, c.x, c.y);
            if (dist < (ballSize + c.size) / 2) {
                score += c.points;
                collectibles.splice(i, 1);
                spawnCollectible();
            }
        }

        // Draw collectibles
        for (const c of collectibles) {
            p.fill(c.color[0], c.color[1], c.color[2]);
            p.noStroke();
            // Pulsing animation
            const pulse = p.map(p.sin(p.frameCount * 0.1), -1, 1, 0.8, 1.2);
            p.ellipse(c.x, c.y, c.size * pulse, c.size * pulse);
        }

        // Draw ball (change color when A is pressed)
        if (PLAYER_1.A) {
            p.fill(255, 100, 100);
        } else if (PLAYER_1.B) {
            p.fill(100, 255, 100);
        } else {
            p.fill(100, 200, 255);
        }
        p.noStroke();
        p.ellipse(x, y, ballSize, ballSize);

        // Draw score
        p.fill(255);
        p.textSize(14);
        p.textAlign(p.LEFT, p.TOP);
        p.text(`Score: ${score}`, 8, 6);
    };
};

new p5(sketch, document.getElementById("sketch")!);

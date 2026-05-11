// 赛博龙舟 - Cyber Dragon Boat
// Phaser 3 H5 Game

function interpolateColor(c1, c2, t) {
    const r1 = (c1 >> 16) & 0xff;
    const g1 = (c1 >> 8) & 0xff;
    const b1 = c1 & 0xff;
    const r2 = (c2 >> 16) & 0xff;
    const g2 = (c2 >> 8) & 0xff;
    const b2 = c2 & 0xff;
    const r = Math.round(r1 + (r2 - r1) * t);
    const g = Math.round(g1 + (g2 - g1) * t);
    const b = Math.round(b1 + (b2 - b1) * t);
    return (r << 16) | (g << 8) | b;
}

class StartScene extends Phaser.Scene {
    constructor() {
        super({ key: 'StartScene' });
    }

    create() {
        const bgGraphics = this.add.graphics();
        const topColor = 0x0a0a1a;
        const bottomColor = 0x1a0a3a;
        const steps = 100;
        const stepHeight = 812 / steps;
        for (let i = 0; i < steps; i++) {
            const t = i / steps;
            const hex = interpolateColor(topColor, bottomColor, t);
            bgGraphics.fillStyle(hex, 1);
            bgGraphics.fillRect(0, stepHeight * i, 375, stepHeight + 1);
        }

        this.add.text(375 / 2, 250, '赛博龙舟', {
            fontSize: '48px',
            fontFamily: 'Arial',
            color: '#00ffff'
        })
            .setOrigin(0.5)
            .setShadow(0, 0, '#00ffff', 10, true, true);

        this.add.text(375 / 2, 320, 'CYBER DRAGON BOAT', {
            fontSize: '16px',
            fontFamily: 'Arial',
            color: '#ff00ff'
        })
            .setOrigin(0.5)
            .setShadow(0, 0, '#ff00ff', 5, true, true);

        const btnGraphics = this.add.graphics();
        this.drawButton(btnGraphics, 0.3);

        const btnText = this.add.text(0, 0, '启动引擎', {
            fontSize: '24px',
            fontFamily: 'Arial',
            color: '#00ffff'
        }).setOrigin(0.5);

        this.add.container(375 / 2, 680, [btnGraphics, btnText]);

        btnGraphics.setInteractive(
            new Phaser.Geom.Rectangle(-100, -30, 200, 60),
            Phaser.Geom.Rectangle.Contains
        );

        btnGraphics.on('pointerover', () => {
            this.drawButton(btnGraphics, 0.5);
        });

        btnGraphics.on('pointerout', () => {
            this.drawButton(btnGraphics, 0.3);
        });

        btnGraphics.on('pointerdown', () => {
            if (this.sound.locked) {
                this.sound.unlock();
            }
            this.scene.start('PlayScene');
        });

        this.scanLines = [];
        for (let i = 0; i < 12; i++) {
            const line = this.add.rectangle(
                375 / 2,
                i * 70,
                375,
                1,
                0x00ffff,
                0.08
            );
            this.scanLines.push(line);
        }
    }

    drawButton(graphics, alpha) {
        graphics.clear();
        graphics.fillStyle(0x00ffff, alpha);
        graphics.lineStyle(2, 0x00ffff, 1);
        graphics.fillRoundedRect(-100, -30, 200, 60, 10);
        graphics.strokeRoundedRect(-100, -30, 200, 60, 10);
    }

    update(time, delta) {
        this.scanLines.forEach(line => {
            line.y += delta * 0.04;
            if (line.y > 812) {
                line.y = -2;
            }
        });
    }
}

class PlayScene extends Phaser.Scene {
    constructor() {
        super({ key: 'PlayScene' });
    }

    init() {
        this.score = 0;
        this.distance = 0;
        this.timeLeft = 30;
        this.isSlowed = false;
        this.gameSpeed = 3;
        this.isGameOver = false;
        this.isPaused = false;
        this.difficultyRamped = false;
    }

    create() {
        this.init();
        this.physics.world.setBounds(0, 0, 375, 812);

        // Neon grid background
        this.gridGraphics = this.add.graphics();
        this.gridGraphics.lineStyle(1, 0x003344, 0.3);
        for (let x = 0; x <= 375; x += 30) {
            this.gridGraphics.moveTo(x, 0);
            this.gridGraphics.lineTo(x, 812);
        }
        for (let y = 0; y <= 812; y += 30) {
            this.gridGraphics.moveTo(0, y);
            this.gridGraphics.lineTo(375, y);
        }
        this.gridGraphics.strokePath();
        this.gridOffset = 0;

        // Generate boat texture at runtime
        if (!this.textures.exists('boat')) {
            const boatGfx = this.make.graphics({ add: false });
            boatGfx.fillStyle(0x00ffff, 1);
            boatGfx.fillRect(0, 0, 60, 100);
            boatGfx.generateTexture('boat', 60, 100);
            boatGfx.destroy();
        }

        // Create boat sprite
        this.boat = this.physics.add.sprite(375 / 2, 700, 'boat');
        this.boat.setImmovable(true);
        this.boat.setCollideWorldBounds(true);
        this.boat.body.setAllowGravity(false);

        // Physics groups
        this.obstacles = this.physics.add.group();
        this.collectibles = this.physics.add.group();

        // Drag control
        this.input.on('pointermove', (pointer) => {
            if (pointer.isDown && !this.isGameOver && !this.isPaused) {
                this.boat.x = Phaser.Math.Clamp(pointer.x, 40, 335);
                // Tilt feedback
                const dx = pointer.x - this.boat.x;
                this.boat.setAngle(dx > 5 ? -5 : dx < -5 ? 5 : 0);
            }
        });

        this.input.on('pointerup', () => {
            this.boat.setAngle(0);
        });

        // HUD text
        this.distanceText = this.add.text(10, 10, '距离: 0m', {
            fontSize: '16px', fontFamily: 'Arial', color: '#00ccff'
        }).setScrollFactor(0);

        this.timerText = this.add.text(375 / 2, 10, '30s', {
            fontSize: '24px', fontFamily: 'Arial', color: '#00ffff'
        }).setOrigin(0.5, 0).setScrollFactor(0);

        this.scoreText = this.add.text(365, 10, '核心: 0', {
            fontSize: '16px', fontFamily: 'Arial', color: '#00ff00'
        }).setOrigin(1, 0).setScrollFactor(0);

        // 30-second countdown timer
        this.timerEvent = this.time.addEvent({
            delay: 1000,
            repeat: 29,
            callback: () => {
                this.timeLeft--;
                if (this.timeLeft <= 5) {
                    this.timerText.setColor('#ff0000');
                }
                if (this.timeLeft <= 0) {
                    this.endGame();
                }
            }
        });

        // Obstacle spawning timer (1.5s initially)
        this.obstacleTimer = this.time.addEvent({
            delay: 1500,
            loop: true,
            callback: () => this.spawnObstacle()
        });

        // Collectible spawning timer (2s initially)
        this.collectibleTimer = this.time.addEvent({
            delay: 2000,
            loop: true,
            callback: () => this.spawnCollectible()
        });

        // Collision detection
        this.physics.add.overlap(this.boat, this.collectibles, this.collectItem, null, this);
        this.physics.add.collider(this.boat, this.obstacles, this.hitObstacle, null, this);

        // Visibility pause
        this._visibilityHandler = () => {
            if (document.hidden) {
                this.isPaused = true;
                this.physics.pause();
            } else {
                this.isPaused = false;
                this.physics.resume();
            }
        };
        document.addEventListener('visibilitychange', this._visibilityHandler);
    }

    spawnObstacle() {
        if (!this.textures.exists('obstacle')) {
            const gfx = this.make.graphics({ add: false });
            gfx.fillStyle(0xff0044, 1);
            gfx.fillRect(0, 0, 40, 40);
            gfx.generateTexture('obstacle', 40, 40);
            gfx.destroy();
        }

        const x = Phaser.Math.Between(50, 325);
        const obstacle = this.obstacles.create(x, -40, 'obstacle');
        obstacle.setVelocityY(this.gameSpeed * 60);
        obstacle.body.setAllowGravity(false);
    }

    spawnCollectible() {
        if (!this.textures.exists('collectible')) {
            const gfx = this.make.graphics({ add: false });
            gfx.fillStyle(0x00ff00, 1);
            gfx.fillCircle(15, 15, 15);
            gfx.generateTexture('collectible', 30, 30);
            gfx.destroy();
        }

        const x = Phaser.Math.Between(50, 325);
        const collectible = this.collectibles.create(x, -30, 'collectible');
        collectible.setVelocityY(this.gameSpeed * 60);
        collectible.body.setAllowGravity(false);
    }

    collectItem(boat, item) {
        item.destroy();
        this.score += 10;
        this.scoreText.setText('核心: ' + this.score);
    }

    hitObstacle(boat, obstacle) {
        if (this.isSlowed) return;

        obstacle.destroy();
        this.isSlowed = true;
        this.timeLeft = Math.max(0, this.timeLeft - 3);
        this.gameSpeed *= 0.5;

        // Visual feedback - red tint
        this.boat.setTint(0xff0000);
        this.time.addEvent({
            delay: 500,
            callback: () => { if (this.boat) this.boat.clearTint(); }
        });

        // Camera shake
        this.cameras.main.shake(200, 0.01);

        // Recovery after 3 seconds
        this.time.addEvent({
            delay: 3000,
            callback: () => {
                this.isSlowed = false;
                this.gameSpeed = this.difficultyRamped ? 5 : 3;
            }
        });
    }

    endGame() {
        if (this.isGameOver) return;
        this.isGameOver = true;

        // Cleanup
        if (this._visibilityHandler) {
            document.removeEventListener('visibilitychange', this._visibilityHandler);
        }

        this.scene.start('ResultsScene', {
            score: this.score,
            distance: Math.floor(this.distance)
        });
    }

    update(time, delta) {
        if (this.isPaused || this.isGameOver) return;

        // Update distance
        this.distance += this.gameSpeed * (delta / 16.67);
        this.distanceText.setText('距离: ' + Math.floor(this.distance) + 'm');
        this.timerText.setText(this.timeLeft + 's');

        // Difficulty ramp after 15 seconds
        const elapsed = 30 - this.timeLeft;
        if (elapsed >= 15 && !this.difficultyRamped) {
            this.difficultyRamped = true;
            if (!this.isSlowed) this.gameSpeed = 5;
            // Speed up obstacle spawning
            if (this.obstacleTimer) this.obstacleTimer.remove();
            this.obstacleTimer = this.time.addEvent({
                delay: 800,
                loop: true,
                callback: () => this.spawnObstacle()
            });
            // Speed up collectible spawning
            if (this.collectibleTimer) this.collectibleTimer.remove();
            this.collectibleTimer = this.time.addEvent({
                delay: 1500,
                loop: true,
                callback: () => this.spawnCollectible()
            });
        }

        // Scroll grid background
        this.gridOffset += this.gameSpeed * (delta / 16.67) * 0.5;
        if (this.gridOffset >= 30) this.gridOffset -= 30;
        this.gridGraphics.y = this.gridOffset;

        // Destroy offscreen objects
        this.obstacles.getChildren().forEach(obs => {
            if (obs.y > 850) obs.destroy();
        });
        this.collectibles.getChildren().forEach(col => {
            if (col.y > 850) col.destroy();
        });
    }
}

class ResultsScene extends Phaser.Scene {
    constructor() {
        super({ key: 'ResultsScene' });
    }

    init(data) {
        this.finalScore = data.score || 0;
        this.finalDistance = data.distance || 0;
    }

    create() {
        const bgGraphics = this.add.graphics();
        const topColor = 0x0a0a1a;
        const bottomColor = 0x1a0a3a;
        const steps = 100;
        const stepHeight = 812 / steps;
        for (let i = 0; i < steps; i++) {
            const t = i / steps;
            const hex = interpolateColor(topColor, bottomColor, t);
            bgGraphics.fillStyle(hex, 1);
            bgGraphics.fillRect(0, stepHeight * i, 375, stepHeight + 1);
        }

        this.add.text(375 / 2, 200, '任务完成', {
            fontSize: '36px', fontFamily: 'Arial', color: '#00ffff'
        }).setOrigin(0.5).setShadow(0, 0, '#00ffff', 8, true, true);

        this.add.text(375 / 2, 340, '数据核心: ' + this.finalScore, {
            fontSize: '24px', fontFamily: 'Arial', color: '#00ff00'
        }).setOrigin(0.5);

        this.add.text(375 / 2, 390, '行进距离: ' + this.finalDistance + 'm', {
            fontSize: '24px', fontFamily: 'Arial', color: '#00ccff'
        }).setOrigin(0.5);

        let rank;
        if (this.finalScore < 50) rank = '初级赛手';
        else if (this.finalScore <= 100) rank = '赛博骑手';
        else rank = '霓虹领航员';

        this.add.text(375 / 2, 480, rank, {
            fontSize: '28px', fontFamily: 'Arial', color: '#ff00ff'
        }).setOrigin(0.5).setShadow(0, 0, '#ff00ff', 8, true, true);

        const btnGraphics = this.add.graphics();
        this.drawButton(btnGraphics, 0.3);
        const btnText = this.add.text(0, 0, '重新启动', {
            fontSize: '24px', fontFamily: 'Arial', color: '#00ffff'
        }).setOrigin(0.5);
        this.add.container(375 / 2, 680, [btnGraphics, btnText]);

        btnGraphics.setInteractive(
            new Phaser.Geom.Rectangle(-100, -30, 200, 60),
            Phaser.Geom.Rectangle.Contains
        );
        btnGraphics.on('pointerover', () => this.drawButton(btnGraphics, 0.5));
        btnGraphics.on('pointerout', () => this.drawButton(btnGraphics, 0.3));
        btnGraphics.on('pointerdown', () => this.scene.start('StartScene'));
    }

    drawButton(graphics, alpha) {
        graphics.clear();
        graphics.fillStyle(0x00ffff, alpha);
        graphics.lineStyle(2, 0x00ffff, 1);
        graphics.fillRoundedRect(-100, -30, 200, 60, 10);
        graphics.strokeRoundedRect(-100, -30, 200, 60, 10);
    }
}
const config = {
    type: Phaser.AUTO,
    width: 375,
    height: 812,
    parent: 'game-container',
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
    },
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 0 },
            debug: false
        }
    },
    backgroundColor: '#0a0a1a',
    scene: [StartScene, PlayScene, ResultsScene]
};

const game = new Phaser.Game(config);
window.__game = game;

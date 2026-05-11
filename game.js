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

const AudioManager = {
    ctx: null,
    init() {
        if (!this.ctx) {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        }
    },
    playTone(freq, duration, type = 'square', volume = 0.15) {
        if (!this.ctx) return;
        try {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = type;
            osc.frequency.value = freq;
            gain.gain.value = volume;
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start();
            osc.stop(this.ctx.currentTime + duration);
        } catch (e) { /* ignore audio errors */ }
    },
    collect() { this.playTone(880, 0.1, 'square', 0.1); this.playTone(1320, 0.1, 'sine', 0.08); },
    hit() { this.playTone(100, 0.3, 'sawtooth', 0.15); },
    warning() { this.playTone(660, 0.08, 'square', 0.1); setTimeout(() => this.playTone(880, 0.08, 'square', 0.1), 100); }
};

class StartScene extends Phaser.Scene {
    constructor() { super({ key: 'StartScene' }); }

    create() {
        const bgGraphics = this.add.graphics();
        const topColor = 0x0a0a1a;
        const bottomColor = 0x1a0a3a;
        const steps = 100;
        const stepHeight = 812 / steps;
        for (let i = 0; i < steps; i++) {
            const t = i / steps;
            bgGraphics.fillStyle(interpolateColor(topColor, bottomColor, t), 1);
            bgGraphics.fillRect(0, stepHeight * i, 375, stepHeight + 1);
        }

        this.orbGraphics = this.add.graphics();
        this.orbGraphics.fillStyle(0x00ffff, 0.03);
        this.orbGraphics.fillCircle(375 / 2, 812 / 2, 200);
        this.orbGraphics.fillStyle(0xff00ff, 0.02);
        this.orbGraphics.fillCircle(375 / 2, 812 / 2, 150);
        this.tweens.add({
            targets: this.orbGraphics, alpha: 0.5, duration: 3000,
            yoyo: true, repeat: -1, ease: 'Sine.easeInOut'
        });

        this.circuitLines = [];
        for (let i = 0; i < 20; i++) {
            const y = Phaser.Math.Between(0, 812);
            const thickness = Phaser.Math.FloatBetween(0.5, 2);
            const alpha = Phaser.Math.FloatBetween(0.03, 0.12);
            const speed = Phaser.Math.FloatBetween(0.02, 0.06);
            const gfx = this.add.graphics();
            gfx.lineStyle(thickness, 0x00ffff, alpha);
            gfx.beginPath(); gfx.moveTo(0, y); gfx.lineTo(375, y); gfx.strokePath();
            this.circuitLines.push({ gfx, y, speed, thickness, alpha });
        }

        this.dataParticles = [];
        for (let i = 0; i < 15; i++) {
            const size = Phaser.Math.Between(2, 4);
            const color = Math.random() > 0.5 ? 0x00ffff : 0xff00ff;
            const p = this.add.rectangle(
                Phaser.Math.Between(0, 375), Phaser.Math.Between(0, 812),
                size, size, color, Phaser.Math.FloatBetween(0.2, 0.5)
            );
            p.speed = Phaser.Math.FloatBetween(0.3, 0.8);
            this.dataParticles.push(p);
        }

        const title = this.add.text(375 / 2, 250, '赛博龙舟', {
            fontSize: '48px', fontFamily: 'Arial', color: '#00ffff'
        }).setOrigin(0.5).setShadow(0, 0, '#00ffff', 10, true, true);
        this.tweens.add({
            targets: title, scaleX: 1.05, scaleY: 1.05, duration: 2000,
            yoyo: true, repeat: -1, ease: 'Sine.easeInOut'
        });

        this.time.addEvent({
            delay: 1500, loop: true,
            callback: () => {
                const current = title.style.shadowColor;
                title.setShadow(0, 0, current === '#00ffff' ? '#0088ff' : '#00ffff', 10, true, true);
            }
        });

        const underline = this.add.graphics();
        const ux = 375 / 2 - 100; const uy = 290;
        const usteps = 40; const ustepW = 200 / usteps;
        for (let i = 0; i < usteps; i++) {
            underline.fillStyle(interpolateColor(0x00ffff, 0xff00ff, i / usteps), 1);
            underline.fillRect(ux + i * ustepW, uy, ustepW + 1, 2);
        }

        const subtitle = this.add.text(375 / 2, 320, 'C Y B E R   D R A G O N   B O A T', {
            fontSize: '14px', fontFamily: 'monospace', color: '#ff00ff'
        }).setOrigin(0.5).setShadow(0, 0, '#ff00ff', 5, true, true);
        this.tweens.add({
            targets: subtitle, alpha: 0.7, duration: 2500,
            yoyo: true, repeat: -1, ease: 'Sine.easeInOut'
        });

        this.btnContainer = this.add.container(375 / 2, 680);
        this.btnGraphics = this.add.graphics();
        this.btnContainer.add(this.btnGraphics);
        const btnText = this.add.text(0, 0, '启动引擎', {
            fontSize: '24px', fontFamily: 'Arial', color: '#00ffff'
        }).setOrigin(0.5);
        this.btnContainer.add(btnText);
        this.drawEnhancedButton(this.btnGraphics, false);

        const hitArea = this.add.rectangle(375 / 2, 680, 200, 60, 0x000000, 0);
        hitArea.setInteractive();
        hitArea.on('pointerover', () => {
            this.drawEnhancedButton(this.btnGraphics, true);
            btnText.setShadow(0, 0, '#00ffff', 8, true, true);
            this.btnContainer.setScale(1.05);
        });
        hitArea.on('pointerout', () => {
            this.drawEnhancedButton(this.btnGraphics, false);
            btnText.setShadow(0, 0, '#000000', 0, false, false);
            this.btnContainer.setScale(1);
        });
        hitArea.on('pointerdown', () => {
            AudioManager.init();
            if (this.sound.locked) this.sound.unlock();
            this.scene.start('PlayScene');
        });
    }

    drawEnhancedButton(graphics, isHover) {
        graphics.clear();
        const w = 200, h = 60, hw = w / 2, hh = h / 2, cornerLen = 12;
        const glowAlpha = isHover ? 1 : 0.6;
        const fillAlpha = isHover ? 0.25 : 0.15;
        graphics.fillStyle(0x0a1628, fillAlpha);
        graphics.fillRect(-hw, -hh, w, h);
        graphics.lineStyle(2, 0x00ffff, glowAlpha);
        graphics.strokeRect(-hw, -hh, w, h);
        if (isHover) {
            graphics.lineStyle(1, 0x00ffff, 0.3);
            graphics.strokeRect(-hw + 4, -hh + 4, w - 8, h - 8);
        }
        graphics.lineStyle(2, 0x00ffff, glowAlpha);
        graphics.beginPath();
        graphics.moveTo(-hw, -hh + cornerLen); graphics.lineTo(-hw, -hh); graphics.lineTo(-hw + cornerLen, -hh);
        graphics.strokePath();
        graphics.beginPath();
        graphics.moveTo(hw, -hh + cornerLen); graphics.lineTo(hw, -hh); graphics.lineTo(hw - cornerLen, -hh);
        graphics.strokePath();
        graphics.beginPath();
        graphics.moveTo(-hw, hh - cornerLen); graphics.lineTo(-hw, hh); graphics.lineTo(-hw + cornerLen, hh);
        graphics.strokePath();
        graphics.beginPath();
        graphics.moveTo(hw, hh - cornerLen); graphics.lineTo(hw, hh); graphics.lineTo(hw - cornerLen, hh);
        graphics.strokePath();
    }

    update(time, delta) {
        this.circuitLines.forEach(line => {
            line.y += delta * line.speed;
            if (line.y > 812) line.y = -2;
            line.gfx.clear();
            line.gfx.lineStyle(line.thickness, 0x00ffff, line.alpha);
            line.gfx.beginPath(); line.gfx.moveTo(0, line.y); line.gfx.lineTo(375, line.y); line.gfx.strokePath();
        });
        this.dataParticles.forEach(p => {
            p.y -= delta * p.speed * 0.05;
            if (p.y < -10) { p.y = 822; p.x = Phaser.Math.Between(0, 375); }
        });
    }
}

class PlayScene extends Phaser.Scene {
    constructor() { super({ key: 'PlayScene' }); }

    init() {
        this.score = 0;
        this.distance = 0;
        this.timeLeft = 30;
        this.isSlowed = false;
        this.gameSpeed = 3;
        this.isGameOver = false;
        this.isPaused = false;
        this.difficultyRamped = false;
        this.isHitFreeze = false;
        this.hitFreezeTimer = 0;
        this.vpY = 140;
        this.vpX = 187.5;
        this.boatBaseY = 700;
        this.boatBobPhase = 0;
        this.tunnelScroll = 0;
    }

    create() {
        this.init();
        this.physics.world.setBounds(0, 0, 375, 812);

        this.gridFar = this.add.graphics();
        this.gridMid = this.add.graphics();
        this.gridNear = this.add.graphics();
        this.gridOffsetFar = 0;
        this.gridOffsetMid = 0;
        this.gridOffsetNear = 0;

        this.vignetteGraphics = this.add.graphics();
        this.drawVignette();

        this.waterGraphics = this.add.graphics();
        this.waterTime = 0;
        this.waterDots = [];
        for (let i = 0; i < 12; i++) {
            const dot = this.add.circle(
                Phaser.Math.Between(20, 355), Phaser.Math.Between(785, 810),
                Phaser.Math.Between(1, 3), 0x00ffff, Phaser.Math.FloatBetween(0.3, 0.6)
            );
            this.waterDots.push({ sprite: dot, speed: Phaser.Math.FloatBetween(0.5, 1.5) });
        }

        this.ambientParticles = [];
        const ambientColors = [0x00ffff, 0xff00ff, 0x00ff88];
        for (let i = 0; i < 18; i++) {
            const color = ambientColors[Phaser.Math.Between(0, 2)];
            const p = this.add.rectangle(
                Phaser.Math.Between(10, 365), Phaser.Math.Between(0, 812),
                Phaser.Math.Between(1, 3), Phaser.Math.Between(1, 3),
                color, Phaser.Math.FloatBetween(0.2, 0.6)
            );
            p.driftOffset = Phaser.Math.FloatBetween(0, Math.PI * 2);
            p.driftSpeed = Phaser.Math.FloatBetween(0.2, 0.5);
            this.ambientParticles.push(p);
        }

        this.borderGraphics = this.add.graphics();
        this.borderGlowAlpha = 0.8;
        this.drawSideBorders();
        this.tweens.add({
            targets: this, borderGlowAlpha: 1, duration: 1000,
            yoyo: true, repeat: -1, ease: 'Sine.easeInOut'
        });

        if (!this.textures.exists('boat')) {
            const boatGfx = this.make.graphics({ add: false });
            boatGfx.fillStyle(0x0a2233, 1);
            boatGfx.beginPath();
            boatGfx.moveTo(30, 0);
            boatGfx.lineTo(50, 25); boatGfx.lineTo(55, 60); boatGfx.lineTo(50, 100);
            boatGfx.lineTo(10, 100); boatGfx.lineTo(5, 60); boatGfx.lineTo(10, 25);
            boatGfx.closePath(); boatGfx.fillPath();

            boatGfx.fillStyle(0x051520, 0.5);
            boatGfx.beginPath();
            boatGfx.moveTo(30, 0); boatGfx.lineTo(50, 25); boatGfx.lineTo(55, 60); boatGfx.lineTo(50, 100);
            boatGfx.lineTo(45, 100); boatGfx.lineTo(50, 60); boatGfx.lineTo(45, 25);
            boatGfx.closePath(); boatGfx.fillPath();
            boatGfx.fillStyle(0x051520, 0.5);
            boatGfx.beginPath();
            boatGfx.moveTo(30, 0); boatGfx.lineTo(10, 25); boatGfx.lineTo(5, 60); boatGfx.lineTo(10, 100);
            boatGfx.lineTo(15, 100); boatGfx.lineTo(10, 60); boatGfx.lineTo(15, 25);
            boatGfx.closePath(); boatGfx.fillPath();

            boatGfx.lineStyle(2, 0x00ffff, 1);
            boatGfx.beginPath();
            boatGfx.moveTo(30, 0);
            boatGfx.lineTo(50, 25); boatGfx.lineTo(55, 60); boatGfx.lineTo(50, 100);
            boatGfx.lineTo(10, 100); boatGfx.lineTo(5, 60); boatGfx.lineTo(10, 25);
            boatGfx.closePath(); boatGfx.strokePath();

            boatGfx.lineStyle(1, 0x00ffff, 0.3);
            boatGfx.beginPath(); boatGfx.moveTo(12, 40); boatGfx.lineTo(48, 40); boatGfx.strokePath();
            boatGfx.beginPath(); boatGfx.moveTo(11, 70); boatGfx.lineTo(49, 70); boatGfx.strokePath();

            boatGfx.fillStyle(0x00ddff, 0.9);
            boatGfx.beginPath();
            boatGfx.moveTo(30, 12); boatGfx.lineTo(38, 30); boatGfx.lineTo(30, 38); boatGfx.lineTo(22, 30);
            boatGfx.closePath(); boatGfx.fillPath();
            boatGfx.lineStyle(1, 0x00ffff, 1);
            boatGfx.strokePath();

            boatGfx.fillStyle(0x0a2233, 1);
            boatGfx.beginPath();
            boatGfx.moveTo(5, 55); boatGfx.lineTo(-2, 68); boatGfx.lineTo(4, 72);
            boatGfx.closePath(); boatGfx.fillPath();
            boatGfx.lineStyle(1, 0x00ffff, 0.8);
            boatGfx.strokePath();
            boatGfx.beginPath();
            boatGfx.moveTo(55, 55); boatGfx.lineTo(62, 68); boatGfx.lineTo(56, 72);
            boatGfx.closePath(); boatGfx.fillPath();
            boatGfx.strokePath();

            boatGfx.fillStyle(0x1a0a2e, 1);
            boatGfx.fillRect(18, 92, 24, 12);
            boatGfx.lineStyle(1, 0xff00ff, 0.8);
            boatGfx.strokeRect(18, 92, 24, 12);

            boatGfx.fillStyle(0xff00ff, 0.6);
            boatGfx.fillCircle(30, 105, 6);

            boatGfx.generateTexture('boat', 60, 110);
            boatGfx.destroy();
        }

        this.boat = this.physics.add.sprite(375 / 2, 700, 'boat');
        this.boat.setImmovable(true);
        this.boat.setCollideWorldBounds(true);
        this.boat.body.setAllowGravity(false);

        this.boatAura = this.add.circle(this.boat.x, this.boat.y, 45, 0x00ffff, 0.08);
        this.tweens.add({
            targets: this.boatAura, alpha: 0.12, duration: 1500,
            yoyo: true, repeat: -1, ease: 'Sine.easeInOut'
        });

        this.engineParticles = [];
        this.obstacles = this.physics.add.group();
        this.collectibles = this.physics.add.group();

        this.input.on('pointermove', (pointer) => {
            if (pointer.isDown && !this.isGameOver && !this.isPaused) {
                this.boat.x = Phaser.Math.Clamp(pointer.x, 40, 335);
                const dx = pointer.x - this.boat.x;
                this.boat.setAngle(dx > 5 ? -5 : dx < -5 ? 5 : 0);
            }
        });
        this.input.on('pointerup', () => { this.boat.setAngle(0); });
        this.input.maxPointers = 1;

        this.createHUD();

        this.timerEvent = this.time.addEvent({
            delay: 1000, repeat: 29,
            callback: () => {
                this.timeLeft--;
                if (this.timeLeft <= 5 && this.timeLeft > 0) {
                    this.timerText.setColor('#ff0000');
                    this.timerText.setShadow(0, 0, '#ff0000', 10, true, true);
                    AudioManager.warning();
                }
                if (this.timeLeft <= 0) this.endGame();
            }
        });

        this.obstacleTimer = this.time.addEvent({
            delay: 1500, loop: true, callback: () => this.spawnObstacle()
        });

        this.collectibleTimer = this.time.addEvent({
            delay: 2000, loop: true, callback: () => this.spawnCollectible()
        });

        this.physics.add.overlap(this.boat, this.collectibles, this.collectItem, null, this);
        this.physics.add.collider(this.boat, this.obstacles, this.hitObstacle, null, this);

        this._visibilityHandler = () => {
            if (document.hidden) { this.isPaused = true; this.physics.pause(); }
            else { this.isPaused = false; this.physics.resume(); }
        };
        document.addEventListener('visibilitychange', this._visibilityHandler);

        // ====== NEW: Cyber Tunnel Visual System ======
        this.starField = this.add.graphics();
        for (var si = 0; si < 80; si++) {
            var sx = Phaser.Math.Between(0, 375), sy = Phaser.Math.Between(0, this.vpY + 30);
            var sr = Phaser.Math.FloatBetween(0.3, 1.2), sa = Phaser.Math.FloatBetween(0.15, 0.6);
            this.starField.fillStyle(0xffffff, sa);
            this.starField.fillCircle(sx, sy, sr);
        }

        this.mountainL = this.add.graphics();
        this.mountainR = this.add.graphics();
        this.drawMountains();

        this.cityL = [];
        this.cityR = [];
        for (var bi = 0; bi < 6; bi++) {
            var bh = Phaser.Math.Between(40, 120), bx = Phaser.Math.Between(-10, 30) + bi * 12;
            var bL = this.add.container(bx, 812 - bh).setDepth(1);
            var bgL = this.add.graphics();
            bgL.fillStyle(0x0a0a18, 0.7); bgL.fillRect(-bx - 5, 0, bx + 15, bh);
            bgL.lineStyle(1, 0x00ffff, 0.15); bgL.strokeRect(-bx - 5, 0, bx + 15, bh);
            // windows
            for (var wi = 0; wi < Math.floor(bh / 20); wi++) {
                var wy = 5 + wi * 20, ww = Phaser.Math.Between(4, bx + 8);
                bgL.fillStyle(0x001828, 0.4); bgL.fillRect(-bx - 2 + (wi % 2) * 4, wy, ww, 14);
                bgL.lineStyle(0.5, 0x00ffff, 0.08); bgL.strokeRect(-bx - 2 + (wi % 2) * 4, wy, ww, 14);
                if (Phaser.Math.Between(0, 3) === 0) {
                    bgL.fillStyle(0x00ffff, 0.15); bgL.fillRect(-bx - 2 + (wi % 2) * 4, wy + 6, ww, 4);
                }
            }
            bL.add(bgL); this.cityL.push({ c: bL, x: bx, speed: Phaser.Math.FloatBetween(0.02, 0.06) });
        }
        for (bi = 0; bi < 6; bi++) {
            var bh = Phaser.Math.Between(40, 120), bx = Phaser.Math.Between(345, 355) - bi * 12;
            var bR = this.add.container(bx, 812 - bh).setDepth(1);
            var bgR = this.add.graphics();
            bgR.fillStyle(0x0a0a18, 0.7); bgR.fillRect(bx - 10, 0, 15, bh);
            bgR.lineStyle(1, 0xff00ff, 0.15); bgR.strokeRect(bx - 10, 0, 15, bh);
            for (wi = 0; wi < Math.floor(bh / 20); wi++) {
                var wy = 5 + wi * 20, ww = Phaser.Math.Between(4, bx + 8);
                bgR.fillStyle(0x180a28, 0.4); bgR.fillRect((wi % 2) * 4 - 2, wy, ww, 14);
                bgR.lineStyle(0.5, 0xff00ff, 0.08); bgR.strokeRect((wi % 2) * 4 - 2, wy, ww, 14);
                if (Phaser.Math.Between(0, 3) === 0) { bgR.fillStyle(0xff00ff, 0.15); bgR.fillRect((wi % 2) * 4 - 2, wy + 6, ww, 4); }
            }
            bR.add(bgR); this.cityR.push({ c: bR, x: bx, speed: Phaser.Math.FloatBetween(0.02, 0.06) });
        }

        this.planet = this.add.graphics();
        this.planetX = -100;
        this.planetSpeed = 0;
        this.planetActive = false;
        this.planetTimer = this.time.addEvent({
            delay: 8000, loop: true,
            callback: () => {
                if (!this.planetActive && !this.isPaused && !this.isGameOver) {
                    this.planetActive = true;
                    this.planetX = 400;
                    this.planetSpeed = Phaser.Math.Between(1.5, 2.5);
                }
            }
        });

        this.tunnelGlow = this.add.graphics().setDepth(2);
    }

    drawVignette() {
        this.vignetteGraphics.clear();
        for (let i = 0; i < 20; i++) {
            const t = i / 20;
            const alpha = t * 0.35;
            this.vignetteGraphics.fillStyle(0x000000, alpha);
            this.vignetteGraphics.fillRect(0, 0, 375, 20 - i);
            this.vignetteGraphics.fillRect(0, 812 - (20 - i), 375, 20 - i);
            this.vignetteGraphics.fillRect(0, 0, 20 - i, 812);
            this.vignetteGraphics.fillRect(375 - (20 - i), 0, 20 - i, 812);
        }
    }

    drawSideBorders() {
        this.borderGraphics.clear();
        this.borderGraphics.lineStyle(3, 0xff00ff, 0.4);
        this.borderGraphics.beginPath();
        this.borderGraphics.moveTo(2, 0); this.borderGraphics.lineTo(2, 812);
        this.borderGraphics.moveTo(373, 0); this.borderGraphics.lineTo(373, 812);
        this.borderGraphics.strokePath();
        this.borderGraphics.lineStyle(1, 0xff00ff, this.borderGlowAlpha);
        this.borderGraphics.beginPath();
        this.borderGraphics.moveTo(4, 0); this.borderGraphics.lineTo(4, 812);
        this.borderGraphics.moveTo(371, 0); this.borderGraphics.lineTo(371, 812);
        this.borderGraphics.strokePath();
        this.borderGraphics.lineStyle(1, 0xff00ff, 0.5);
        for (let y = 0; y < 812; y += 40) {
            this.borderGraphics.beginPath();
            this.borderGraphics.moveTo(0, y); this.borderGraphics.lineTo(8, y);
            this.borderGraphics.strokePath();
            this.borderGraphics.beginPath();
            this.borderGraphics.moveTo(375, y); this.borderGraphics.lineTo(367, y);
            this.borderGraphics.strokePath();
        }
    }

    createHUD() {
        this.distPanel = this.add.container(0, 0).setScrollFactor(0);
        const distBg = this.add.graphics();
        distBg.fillStyle(0x0a1428, 0.65);
        distBg.fillRoundedRect(0, 0, 130, 32, 4);
        distBg.lineStyle(1, 0x00ffff, 0.25);
        distBg.strokeRoundedRect(0, 0, 130, 32, 4);
        distBg.fillStyle(0x00ffff, 1);
        distBg.fillRect(0, 0, 3, 32);
        this.distPanel.add(distBg);
        this.distanceText = this.add.text(18, 10, '距离: 0m', {
            fontSize: '14px', fontFamily: 'Arial', color: '#00ccff'
        }).setScrollFactor(0);
        this.distPanel.add(this.distanceText);
        this.distPanel.setPosition(8, 6);

        this.timerPanel = this.add.container(0, 0).setScrollFactor(0);
        this.timerBg = this.add.graphics();
        this.timerBg.fillStyle(0x0a1428, 0.7);
        this.timerBg.fillRoundedRect(0, 0, 80, 38, 4);
        this.timerBg.lineStyle(1, 0x00ffff, 0.3);
        this.timerBg.strokeRoundedRect(0, 0, 80, 38, 4);
        this.timerPanel.add(this.timerBg);
        this.timerText = this.add.text(40, 6, '30s', {
            fontSize: '28px', fontFamily: 'Arial', color: '#00ffff', fontStyle: 'bold'
        }).setOrigin(0.5, 0).setScrollFactor(0);
        this.timerPanel.add(this.timerText);
        this.timerPanel.setPosition(375 / 2 - 40, 4);

        this.timerRing = this.add.graphics().setScrollFactor(0);
        this.timerRing.setPosition(375 / 2, 23);

        this.scorePanel = this.add.container(0, 0).setScrollFactor(0);
        const scoreBg = this.add.graphics();
        scoreBg.fillStyle(0x0a1428, 0.65);
        scoreBg.fillRoundedRect(0, 0, 130, 32, 4);
        scoreBg.lineStyle(1, 0x00ff00, 0.25);
        scoreBg.strokeRoundedRect(0, 0, 130, 32, 4);
        scoreBg.fillStyle(0x00ff00, 1);
        scoreBg.fillRect(127, 0, 3, 32);
        this.scorePanel.add(scoreBg);
        this.scoreText = this.add.text(112, 10, '核心: 0', {
            fontSize: '14px', fontFamily: 'Arial', color: '#00ff00'
        }).setOrigin(1, 0).setScrollFactor(0);
        this.scorePanel.add(this.scoreText);
        this.scorePanel.setPosition(375 - 138, 6);
    }

    spawnObstacle() {
        if (!this.textures.exists('obstacle')) {
            const gfx = this.make.graphics({ add: false });
            gfx.fillStyle(0xcc0033, 1);
            gfx.beginPath();
            gfx.moveTo(22, 0); gfx.lineTo(44, 22); gfx.lineTo(22, 44); gfx.lineTo(0, 22);
            gfx.closePath(); gfx.fillPath();
            gfx.fillStyle(0xff0044, 0.6);
            gfx.beginPath();
            gfx.moveTo(22, 6); gfx.lineTo(36, 22); gfx.lineTo(22, 38); gfx.lineTo(8, 22);
            gfx.closePath(); gfx.fillPath();
            gfx.lineStyle(2, 0xff0044, 1);
            gfx.beginPath();
            gfx.moveTo(22, 0); gfx.lineTo(44, 22); gfx.lineTo(22, 44); gfx.lineTo(0, 22);
            gfx.closePath(); gfx.strokePath();
            gfx.fillStyle(0xff4466, 0.5);
            gfx.beginPath();
            gfx.moveTo(22, 10); gfx.lineTo(32, 22); gfx.lineTo(22, 34); gfx.lineTo(12, 22);
            gfx.closePath(); gfx.fillPath();
            gfx.lineStyle(1, 0xff0044, 0.1);
            gfx.strokeCircle(22, 22, 24);
            gfx.generateTexture('obstacle', 44, 44);
            gfx.destroy();
        }
        var laneX = this.pickLane(true);
        var obstacle = this.obstacles.create(laneX, -44, 'obstacle');
        obstacle.setVelocityY(this.gameSpeed * 60);
        obstacle.body.setAllowGravity(false);
        obstacle.elapsed = 0;
        obstacle._lane = this.lastObsLane;
    }

    spawnCollectible() {
        if (!this.textures.exists('collectible')) {
            const gfx = this.make.graphics({ add: false });
            gfx.fillStyle(0x00ff00, 0.08);
            gfx.fillCircle(18, 18, 20);
            gfx.fillStyle(0x004422, 1);
            gfx.fillCircle(18, 18, 16);
            gfx.fillStyle(0x00ff88, 0.4);
            gfx.fillCircle(18, 18, 10);
            gfx.lineStyle(2, 0x00ff00, 1);
            gfx.strokeCircle(18, 18, 16);
            gfx.fillStyle(0x00ffcc, 0.9);
            gfx.fillTriangle(18, 6, 10, 24, 26, 24);
            const orbitAngles = [0, Math.PI * 2 / 3, Math.PI * 4 / 3, Math.PI / 3];
            gfx.fillStyle(0x00ff88, 0.8);
            orbitAngles.forEach(angle => {
                gfx.fillCircle(18 + Math.cos(angle) * 20, 18 + Math.sin(angle) * 20, 2);
            });
            gfx.generateTexture('collectible', 36, 36);
            gfx.destroy();
        }
        var laneX = this.pickLane(false);
        var collectible = this.collectibles.create(laneX, -36, 'collectible');
        collectible.setVelocityY(this.gameSpeed * 60);
        collectible.body.setAllowGravity(false);
        collectible.elapsed = 0;
        collectible._lane = this.lastColLane;
    }

    pickLane(isObstacle) {
        var lanes = [70, 130, 187, 245, 305];
        var occupied = [];
        this.obstacles.getChildren().forEach(function(o) { if (o.active && o.y < 200 && o._lane !== undefined) occupied.push(o._lane); });
        this.collectibles.getChildren().forEach(function(c) { if (c.active && c.y < 200 && c._lane !== undefined) occupied.push(c._lane); });
        var available = lanes.filter(function(v, i) { return occupied.indexOf(i) === -1; });
        if (available.length === 0) available = lanes;
        var idx = Phaser.Math.Between(0, available.length - 1);
        var picked = lanes.indexOf(available[idx]);
        if (isObstacle) this.lastObsLane = picked; else this.lastColLane = picked;
        return available[idx];
    }

    collectItem(boat, item) {
        const floatText = this.add.text(item.x, item.y, '+10', {
            fontSize: '18px', fontFamily: 'Arial', color: '#00ff00'
        }).setOrigin(0.5);
        this.tweens.add({
            targets: floatText, y: item.y - 50, alpha: 0, duration: 800,
            onComplete: () => floatText.destroy()
        });

        const burstColors = [0x00ff00, 0x00ffff, 0x88ff00];
        for (let i = 0; i < 8; i++) {
            const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
            const dist = Phaser.Math.FloatBetween(30, 60);
            const color = burstColors[Phaser.Math.Between(0, 2)];
            const size = Phaser.Math.Between(3, 5);
            const particle = this.add.circle(item.x, item.y, size, color, 1);
            this.tweens.add({
                targets: particle,
                x: item.x + Math.cos(angle) * dist,
                y: item.y + Math.sin(angle) * dist,
                alpha: 0, scaleX: 0, scaleY: 0, duration: 400,
                onComplete: () => particle.destroy()
            });
        }

        item.destroy();
        AudioManager.collect();
        this.score += 10;
        this.scoreText.setText('核心: ' + this.score);
    }

    hitObstacle(boat, obstacle) {
        if (this.isGameOver) return;
        if (obstacle.active) obstacle.destroy();

        AudioManager.hit();

        this.boat.setTint(0xff0000);
        this.time.addEvent({
            delay: 500,
            callback: () => { if (this.boat) this.boat.clearTint(); }
        });
        this.cameras.main.shake(200, 0.018);

        if (!this.isHitFreeze && !this.isPaused) {
            this.isHitFreeze = true;
            this.hitFreezeTimer = this.time.now;
            const prevDrag = this.input.enabled;
            this.input.enabled = false;

            this.obstacles.getChildren().forEach(o => { if (o.active && o.body) o.body.velocity.y = 0; });
            this.collectibles.getChildren().forEach(c => { if (c.active && c.body) c.body.velocity.y = 0; });

            this.time.addEvent({
                delay: 500,
                callback: () => {
                    this.isHitFreeze = false;
                    this.input.enabled = prevDrag;
                    this.obstacles.getChildren().forEach(o => { if (o.active && o.body) o.body.velocity.y = this.gameSpeed * 60; });
                    this.collectibles.getChildren().forEach(c => { if (c.active && c.body) c.body.velocity.y = this.gameSpeed * 60; });
                }
            });
        }

        if (!this.isSlowed) {
            this.isSlowed = true;
            this.timeLeft = Math.max(0, this.timeLeft - 3);
            this.gameSpeed *= 0.5;
            this.time.addEvent({
                delay: 3000,
                callback: () => {
                    this.isSlowed = false;
                    this.gameSpeed = this.difficultyRamped ? 5 : 3;
                    this.input.enabled = true;
                    if (this.boat) this.boat.setAngle(0);
                }
            });
        }
    }

    endGame() {
        if (this.isGameOver) return;
        this.isGameOver = true;
        if (this.timerEvent) this.timerEvent.remove();
        if (this.obstacleTimer) this.obstacleTimer.remove();
        if (this.collectibleTimer) this.collectibleTimer.remove();
        if (this._visibilityHandler) {
            document.removeEventListener('visibilitychange', this._visibilityHandler);
        }
        this.scene.start('ResultsScene', { score: this.score, distance: Math.floor(this.distance) });
    }

    drawMountains() {
        this.mountainL.clear(); this.mountainR.clear();
        var mL = [[-30, 200], [-15, 160], [0, 120], [20, 90], [35, 60], [50, 100], [65, 140], [80, 110], [95, 70], [110, 130], [125, 170], [140, 190], [155, 150], [170, 180], [185, 210], [200, 170], [215, 140], [230, 100], [245, 130], [260, 160], [275, 120], [290, 150], [310, 180], [335, 140], [360, 170], [380, 200], [400, 160]];
        var mR = [[405, 200], [420, 170], [440, 130], [455, 160], [475, 120], [490, 150], [510, 180], [525, 140], [540, 170], [555, 200], [570, 175], [585, 145], [600, 115], [615, 150], [630, 180], [650, 140], [670, 170], [685, 200], [700, 175], [715, 145], [730, 115], [745, 150], [765, 180], [785, 140], [800, 170], [820, 200], [840, 160], [860, 130], [880, 170], [900, 150], [920, 190], [940, 160], [960, 200], [980, 170], [1000, 140]];
        this.mountainL.fillStyle(0x050a10, 0.6);
        this.mountainL.beginPath();
        for (var i = 0; i < mL.length - 1; i++) { this.mountainL.moveTo(mL[i][0], mL[i][1]); }
        this.mountainL.lineTo(mL[mL.length - 1][0], this.vpY + 20);
        this.mountainL.closePath(); this.mountainL.fillPath();
        this.mountainR.fillStyle(0x100a18, 0.6);
        this.mountainR.beginPath();
        for (var j = 0; j < mR.length - 1; j++) { this.mountainR.moveTo(mR[j][0], mR[j][1]); }
        this.mountainR.lineTo(mR[mR.length - 1][0], this.vpY + 20);
        this.mountainR.closePath(); this.mountainR.fillPath();
    }

    update(time, delta) {
        if (this.isPaused || this.isGameOver) return;
        if (this.isHitFreeze) return;

        this.distance += this.gameSpeed * (delta / 16.67);
        this.distanceText.setText('\u8DDD\u79BB: ' + Math.floor(this.distance) + 'm');
        this.timerText.setText(this.timeLeft + 's');

        const elapsed = 30 - this.timeLeft;
        if (elapsed >= 12 && !this.difficultyRamped) {
            this.difficultyRamped = true;
            if (!this.isSlowed) this.gameSpeed = 4.5;
            if (this.obstacleTimer) this.obstacleTimer.remove();
            this.obstacleTimer = this.time.addEvent({ delay: 2200, loop: true, callback: () => this.spawnObstacle() });
            if (this.collectibleTimer) this.collectibleTimer.remove();
            this.collectibleTimer = this.time.addEvent({ delay: 2800, loop: true, callback: () => this.spawnCollectible() });
        }
        if (elapsed >= 22 && !this.isHardMode) {
            this.isHardMode = true;
            if (this.obstacleTimer) this.obstacleTimer.remove();
            this.obstacleTimer = this.time.addEvent({ delay: 1600, loop: true, callback: () => this.spawnObstacle() });
        }

        const dt = delta / 16.67;
        this.tunnelScroll += this.gameSpeed * dt * 1.2;
        if (this.tunnelScroll > 25) this.tunnelScroll -= 25;

        // Stars twinkle
        this.starField.clear();
        for (var si = 0; si < 80; si++) {
            var twinkle = 0.15 + Math.sin(time * 0.002 + si * 0.5) * 0.35;
            this.starField.fillStyle(0xffffff, twinkle);
            this.starField.fillCircle(
                Phaser.Math.Between(0, 375), Phaser.Math.Between(0, this.vpY + 25),
                Phaser.Math.FloatBetween(0.3, 1.2)
            );
        }

        // City parallax scroll
        this.cityL.forEach((b) => { b.c.x -= b.speed * this.gameSpeed * dt * 0.08; if (b.c.x < -50) b.c.x = 375 + Phaser.Math.Between(0, 30); });
        this.cityR.forEach((b) => { b.c.x += b.speed * this.gameSpeed * dt * 0.08; if (b.c.x > 400) b.c.x = -50 - Phaser.Math.Between(0, 30); });

        // Flying planet
        if (this.planetActive) {
            this.planetX -= this.planetSpeed * this.gameSpeed * dt * 0.5;
            if (this.planetX < -80) { this.planetActive = false; this.planetX = -100; }
        }
        this.planet.clear();
        if (this.planetActive) {
            var px = this.planetX, py = this.vpY + 40;
            this.planet.fillStyle(0x220033, 0.15); this.planet.fillCircle(px, py, 28);
            this.planet.fillStyle(0xff00ff, 0.4); this.planet.fillCircle(px - 6, py - 6, 10);
            this.planet.lineStyle(1, 0xff00ff, 0.3); this.planet.strokeCircle(px, py, 32);
            // Planet ring
            this.planet.lineStyle(1, 0xff88ff, 0.15); this.planet.beginPath();
            this.planet.arc(px, py, 38, -0.2, Math.PI * 1.8); this.planet.strokePath();
        }

        // ====== 3D Neon Tunnel Rendering ======
        var vpX = this.vpX, vpY = this.vpY;

        // Tunnel side walls (filled polygons converging to VP)
        this.tunnelGlow.clear();
        var wallGlowAlpha = 0.12 + Math.sin(time * 0.001) * 0.04;
        // Left wall
        this.tunnelGlow.fillStyle(0x001030, wallGlowAlpha);
        this.tunnelGlow.beginPath();
        this.tunnelGlow.moveTo(vpX - 200, vpY);
        this.tunnelGlow.lineTo(vpX - 15, 812);
        this.tunnelGlow.lineTo(vpX - 5, vpY);
        this.tunnelGlow.closePath(); this.tunnelGlow.fillPath();
        // Right wall
        this.tunnelGlow.fillStyle(0x300010, wallGlowAlpha);
        this.tunnelGlow.beginPath();
        this.tunnelGlow.moveTo(vpX + 200, vpY);
        this.tunnelGlow.lineTo(vpX + 15, 812);
        this.tunnelGlow.lineTo(vpX + 5, vpY);
        this.tunnelGlow.closePath(); this.tunnelGlow.fillPath();

        // Wall neon edge lines (bright inner edges)
        this.tunnelGlow.lineStyle(2, 0x00ffff, 0.4 + Math.sin(time * 0.002) * 0.15);
        this.tunnelGlow.beginPath(); this.tunnelGlow.moveTo(vpX - 15, vpY); this.tunnelGlow.lineTo(vpX - 15, 812); this.tunnelGlow.strokePath();
        this.tunnelGlow.beginPath(); this.tunnelGlow.moveTo(vpX + 15, vpY); this.tunnelGlow.lineTo(vpX + 15, 812); this.tunnelGlow.strokePath();

        // Horizontal lane markers (converging to VP)
        this.gridFar.clear(); this.gridFar.lineStyle(1, 0x00ffff, 0.08);
        for (var ly = Math.floor(vpY / 25); ly <= 812 + 25; ly += 25) {
            var relY = ly - vpY, depth = Math.max(0.02, relY / (812 - vpY));
            var spread = 375 * depth, lX = vpX - spread / 2, rX = vpX + spread / 2;
            var yOff = ((this.gridOffsetFar || 0) * depth) % 25;
            this.gridFar.beginPath(); this.gridFar.moveTo(lX, ly + yOff); this.gridFar.lineTo(rX, ly + yOff); this.gridFar.strokePath();
        }
        // Vertical perspective lines from VP
        for (var vi = -6; vi <= 6; vi++) {
            var vx = vpX + vi * 35;
            this.gridFar.beginPath(); this.gridFar.moveTo(vx, vpY); this.gridFar.lineTo(vx + (vx - vpX) * 3.5, 812); this.gridFar.strokePath();
        }

        // Mid grid layer (closer, brighter)
        this.gridMid.clear(); this.gridMid.lineStyle(1, 0x0088ff, 0.12);
        for (var my = Math.floor(vpY / 16); my <= 812 + 16; my += 16) {
            var mRelY = my - vpY, mDepth = Math.max(0.05, mRelY / (812 - vpY));
            var mSpread = 375 * mDepth, mlX = vpX - mSpread / 2, mrX = vpX + mSpread / 2;
            var myOff = ((this.gridOffsetMid || 0) * mDepth) % 16;
            this.gridMid.beginPath(); this.gridMid.moveTo(mlX, my + myOff); this.gridMid.lineTo(mrX, my + myOff); this.gridMid.strokePath();
        }

        // Near ground grid (closest, brightest, horizontal only)
        this.gridNear.clear(); this.gridNear.lineStyle(1.5, 0x00ddff, 0.18);
        for (var ny = Math.floor(vpY / 10); ny <= 812 + 10; ny += 10) {
            var nRelY = ny - vpY, nDepth = Math.max(0.08, nRelY / (812 - vpY));
            var nSpread = 375 * nDepth, nlX = vpX - nSpread / 2, nrX = vpX + nSpread / 2;
            var nyOff = ((this.gridOffsetNear || 0) * nDepth) % 10;
            this.gridNear.beginPath(); this.gridNear.moveTo(nlX, ny + nyOff); this.gridNear.lineTo(nrX, ny + nyOff); this.gridNear.strokePath();
        }

        // Water surface at bottom with perspective
        this.waterTime += delta * 0.003;
        this.waterGraphics.clear();
        var waterColors = [0x00aaff, 0x00ffff, 0x0088ff, 0x00ddff];
        for (var wi = 0; wi < 6; wi++) {
            var wy = 785 + wi * 4, wDepth = (wy - vpY) / (812 - vpY);
            var wSpread = 375 * wDepth, wOffset = Math.sin(this.waterTime + wi * 0.8) * 3 * (0.5 + wDepth);
            this.waterGraphics.lineStyle(Phaser.Math.FloatBetween(1, 2), waterColors[wi % 4], Phaser.Math.FloatBetween(0.15, 0.4));
            this.waterGraphics.beginPath(); this.waterGraphics.moveTo(vpX - wSpread / 2 + wOffset, wy); this.waterGraphics.lineTo(vpX + wSpread / 2 + wOffset, wy); this.waterGraphics.strokePath();
        }
        this.waterDots.forEach(dot => {
            dot.sprite.x += Math.sin(this.waterTime * dot.speed) * 0.3;
            dot.sprite.alpha = 0.3 + Math.sin(this.waterTime * dot.speed * 2) * 0.3;
        });

        // Ambient particles
        this.ambientParticles.forEach(p => {
            p.y += this.gameSpeed * dt * p.driftSpeed;
            p.x += Math.sin(this.waterTime + p.driftOffset) * 0.3;
            if (p.y > 820) { p.y = -5; p.x = Phaser.Math.Between(10, 365); }
        });

        // Boat bobbing and swaying
        this.boatBobPhase += delta * 0.004;
        var bobY = Math.sin(this.boatBobPhase) * 4;
        var swayX = Math.sin(this.boatBobPhase * 0.7) * 2;
        this.boat.y = this.boatBaseY + bobY;
        this.boat.x += swayX * 0.01;

        this.boatAura.x = this.boat.x;
        this.boatAura.y = this.boat.y;

        // Engine trail
        if (this.engineParticles.length < 25) {
            var eColors = [0xff00ff, 0x00ffff, 0xff8800];
            var ep = this.add.circle(this.boat.x + Phaser.Math.Between(-4, 4), this.boat.y + 55,
                Phaser.Math.Between(3, 5), eColors[Phaser.Math.Between(0, 2)], 0.8);
            this.tweens.add({
                targets: ep, alpha: 0, scaleX: 0.3, scaleY: 0.3,
                y: ep.y + 70, duration: Phaser.Math.Between(350, 500),
                onComplete: () => { var idx = this.engineParticles.indexOf(ep); if (idx > -1) this.engineParticles.splice(idx, 1); ep.destroy(); }
            });
            this.engineParticles.push(ep);
        }

        // Obstacles: fly from VP toward player, scale up as they approach
        this.obstacles.getChildren().forEach(obs => {
            if (!obs.active) return;
            obs.elapsed = (obs.elapsed || 0) + delta;
            obs.angle += delta * 0.015;
            var oDepth = Phaser.Math.Clamp((obs.y - vpY) / (812 - vpY), 0, 1);
            obs.setScale(0.2 + oDepth * 0.85);
            obs.alpha = 0.2 + oDepth * 0.8;
            if (obs.y > 860) obs.destroy();
        });

        // Collectibles: also from VP area
        this.collectibles.getChildren().forEach(col => {
            if (!col.active) return;
            col.elapsed = (col.elapsed || 0) + delta;
            col.angle -= delta * 0.025;
            var cDepth = Phaser.Math.Clamp((col.y - vpY) / (812 - vpY), 0, 1);
            col.setScale(0.25 + cDepth * 0.8);
            col.alpha = 0.25 + cDepth * 0.75;
            if (col.y > 860) col.destroy();
        });
        // Grid scroll offsets (drives perspective animation)
        this.gridOffsetFar = (this.gridOffsetFar || 0) + this.gameSpeed * dt * 0.15;
        this.gridOffsetMid = (this.gridOffsetMid || 0) + this.gameSpeed * dt * 0.35;
        this.gridOffsetNear = (this.gridOffsetNear || 0) + this.gameSpeed * dt * 0.7;
        if (this.gridOffsetFar >= 50) this.gridOffsetFar -= 50;
        if (this.gridOffsetMid >= 25) this.gridOffsetMid -= 25;
        if (this.gridOffsetNear >= 20) this.gridOffsetNear -= 20;

        // Timer ring arc
        this.timerRing.clear();
        var tRingColor = this.timeLeft <= 5 ? 0xff0000 : 0x00ffff;
        var tRingAlpha = this.timeLeft <= 5 ? 0.6 : 0.4;
        this.timerRing.lineStyle(3, tRingColor, tRingAlpha);
        this.timerRing.beginPath();
        this.timerRing.arc(0, 0, 22, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * (this.timeLeft / 30)));
        this.timerRing.strokePath();

        // Warning flash when time running low
        if (this.timeLeft <= 5) {
            var flash = 0.5 + Math.sin(time * 0.008) * 0.2;
            this.timerBg.clear();
            this.timerBg.fillStyle(0x0a1428, flash);
            this.timerBg.fillRoundedRect(0, 0, 80, 38, 4);
            this.timerBg.lineStyle(1, 0xff0000, 0.5);
            this.timerBg.strokeRoundedRect(0, 0, 80, 38, 4);
        }
    }
}

class ResultsScene extends Phaser.Scene {
    constructor() { super({ key: 'ResultsScene' }); }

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
            bgGraphics.fillStyle(interpolateColor(topColor, bottomColor, t), 1);
            bgGraphics.fillRect(0, stepHeight * i, 375, stepHeight + 1);
        }

        this.dataRain = [];
        for (let i = 0; i < 20; i++) {
            const x = Phaser.Math.Between(0, 375);
            const y = Phaser.Math.Between(0, 812);
            const len = Phaser.Math.Between(10, 40);
            const color = Math.random() > 0.5 ? 0x00ffff : 0xff00ff;
            const line = this.add.graphics();
            line.lineStyle(1, color, Phaser.Math.FloatBetween(0.1, 0.3));
            line.beginPath(); line.moveTo(x, y); line.lineTo(x, y + len); line.strokePath();
            this.dataRain.push({ gfx: line, x, y, len, speed: Phaser.Math.FloatBetween(0.5, 1.5), color });
        }

        const title = this.add.text(375 / 2, 200, '任务完成', {
            fontSize: '36px', fontFamily: 'Arial', color: '#00ffff'
        }).setOrigin(0.5).setShadow(0, 0, '#00ffff', 8, true, true);
        title.setScale(0.5); title.setAlpha(0);
        this.tweens.add({
            targets: title, scaleX: 1, scaleY: 1, alpha: 1, duration: 800,
            ease: 'Elastic.easeOut'
        });

        this.scoreCard = this.add.container(375 / 2, 320).setAlpha(0);
        const scBg = this.add.graphics();
        scBg.fillStyle(0x0a0f1e, 0.7);
        scBg.fillRoundedRect(-140, -30, 280, 60, 6);
        scBg.lineStyle(1, 0x00ffff, 0.2);
        scBg.strokeRoundedRect(-140, -30, 280, 60, 6);
        scBg.fillStyle(0x00ff00, 1);
        scBg.fillRect(-140, -30, 4, 60);
        this.scoreCard.add(scBg);
        this.scoreCard.add(this.add.text(0, -18, '数据核心', {
            fontSize: '14px', fontFamily: 'Arial', color: '#888899'
        }).setOrigin(0.5));
        this.scoreValueText = this.add.text(0, 8, '0', {
            fontSize: '36px', fontFamily: 'Arial', color: '#00ff00', fontStyle: 'bold'
        }).setOrigin(0.5);
        this.scoreCard.add(this.scoreValueText);
        this.tweens.add({ targets: this.scoreCard, alpha: 1, duration: 500, delay: 300 });

        this.distCard = this.add.container(375 / 2, 400).setAlpha(0);
        const dcBg = this.add.graphics();
        dcBg.fillStyle(0x0a0f1e, 0.7);
        dcBg.fillRoundedRect(-140, -30, 280, 60, 6);
        dcBg.lineStyle(1, 0x00ffff, 0.2);
        dcBg.strokeRoundedRect(-140, -30, 280, 60, 6);
        dcBg.fillStyle(0x00ccff, 1);
        dcBg.fillRect(-140, -30, 4, 60);
        this.distCard.add(dcBg);
        this.distCard.add(this.add.text(0, -18, '行进距离', {
            fontSize: '14px', fontFamily: 'Arial', color: '#888899'
        }).setOrigin(0.5));
        this.distValueText = this.add.text(0, 8, '0m', {
            fontSize: '36px', fontFamily: 'Arial', color: '#00ccff', fontStyle: 'bold'
        }).setOrigin(0.5);
        this.distCard.add(this.distValueText);
        this.tweens.add({ targets: this.distCard, alpha: 1, duration: 500, delay: 500 });

        this.tweens.addCounter({
            from: 0, to: this.finalScore, duration: 1200, delay: 400,
            onUpdate: (tween) => { this.scoreValueText.setText(Math.floor(tween.getValue()).toString()); }
        });
        this.tweens.addCounter({
            from: 0, to: this.finalDistance, duration: 800, delay: 600,
            onUpdate: (tween) => { this.distValueText.setText(Math.floor(tween.getValue()) + 'm'); }
        });

        let rank, rankColor, stars;
        if (this.finalScore < 50) { rank = '初级赛手'; rankColor = 0xffaa00; stars = 1; }
        else if (this.finalScore <= 100) { rank = '赛博骑手'; rankColor = 0x00ffff; stars = 2; }
        else { rank = '霓虹领航员'; rankColor = 0xff00ff; stars = 3; }

        this.rankContainer = this.add.container(375 / 2, 500).setAlpha(0);
        const rcBg = this.add.graphics();
        rcBg.fillStyle(0x1a0a2e, 1);
        rcBg.beginPath();
        rcBg.moveTo(0, -40);
        rcBg.lineTo(70, -20); rcBg.lineTo(70, 20);
        rcBg.lineTo(0, 40); rcBg.lineTo(-70, 20);
        rcBg.lineTo(-70, -20);
        rcBg.closePath(); rcBg.fillPath();
        rcBg.lineStyle(2, rankColor, 1);
        rcBg.strokePath();
        this.rankContainer.add(rcBg);
        const rcText = this.add.text(0, 0, rank, {
            fontSize: '32px', fontFamily: 'Arial', color: '#' + rankColor.toString(16).padStart(6, '0'), fontStyle: 'bold'
        }).setOrigin(0.5);
        this.rankContainer.add(rcText);
        const starText = this.add.text(0, 30, '★'.repeat(stars), {
            fontSize: '20px', fontFamily: 'Arial', color: '#' + rankColor.toString(16).padStart(6, '0')
        }).setOrigin(0.5);
        this.rankContainer.add(starText);
        this.tweens.add({ targets: this.rankContainer, alpha: 1, duration: 500, delay: 800 });

        this.btnContainer = this.add.container(375 / 2, 680);
        this.btnGraphics = this.add.graphics();
        this.btnContainer.add(this.btnGraphics);
        const btnText = this.add.text(0, 0, '重新启动', {
            fontSize: '24px', fontFamily: 'Arial', color: '#00ffff'
        }).setOrigin(0.5);
        this.btnContainer.add(btnText);
        this.drawEnhancedButton(this.btnGraphics, false);

        const hitArea = this.add.rectangle(375 / 2, 680, 200, 60, 0x000000, 0);
        hitArea.setInteractive();
        hitArea.on('pointerover', () => {
            this.drawEnhancedButton(this.btnGraphics, true);
            btnText.setShadow(0, 0, '#00ffff', 8, true, true);
            this.btnContainer.setScale(1.05);
        });
        hitArea.on('pointerout', () => {
            this.drawEnhancedButton(this.btnGraphics, false);
            btnText.setShadow(0, 0, '#000000', 0, false, false);
            this.btnContainer.setScale(1);
        });
        hitArea.on('pointerdown', () => this.scene.start('StartScene'));
    }

    drawEnhancedButton(graphics, isHover) {
        graphics.clear();
        const w = 200, h = 60, hw = w / 2, hh = h / 2, cornerLen = 12;
        const glowAlpha = isHover ? 1 : 0.6;
        const fillAlpha = isHover ? 0.25 : 0.15;
        graphics.fillStyle(0x0a1628, fillAlpha);
        graphics.fillRect(-hw, -hh, w, h);
        graphics.lineStyle(2, 0x00ffff, glowAlpha);
        graphics.strokeRect(-hw, -hh, w, h);
        if (isHover) {
            graphics.lineStyle(1, 0x00ffff, 0.3);
            graphics.strokeRect(-hw + 4, -hh + 4, w - 8, h - 8);
        }
        graphics.lineStyle(2, 0x00ffff, glowAlpha);
        graphics.beginPath();
        graphics.moveTo(-hw, -hh + cornerLen); graphics.lineTo(-hw, -hh); graphics.lineTo(-hw + cornerLen, -hh);
        graphics.strokePath();
        graphics.beginPath();
        graphics.moveTo(hw, -hh + cornerLen); graphics.lineTo(hw, -hh); graphics.lineTo(hw - cornerLen, -hh);
        graphics.strokePath();
        graphics.beginPath();
        graphics.moveTo(-hw, hh - cornerLen); graphics.lineTo(-hw, hh); graphics.lineTo(-hw + cornerLen, hh);
        graphics.strokePath();
        graphics.beginPath();
        graphics.moveTo(hw, hh - cornerLen); graphics.lineTo(hw, hh); graphics.lineTo(hw - cornerLen, hh);
        graphics.strokePath();
    }

    update(time, delta) {
        this.dataRain.forEach(drop => {
            drop.y += delta * drop.speed * 0.05;
            if (drop.y > 812) {
                drop.y = -drop.len;
                drop.x = Phaser.Math.Between(0, 375);
            }
            drop.gfx.clear();
            drop.gfx.lineStyle(1, drop.color, Phaser.Math.FloatBetween(0.1, 0.3));
            drop.gfx.beginPath();
            drop.gfx.moveTo(drop.x, drop.y);
            drop.gfx.lineTo(drop.x, drop.y + drop.len);
            drop.gfx.strokePath();
        });
    }
}

const config = {
    type: Phaser.AUTO,
    width: 375,
    height: 812,
    parent: 'game-container',
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        orientation: Phaser.Scale.PORTRAIT
    },
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 0 },
            debug: false
        }
    },
    backgroundColor: '#0a0a1a',
    render: {
        pixelArt: true,
        antialias: true,
        roundPixels: true
    },
    scene: [StartScene, PlayScene, ResultsScene]
};

const game = new Phaser.Game(config);
window.__game = game;

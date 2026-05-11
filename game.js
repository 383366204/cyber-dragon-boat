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
    scene: [StartScene]
};

const game = new Phaser.Game(config);
window.__game = game;

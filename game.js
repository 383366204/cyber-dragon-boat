// 赛博龙舟 - Cyber Dragon Boat
// Phaser 3 H5 Game

// Placeholder scene (will be replaced in subsequent tasks)
class BootScene extends Phaser.Scene {
    constructor() {
        super({ key: 'BootScene' });
    }

    create() {
        // Display loading text
        this.add.text(375 / 2, 812 / 2, '赛博龙舟\nCyber Dragon Boat', {
            fontSize: '32px',
            fontFamily: 'Arial',
            color: '#00ffff',
            align: 'center'
        }).setOrigin(0.5);

        this.add.text(375 / 2, 812 / 2 + 80, 'Loading...', {
            fontSize: '16px',
            fontFamily: 'Arial',
            color: '#ff00ff'
        }).setOrigin(0.5);
    }
}

// Phaser game configuration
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
    scene: [BootScene]
};

// Create game instance and expose to window for debugging
const game = new Phaser.Game(config);
window.__game = game;

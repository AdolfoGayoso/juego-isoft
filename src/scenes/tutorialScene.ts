import Phaser from 'phaser';

export default class TutorialScene extends Phaser.Scene {
    private selectedDifficulty: string = 'NORMAL';

    constructor() {
        super({ key: 'TutorialScene' });
    }

    init(data: { difficulty: string }) {
        if (data.difficulty) {
            this.selectedDifficulty = data.difficulty;
            console.log(`TutorialScene: Difficulty selected: ${this.selectedDifficulty}`);
        }
    }

    preload() {
        this.load.image('tutorial-instructions-bg', 'assets/images/backgrounds/tutorial-bg.png'); 
    }

    create() {
        const { width, height } = this.scale;
        
        this.add.image(width / 2, height / 2, 'tutorial-instructions-bg')
            .setOrigin(0.5)
            .setDisplaySize(width, height);

        this.input.once('pointerdown', this.startGame, this);
    }

    private startGame() {
        const sfxVolume = this.registry.get('sfxVolume') ?? 0.5;
        this.sound.play('click-sound', { volume: sfxVolume }); 

        this.scene.start('GameScene', { difficulty: this.selectedDifficulty });
    }
}
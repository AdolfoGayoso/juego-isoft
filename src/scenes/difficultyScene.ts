import Phaser from 'phaser';

export default class DifficultyScene extends Phaser.Scene {
    constructor() {
        super({ key: 'DifficultyScene' });
    }

    preload() {
        this.load.image('difficulty-menu-bg', 'assets/images/backgrounds/difficulty-bg.png');

        this.load.image('back-btn', 'assets/images/buttons/back-btn.png');
        this.load.image('back-btn-hover', 'assets/images/buttons/back-btn-hover.png');

        this.load.image('easy-btn', 'assets/images/buttons/difficulty/easy-btn.png');
        this.load.image('easy-btn-hover', 'assets/images/buttons/difficulty/easy-btn-hover.png');

        this.load.image('normal-btn', 'assets/images/buttons/difficulty/normal-btn.png');
        this.load.image('normal-btn-hover', 'assets/images/buttons/difficulty/normal-btn-hover.png');

        this.load.image('hard-btn', 'assets/images/buttons/difficulty/hard-btn.png');
        this.load.image('hard-btn-hover', 'assets/images/buttons/difficulty/hard-btn-hover.png');
    }

    create() {
        const { width, height } = this.scale;

        this.add.image(width / 2, height / 2, 'difficulty-menu-bg').setOrigin(0.5).setDisplaySize(width, height);

        const MARGIN = 20;
        const backButton = this.add.image(MARGIN, MARGIN, 'back-btn')
            .setOrigin(0, 0)
            .setInteractive();

        backButton.on('pointerup', () => {
            this.sound.play('click-sound', { volume: this.registry.get('sfxVolume') ?? 0.5 });
            this.scene.start('MainMenuScene');
        });

        backButton.on('pointerover', () => {
            this.sound.play('hover-sound', { volume: this.registry.get('sfxVolume') ?? 0.5 });
            backButton.setTexture('back-btn-hover');
        });

        backButton.on('pointerout', () => {
            backButton.setTexture('back-btn');
        });

        const easyButton = this.add.image(width / 2, height * 0.45, 'easy-btn')
            .setOrigin(0.5)
            .setInteractive();

        easyButton.on('pointerup', () => {
            this.sound.play('click-sound', { volume: this.registry.get('sfxVolume') ?? 0.5 });
            this.scene.start('TutorialScene', { difficulty: 'EASY' });
        });

        easyButton.on('pointerover', () => {
            this.sound.play('hover-sound', { volume: this.registry.get('sfxVolume') ?? 0.5 });
            easyButton.setTexture('easy-btn-hover');
        });

        easyButton.on('pointerout', () => {
            easyButton.setTexture('easy-btn');
        });

        const normalButton = this.add.image(width / 2, height * 0.6, 'normal-btn')
            .setOrigin(0.5)
            .setInteractive();

        normalButton.on('pointerup', () => {
            this.sound.play('click-sound', { volume: this.registry.get('sfxVolume') ?? 0.5 });
            this.scene.start('TutorialScene', { difficulty: 'NORMAL' });
        });

        normalButton.on('pointerover', () => {
            this.sound.play('hover-sound', { volume: this.registry.get('sfxVolume') ?? 0.5 });
            normalButton.setTexture('normal-btn-hover');
        });

        normalButton.on('pointerout', () => {
            normalButton.setTexture('normal-btn');
        });

        const hardButton = this.add.image(width / 2, height * 0.77, 'hard-btn')
            .setOrigin(0.5)
            .setInteractive();

        hardButton.on('pointerup', () => {
            this.sound.play('click-sound', { volume: this.registry.get('sfxVolume') ?? 0.5 });
            this.scene.start('TutorialScene', { difficulty: 'HARD' });
        });

        hardButton.on('pointerover', () => {
            this.sound.play('hover-sound', { volume: this.registry.get('sfxVolume') ?? 0.5 });
            hardButton.setTexture('hard-btn-hover');
        });

        hardButton.on('pointerout', () => {
            hardButton.setTexture('hard-btn');
        });

    }



    update() {

    }

}

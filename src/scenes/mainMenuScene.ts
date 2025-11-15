import Phaser from 'phaser';

export default class MainMenuScene extends Phaser.Scene {
    constructor() {
        super({ key: 'MainMenuScene' });
    }

    preload() {
        this.load.image('menu-bg', 'assets/images/backgrounds/menu-bg.png');

        this.load.image('play-btn', 'assets/images/buttons/main-menu/play-btn.png');
        this.load.image('play-btn-hover', 'assets/images/buttons/main-menu/play-btn-hover.png');

        this.load.image('play-btn', 'assets/images/buttons/main-menu/play-btn.png');
        this.load.image('play-btn-hover', 'assets/images/buttons/main-menu/play-btn-hover.png');
        
        this.load.image('settings-btn', 'assets/images/buttons/main-menu/settings-btn.png');
        this.load.image('settings-btn-hover', 'assets/images/buttons/main-menu/settings-btn-hover.png');
        
        this.load.image('ranking-btn', 'assets/images/buttons/main-menu/ranking-btn.png');
        this.load.image('ranking-btn-hover', 'assets/images/buttons/main-menu/ranking-btn-hover.png');
    }

    create() {
        const { width, height } = this.scale

        this.add.image(width / 2, height / 2, 'menu-bg').setOrigin(0.5).setDisplaySize(width, height);

        const playButton = this.add.image(width / 2, height * 0.45, 'play-btn')
            .setOrigin(0.5)
            .setInteractive();

        playButton.on('pointerup', () => {
            this.sound.play('click-sound', { volume: this.registry.get('sfxVolume') ?? 0.5 });
            this.scene.start('DifficultyScene');
        });

        playButton.on('pointerover', () => {
            this.sound.play('hover-sound', { volume: this.registry.get('sfxVolume') ?? 0.5 });
            playButton.setTexture('play-btn-hover');
        });

        playButton.on('pointerout', () => {
            playButton.setTexture('play-btn');
        });

        const settingsButton = this.add.image(width / 2, height * 0.6, 'settings-btn')
            .setOrigin(0.5)
            .setInteractive();

        settingsButton.on('pointerup', () => {
            this.sound.play('click-sound', { volume: this.registry.get('sfxVolume') ?? 0.5 });
            this.scene.start('SettingsScene');
        });

        settingsButton.on('pointerover', () => {
            this.sound.play('hover-sound', { volume: this.registry.get('sfxVolume') ?? 0.5 });
            settingsButton.setTexture('settings-btn-hover');
        });

        settingsButton.on('pointerout', () => {
            settingsButton.setTexture('settings-btn');
        });

        const rankingButton = this.add.image(width / 2, height * 0.75, 'ranking-btn')
            .setOrigin(0.5)
            .setInteractive();

        rankingButton.on('pointerup', () => {
            this.sound.play('click-sound', { volume: this.registry.get('sfxVolume') ?? 0.5 });
            this.scene.start('RankingScene');
        });

        rankingButton.on('pointerover', () => {
            this.sound.play('hover-sound', { volume: this.registry.get('sfxVolume') ?? 0.5 });
            rankingButton.setTexture('ranking-btn-hover');
        });

        rankingButton.on('pointerout', () => {
            rankingButton.setTexture('ranking-btn');
        });

    }

    update() {

    }

}

import Phaser from 'phaser';

export default class BootScene extends Phaser.Scene {
    constructor() {
        super({ key: 'BootScene' });
    }

    create() {
        this.registry.set('musicVolume', 0.01);
        this.registry.set('sfxVolume', 0.1);

        this.scene.launch('MusicScene');

        this.scene.start('MainMenuScene');

    }
}
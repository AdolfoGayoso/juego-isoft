import Phaser from "phaser";

export default class SettingsScene extends Phaser.Scene {

    musicVolume: number = 0.5;
    sfxVolume: number = 0.5;

    newMusicVolume: number = 0.5;
    newSfxVolume: number = 0.5;

    constructor() {
        super({ key: "SettingsScene" });

    }

    init() {
        this.newMusicVolume = this.registry.get('musicVolume');
        this.newSfxVolume = this.registry.get('sfxVolume');
    }

    preload() {
        this.load.image('menu-settings-bg', 'assets/images/backgrounds/settings-bg.png');

        this.load.image('back-btn', 'assets/images/buttons/back-btn.png');
        this.load.image('back-btn-hover', 'assets/images/buttons/back-btn-hover.png');

        this.load.image('apply-btn', 'assets/images/buttons/settings/apply-btn.png');
        this.load.image('apply-btn-hover', 'assets/images/buttons/settings/apply-btn-hover.png');

    }

    create() {
        const { width, height } = this.scale;
        this.add.image(width / 2, height / 2, 'menu-settings-bg').setOrigin(0.5).setDisplaySize(width, height);

        this.musicVolume = this.registry.get('musicVolume');
        this.sfxVolume = this.registry.get('sfxVolume');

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


        this.createVolumeControlSlider(width / 2, height * 0.5, this.musicVolume, 'musicVolume');

        this.createVolumeControlSlider(width / 2, height * 0.7, this.sfxVolume, 'sfxVolume');

        const applyButton = this.add.image(width / 2, height * 0.85, 'apply-btn')
            .setOrigin(0.5)
            .setInteractive();

        applyButton.on('pointerup', () => {
            this.registry.set('musicVolume', this.newMusicVolume);
            this.registry.set('sfxVolume', this.newSfxVolume);
            this.sound.play('click-sound', { volume: this.registry.get('sfxVolume') ?? 0.5 });
            applyButton.setTexture('apply-btn');
            this.time.delayedCall(100, () => {
                applyButton.setTexture('apply-btn-hover');
            }, [], this);
            console.log('Changes applied');
        });

        applyButton.on('pointerover', () => {
            this.sound.play('hover-sound', { volume: this.registry.get('sfxVolume') ?? 0.5 });
            applyButton.setTexture('apply-btn-hover');
        });

        applyButton.on('pointerout', () => {
            applyButton.setTexture('apply-btn');
        });
    }

    createVolumeControlSlider(x_coor: number, y_coor: number, initialValue: number, key: string) {
        const sliderWidth = 1000;
        const trackColor = 0xAAAAAA;
        const thumbColor = 0xFFFFFF;

        const minX = x_coor - sliderWidth / 2;
        const maxX = x_coor + sliderWidth / 2;
        const thumbX = Phaser.Math.Linear(minX, maxX, initialValue);

        const track = this.add.graphics();
        track.lineStyle(8, trackColor, 1);
        track.lineBetween(minX, y_coor, maxX, y_coor);

        const thumb = this.add.circle(thumbX, y_coor, 18, thumbColor)
            .setStrokeStyle(3, 0x000000)
            .setInteractive({ draggable: true });

        const valueText = this.add.text(x_coor, y_coor + 40, `${Math.round(initialValue * 100)}%`, {
            fontSize: '40px',
            color: '#ffffffff'
        }).setOrigin(0.5);

        this.input.setDraggable(thumb);

        this.input.on('drag', (_pointer: any, gameObject: Phaser.GameObjects.Arc, dragX: number) => {
            if (gameObject === thumb) {

                const clampedX = Phaser.Math.Clamp(dragX, minX, maxX);
                gameObject.x = clampedX;

                const normalized = (clampedX - minX) / (maxX - minX);
                const percentage = Math.round(normalized * 100);

                valueText.setText(`${percentage}%`);

                console.log(`Adjusting ${key}:`, percentage / 100);

                if (key === 'musicVolume') {
                    this.newMusicVolume = percentage / 100;
                } else if (key === 'sfxVolume') {
                    this.newSfxVolume = percentage / 100;
                }
            }
        });
    }

    update() {

    }

}

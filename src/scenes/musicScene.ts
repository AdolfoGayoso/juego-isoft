import Phaser from 'phaser';

export default class MusicScene extends Phaser.Scene {

    private menuMusic!: Phaser.Sound.BaseSound | Phaser.Sound.WebAudioSound | Phaser.Sound.HTML5AudioSound;
    private gameplayMusic!: Phaser.Sound.BaseSound | Phaser.Sound.WebAudioSound | Phaser.Sound.HTML5AudioSound;

    private currentMusicKey: string | null = null;

    constructor() {
        super({ key: 'MusicScene' });
    }

    preload() {

        this.load.audio('menu-music', 'assets/audio/music/menu-music.mp3');
        this.load.audio('gameplay-music', 'assets/audio/music/gameplay-music.mp3');

        this.load.audio('click-sound', 'assets/audio/sfx/menu-btn-click.mp3');
        this.load.audio('hover-sound', 'assets/audio/sfx/menu-btn-hover.mp3');

    }

    create() {

        const initialVolume = this.registry.get('musicVolume') ?? 0.5;

        this.menuMusic = this.sound.add('menu-music', { loop: true, volume: initialVolume });
        this.gameplayMusic = this.sound.add('gameplay-music', { loop: true, volume: initialVolume });


        this.registry.events.on('changedata-musicVolume', this.updateMusicVolume, this);

        this.menuMusic.play();

    }

    updateMusicVolume(_parent: any, value: number) {
        if (this.menuMusic) {
            (this.menuMusic as Phaser.Sound.WebAudioSound | Phaser.Sound.HTML5AudioSound).setVolume(value);
        }
        if (this.gameplayMusic) {
            (this.gameplayMusic as Phaser.Sound.WebAudioSound | Phaser.Sound.HTML5AudioSound).setVolume(value);
        }
    }

    stopAllMusic() {
        if (this.menuMusic && this.menuMusic.isPlaying) {
            this.menuMusic.stop();
        }
        if (this.gameplayMusic && this.gameplayMusic.isPlaying) {
            this.gameplayMusic.stop();
        }
        this.currentMusicKey = null;
    }

    pauseAllMusic() {
        if (this.menuMusic && this.menuMusic.isPlaying) {
            this.menuMusic.pause();
        }
        if (this.gameplayMusic && this.gameplayMusic.isPlaying) {
            this.gameplayMusic.pause();
        }
    }

    resumeMusic() {
        if (this.currentMusicKey === 'menu-music' && this.menuMusic && this.menuMusic.isPaused) {
            this.menuMusic.resume();
        } else if (this.currentMusicKey === 'gameplay-music' && this.gameplayMusic && this.gameplayMusic.isPaused) {
            this.gameplayMusic.resume();
        }
    }

    playMenuMusic() {
        if (this.currentMusicKey === 'menu-music' && this.menuMusic.isPlaying) {
            return;
        }
        this.stopAllMusic();
        this.menuMusic.play();
        this.currentMusicKey = 'menu-music';
        console.log("Playing menu music");
    }

    playGameplayMusic() {
        if (this.currentMusicKey === 'gameplay-music' && this.gameplayMusic.isPlaying) {
            return;
        }
        this.stopAllMusic();
        this.gameplayMusic.play();
        this.currentMusicKey = 'gameplay-music';
        console.log("Playing gameplay music");
    }

    shutdown() {
        this.registry.events.off('changedata-musicVolume', this.updateMusicVolume, this);
        this.stopAllMusic();
    }
}

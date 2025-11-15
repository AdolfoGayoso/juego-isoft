import Phaser from 'phaser';

import MusicScene from './musicScene';

import { DifficultySettings } from '../game-config/DifficultySettings';
import { NormalZombieSpritesConfig, type NormalZombieConfigType } from '../game-config/ZombieSpritesConfig';

import { StatsManager } from '../game-managers/StatsManager';

const AMMO_MAX = 5;
const INITIAL_BASE_HEALTH = 5;
const ZOMBIE_BASE_SPEED = 150;
const REFUGE_HIT_X = 1900;
const SHOOT_COOLDOWN = 550;
const RELOAD_TIME = 1800;
const PAUSE_BTN_BOUNDS = { xMax: 220, yMax: 200 };
const UI_DEPTH = 1100;

export default class GameScene extends Phaser.Scene {

  private statsManager!: StatsManager;

  private player!: Phaser.GameObjects.Sprite;

  private crosshair!: Phaser.GameObjects.Sprite;
  private ammoPanel!: Phaser.GameObjects.Sprite;
  private baseHpPanel!: Phaser.GameObjects.Sprite;
  private scoreText!: Phaser.GameObjects.Text;
  private zombieGroup!: Phaser.GameObjects.Group;

  private ammoCount: number = AMMO_MAX;
  private baseHealth: number = INITIAL_BASE_HEALTH;

  private canShoot: boolean = true;
  private inCover: boolean = false;
  private isReloading: boolean = false;
  private reloadTimer?: Phaser.Time.TimerEvent;

  private difficulty!: string;

  private difficultySettings!: {
    speedMultiplier: number;
    spawnDelay: number;
    maxAmmo: number;
    scoreMultiplier: number;
  };

  constructor() {
    super({ key: 'GameScene' });
  }

  init(data: { difficulty: string }) {
    this.difficulty = data.difficulty;
    this.difficultySettings = DifficultySettings[this.difficulty]!

    this.statsManager = new StatsManager();

    console.log(`Difficulty: ${this.difficulty} - Score Multiplier: ${this.difficultySettings.scoreMultiplier}`);

    this.statsManager.reset();
    this.baseHealth = INITIAL_BASE_HEALTH;
    this.ammoCount = this.difficultySettings.maxAmmo;
  }


  preload() {
    this.loadAssets();
  }

  create() {
    this.setupMusic();
    this.setupAnimations();
    this.setupBackground();
    this.setupUI();
    this.setupGameObjects();
    this.setupInputHandling();
    this.startSpawningZombies();
  }

  update() {
    this.updateCrosshairPosition();
    this.checkZombieBoundary();
    this.checkGameOver();
  }

  private loadAssets() {
    this.load.image('game-bg', 'assets/images/backgrounds/game-bg.png');
    this.load.image('pause-btn', 'assets/images/buttons/game/pause-btn.png');
    this.load.image('pause-btn-hover', 'assets/images/buttons/game/pause-btn-hover.png');

    this.load.audio('shoot', 'assets/audio/sfx/gameplay/shoot.mp3');
    this.load.audio('no-ammo', 'assets/audio/sfx/gameplay/no-ammo.mp3');
    this.load.audio('reload', 'assets/audio/sfx/gameplay/reload.mp3');
    this.load.audio('zombie-kill', 'assets/audio/sfx/gameplay/zombie-kill.mp3');

    for (let i = 100; i <= 195; i++) {
      const key = `zombie-death-${i}`;
      const path = `assets/audio/sfx/zombie/zombie-deaths/zombie-death-sound-${i}.ogg`;
      this.load.audio(key, path);
    }

    this.load.spritesheet('ammo-panel', 'assets/images/sprite-sheets/ammo-panel.png', {
      frameWidth: 340,
      frameHeight: 176
    });
    this.load.spritesheet('base-hp-panel', 'assets/images/sprite-sheets/base-hp-panel.png', {
      frameWidth: 170,
      frameHeight: 553
    });
    this.load.spritesheet('fire', 'assets/images/sprite-sheets/fire.png', {
      frameWidth: 32,
      frameHeight: 32
    });
    this.load.spritesheet('crosshair-anim', 'assets/images/sprite-sheets/crosshair.png', {
      frameWidth: 32,
      frameHeight: 32
    });

    this.load.spritesheet('zombie', 'assets/images/sprite-sheets/zombie.png', {
      frameWidth: 70,
      frameHeight: 79
    });
    this.load.spritesheet('zombie-dead', 'assets/images/sprite-sheets/zombie-dead.png', {
      frameWidth: 145,
      frameHeight: 114
    });

    this.load.spritesheet('zombie-2', 'assets/images/sprite-sheets/zombie-2.png', {
      frameWidth: 131,
      frameHeight: 156
    });

    this.load.spritesheet('zombie-dead-2', 'assets/images/sprite-sheets/zombie-dead-2.png', {
      frameWidth: 166,
      frameHeight: 149
    });

    this.load.spritesheet('player-shooter', 'assets/images/sprite-sheets/shooting.png', {
      frameWidth: 235,
      frameHeight: 137
    });

    this.load.spritesheet('shoot-effect', 'assets/images/sprite-sheets/shoot-effect.png', {
      frameWidth: 240,
      frameHeight: 187
    });

    this.load.spritesheet('zombie-despawn', 'assets/images/sprite-sheets/zombie-despawn.png', {
      frameWidth: 226,
      frameHeight: 201
    });

  }

  private setupMusic() {
    const musicScene = this.scene.get('MusicScene') as MusicScene;
    if (musicScene) {
      musicScene.stopAllMusic();
      musicScene.playGameplayMusic();
    }
  }

  private playRandomDeathSound() {
    const minIndex = 100;
    const maxIndex = 195;
    this.sound.play(`zombie-death-${Phaser.Math.Between(minIndex, maxIndex)}`, { volume: this.registry.get('sfxVolume') ?? 0.5 });
  }

  private setupBackground() {
    const { width, height } = this.scale;
    this.add.image(width / 2, height / 2, 'game-bg').setOrigin(0.5).setDisplaySize(width, height);

    this.createFireEffect(104, 300);
    this.createFireEffect(142, 554);
    this.createFireEffect(250, 246);
    this.createFireEffect(470, 392);
    this.createFireEffect(559, 313);
    this.createFireEffect(788, 194);
    this.createFireEffect(984, 287);
    this.createFireEffect(1650, 326);
    this.createFireEffect(1790, 220);

    this.createFlickeringLight(45, 411, 4, 11);
    this.createFlickeringLight(312, 396, 5, 13);
    this.createFlickeringLight(342, 423, 5, 13);
    this.createFlickeringLight(616, 350, 8, 12);
    this.createFlickeringLight(1063, 206, 4, 13);
    this.createFlickeringLight(1662, 258, 6, 12);
  }

  private createFireEffect(x: number, y: number) {
    const fireSprite = this.add.sprite(x, y, 'fire');
    fireSprite.setScale(2);
    fireSprite.play('fire-anim');
    fireSprite.setDepth(UI_DEPTH - 100);
    return fireSprite;
  }

  private setupAnimations() {
    this.anims.create({
      key: 'fire-anim',
      frames: this.anims.generateFrameNumbers('fire', { start: 0, end: 7 }),
      frameRate: 8,
      repeat: -1
    });

    this.anims.create({
      key: 'shot-flash',
      frames: this.anims.generateFrameNumbers('crosshair-anim', { start: 0, end: 6 }),
      frameRate: 24,
      repeat: 0,
      hideOnComplete: false
    });

    this.anims.create({
      key: 'zombie-walk-anim',
      frames: this.anims.generateFrameNumbers('zombie', { start: 0, end: 15 }),
      frameRate: 12,
      repeat: -1
    });

    this.anims.create({
      key: 'zombie-dead-anim',
      frames: this.anims.generateFrameNumbers('zombie-dead', { start: 0, end: 10 }),
      frameRate: 15,
      repeat: 0,
      hideOnComplete: true
    });

    this.anims.create({
      key: 'zombie-walk-anim-2',
      frames: this.anims.generateFrameNumbers('zombie-2', { start: 0, end: 13 }),
      frameRate: 13,
      repeat: -1
    });

    this.anims.create({
      key: 'zombie-dead-anim-2',
      frames: this.anims.generateFrameNumbers('zombie-dead-2', { start: 0, end: 11 }),
      frameRate: 15,
      repeat: 0,
      hideOnComplete: true
    });

    this.anims.create({
      key: 'zombie-despawn-anim',
      frames: this.anims.generateFrameNumbers('zombie-despawn', { start: 0, end: 18 }),
      frameRate: 24,
      repeat: 0,
      hideOnComplete: true
    });

    this.anims.create({
      key: 'player-shoot-anim',
      frames: this.anims.generateFrameNumbers('player-shooter', { start: 0, end: 6 }),
      frameRate: 16,
      repeat: 0,
    });

    this.anims.create({
      key: 'shoot-effect-anim',
      frames: this.anims.generateFrameNumbers('shoot-effect', { start: 0, end: 7 }),
      frameRate: 16,
      repeat: 0,
    });
  }

  private playShootEffect() {

    const posX = this.player.x - 96;
    const posY = this.player.y - 10;

    const effectSprite = this.add.sprite(
      posX,
      posY,
      'shoot-effect'
    );

    effectSprite.setAngle(this.player.angle);
    effectSprite.setScale(0.3);
    effectSprite.setDepth(this.player.depth + 1);

    effectSprite.play('shoot-effect-anim');

    effectSprite.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => {
      effectSprite.destroy();
    });
  }

  private shakeHPPanel() {
    this.tweens.add({
      targets: this.baseHpPanel,
      x: this.baseHpPanel.x + 5,
      y: this.baseHpPanel.y,
      duration: 50,
      yoyo: true,
      repeat: 3,
      ease: 'Sine.easeInOut'
    });

    this.baseHpPanel.setTint(0xff0000);
    this.time.delayedCall(150, () => {
      this.baseHpPanel.setTint(0xffffff);
    }, [], this);
  }

  private shakeAmmoPanel() {
    this.tweens.add({
      targets: this.ammoPanel,
      x: 1800 * 0.1 + 20,
      duration: 20,
      yoyo: true,
      repeat: 2,
      ease: 'Sine.easeInOut',
      onComplete: () => {
        this.ammoPanel.x = 1800 * 0.1;
      }
    });
  }

  private createFlickeringLight(x: number, y: number, width: number, height: number) {
    const light = this.add.rectangle(x, y, width, height, 0x7D7D4B);
    light.setDepth(light.y - 1);

    light.setData('isLightOn', true);

    this.flickerLoop(light);

    return light;
  }

  private flickerLoop(light: Phaser.GameObjects.Rectangle) {
    if (!light.scene) return;

    let isLightOn = light.getData('isLightOn') as boolean;

    let delay: number;

    if (isLightOn) {
      delay = Phaser.Math.Between(30, 200);
      light.alpha = 0.1;
      light.setData('isLightOn', false);

    } else {
      delay = Phaser.Math.Between(900, 1600);
      light.alpha = 1.0;
      light.setData('isLightOn', true);
    }
    this.time.delayedCall(delay, () => {
      this.flickerLoop(light);
    }, [], this);
  }

  private setupUI() {
    const { width, height } = this.scale;

    this.ammoPanel = this.add.sprite(width * 0.1, height - 100, 'ammo-panel');
    this.ammoPanel.setDepth(UI_DEPTH);
    this.updateAmmoPanel();

    this.baseHpPanel = this.add.sprite(width - 80, height * 0.35, 'base-hp-panel');
    this.baseHpPanel.setDepth(90);
    this.baseHpPanel.setScale(0.75);
    this.updateBaseHpPanel();

    this.scoreText = this.add.text(
      width * 0.15,
      height * 0.04,
      '0',
      {
        fontFamily: 'Courier, monospace',
        fontSize: '60px',
        color: '#c90f0fff',
        align: 'right',
        stroke: '#000000',
        strokeThickness: 10
      }
    )
      .setDepth(UI_DEPTH);

    this.refreshScoreDisplay();

    const pauseButton = this.add.image(width * 0.05, height * 0.08, 'pause-btn').setInteractive();
    this.setupPauseButtonEvents(pauseButton);
  }

  private displayFlyingScore(x: number, y: number, points: number) {
    const textStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'Courier, monospace',
      fontSize: '50px',
      color: '#c90f0fff',
      stroke: '#000000',
      strokeThickness: 10
    };

    const flyDistance = 50;

    const angleDegrees = Phaser.Math.Between(45, 135);
    const angleRadians = Phaser.Math.DegToRad(angleDegrees);

    const deltaX = Math.cos(angleRadians) * flyDistance;
    const deltaY = Math.sin(angleRadians) * flyDistance;

    const targetY = y - deltaY;
    const targetX = x + 80 + deltaX;

    const scoreText = this.add.text(x + 80, y, `+${points.toFixed(0)}`, textStyle)
      .setOrigin(0.5)
      .setDepth(UI_DEPTH);

    this.tweens.add({
      targets: scoreText,
      x: targetX,
      y: targetY,
      alpha: 0,
      ease: 'Cubic.easeOut',
      duration: 1000,
      onComplete: () => {
        scoreText.destroy();
      }
    });
  }

  private setupPauseButtonEvents(button: Phaser.GameObjects.Image) {
    button.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      pointer.event.stopPropagation();
      this.scene.pause();
      this.sound.play('click-sound', { volume: this.registry.get('sfxVolume') ?? 0.5 });
      this.scene.launch('PauseScene');
    });

    button.on('pointerover', () => {
      this.sound.play('hover-sound', { volume: this.registry.get('sfxVolume') ?? 0.5 });
      button.setTexture('pause-btn-hover');
    });

    button.on('pointerout', () => {
      button.setTexture('pause-btn');
    });
  }

  private updateAmmoPanel() {
    const frameIndex = this.difficultySettings.maxAmmo - this.ammoCount;
    this.ammoPanel.setFrame(frameIndex);
  }

  private updateBaseHpPanel() {
    const maxHp = INITIAL_BASE_HEALTH;
    const frameIndex = Phaser.Math.Clamp(maxHp - this.baseHealth, 0, maxHp - 1);
    this.baseHpPanel.setFrame(frameIndex);
  }

  private setupGameObjects() {
    const { width, height } = this.scale;

    this.input.setDefaultCursor('none');
    this.input.mouse?.disableContextMenu();

    this.crosshair = this.physics.add.sprite(width / 2, height / 2, 'crosshair-anim');
    this.crosshair.setDepth(UI_DEPTH);
    this.crosshair.setFrame(0);
    this.crosshair.setScale(2);

    const playerX = width * 0.68;
    const playerY = height * 0.215;

    this.player = this.add.sprite(
      playerX,
      playerY,
      'player-shooter'
    );

    this.player.setOrigin(0.5, 1);
    this.player.setAngle(-10);
    this.player.setScale(0.45);
    this.player.setDepth(UI_DEPTH);
    this.player.setFrame(0);

    const crosshairBody = this.crosshair.body as Phaser.Physics.Arcade.Body;

    crosshairBody.setSize(20, 20);

    crosshairBody.setCircle(10);

    this.zombieGroup = this.physics.add.group({
      immovable: false,
      allowGravity: false
    });
  }

  private startSpawningZombies() {
    const spawnX = -100;

    const minY = 690;
    const maxY = 850;

    this.time.addEvent({
      delay: this.difficultySettings.spawnDelay,
      callback: () => {
        const spawnY = Phaser.Math.FloatBetween(minY, maxY);
        this.spawnZombie(spawnX, spawnY);
      },
      callbackScope: this,
      loop: true
    });
  }

  private spawnZombie(x: number, y: number): Phaser.Physics.Arcade.Sprite {
    const zombieTypes: string[] = Object.keys(NormalZombieSpritesConfig);
    const randomIndex: number = Math.floor(Math.random() * zombieTypes.length);
    const randomZombieKey: string = zombieTypes[randomIndex]!;

    const zombieConfig = NormalZombieSpritesConfig[randomZombieKey];

    const newZombie = this.physics.add.sprite(x, y, zombieConfig!.textureKey);
    newZombie.setScale(zombieConfig!.scale);
    newZombie.setDepth(y);

    newZombie.setData('zombieConfig', zombieConfig);

    newZombie.play(zombieConfig!.walkAnimKey);
    this.zombieGroup.add(newZombie);

    const finalSpeed = ZOMBIE_BASE_SPEED * this.difficultySettings.speedMultiplier + Phaser.Math.FloatBetween(-25, 25);
    (newZombie.body as Phaser.Physics.Arcade.Body).setVelocityX(finalSpeed);
    (newZombie.body as Phaser.Physics.Arcade.Body).allowGravity = false;

    newZombie.body.setSize(newZombie.body.width * zombieConfig!.hitboxWidthRatio, newZombie.body.height * zombieConfig!.hitboxHeightRatio);
    newZombie.body.setOffset(zombieConfig!.hitboxOffsetX, zombieConfig!.hitboxOffsetY);


    console.log('Zombie spawned: ' + randomZombieKey)
    return newZombie;
  }

  private setupInputHandling() {
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.isOverPauseButton(pointer.x, pointer.y)) {
        return;
      }

      if (pointer.leftButtonDown()) {
        this.handleLeftClick();
      }
    });

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (pointer.rightButtonDown()) {
        this.startReload();
      }
    });

    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      if (pointer.rightButtonReleased()) {
        this.interruptReload();
      }
    });
  }

  private isOverPauseButton(x: number, y: number): boolean {
    return x < PAUSE_BTN_BOUNDS.xMax && y < PAUSE_BTN_BOUNDS.yMax;
  }

  private handleLeftClick() {

    if (this.inCover) {
      console.log('Cant shoot in cover');
      return;
    }

    if (this.canShoot && this.ammoCount > 0) {

      this.statsManager.recordShot();

      this.canShoot = false;
      this.time.delayedCall(SHOOT_COOLDOWN, () => {
        this.canShoot = true;
      }, [], this);

      this.player.play('player-shoot-anim');
      this.player.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => {
        this.player.setFrame(0);
      });

      this.playShootEffect();

      this.crosshair.play('shot-flash');
      this.sound.play('shoot', { volume: this.registry.get('sfxVolume') ?? 0.5 });

      this.ammoCount--;
      this.updateAmmoPanel();
      console.log(`Shot - Ammo: ${this.ammoCount}`);

      this.physics.overlap(
        this.crosshair,
        this.zombieGroup,
        this.handleShotHit as Phaser.Types.Physics.Arcade.ArcadePhysicsCallback,
        undefined,
        this
      );
    } else {
      this.shakeAmmoPanel();
      this.sound.play('no-ammo', { volume: this.registry.get('sfxVolume') ?? 0.5 });
      if (this.ammoCount === 0) {
        this.shakeAmmoPanel();
        this.sound.play('no-ammo', { volume: this.registry.get('sfxVolume') ?? 0.5 });
        console.log('No ammo');
      }
    }
  }

  private startReload() {
    if (this.ammoCount === AMMO_MAX || this.isReloading) {
      this.inCover = true;
      return;
    }

    this.isReloading = true;
    this.canShoot = false;
    this.inCover = true;

    console.log('Reloading');
    this.sound.play('reload', { volume: this.registry.get('sfxVolume') ?? 0.5 });

    this.reloadTimer = this.time.delayedCall(RELOAD_TIME, this.completeReload, [], this);
  }

  private completeReload() {
    if (this.isReloading) {
      this.ammoCount = AMMO_MAX;
      this.updateAmmoPanel();
      this.isReloading = false;
      this.canShoot = true;

      console.log('Reload complete');
    }
  }

  private interruptReload() {
    this.inCover = false;
    console.log(`In Cover: ${this.inCover}`);

    if (this.isReloading) {
      console.log('Reload interrupted');

      if (this.reloadTimer) {
        this.reloadTimer.destroy();
        this.reloadTimer = undefined;
      }

      this.sound.get('reload').stop();

      this.isReloading = false;
      this.canShoot = true;
    }
  }

  private handleShotHit(
    _shotGameObject: Phaser.GameObjects.GameObject,
    zombieGameObject: Phaser.GameObjects.GameObject
  ) {
    const zombieSprite = zombieGameObject as Phaser.Physics.Arcade.Sprite;

    if (zombieSprite && zombieSprite.active) {

      const { x, y } = zombieSprite;
      const zombieConfig = zombieSprite.getData('zombieConfig') as NormalZombieConfigType;

      zombieSprite.destroy();

      const deathSprite = this.add.sprite(x, y, zombieConfig.deathTextureKey)
        .setScale(zombieConfig.deathScale)
        .setDepth(y);

      deathSprite.play(zombieConfig.deathAnimKey);
      this.playRandomDeathSound();

      deathSprite.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => {

        deathSprite.destroy();

        const despawnSprite = this.add.sprite(x, y, 'zombie-despawn')
          .setScale(0.8)
          .setDepth(y);

        despawnSprite.play('zombie-despawn-anim');

        despawnSprite.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => {
          despawnSprite.destroy();
        });
      });

      deathSprite.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => {
        deathSprite.destroy();
      });

      this.sound.play('zombie-kill', { volume: this.registry.get('sfxVolume') ?? 0.5 });
      this.statsManager.recordKill();
      this.updateScoreText(10);
    }
  }

  private refreshScoreDisplay() {
    this.scoreText.setText(`${this.statsManager.score}`);
  }

  private updateScoreText(score: number) {
    const finalScore = score * this.difficultySettings.scoreMultiplier;
    this.statsManager.addScore(finalScore);
    this.displayFlyingScore(this.scoreText.x, this.scoreText.y, finalScore);
    this.refreshScoreDisplay();
  }

  private updateCrosshairPosition() {
    this.crosshair.x = this.input.x;
    this.crosshair.y = this.input.y;
  }

  private checkZombieBoundary() {
    this.zombieGroup.getChildren().forEach((zombie) => {
      const zombieSprite = zombie as Phaser.Physics.Arcade.Sprite;

      if (zombieSprite.x >= REFUGE_HIT_X) {
        this.baseHealth--;
        console.log(`Refuge hit - HP: ${this.baseHealth}`);
        this.shakeHPPanel();
        this.updateBaseHpPanel();
        zombieSprite.destroy();
      }
    });
  }

  private checkGameOver() {
    if (this.baseHealth <= 0) {

      this.zombieGroup.getChildren().forEach(zombie => {
        (zombie.body as Phaser.Physics.Arcade.Body).setVelocity(0, 0);
      });

      this.time.removeAllEvents();

      this.scene.start('GameOverScene', { stats: this.statsManager.getFinalStats() });
    }
  }
}
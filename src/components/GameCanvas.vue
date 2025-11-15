<template>
    <canvas ref="gameCanvas"></canvas>
</template>

<script lang="ts">
import { defineComponent, ref, onMounted, onBeforeUnmount } from 'vue';
import Phaser from 'phaser';

import BootScene from '../scenes/bootScene';
import MainMenuScene from '../scenes/mainMenuScene';
import DifficultyScene from '../scenes/difficultyScene';
import SettingsScene from '../scenes/settingsScene';
import RankingScene from '../scenes/rankingScene';
import GameScene from '../scenes/gameScene';
import MusicScene from '../scenes/musicScene';
import PauseScene from '../scenes/pauseScene';
import GameOverScene from '../scenes/gameOverScene';
import TutorialScene from '../scenes/tutorialScene';

export default defineComponent({
    name: 'GameCanvas',
    setup() {
        const gameCanvas = ref<HTMLCanvasElement | null>(null);
        let phaserGame: Phaser.Game | null = null;

        onMounted(() => {
            const size = { width: 1800, height: 1012 };

            const config: Phaser.Types.Core.GameConfig = {
                type: Phaser.WEBGL,
                width: size.width,
                height: size.height,
                canvas: gameCanvas.value ?? undefined,
                physics: {
                    default: 'arcade',
                    arcade: {
                        debug: false,
                    }
                },
                scene: [
                    BootScene,
                    MusicScene,
                    MainMenuScene,
                    DifficultyScene,
                    TutorialScene,
                    SettingsScene,
                    RankingScene,
                    GameScene,
                    PauseScene,
                    GameOverScene
                ]
                
            };

            phaserGame = new Phaser.Game(config);
        });

        onBeforeUnmount(() => {
            if (phaserGame) {
                phaserGame.destroy(true);
            }
        });

        return { gameCanvas };
    }
});
</script>

<style scoped>
canvas {
    border: 1px solid rgb(95, 23, 23);
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
}
</style>

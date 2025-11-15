export const DifficultySettings: {
    [key: string]: {
        speedMultiplier: number;
        spawnDelay: number;
        maxAmmo: number;
        scoreMultiplier: number;
    }
} = {
    EASY: {
        speedMultiplier: 0.8,
        spawnDelay: 1500,
        maxAmmo: 5,
        scoreMultiplier: 0.5,
    },
    NORMAL: {
        speedMultiplier: 1.0,
        spawnDelay: 1000,
        maxAmmo: 5,
        scoreMultiplier: 1.0,
    },
    HARD: {
        speedMultiplier: 1.3,
        spawnDelay: 700,
        maxAmmo: 5,
        scoreMultiplier: 2.0,
    },
};
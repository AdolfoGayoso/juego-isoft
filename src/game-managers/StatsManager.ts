export interface FinalGameStats {
    kills: number;
    score: number;
    timePlayed: number;
    totalShots: number;
}

export class StatsManager {
    public kills: number = 0;
    public score: number = 0;
    public timePlayed: number = 0;
    public totalShots: number = 0;

    private startTime: number;

    constructor() {
        this.startTime = Date.now();
        this.reset();
    }

    public reset() {
        this.kills = 0;
        this.score = 0;
        this.timePlayed = 0;
        this.totalShots = 0;
        this.startTime = Date.now();
    }

    public addScore(points: number) {
        this.score += points;
    }

    public recordShot() {
        this.totalShots++;
    }

    public recordKill() {
        this.kills++;
    }

    public calculateTimePlayed(): number {
        this.timePlayed = Math.floor((Date.now() - this.startTime) / 1000);
        return this.timePlayed;
    }

    public getFinalStats(): FinalGameStats {
        this.calculateTimePlayed(); 
        return {
            kills: this.kills,
            score: this.score,
            timePlayed: this.timePlayed,
            totalShots: this.totalShots,
        };
    }
}
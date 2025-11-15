import axios, { type AxiosInstance } from 'axios';

export interface LeaderboardEntry {
    rank: number;
    score: number;
    username: string;
}

interface SessionUpdatePayload {
    gameSessionDurationSeconds: number;
    scoreAchieved: number;
}

export class GamePlatformAPI {
    private readonly BASE_URL = 'http://UFROGamelab/v1'; 
    private readonly GAME_ID: string = 'Swarm'
    private apiInstance: AxiosInstance;

    constructor() {
        this.apiInstance = axios.create({
            baseURL: this.BASE_URL,
            timeout: 3000, 
        });
        
        this.apiInstance.interceptors.request.use(config => {
            const accessToken = localStorage.getItem('accessToken'); 
            if (accessToken) {
                config.headers.Authorization = `Bearer ${accessToken}`;
            }
            return config;
        }, error => {
            return Promise.reject(error);
        });
    }

    public async updateSession(payload: SessionUpdatePayload): Promise<any> {
        const url = `/v1/collection/my-games/${this.GAME_ID}/session-update`;
        
        try {
            const response = await this.apiInstance.put(url, payload);
            console.log("API Success (Session Update):", response.data);
            return response.data;
        } catch (error) {
            console.error("API Error (Session Update):", error);
            throw error;
        }
    }

    public async getLeaderboard(): Promise<LeaderboardEntry[]> {
        const url = `/v1/collection/leaderboards/${this.GAME_ID}`;
        
        try {
            const response = await this.apiInstance.get(url);
            console.log("API Success (Leaderboard):", response.data);
            return response.data as LeaderboardEntry[]; 
        } catch (error) {
            console.error("API Error (Leaderboard):", error);
            return []; 
        }
    }

    public async getPlayerScore(): Promise<number | null> {
        const url = `/v1/collection/my-games/${this.GAME_ID}/player-score`;

        try {
            const response = await this.apiInstance.get(url);
            console.log("API Success (Player Score):", response.data);
            return response.data.score as number;
        } catch (error) {
            console.error("API Error (Player Score):", error);
            return null;
        }
    }
}
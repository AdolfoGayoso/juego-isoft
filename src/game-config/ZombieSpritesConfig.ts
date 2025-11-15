export const NormalZombieSpritesConfig: {
  [key: string]: {
    textureKey: string;
    walkAnimKey: string;
    deathTextureKey: string;
    deathAnimKey: string;
    scale: number;
    deathScale: number;
    baseFrameWidth: number;
    baseFrameHeight: number;
    hitboxWidthRatio: number;
    hitboxHeightRatio: number;
    hitboxOffsetX: number;
    hitboxOffsetY: number;
  }
} = {
  'NORMAL_ZOMBIE_1': {
    textureKey: 'zombie', 
    walkAnimKey: 'zombie-walk-anim',
    deathTextureKey: 'zombie-dead',
    deathAnimKey: 'zombie-dead-anim', 
    scale: 2.5,
    deathScale: 1.6,
    baseFrameWidth: 70,    
    baseFrameHeight: 79,   
    hitboxWidthRatio: 0.45, 
    hitboxHeightRatio: 0.75,
    hitboxOffsetX: 20,
    hitboxOffsetY: 10
  },

  'NORMAL_ZOMBIE_2': {
    textureKey: 'zombie-2',
    walkAnimKey: 'zombie-walk-anim-2',
    deathTextureKey: 'zombie-dead-2',
    deathAnimKey: 'zombie-dead-anim-2',
    scale: 1.2,
    deathScale: 1.2,
    baseFrameWidth: 131,
    baseFrameHeight: 156,
    hitboxWidthRatio: 0.5,
    hitboxHeightRatio: 0.8,
    hitboxOffsetX: 20,
    hitboxOffsetY: 20
  }
};

export type NormalZombieConfigType = typeof NormalZombieSpritesConfig[keyof typeof NormalZombieSpritesConfig];
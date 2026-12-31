/** Owner-provided media only. Tier logic stays in domain; one supplied reward serves all tiers. */
export const mediaConfig=Object.freeze({music:'/audio/background.mp3',reward:'/video/reward.mp4',musicVolume:0.4,duckVolume:0.06});
export function resolveRewardVideo(tierPath){const paths={'/video/winter.mp4':mediaConfig.reward,'/video/magic.mp4':mediaConfig.reward,'/video/wonder.mp4':mediaConfig.reward};return paths[tierPath]||mediaConfig.reward;}

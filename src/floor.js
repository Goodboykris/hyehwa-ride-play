// 발밑 바닥: 땅 높이에 국제관 지하주차장을 더한 것. y 는 지금 높이(광장 위와 지하를 가른다)
import { H } from './world.js';
import { garAt } from './garhole.js';
export const floorAt = (x, z, y = 1e9) => garAt(x, z, y) ?? H(x, z);

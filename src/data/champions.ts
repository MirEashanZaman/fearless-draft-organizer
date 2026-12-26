import { Champion, DamageType, Role } from '@/types/draft';

const DDRAGON_BASE = 'https://ddragon.leagueoflegends.com/cdn/14.24.1/img/champion';

const createChampion = (
  id: string,
  name: string,
  roles: Role[],
  damageType: DamageType,
  engage: boolean
): Champion => ({
  id,
  name,
  roles,
  damageType,
  engage,
  imageUrl: `${DDRAGON_BASE}/${id}.png`,
});

export const CHAMPIONS: readonly Champion[] = [
  createChampion('Aatrox', 'Aatrox', ['Top'], 'AD', false),
  createChampion('Ambessa', 'Ambessa', ['Top', 'Jg'], 'AD', true),
  createChampion('Gnar', 'Gnar', ['Top'], 'AD', true),
  createChampion('Gragas', 'Gragas', ['Top', 'Jg', 'Mid'], 'AP', true),
  createChampion('Jax', 'Jax', ['Top', 'Jg'], 'Hybrid', true),
  createChampion('KSante', "K'Sante", ['Top'], 'Tank', true),
  createChampion('Ornn', 'Ornn', ['Top'], 'Tank', true),
  createChampion('Renekton', 'Renekton', ['Top'], 'AD', false),
  createChampion('Rumble', 'Rumble', ['Top', 'Mid'], 'AP', false),
  createChampion('LeeSin', 'Lee Sin', ['Jg'], 'AD', true),
  createChampion('Maokai', 'Maokai', ['Jg', 'Sup'], 'Tank', true),
  createChampion('MonkeyKing', 'Wukong', ['Jg', 'Top'], 'AD', true),
  createChampion('Nidalee', 'Nidalee', ['Jg'], 'AP', false),
  createChampion('Poppy', 'Poppy', ['Jg', 'Sup', 'Top'], 'Tank', true),
  createChampion('Sejuani', 'Sejuani', ['Jg'], 'Tank', true),
  createChampion('Skarner', 'Skarner', ['Jg', 'Top'], 'Tank', true),
  createChampion('Vi', 'Vi', ['Jg'], 'AD', true),
  createChampion('Viego', 'Viego', ['Jg'], 'AD', false),
  createChampion('XinZhao', 'Xin Zhao', ['Jg'], 'AD', true),
  createChampion('Zyra', 'Zyra', ['Jg', 'Sup'], 'AP', false),
  createChampion('Ahri', 'Ahri', ['Mid'], 'AP', true),
  createChampion('Aurora', 'Aurora', ['Mid', 'Top'], 'AP', true),
  createChampion('Azir', 'Azir', ['Mid'], 'AP', true),
  createChampion('Corki', 'Corki', ['Mid', 'Bot'], 'Hybrid', false),
  createChampion('Leblanc', 'LeBlanc', ['Mid'], 'AP', false),
  createChampion('Orianna', 'Orianna', ['Mid'], 'AP', true),
  createChampion('Sylas', 'Sylas', ['Mid', 'Top'], 'AP', true),
  createChampion('Syndra', 'Syndra', ['Mid'], 'AP', false),
  createChampion('Taliyah', 'Taliyah', ['Mid', 'Jg'], 'AP', false),
  createChampion('Tristana', 'Tristana', ['Mid', 'Bot'], 'AD', false),
  createChampion('Yone', 'Yone', ['Mid', 'Top'], 'Hybrid', true),
  createChampion('Ashe', 'Ashe', ['Bot', 'Sup'], 'AD', true),
  createChampion('Caitlyn', 'Caitlyn', ['Bot'], 'AD', false),
  createChampion('Ezreal', 'Ezreal', ['Bot'], 'Hybrid', false),
  createChampion('Jhin', 'Jhin', ['Bot'], 'AD', false),
  createChampion('Kaisa', "Kai'Sa", ['Bot'], 'Hybrid', false),
  createChampion('Kalista', 'Kalista', ['Bot'], 'AD', true),
  createChampion('Lucian', 'Lucian', ['Bot'], 'AD', false),
  createChampion('Smolder', 'Smolder', ['Bot', 'Mid'], 'Hybrid', false),
  createChampion('Varus', 'Varus', ['Bot'], 'Hybrid', true),
  createChampion('Xayah', 'Xayah', ['Bot'], 'AD', false),
  createChampion('Ziggs', 'Ziggs', ['Bot', 'Mid'], 'AP', false),
  createChampion('Alistar', 'Alistar', ['Sup'], 'Tank', true),
  createChampion('Bard', 'Bard', ['Sup'], 'AP', true),
  createChampion('Braum', 'Braum', ['Sup'], 'Tank', false),
  createChampion('Leona', 'Leona', ['Sup'], 'Tank', true),
  createChampion('Nami', 'Nami', ['Sup'], 'AP', false),
  createChampion('Nautilus', 'Nautilus', ['Sup'], 'Tank', true),
  createChampion('Pyke', 'Pyke', ['Sup'], 'AD', true),
  createChampion('Rakan', 'Rakan', ['Sup'], 'Tank', true),
  createChampion('Rell', 'Rell', ['Sup', 'Jg'], 'Tank', true),
  createChampion('Renata', 'Renata Glasc', ['Sup'], 'AP', false),
];

export const CHAMPION_BY_ID: Readonly<Record<string, Champion>> = Object.fromEntries(
  CHAMPIONS.map((champion) => [champion.id, champion])
);

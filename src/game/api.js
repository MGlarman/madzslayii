// src/game/api.js
const monsterCache = {};

export async function getMonsterData(monsterName) {
  if (monsterCache[monsterName]) return monsterCache[monsterName];

  const res = await fetch(`https://www.dnd5eapi.co/api/2014/monsters/${monsterName}`);
  if (!res.ok) throw new Error("Monster not found: " + monsterName);
  const data = await res.json();

  monsterCache[monsterName] = data;
  return data;
}

// Keep IDs stable: they are persisted with player choices and session results.
export const AVATARS = [
  { id: "roude-leiw", name: "Roude Léiw", description: "The red lion of Luxembourg.", source: require("../../assets/avatars/runtime/roude-leiw.png") },
  { id: "melusina", name: "Melusina", description: "The legendary mermaid of the Alzette.", source: require("../../assets/avatars/runtime/melusina.png") },
  { id: "renert", name: "Renert", description: "The clever fox from Michel Rodange’s tale.", source: require("../../assets/avatars/runtime/renert.png") },
  { id: "kropemann", name: "Kropemann", description: "A water spirit from Luxembourg folklore.", source: require("../../assets/avatars/runtime/kropemann.png") },
  { id: "siegfried", name: "Count Siegfried", description: "The count associated with Luxembourg’s beginnings.", source: require("../../assets/avatars/runtime/siegfried.png") },
  { id: "ermesinde", name: "Countess Ermesinde", description: "Granted Luxembourg City its charter in 1244.", source: require("../../assets/avatars/runtime/ermesinde.png") },
  { id: "john-the-blind", name: "Jang de Blannen", description: "Luxembourg’s knight-ruler and king of Bohemia.", source: require("../../assets/avatars/runtime/john-the-blind.png") },
  { id: "henry-vii", name: "Henry VII", description: "An emperor from the House of Luxembourg.", source: require("../../assets/avatars/runtime/henry-vii.png") },
  { id: "charlotte", name: "Grand Duchess Charlotte", description: "A symbol of Luxembourg’s independence.", source: require("../../assets/avatars/runtime/charlotte.png") },
  { id: "dikrecher-iesel", name: "Dikrecher Iesel", description: "The donkey mascot of Diekirch.", source: require("../../assets/avatars/runtime/dikrecher-iesel.png") },
  { id: "maus-ketti", name: "Maus Ketti", description: "The country mouse from Auguste Liesch’s story.", source: require("../../assets/avatars/runtime/maus-ketti.png") },
  { id: "hammelsmarsch", name: "Hämmelsmarsch ram", description: "Inspired by Luxembourg’s musical sheep procession.", source: require("../../assets/avatars/runtime/hammelsmarsch.png") },
  { id: "charles-iv", name: "Charles IV", description: "Raised Luxembourg to a duchy in 1354.", source: require("../../assets/avatars/runtime/charles-iv.png") },
  { id: "sigismund", name: "Sigismund", description: "The last emperor from the House of Luxembourg.", source: require("../../assets/avatars/runtime/sigismund.png") },
  { id: "yolande-of-vianden", name: "Yolande of Vianden", description: "The medieval prioress of Marienthal.", source: require("../../assets/avatars/runtime/yolande-of-vianden.png") },
  { id: "michel-rodange", name: "Michel Rodange", description: "The Luxembourg writer behind Renert.", source: require("../../assets/avatars/runtime/michel-rodange.png") },
  { id: "kleeschen", name: "Kleeschen", description: "Saint Nicholas, Luxembourg’s festive gift-bringer.", source: require("../../assets/avatars/runtime/kleeschen.png") },
  { id: "boxemannchen", name: "Boxemännchen", description: "A cheerful character inspired by brioche pastries.", source: require("../../assets/avatars/runtime/boxemannchen.png") },
];

export const isAvatarId = (id) => AVATARS.some((avatar) => avatar.id === id);
export const getAvatar = (id) => AVATARS.find((avatar) => avatar.id === id) || AVATARS[0];
export const playerAvatarKey = (name) => String(name || "").trim().normalize("NFC");

// A name-based default stays the same after reordering, upgrading or restarting.
// It never depends on a secret role, a player's position, or game randomness.
export const defaultAvatarId = (name) => {
  let hash = 0;
  for (const char of playerAvatarKey(name)) hash = (Math.imul(hash, 31) + char.codePointAt(0)) >>> 0;
  return AVATARS[hash % AVATARS.length].id;
};

export const getPlayerAvatarId = (choices, name) => {
  const key = playerAvatarKey(name);
  const id = choices && Object.prototype.hasOwnProperty.call(choices, key) ? choices[key] : undefined;
  return isAvatarId(id) ? id : defaultAvatarId(name);
};

// Persist defaults too, so expanding the catalogue later cannot change them.
export const withPlayerAvatars = (choices, players = []) => Object.fromEntries([
  ...Object.entries(choices && typeof choices === "object" && !Array.isArray(choices) ? choices : {}),
  ...players.map((name) => [playerAvatarKey(name), getPlayerAvatarId(choices, name)]),
]);


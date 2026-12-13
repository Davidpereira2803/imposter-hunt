import AsyncStorage from "@react-native-async-storage/async-storage";
import { useGameStore } from "../../src/store/gameStore";
import { useSessionStore } from "../../src/store/sessionStore";
import { AVATARS, getPlayerAvatarId, defaultAvatarId } from "../../src/data/avatars";

beforeEach(() => {
  useGameStore.setState({ players: [], playerAvatars: {}, topicKey: "Food" });
  useSessionStore.setState({ _hasHydrated: true, activeSession: null, allTimeScores: {}, sessionHistory: [], recordedMatchIds: [] });
});

test("keeps all 18 IDs unique and provides stable defaults for old or invalid choices", () => {
  expect(new Set(AVATARS.map((avatar) => avatar.id)).size).toBe(18);
  expect(getPlayerAvatarId(undefined, "Alice")).toBe(defaultAvatarId("Alice"));
  expect(getPlayerAvatarId({ Alice: "retired-avatar" }, "Alice")).toBe(defaultAvatarId("Alice"));
  expect(getPlayerAvatarId({}, "constructor")).toBe(defaultAvatarId("constructor"));
});

test("choices follow names through reordering, removal, re-adding and new matches", () => {
  const store = useGameStore.getState();
  store.setPlayers(["Alice", "Bob", "Casey"]);
  expect(store.setPlayerAvatar("Alice", "melusina")).toBe(true);
  expect(store.setPlayerAvatar("Bob", "renert")).toBe(true);
  store.setPlayers(["Bob", "Casey"]);
  store.setPlayers(["Casey", "Alice", "Bob"]);
  store.startMatch();
  store.resetMatch();
  store.startMatch();
  const choices = useGameStore.getState().playerAvatars;
  expect(getPlayerAvatarId(choices, "Alice")).toBe("melusina");
  expect(getPlayerAvatarId(choices, "Bob")).toBe("renert");
});

test("allows duplicate avatars but rejects unknown avatars and missing players", () => {
  const store = useGameStore.getState();
  store.setPlayers(["Alice", "Bob"]);
  expect(store.setPlayerAvatar("Alice", "renert")).toBe(true);
  expect(store.setPlayerAvatar("Bob", "renert")).toBe(true);
  expect(store.setPlayerAvatar("Alice", "unknown")).toBe(false);
  expect(store.setPlayerAvatar("Missing", "melusina")).toBe(false);
  expect(getPlayerAvatarId(useGameStore.getState().playerAvatars, "Alice")).toBe("renert");
});

test("normalises names without changing stored player names or score identities", () => {
  const store = useGameStore.getState();
  store.setPlayers(["Jose\u0301", "__proto__"]);
  store.setPlayerAvatar("José", "charlotte");
  store.setPlayerAvatar("__proto__", "kleeschen");
  expect(getPlayerAvatarId(useGameStore.getState().playerAvatars, " José ")).toBe("charlotte");
  expect(getPlayerAvatarId(useGameStore.getState().playerAvatars, "__proto__")).toBe("kleeschen");
  expect(useGameStore.getState().players[0]).toBe("Jose\u0301");
});

test("hydrates legacy players without avatar data and restores saved choices after restart", async () => {
  await AsyncStorage.setItem("imposter-hunt-storage", JSON.stringify({
    state: { players: ["Alice", "Bob", "Casey"], topicKey: "Food" }, version: 0,
  }));
  await useGameStore.persist.rehydrate();
  expect(useGameStore.getState().players).toEqual(["Alice", "Bob", "Casey"]);
  expect(getPlayerAvatarId(useGameStore.getState().playerAvatars, "Alice")).toBe(defaultAvatarId("Alice"));
  useGameStore.getState().setPlayerAvatar("Alice", "yolande-of-vianden");
  const saved = await AsyncStorage.getItem("imposter-hunt-storage");
  useGameStore.setState({ playerAvatars: {} });
  await AsyncStorage.setItem("imposter-hunt-storage", saved);
  await useGameStore.persist.rehydrate();
  expect(getPlayerAvatarId(useGameStore.getState().playerAvatars, "Alice")).toBe("yolande-of-vianden");
});

test("session snapshots preserve past avatars while later results use new choices", () => {
  useSessionStore.getState().startSession();
  const result = {
    winner: "civilians", players: ["Alice", "Bob", "Casey"],
    roles: ["civilian", "imposter", "civilian"], imposterIndex: 1,
  };
  useSessionStore.getState().recordMatchResult({ ...result, matchId: "first", playerAvatars: { Alice: "melusina" } });
  const finished = useSessionStore.getState().finishSession();
  useSessionStore.getState().startSession();
  useSessionStore.getState().recordMatchResult({ ...result, matchId: "second", playerAvatars: { Alice: "renert" } });
  expect(finished.scores.Alice.avatarId).toBe("melusina");
  expect(finished.matches[0].playerAvatars.Alice).toBe("melusina");
  expect(finished.matches[0].winners[0].avatarId).toBe("melusina");
  expect(useSessionStore.getState().allTimeScores.Alice.avatarId).toBe("renert");
  expect(useSessionStore.getState().allTimeScores.Alice.points).toBe(6);
});

test("clearing saved data clears player choices too", async () => {
  useGameStore.getState().setPlayers(["Alice"]);
  useGameStore.getState().setPlayerAvatar("Alice", "melusina");
  await useGameStore.getState().clearStorage();
  expect(useGameStore.getState().playerAvatars).toEqual({});
});

import { beforeEach, describe, expect, it } from 'vitest';
import { CHAMPIONS } from '@/data/champions';
import { useDraftStore } from '@/store/useDraftStore';
import { DRAFT_ORDER } from '@/types/draft';

const completeGameWithDistinctChampions = (offset = 0) => {
  const store = useDraftStore.getState();
  for (let step = 0; step < DRAFT_ORDER.length; step += 1) {
    const champion = CHAMPIONS[offset + step];
    expect(store.selectChampion(champion.id)).toBe(true);
  }
};

describe('useDraftStore', () => {
  beforeEach(() => {
    useDraftStore.setState({
      format: 'Bo5',
      fearlessMode: 'HARD',
      currentGameIndex: 0,
      games: Array.from({ length: 5 }, () => ({
        blueBans: [null, null, null, null, null],
        redBans: [null, null, null, null, null],
        bluePicks: [null, null, null, null, null],
        redPicks: [null, null, null, null, null],
        stepIndex: 0,
        notes: '',
      })),
      past: [],
      future: [],
    });
  });

  it('follows the exact 20-step LoL tournament draft order', () => {
    expect(DRAFT_ORDER).toHaveLength(20);

    const expectedSequence = [
      'BLUE:BAN:BAN_1:0',
      'RED:BAN:BAN_1:0',
      'BLUE:BAN:BAN_1:1',
      'RED:BAN:BAN_1:1',
      'BLUE:BAN:BAN_1:2',
      'RED:BAN:BAN_1:2',
      'BLUE:PICK:PICK_1:0',
      'RED:PICK:PICK_1:0',
      'RED:PICK:PICK_1:1',
      'BLUE:PICK:PICK_1:1',
      'BLUE:PICK:PICK_1:2',
      'RED:PICK:PICK_1:2',
      'RED:BAN:BAN_2:3',
      'BLUE:BAN:BAN_2:3',
      'RED:BAN:BAN_2:4',
      'BLUE:BAN:BAN_2:4',
      'RED:PICK:PICK_2:3',
      'BLUE:PICK:PICK_2:3',
      'BLUE:PICK:PICK_2:4',
      'RED:PICK:PICK_2:4',
    ];

    const actualSequence = DRAFT_ORDER.map(
      (action) => `${action.side}:${action.type}:${action.phase}:${action.slotIndex}`
    );
    expect(actualSequence).toEqual(expectedSequence);

    completeGameWithDistinctChampions(0);
    const game = useDraftStore.getState().games[0];
    expect(game.stepIndex).toBe(20);
    expect(game.blueBans.filter(Boolean)).toHaveLength(5);
    expect(game.redBans.filter(Boolean)).toHaveLength(5);
    expect(game.bluePicks.filter(Boolean)).toHaveLength(5);
    expect(game.redPicks.filter(Boolean)).toHaveLength(5);
    expect(useDraftStore.getState().selectChampion(CHAMPIONS[25].id)).toBe(false);
  });

  it('allows banning previously picked champions in HARD mode while blocking picks for both teams', () => {
    completeGameWithDistinctChampions(0);
    const game1 = useDraftStore.getState().games[0];
    const bluePickG1 = game1.bluePicks[0] as string;
    const redPickG1 = game1.redPicks[0] as string;
    const bluePickG1Second = game1.bluePicks[1] as string;

    useDraftStore.getState().nextGame();
    expect(useDraftStore.getState().currentGameIndex).toBe(1);

    expect(useDraftStore.getState().selectChampion(bluePickG1)).toBe(true);
    expect(useDraftStore.getState().selectChampion(redPickG1)).toBe(true);

    const freshBans = [CHAMPIONS[21].id, CHAMPIONS[22].id, CHAMPIONS[23].id, CHAMPIONS[24].id];
    for (const id of freshBans) {
      expect(useDraftStore.getState().selectChampion(id)).toBe(true);
    }

    expect(useDraftStore.getState().games[1].stepIndex).toBe(6);
    expect(useDraftStore.getState().selectChampion(bluePickG1Second)).toBe(false);
    expect(useDraftStore.getState().selectChampion(game1.redPicks[1] as string)).toBe(false);

    expect(useDraftStore.getState().selectChampion(CHAMPIONS[25].id)).toBe(true);
    expect(useDraftStore.getState().selectChampion(bluePickG1Second)).toBe(false);
    expect(useDraftStore.getState().selectChampion(game1.redPicks[1] as string)).toBe(false);
  });

  it('locks picks per team in SOFT mode while keeping previously picked champions bannable', () => {
    useDraftStore.getState().setFearlessMode('SOFT');
    completeGameWithDistinctChampions(0);

    const game1 = useDraftStore.getState().games[0];
    const bluePick0 = game1.bluePicks[0] as string;
    const bluePick1 = game1.bluePicks[1] as string;
    const redPick0 = game1.redPicks[0] as string;
    const redPick1 = game1.redPicks[1] as string;

    useDraftStore.getState().nextGame();

    expect(useDraftStore.getState().selectChampion(bluePick0)).toBe(true);
    expect(useDraftStore.getState().selectChampion(redPick0)).toBe(true);

    for (let i = 21; i < 25; i += 1) {
      expect(useDraftStore.getState().selectChampion(CHAMPIONS[i].id)).toBe(true);
    }

    expect(useDraftStore.getState().selectChampion(bluePick1)).toBe(false);
    expect(useDraftStore.getState().selectChampion(redPick1)).toBe(true);

    expect(useDraftStore.getState().selectChampion(game1.redPicks[2] as string)).toBe(false);
    expect(useDraftStore.getState().selectChampion(bluePick1)).toBe(true);
  });

  it('enforces Bo3 and Bo5 format boundaries and clamps currentGameIndex', () => {
    useDraftStore.getState().setGameIndex(4);
    expect(useDraftStore.getState().currentGameIndex).toBe(4);

    useDraftStore.getState().setFormat('Bo3');
    expect(useDraftStore.getState().games).toHaveLength(3);
    expect(useDraftStore.getState().currentGameIndex).toBe(2);

    useDraftStore.getState().nextGame();
    expect(useDraftStore.getState().currentGameIndex).toBe(2);

    useDraftStore.getState().setGameIndex(3);
    expect(useDraftStore.getState().currentGameIndex).toBe(2);

    useDraftStore.getState().setFormat('Bo5');
    expect(useDraftStore.getState().games).toHaveLength(5);
    useDraftStore.getState().nextGame();
    expect(useDraftStore.getState().currentGameIndex).toBe(3);
  });

  it('handles undo and redo transitions and clears redo history on new selection', () => {
    const first = CHAMPIONS[0].id;
    const second = CHAMPIONS[1].id;
    const branch = CHAMPIONS[2].id;

    expect(useDraftStore.getState().selectChampion(first)).toBe(true);
    expect(useDraftStore.getState().selectChampion(second)).toBe(true);
    expect(useDraftStore.getState().games[0].stepIndex).toBe(2);

    useDraftStore.getState().undo();
    expect(useDraftStore.getState().games[0].stepIndex).toBe(1);
    expect(useDraftStore.getState().games[0].redBans[0]).toBeNull();
    expect(useDraftStore.getState().future).toHaveLength(1);

    useDraftStore.getState().redo();
    expect(useDraftStore.getState().games[0].stepIndex).toBe(2);
    expect(useDraftStore.getState().games[0].redBans[0]).toBe(second);

    useDraftStore.getState().undo();
    expect(useDraftStore.getState().selectChampion(branch)).toBe(true);
    expect(useDraftStore.getState().games[0].redBans[0]).toBe(branch);
    expect(useDraftStore.getState().future).toHaveLength(0);
  });

  it('validates importSeriesJson against oversized, malformed, unknown, duplicate, and step-mismatched payloads', () => {
    useDraftStore.getState().loadDemoBo5Series();
    const validJson = useDraftStore.getState().exportSeriesJson();
    const baseline = useDraftStore.getState().games[0].bluePicks[0];

    const oversized = JSON.stringify({ padding: 'a'.repeat(101 * 1024) });
    expect(useDraftStore.getState().importSeriesJson(oversized).ok).toBe(false);

    expect(useDraftStore.getState().importSeriesJson('{not valid json').ok).toBe(false);

    const unknownChamp = JSON.parse(validJson);
    unknownChamp.games[0].blueBans[0] = 'NotARealChampion';
    expect(useDraftStore.getState().importSeriesJson(JSON.stringify(unknownChamp)).ok).toBe(false);

    const duplicateChamp = JSON.parse(validJson);
    duplicateChamp.games[0].redBans[0] = duplicateChamp.games[0].blueBans[0];
    expect(useDraftStore.getState().importSeriesJson(JSON.stringify(duplicateChamp)).ok).toBe(false);

    const populatedBeyondStep = JSON.parse(validJson);
    populatedBeyondStep.games[3].blueBans[0] = 'Aatrox';
    populatedBeyondStep.games[3].stepIndex = 0;
    const beyondResult = useDraftStore.getState().importSeriesJson(
      JSON.stringify(populatedBeyondStep)
    );
    expect(beyondResult.ok).toBe(false);

    const emptyBeforeStep = JSON.parse(validJson);
    emptyBeforeStep.games[3].blueBans[0] = null;
    emptyBeforeStep.games[3].stepIndex = 1;
    const emptyResult = useDraftStore.getState().importSeriesJson(
      JSON.stringify(emptyBeforeStep)
    );
    expect(emptyResult.ok).toBe(false);

    expect(useDraftStore.getState().games[0].bluePicks[0]).toBe(baseline);

    const extraKeysPayload = JSON.parse(validJson);
    extraKeysPayload.unexpectedRoot = 'strip-me';
    extraKeysPayload.games[3].notes = 'x'.repeat(2500);
    const okResult = useDraftStore.getState().importSeriesJson(JSON.stringify(extraKeysPayload));
    expect(okResult.ok).toBe(true);
    expect(useDraftStore.getState().games[3].notes).toHaveLength(2000);
    expect('unexpectedRoot' in useDraftStore.getState()).toBe(false);
  });

  it('enforces BAN_2 ban availability and PICK_2 Fearless pick locks in HARD and SOFT modes', () => {
    completeGameWithDistinctChampions(0);
    const game1 = useDraftStore.getState().games[0];
    const g1BanOnly = game1.blueBans[0] as string;
    const g1BluePick3 = game1.bluePicks[3] as string;
    const g1BluePick4 = game1.bluePicks[4] as string;
    const g1RedPick3 = game1.redPicks[3] as string;
    const g1RedPick4 = game1.redPicks[4] as string;

    useDraftStore.getState().nextGame();

    for (let i = 20; i < 32; i += 1) {
      expect(useDraftStore.getState().selectChampion(CHAMPIONS[i].id)).toBe(true);
    }
    expect(useDraftStore.getState().games[1].stepIndex).toBe(12);

    expect(useDraftStore.getState().selectChampion(g1BluePick3)).toBe(true);
    expect(useDraftStore.getState().selectChampion(g1RedPick3)).toBe(true);
    expect(useDraftStore.getState().selectChampion(CHAMPIONS[32].id)).toBe(true);
    expect(useDraftStore.getState().selectChampion(CHAMPIONS[33].id)).toBe(true);
    expect(useDraftStore.getState().games[1].stepIndex).toBe(16);

    expect(useDraftStore.getState().selectChampion(g1BluePick4)).toBe(false);
    expect(useDraftStore.getState().selectChampion(g1RedPick4)).toBe(false);
    expect(useDraftStore.getState().selectChampion(g1BanOnly)).toBe(true);

    useDraftStore.getState().setFearlessMode('SOFT');
    expect(useDraftStore.getState().selectChampion(g1BluePick4)).toBe(false);
    expect(useDraftStore.getState().selectChampion(g1RedPick4)).toBe(true);
  });

  it('restores Bo5 games, format, mode, and game index cleanly across undo and redo', () => {
    useDraftStore.getState().setGameIndex(4);
    expect(useDraftStore.getState().selectChampion(CHAMPIONS[0].id)).toBe(true);
    expect(useDraftStore.getState().games[4].blueBans[0]).toBe(CHAMPIONS[0].id);

    useDraftStore.getState().setFormat('Bo3');
    expect(useDraftStore.getState().format).toBe('Bo3');
    expect(useDraftStore.getState().games).toHaveLength(3);
    expect(useDraftStore.getState().currentGameIndex).toBe(2);

    useDraftStore.getState().undo();
    expect(useDraftStore.getState().format).toBe('Bo5');
    expect(useDraftStore.getState().games).toHaveLength(5);
    expect(useDraftStore.getState().currentGameIndex).toBe(4);
    expect(useDraftStore.getState().games[4].blueBans[0]).toBe(CHAMPIONS[0].id);

    useDraftStore.getState().redo();
    expect(useDraftStore.getState().format).toBe('Bo3');
    expect(useDraftStore.getState().games).toHaveLength(3);
    expect(useDraftStore.getState().currentGameIndex).toBe(2);

    useDraftStore.getState().setFearlessMode('SOFT');
    expect(useDraftStore.getState().fearlessMode).toBe('SOFT');
    useDraftStore.getState().undo();
    expect(useDraftStore.getState().fearlessMode).toBe('HARD');
    useDraftStore.getState().redo();
    expect(useDraftStore.getState().fearlessMode).toBe('SOFT');
  });

  it('enforces exact 100 KB UTF-8 byte boundary and rejects cross-slot duplicates and prototype keys', () => {
    const baseJson = useDraftStore.getState().exportSeriesJson();
    const limit = 100 * 1024;
    const baseBytes = new TextEncoder().encode(baseJson).length;

    const exactPayload = `${baseJson}${' '.repeat(limit - baseBytes)}`;
    expect(new TextEncoder().encode(exactPayload).length).toBe(limit);
    expect(useDraftStore.getState().importSeriesJson(exactPayload).ok).toBe(true);

    const overByOneByte = `${exactPayload} `;
    expect(new TextEncoder().encode(overByOneByte).length).toBe(limit + 1);
    expect(useDraftStore.getState().importSeriesJson(overByOneByte).ok).toBe(false);

    const multiByteChar = '\u3042';
    const multiByteNotes = multiByteChar.repeat(35000);
    const multiByteObj = JSON.parse(baseJson);
    multiByteObj.games[0].notes = multiByteNotes;
    const multiBytePayload = JSON.stringify(multiByteObj);
    expect(multiBytePayload.length).toBeLessThan(limit);
    expect(new TextEncoder().encode(multiBytePayload).length).toBeGreaterThan(limit);
    expect(useDraftStore.getState().importSeriesJson(multiBytePayload).ok).toBe(false);

    useDraftStore.getState().loadDemoBo5Series();
    const demoJson = useDraftStore.getState().exportSeriesJson();

    const banPickDuplicate = JSON.parse(demoJson);
    banPickDuplicate.games[0].bluePicks[0] = banPickDuplicate.games[0].blueBans[0];
    expect(useDraftStore.getState().importSeriesJson(JSON.stringify(banPickDuplicate)).ok).toBe(
      false
    );

    const protoKeyPayload = JSON.parse(demoJson);
    protoKeyPayload.games[0].blueBans[0] = 'toString';
    expect(useDraftStore.getState().importSeriesJson(JSON.stringify(protoKeyPayload)).ok).toBe(
      false
    );
    expect(useDraftStore.getState().selectChampion('__proto__')).toBe(false);
    expect(useDraftStore.getState().selectChampion('constructor')).toBe(false);
  });
});

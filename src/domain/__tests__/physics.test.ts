import { describe, expect, it } from 'vitest';
import { solveCircuit, solveEclipse, solveLever } from '../physics';

describe('solveCircuit — Ohm law series & parallel invariants', () => {
  it('computes parallel 6V copper circuit with both bulbs intact (I=2A, P1=P2=6W)', () => {
    const res = solveCircuit({
      mode: 'parallel',
      voltage: 6,
      switchOn: true,
      b1Ok: true,
      b2Ok: true,
      matKey: 'copper',
    });
    expect(res.iTotal).toBeCloseTo(2, 5);
    expect(res.p1).toBeCloseTo(6, 5);
    expect(res.p2).toBeCloseTo(6, 5);
  });

  it('keeps B2 unchanged at 6W when B1 blows in parallel circuit (I=1A)', () => {
    const res = solveCircuit({
      mode: 'parallel',
      voltage: 6,
      switchOn: true,
      b1Ok: false,
      b2Ok: true,
      matKey: 'copper',
    });
    expect(res.iTotal).toBeCloseTo(1, 5);
    expect(res.p1).toBe(0);
    expect(res.p2).toBeCloseTo(6, 5);
  });

  it('computes series 6V copper circuit with both bulbs intact (I=0.5A, P1=P2=1.5W)', () => {
    const res = solveCircuit({
      mode: 'series',
      voltage: 6,
      switchOn: true,
      b1Ok: true,
      b2Ok: true,
      matKey: 'copper',
    });
    expect(res.iTotal).toBeCloseTo(0.5, 5);
    expect(res.p1).toBeCloseTo(1.5, 5);
    expect(res.p2).toBeCloseTo(1.5, 5);
  });

  it('turns off both bulbs when one blows in series circuit', () => {
    const res = solveCircuit({
      mode: 'series',
      voltage: 6,
      switchOn: true,
      b1Ok: false,
      b2Ok: true,
      matKey: 'copper',
    });
    expect(res.iTotal).toBe(0);
    expect(res.p1).toBe(0);
    expect(res.p2).toBe(0);
  });

  it('blocks current for insulators or open switch', () => {
    expect(
      solveCircuit({ mode: 'parallel', voltage: 6, switchOn: true, b1Ok: true, b2Ok: true, matKey: 'plastic' }).iTotal
    ).toBe(0);
    expect(
      solveCircuit({ mode: 'parallel', voltage: 6, switchOn: true, b1Ok: true, b2Ok: true, matKey: 'wood' }).iTotal
    ).toBe(0);
    expect(
      solveCircuit({ mode: 'parallel', voltage: 6, switchOn: false, b1Ok: true, b2Ok: true, matKey: 'copper' }).iTotal
    ).toBe(0);
  });
});

describe('solveLever — Archimedes torque balance', () => {
  it('balances 6kg @ 2m against 3kg @ 4m with 0° tilt', () => {
    const res = solveLever({ m1: 6, d1: 2, m2: 3, d2: 4 });
    expect(res.torqueLeft).toBe(120);
    expect(res.torqueRight).toBe(120);
    expect(res.balanced).toBe(true);
    expect(res.tiltDeg).toBe(0);
  });
});

describe('solveEclipse — orbital alignment', () => {
  it('detects solar eclipse at 180°, lunar eclipse at 0°, none at 90°', () => {
    expect(solveEclipse(180).eclipseType).toBe('solar');
    expect(solveEclipse(0).eclipseType).toBe('lunar');
    expect(solveEclipse(360).eclipseType).toBe('lunar');
    expect(solveEclipse(90).eclipseType).toBe('none');
  });
});

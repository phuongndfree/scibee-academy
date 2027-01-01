import { describe, expect, it } from 'vitest';
import { simulate } from '../courses/circuit';
import { simulatePhotosynthesis } from '../courses/photosynthesis';
import { simulateSeparation } from '../courses/separation';
import { simulateWaterCycle } from '../courses/waterCycle';
import { solveLever } from '../physics';
import { buildReport, shuffle } from '../courses/report';
import { splitByTerms } from '../courses/terms';
import { findCleanroomViolations } from '../exams/catalog';
import { simulateReflection, simulateRefraction, simulateShadow } from '../courses/optics';
import { simulateCardioResp } from '../courses/humanBody';
import type { CourseContent } from '../courses/types';
import phyOpticsCourse from '../../data/courses/phy_optics_g45.json';
import bioHumanBodyCourse from '../../data/courses/bio_human_body_g45.json';
import sampleCourse from '../../data/course_circuit_sample.json';
import bioPhotosynthesisCourse from '../../data/courses/bio_photosynthesis_g45.json';
import phyLeverCourse from '../../data/courses/phy_lever_g45.json';
import spaEclipseCourse from '../../data/courses/spa_eclipse_g45.json';
import cheMixturesCourse from '../../data/courses/che_mixtures_g45.json';
import earWaterCycleCourse from '../../data/courses/ear_water_cycle_g45.json';

describe('Course circuit physics simulator', () => {
  it('simulates simple circuit (6V / 10Ω = 0.6A, 3.6W)', () => {
    const s = simulate('simple', true, [{ installed: true, bypassed: false }]);
    expect(s.status).toBe('normal');
    expect(s.current).toBe(0.6);
    expect(s.bulbs[0].power).toBe(3.6);
  });

  it('simulates series circuit with 2 bulbs (0.3A, 0.9W each)', () => {
    const s = simulate('series', true, [
      { installed: true, bypassed: false },
      { installed: true, bypassed: false },
    ]);
    expect(s.status).toBe('normal');
    expect(s.current).toBe(0.3);
    expect(s.bulbs[0].power).toBe(0.9);
    expect(s.bulbs[1].power).toBe(0.9);
  });

  it('keeps bulb 2 at 3.6W when bulb 1 is removed in parallel', () => {
    const s = simulate('parallel', true, [
      { installed: false, bypassed: false },
      { installed: true, bypassed: false },
    ]);
    expect(s.status).toBe('normal');
    expect(s.bulbs[0].power).toBe(0);
    expect(s.bulbs[1].power).toBe(3.6);
  });

  it('detects short circuit when a parallel bulb is bypassed', () => {
    const s = simulate('parallel', true, [
      { installed: true, bypassed: true },
      { installed: true, bypassed: false },
    ]);
    expect(s.status).toBe('short');
    expect(s.current).toBeNull();
  });

  it('opens circuit when switch is open', () => {
    const s = simulate('simple', false, [{ installed: true, bypassed: false }]);
    expect(s.status).toBe('open');
    expect(s.current).toBe(0);
  });
});

describe('Course report, shuffle & term highlighting', () => {
  const course = sampleCourse as unknown as CourseContent;

  it('validates sample circuit course has both stages and exactly 1 correct answer per question', () => {
    expect(course.questions.some((q) => q.stage === 'diagnostic')).toBe(true);
    expect(course.questions.some((q) => q.stage === 'practice')).toBe(true);
    for (const q of course.questions) {
      const correctCount = q.options.filter((o) => o.is_correct).length;
      expect(correctCount, `Question ${q.question_id}`).toBe(1);
    }
  });

  it('shuffles deterministically for the same seed', () => {
    const items = ['A', 'B', 'C', 'D'];
    expect(shuffle(items, 'seed-42')).toEqual(shuffle(items, 'seed-42'));
  });

  it('matches longer phrase "short circuit" before "circuit"', () => {
    const parts = splitByTerms('A short circuit breaks the circuit.', course.terms);
    const matched = parts.filter((p) => p.term).map((p) => p.text.toLowerCase());
    expect(matched[0]).toBe('short circuit');
    expect(matched[1]).toBe('circuit');
  });

  it('groups misconceptions sorted by count desc', () => {
    const answers: Record<string, string> = {};
    for (const q of course.questions) {
      const wrong = q.options.find((o) => !o.is_correct);
      if (wrong) answers[q.question_id] = wrong.id;
    }
    const report = buildReport(course, answers);
    expect(report.answered).toBe(course.questions.length);
    expect(report.correct).toBe(0);
    if (report.groups.length >= 2) {
      expect(report.groups[0].count).toBeGreaterThanOrEqual(report.groups[1].count);
    }
  });
});

describe('Photosynthesis course & limiting-factor lab simulator', () => {
  const bioCourse = bioPhotosynthesisCourse as unknown as CourseContent;

  it('returns zero O2 and dark status when sunlight <= 5%', () => {
    const s = simulatePhotosynthesis({ sunlightPct: 0, co2Pct: 80, stomataOpen: true, watered: true });
    expect(s.status).toBe('dark');
    expect(s.o2Rate).toBe(0);
    expect(s.glucoseRate).toBe(0);
  });

  it('wilts when soil is dry and drops O2 sharply', () => {
    const s = simulatePhotosynthesis({ sunlightPct: 90, co2Pct: 80, stomataOpen: true, watered: false });
    expect(s.status).toBe('wilted');
    expect(s.o2Rate).toBeLessThanOrEqual(15);
  });

  it('blocks gas exchange when stomata are closed', () => {
    const s = simulatePhotosynthesis({ sunlightPct: 90, co2Pct: 80, stomataOpen: false, watered: true });
    expect(s.status).toBe('stomata_closed');
    expect(s.o2Rate).toBeLessThanOrEqual(10);
  });

  it('reaches optimal rate with light, CO2, open stomata, and water', () => {
    const s = simulatePhotosynthesis({ sunlightPct: 85, co2Pct: 80, stomataOpen: true, watered: true });
    expect(s.status).toBe('optimal');
    expect(s.o2Rate).toBeGreaterThan(70);
  });

  it('validates bio_photosynthesis_g45.json integrity & clean-room guard', () => {
    expect(bioCourse.lab).toBe('photosynthesis');
    expect(bioCourse.questions.some((q) => q.stage === 'diagnostic')).toBe(true);
    expect(bioCourse.questions.some((q) => q.stage === 'practice')).toBe(true);
    for (const q of bioCourse.questions) {
      expect(q.options.filter((o) => o.is_correct).length, `Question ${q.question_id}`).toBe(1);
    }
    expect(findCleanroomViolations(bioCourse)).toEqual([]);
  });
});

describe('Lever course & torque balance integrity (F-11-B1)', () => {
  const leverCourse = phyLeverCourse as unknown as CourseContent;

  it('computes balanced torque for 20kg x 2m vs 40kg x 1m', () => {
    const r = solveLever({ m1: 20, d1: 2, m2: 40, d2: 1 });
    expect(r.balanced).toBe(true);
    expect(r.torqueLeft).toBe(400);
    expect(r.torqueRight).toBe(400);
  });

  it('validates phy_lever_g45.json integrity & clean-room guard', () => {
    expect(leverCourse.lab).toBe('lever');
    expect(leverCourse.questions.some((q) => q.stage === 'diagnostic')).toBe(true);
    expect(leverCourse.questions.some((q) => q.stage === 'practice')).toBe(true);
    for (const q of leverCourse.questions) {
      expect(q.options.filter((o) => o.is_correct).length, `Question ${q.question_id}`).toBe(1);
    }
    expect(findCleanroomViolations(leverCourse)).toEqual([]);
  });
});

describe('Sponsor Blitz Courses #4-#6 & Chemistry/Earth Simulators', () => {
  it('simulates separation winning pairs and realistic failures', () => {
    expect(simulateSeparation('sand_water', 'filtration').success).toBe(true);
    expect(simulateSeparation('salt_water', 'evaporation').success).toBe(true);
    expect(simulateSeparation('iron_sand', 'magnet').success).toBe(true);
    expect(simulateSeparation('oil_water', 'decanting').success).toBe(true);
    expect(simulateSeparation('salt_water', 'filtration').success).toBe(false);
    expect(simulateSeparation('iron_sand', 'filtration').success).toBe(false);
  });

  it('simulates water cycle drought, balanced, and flood risk states', () => {
    expect(simulateWaterCycle({ solarHeatC: 10, altitudeCoolPct: 20, forestCoverPct: 50 }).status).toBe('drought');
    expect(simulateWaterCycle({ solarHeatC: 28, altitudeCoolPct: 70, forestCoverPct: 75 }).status).toBe('balanced');
    expect(simulateWaterCycle({ solarHeatC: 42, altitudeCoolPct: 95, forestCoverPct: 5 }).status).toBe('flood_risk');
  });

  it('validates spa_eclipse_g45, che_mixtures_g45, ear_water_cycle_g45 integrity & clean-room', () => {
    const courses = [
      { data: spaEclipseCourse as unknown as CourseContent, lab: 'eclipse' },
      { data: cheMixturesCourse as unknown as CourseContent, lab: 'separation' },
      { data: earWaterCycleCourse as unknown as CourseContent, lab: 'water_cycle' },
    ];
    for (const { data, lab } of courses) {
      expect(data.lab).toBe(lab);
      expect(data.questions.some((q) => q.stage === 'diagnostic')).toBe(true);
      expect(data.questions.some((q) => q.stage === 'practice')).toBe(true);
      for (const q of data.questions) {
        expect(q.options.filter((o) => o.is_correct).length, `Question ${q.question_id}`).toBe(1);
      }
      expect(findCleanroomViolations(data)).toEqual([]);
    }
  });
});

describe('8-Lab Expansion: Optics & Human Body Simulators + Courses #7-#8', () => {
  it('reflects light with angle of incidence equal to angle of reflection', () => {
    const r = simulateReflection(35);
    expect(r.reflectedDeg).toBe(35);
    expect(r.totalAngleDeg).toBe(70);
  });

  it('refracts air -> water: bends toward normal (< incident)', () => {
    const r = simulateRefraction(40, 'air', 'water');
    expect(r.totalInternalReflection).toBe(false);
    expect(r.refractedDeg).toBeDefined();
    expect(r.refractedDeg as number).toBeLessThan(40);
  });

  it('refracts water -> air: bends away from normal (> incident)', () => {
    const r = simulateRefraction(30, 'water', 'air');
    expect(r.totalInternalReflection).toBe(false);
    expect(r.refractedDeg).toBeDefined();
    expect(r.refractedDeg as number).toBeGreaterThan(30);
  });

  it('total internal reflection for glass -> air at 60°', () => {
    const r = simulateRefraction(60, 'glass', 'air');
    expect(r.totalInternalReflection).toBe(true);
    expect(r.refractedDeg).toBeNull();
  });

  it('projects shadows by similar triangles (closer object = taller shadow)', () => {
    const s = simulateShadow(20, 60, 10);
    expect(s.magnification).toBe(3);
    expect(s.shadowHeightCm).toBe(30);
    expect(simulateShadow(15, 60, 10).shadowHeightCm).toBeGreaterThan(
      simulateShadow(30, 60, 10).shadowHeightCm
    );
  });

  it('cardio-respiratory response increases monotonically rest < walk < run < sprint', () => {
    const levels = (['rest', 'walk', 'run', 'sprint'] as const).map((a) => simulateCardioResp(a));
    for (let i = 1; i < levels.length; i++) {
      expect(levels[i].heartRateBpm).toBeGreaterThan(levels[i - 1].heartRateBpm);
      expect(levels[i].breathsPerMin).toBeGreaterThan(levels[i - 1].breathsPerMin);
      expect(levels[i].bloodFlowLpm).toBeGreaterThan(levels[i - 1].bloodFlowLpm);
    }
  });

  it('validates phy_optics_g45 & bio_human_body_g45 integrity & clean-room', () => {
    const courses = [
      { data: phyOpticsCourse as unknown as CourseContent, lab: 'optics' },
      { data: bioHumanBodyCourse as unknown as CourseContent, lab: 'human_body' },
    ];
    for (const { data, lab } of courses) {
      expect(data.lab).toBe(lab);
      expect(data.questions.some((q) => q.stage === 'diagnostic')).toBe(true);
      expect(data.questions.some((q) => q.stage === 'practice')).toBe(true);
      for (const q of data.questions) {
        expect(q.options.filter((o) => o.is_correct).length, `Question ${q.question_id}`).toBe(1);
      }
      expect(findCleanroomViolations(data)).toEqual([]);
    }
  });
});

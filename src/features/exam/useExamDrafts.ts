import { useEffect, useState } from 'react';
import type { ExamMode, GlossaryEntry, Question, ScoringMode, StrandKey } from '../../types';
import { onFamilyAuthChange } from '../../lib/accountService';
import {
  getExamDraft,
  getExamSetDraft,
  saveExamDraft,
  saveExamSetDraft,
  type ExamDraft,
  type ExamSetDraft,
} from '../../lib/storage';
import { fetchExamSetContent, type ExamSetSummary } from '../../lib/examSetsService';
import { resolveScoringModeForCertification } from '../../domain/scoring';

export interface ActiveExamSetState {
  meta: Pick<ExamSetSummary, 'id' | 'name' | 'certificationId' | 'certification' | 'durationMinutes'>;
  questions: Question[];
  exactScoring: boolean;
}

interface UseExamDraftsOptions {
  stage: 'setup' | 'countdown' | 'running' | 'result';
  activeExamSet: ActiveExamSetState | null;
  examMode: ExamMode;
  scoringMode: ScoringMode;
  strandFilter: StrandKey;
  questions: Question[];
  answers: Record<string, 'A' | 'B' | 'C' | 'D'>;
  flagged: Record<string, boolean>;
  timeLeft: number;
  onMergeGlossary?: (extra: Record<string, GlossaryEntry>) => void;
}

export function useExamDrafts({
  stage,
  activeExamSet,
  examMode,
  scoringMode,
  strandFilter,
  questions,
  answers,
  flagged,
  timeLeft,
  onMergeGlossary,
}: UseExamDraftsOptions) {
  const [hasDraft, setHasDraft] = useState(() => Boolean(getExamDraft()));
  const [examSetDraft, setExamSetDraft] = useState<ExamSetDraft | null>(() => getExamSetDraft());
  const [resumingSet, setResumingSet] = useState(false);
  const [resumeError, setResumeError] = useState('');

  useEffect(() => {
    return onFamilyAuthChange(() => {
      setHasDraft(Boolean(getExamDraft()));
      setExamSetDraft(getExamSetDraft());
      setResumeError('');
    });
  }, []);

  useEffect(() => {
    if (stage !== 'running') return;
    if (activeExamSet) {
      saveExamSetDraft({
        examSetId: activeExamSet.meta.id,
        examSetName: activeExamSet.meta.name,
        certificationId: activeExamSet.meta.certificationId,
        certification: activeExamSet.meta.certification,
        durationMinutes: activeExamSet.meta.durationMinutes,
        scoringMode,
        exactScoring: activeExamSet.exactScoring,
        answers,
        flagged,
        timeLeft,
        updatedAt: Date.now(),
      });
      return;
    }
    saveExamDraft({
      examMode,
      scoringMode,
      strandFilter,
      questionIds: questions.map((q) => q.id),
      answers,
      flagged,
      timeLeft,
      updatedAt: Date.now(),
    });
  }, [stage, activeExamSet, examMode, scoringMode, strandFilter, questions, answers, flagged, timeLeft]);

  function clearFreeDraft() {
    saveExamDraft(null);
    setHasDraft(false);
  }

  function clearExamSetDraft() {
    saveExamSetDraft(null);
    setExamSetDraft(null);
    setResumeError('');
  }

  function loadFreeDraft(): ExamDraft | null {
    return getExamDraft();
  }

  async function resumeExamSet(): Promise<{
    activeSet: ActiveExamSetState;
    scoringMode: ScoringMode;
    answers: Record<string, 'A' | 'B' | 'C' | 'D'>;
    flagged: Record<string, boolean>;
    timeLeft: number;
  } | null> {
    if (!examSetDraft) return null;
    setResumingSet(true);
    setResumeError('');
    const res = await fetchExamSetContent(examSetDraft.examSetId);
    setResumingSet(false);
    if (!res.data) {
      setResumeError(res.error ?? 'Không tải lại được bộ đề (có thể đã hết quyền truy cập hoặc mất mạng).');
      return null;
    }
    if (onMergeGlossary && Object.keys(res.data.glossary).length > 0) {
      onMergeGlossary(res.data.glossary);
    }
    const resolved = resolveScoringModeForCertification(examSetDraft.certificationId);
    return {
      activeSet: {
        meta: {
          id: examSetDraft.examSetId,
          name: examSetDraft.examSetName,
          certificationId: examSetDraft.certificationId,
          certification: examSetDraft.certification,
          durationMinutes: examSetDraft.durationMinutes,
        },
        questions: res.data.questions,
        exactScoring: resolved.exact,
      },
      scoringMode: resolved.mode,
      answers: examSetDraft.answers || {},
      flagged: examSetDraft.flagged || {},
      timeLeft: examSetDraft.timeLeft || (examSetDraft.durationMinutes ?? 60) * 60,
    };
  }

  return {
    hasDraft,
    examSetDraft,
    resumingSet,
    resumeError,
    clearFreeDraft,
    clearExamSetDraft,
    loadFreeDraft,
    resumeExamSet,
  };
}

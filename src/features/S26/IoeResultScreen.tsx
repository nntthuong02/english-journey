import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useProfileStore } from '../../app/profileStore';
import { IoeTrophySvg } from '../../assets/placeholder';
import { player } from '../../audio';
import { Button, Chart, Mascot, type AudioButtonState, type ChartDatum } from '../../components';
import { ioeResultsRepo } from '../../db';
import type { IoeExamScoreReport } from '../../ioe';
import {
  formatCountdown,
  getSkillDisplayVi,
  IOE_TYPE_LIST,
  loadLastExamReport,
} from '../shared/ioeHelpers';
import { LessonHeader } from '../shared/LessonHeader';
import { playGuideVi } from '../shared/storyHelpers';
import styles from './IoeResultScreen.module.css';

type ResultViewState = 'good' | 'needs-work';

function buildSampleReport(examId: string, variant: ResultViewState): IoeExamScoreReport {
  const isGood = variant === 'good';
  return {
    examId,
    examLevel: examId.includes('2') ? '2' : examId.includes('3') ? '3' : '1',
    score: isGood ? 17 : 11,
    totalQuestions: 20,
    accuracy: isGood ? 0.85 : 0.55,
    percentage: isGood ? 85 : 55,
    durationSec: isGood ? 522 : 765,
    byType: isGood
      ? {
          Q1: [3, 3],
          Q2: [2, 3],
          Q3: [3, 3],
          Q5: [2, 2],
          Q6: [2, 3],
          Q7: [2, 2],
          Q8: [2, 2],
          Q10: [1, 2],
        }
      : {
          Q1: [2, 3],
          Q2: [1, 3],
          Q3: [2, 3],
          Q5: [1, 2],
          Q6: [1, 3],
          Q7: [1, 2],
          Q8: [2, 2],
          Q10: [1, 2],
        },
    bySkill: {},
    weakestSkills: [
      'listening:spelling',
      'grammar:a_an',
      'reading:comprehension',
      'grammar:word_order',
      'vocab:odd_one_out',
    ],
    wrongItems: [],
  };
}

export function IoeResultScreen() {
  const { id = 'level-1' } = useParams();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const hydrate = useProfileStore((s) => s.hydrate);

  const paramState = (searchParams.get('state') ?? '').toLowerCase();
  const [guideState, setGuideState] = useState<AudioButtonState>('idle');
  const [dbReport, setDbReport] = useState<IoeExamScoreReport | null>(null);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const profile = await hydrate();
      if (cancelled || !profile) return;
      const list = await ioeResultsRepo.listByProfile(profile.id);
      const matched = list.find((r) => r.examId === id) ?? list[0];
      if (!cancelled && matched) {
        const totals = Object.values(matched.byType).reduce(
          (acc, [c, t]) => [acc[0] + c, acc[1] + t],
          [0, 0],
        );
        const totalQ = Math.max(1, totals[1]);
        const acc = matched.score / totalQ;
        const weakTypes = Object.entries(matched.byType)
          .filter(([, [c, t]]) => t > 0 && c < t)
          .sort(([, [cA, tA]], [, [cB, tB]]) => cA / tA - cB / tB)
          .slice(0, 5)
          .map(([t]) => {
            const found = IOE_TYPE_LIST.find((m) => m.type === t);
            return found ? t : t;
          });
        setDbReport({
          examId: matched.examId,
          examLevel: matched.examId.includes('2') ? '2' : matched.examId.includes('3') ? '3' : '1',
          score: matched.score,
          totalQuestions: totalQ,
          accuracy: acc,
          percentage: Math.round(acc * 100),
          durationSec: matched.durationSec,
          byType: matched.byType,
          bySkill: {},
          weakestSkills: weakTypes,
          wrongItems: [],
        });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [hydrate, id]);

  useEffect(() => {
    return () => {
      player.stop();
    };
  }, []);

  const report: IoeExamScoreReport = useMemo(() => {
    if (paramState === 'needs-work' || paramState === 'weak') {
      return buildSampleReport(id, 'needs-work');
    }
    if (paramState === 'good') {
      return buildSampleReport(id, 'good');
    }
    const routeReport = (location.state as { report?: IoeExamScoreReport } | null)?.report;
    if (routeReport) {
      return routeReport;
    }
    return loadLastExamReport(id) ?? dbReport ?? buildSampleReport(id, 'good');
  }, [paramState, id, location.state, dbReport]);

  const chartData: ChartDatum[] = useMemo(() => {
    const typeOrder = IOE_TYPE_LIST.map((item) => item.type);
    const entries = Object.entries(report.byType).sort(
      ([a], [b]) => typeOrder.indexOf(a as (typeof typeOrder)[number]) - typeOrder.indexOf(b as (typeof typeOrder)[number]),
    );
    return entries.map(([qType, [correct, total]]) => {
      const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
      const color = pct >= 80 ? '#27AE60' : pct >= 60 ? '#FFB020' : '#EB5757';
      return {
        label: qType,
        value: pct,
        max: 100,
        color,
      };
    });
  }, [report.byType]);

  const fiveSkills = useMemo(() => {
    const base =
      report.weakestSkills.length > 0
        ? report.weakestSkills
        : ['listening:spelling', 'grammar:a_an', 'reading:comprehension', 'grammar:word_order', 'vocab:odd_one_out'];
    const fallbackPool = [
      'listening:vocab',
      'listening:spelling',
      'reading:spelling',
      'grammar:word_order',
      'grammar:a_an',
      'reading:comprehension',
      'vocab:odd_one_out',
    ];
    const merged = [...base];
    for (const item of fallbackPool) {
      if (merged.length >= 5) break;
      if (!merged.includes(item)) merged.push(item);
    }
    return merged.slice(0, 5).map((skill) => {
      const asType = IOE_TYPE_LIST.find((m) => m.type === skill);
      const info = asType
        ? { label: `${asType.shortVi} (${asType.type})`, practiceType: asType.type }
        : getSkillDisplayVi(skill);
      const stat = report.bySkill[skill];
      const pct = stat && stat[1] > 0 ? Math.round((stat[0] / stat[1]) * 100) : null;
      return { skill, ...info, pct };
    });
  }, [report]);

  const wrongCount = Math.max(
    report.wrongItems.length,
    report.totalQuestions - report.score,
  );
  const isGreatScore = report.percentage >= 75;

  const handleAudioGuide = () => {
    const text = `Bé đạt ${report.score} trên ${report.totalQuestions} câu, tương ứng ${report.percentage} phần trăm. Hãy xem biểu đồ và 5 kỹ năng cần luyện thêm nhé.`;
    playGuideVi('s26_guide', text, guideState, setGuideState);
  };

  return (
    <main className={styles.screen}>
      <div className={styles.container}>
        <LessonHeader
          title="Báo cáo thi thử IOE"
          subtitle={`Đề Cấp ${report.examLevel} · Thời gian làm bài ${formatCountdown(report.durationSec)}`}
          progressValue={report.score}
          progressMax={Math.max(1, report.totalQuestions)}
          progressLabel={`Đạt ${report.score} trên ${report.totalQuestions} câu`}
          audioState={guideState}
          onBack={() => navigate('/ioe?state=unlocked')}
          onAudioGuide={handleAudioGuide}
          backAriaLabel="Quay lại IOE Hub"
        />

        <section className={styles.reportShell} aria-label="Kết quả bài thi thử IOE">
          <div className={styles.summaryBanner}>
            <div className={styles.scoreLeft}>
              <IoeTrophySvg locked={!isGreatScore} className={styles.trophyImg} />
              <div>
                <span className={isGreatScore ? styles.badgeGood : styles.badgeTry}>
                  {isGreatScore ? 'Xuất sắc! Vững vàng kiến thức' : 'Cố gắng rất tốt! Luyện thêm nhé'}
                </span>
                <div className={styles.scoreLine}>
                  <strong className={styles.bigScore}>
                    {report.score}/{report.totalQuestions}
                  </strong>
                  <span className={styles.pctText}>({report.percentage}%)</span>
                </div>
                <p className={styles.summaryMeta}>
                  Thời gian: {formatCountdown(report.durationSec)} · Số câu cần ôn lại: {wrongCount}
                </p>
              </div>
            </div>

            <div className={styles.mascotBox}>
              <Mascot pose={isGreatScore ? 'cheer' : 'hint'} size="sm" />
            </div>
          </div>

          <div className={styles.detailGrid}>
            <div className={styles.chartCard}>
              <Chart
                title="Tỉ lệ đúng theo từng dạng câu (%)"
                data={chartData}
                unit="%"
              />
            </div>

            <section className={styles.skillsCard} aria-labelledby="s26-skills-heading">
              <h2 id="s26-skills-heading" className={styles.skillsTitle}>
                5 kỹ năng cần luyện thêm
              </h2>
              <ol className={styles.skillsList}>
                {fiveSkills.map((item, idx) => (
                  <li key={item.skill} className={styles.skillItem}>
                    <span className={styles.skillRank}>{idx + 1}</span>
                    <div className={styles.skillInfo}>
                      <span className={styles.skillName}>{item.label}</span>
                      <span className={styles.skillHint}>
                        {item.pct !== null ? `Đúng ${item.pct}% trong bài thi` : `Ưu tiên ôn dạng ${item.practiceType}`}
                      </span>
                    </div>
                    <button
                      type="button"
                      className={styles.skillPracticeBtn}
                      onClick={() => navigate(`/ioe/practice?type=${item.practiceType}`)}
                    >
                      Luyện {item.practiceType}
                    </button>
                  </li>
                ))}
              </ol>
            </section>
          </div>

          <div className={styles.bottomActions}>
            <Button
              variant="secondary"
              onClick={() => navigate(paramState ? '/ioe/mistakes?state=has-mistakes' : '/ioe/mistakes')}
            >
              Ôn sổ lỗi ({wrongCount})
            </Button>
            <Button
              variant="primary"
              onClick={() => navigate(`/ioe/practice?type=${fiveSkills[0]?.practiceType ?? 'Q2'}`)}
            >
              Luyện dạng yếu ngay
            </Button>
            <Button
              variant="secondary"
              onClick={() => navigate(`/ioe/exam/${encodeURIComponent(report.examId)}`)}
            >
              Thi lại đề khác
            </Button>
          </div>
        </section>
      </div>
    </main>
  );
}

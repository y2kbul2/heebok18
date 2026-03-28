import { BarChart } from './ChartBox.jsx';
import { sortedEntries, fmtPct } from '../utils.js';

export default function ProgressTab({ agg, filtered, mapped }) {
  const stages = [...new Set(filtered.map(r => String(r[mapped.stage] || '미분류')))].sort();
  const depts = Object.keys(agg.cross).sort();

  return (
    <div>
      <div className="chart-row">
        <div className="chart-box">
          <h3>진행단계별 건수</h3>
          <div style={{ height: 280 }}>
            <BarChart id="chartStageBar" data={agg.byStage} horizontal={false} />
          </div>
        </div>
        <div className="chart-box">
          <h3>현상태별 건수</h3>
          <div style={{ height: 280 }}>
            <BarChart id="chartStatusBar" data={agg.byStatus} horizontal={false} />
          </div>
        </div>
      </div>

      <div className="section">
        <div className="section-title">진행단계별 상세</div>
        <div className="tbl-wrap">
          <table className="summary-tbl">
            <thead>
              <tr><th>진행단계</th><th>건수</th><th>비율</th></tr>
            </thead>
            <tbody>
              {sortedEntries(agg.byStage).map(([k, v]) => (
                <tr key={k}>
                  <td style={{ textAlign: 'left' }}>{k}</td>
                  <td>{v}</td>
                  <td>{fmtPct(agg.total ? v / agg.total * 100 : 0)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="section" style={{ marginTop: 16 }}>
        <div className="section-title">관리부서 × 진행단계 크로스탭</div>
        <div className="tbl-wrap" style={{ overflowX: 'auto' }}>
          <table className="summary-tbl">
            <thead>
              <tr>
                <th>관리부서</th>
                {stages.map(s => <th key={s}>{s}</th>)}
                <th>합계</th>
              </tr>
            </thead>
            <tbody>
              {depts.map(dept => {
                const total = stages.reduce((s, st) => s + (agg.cross[dept][st] || 0), 0);
                return (
                  <tr key={dept}>
                    <td style={{ textAlign: 'left' }}>{dept}</td>
                    {stages.map(st => <td key={st}>{agg.cross[dept][st] || '-'}</td>)}
                    <td><strong>{total}</strong></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

import { BarChart } from './ChartBox.jsx';
import { sortedEntries, fmtPct } from '../utils.js';

export default function DeptTab({ agg }) {
  return (
    <div>
      <div className="chart-row">
        <div className="chart-box chart-full">
          <h3>관리부서별 건수</h3>
          <div style={{ height: Math.max(280, Object.keys(agg.byMgmtDept).length * 22 + 60) }}>
            <BarChart id="chartDeptFullBar" data={agg.byMgmtDept} horizontal={true} />
          </div>
        </div>
      </div>
      <div className="chart-row">
        <div className="chart-box chart-full">
          <h3>계약부서별 건수</h3>
          <div style={{ height: Math.max(280, Object.keys(agg.byContDept).length * 22 + 60) }}>
            <BarChart id="chartContDeptBar" data={agg.byContDept} horizontal={true} />
          </div>
        </div>
      </div>
      <div className="section">
        <div className="section-title">부서별 상세 실적</div>
        <div className="tbl-wrap">
          <table className="summary-tbl">
            <thead>
              <tr><th>관리부서</th><th>건수</th><th>비율</th></tr>
            </thead>
            <tbody>
              {sortedEntries(agg.byMgmtDept).map(([k, v]) => (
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
    </div>
  );
}

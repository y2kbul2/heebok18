import { BarChart } from './ChartBox.jsx';
import { sortedEntries, fmtPct } from '../utils.js';

export default function ServiceTab({ agg }) {
  return (
    <div>
      <div className="chart-row">
        <div className="chart-box">
          <h3>제공서비스별 건수</h3>
          <div style={{ height: 280 }}>
            <BarChart id="chartServiceBar" data={agg.byService} horizontal={true} />
          </div>
        </div>
        <div className="chart-box">
          <h3>서비스구분별 건수</h3>
          <div style={{ height: 280 }}>
            <BarChart id="chartSvcTypeBar" data={agg.bySvcType} horizontal={true} />
          </div>
        </div>
      </div>
      <div className="section">
        <div className="section-title">서비스구분별 상세</div>
        <div className="tbl-wrap">
          <table className="summary-tbl">
            <thead>
              <tr><th>서비스구분</th><th>건수</th><th>비율</th></tr>
            </thead>
            <tbody>
              {sortedEntries(agg.bySvcType).map(([k, v]) => (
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

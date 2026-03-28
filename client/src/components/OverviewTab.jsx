import KpiGrid from './KpiGrid.jsx';
import { PieChart, BarChart } from './ChartBox.jsx';

export default function OverviewTab({ agg }) {
  return (
    <div>
      <KpiGrid agg={agg} />
      <div className="chart-row">
        <div className="chart-box">
          <h3>진행단계별 현황</h3>
          <div style={{ height: 280 }}>
            <PieChart id="chartStagePie" data={agg.byStage} />
          </div>
        </div>
        <div className="chart-box">
          <h3>현상태별 분포</h3>
          <div style={{ height: 280 }}>
            <PieChart id="chartStatusPie" data={agg.byStatus} />
          </div>
        </div>
      </div>
      <div className="chart-row">
        <div className="chart-box">
          <h3>제공서비스별 현황</h3>
          <div style={{ height: 280 }}>
            <PieChart id="chartServicePie" data={agg.byService} />
          </div>
        </div>
        <div className="chart-box">
          <h3>관리부서별 건수 (TOP 10)</h3>
          <div style={{ height: 280 }}>
            <BarChart id="chartDeptBar" data={agg.byMgmtDept} limit={10} horizontal={true} />
          </div>
        </div>
      </div>
    </div>
  );
}

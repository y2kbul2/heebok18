import { LineChart, PieChart } from './ChartBox.jsx';

export default function ContractTab({ agg }) {
  return (
    <div>
      <div className="section">
        <div className="section-title">일자별 계약 추이 (계약서작성일 기준)</div>
        <div className="chart-box chart-full">
          <div style={{ height: 300 }}>
            <LineChart id="chartDailyLine" byDate={agg.byDate} />
          </div>
        </div>
      </div>
      <div className="section">
        <div className="section-title">POS 종류별 현황</div>
        <div className="chart-row">
          <div className="chart-box">
            <h3>POS별 건수</h3>
            <div style={{ height: 280 }}>
              <PieChart id="chartPosPie" data={agg.byPos} />
            </div>
          </div>
          <div className="chart-box">
            <h3>접수조건별 건수</h3>
            <div style={{ height: 280 }}>
              <PieChart id="chartCondPie" data={agg.byCond} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

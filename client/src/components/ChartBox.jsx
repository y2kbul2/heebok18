import { Doughnut, Bar, Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement, Tooltip, Legend,
  CategoryScale, LinearScale, BarElement,
  PointElement, LineElement, Filler,
  Title,
} from 'chart.js';
import { PALETTE, fmtPct, sortedEntries } from '../utils.js';

ChartJS.register(
  ArcElement, Tooltip, Legend,
  CategoryScale, LinearScale, BarElement,
  PointElement, LineElement, Filler,
  Title,
);

export function PieChart({ id, data: obj }) {
  const entries = sortedEntries(obj);
  if (!entries.length) return <div style={{ color: 'var(--text-sub)', fontSize: 12, padding: 20 }}>데이터 없음</div>;
  const total = entries.reduce((s, [, v]) => s + v, 0);
  const data = {
    labels: entries.map(([k]) => k),
    datasets: [{
      data: entries.map(([, v]) => v),
      backgroundColor: PALETTE.slice(0, entries.length),
      borderWidth: 1,
    }],
  };
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'right', labels: { font: { size: 11 }, boxWidth: 12, padding: 8 } },
      tooltip: { callbacks: { label: ctx => `${ctx.label}: ${ctx.raw}건 (${fmtPct(ctx.raw / total * 100)})` } },
    },
  };
  return <Doughnut id={id} data={data} options={options} />;
}

export function BarChart({ id, data: obj, label = '건수', horizontal, limit }) {
  const entries = sortedEntries(obj, limit);
  if (!entries.length) return <div style={{ color: 'var(--text-sub)', fontSize: 12, padding: 20 }}>데이터 없음</div>;
  const isH = horizontal ?? entries.length > 6;
  const data = {
    labels: entries.map(([k]) => k),
    datasets: [{
      label,
      data: entries.map(([, v]) => v),
      backgroundColor: PALETTE.slice(0, entries.length),
      borderRadius: 4,
      maxBarThickness: 36,
    }],
  };
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: isH ? 'y' : 'x',
    plugins: {
      legend: { display: false },
      tooltip: { callbacks: { label: ctx => ctx.raw + '건' } },
    },
    scales: {
      x: { ticks: { font: { size: 10 } } },
      y: { ticks: { font: { size: 10 } } },
    },
  };
  return <Bar id={id} data={data} options={options} />;
}

export function LineChart({ id, byDate }) {
  const dateKeys = Object.keys(byDate).sort();
  if (!dateKeys.length) return <div style={{ color: 'var(--text-sub)', fontSize: 12, padding: 20 }}>데이터 없음</div>;
  const data = {
    labels: dateKeys,
    datasets: [{
      label: '계약건수',
      data: dateKeys.map(k => byDate[k]),
      borderColor: '#1a56db',
      backgroundColor: 'rgba(26,86,219,.1)',
      fill: true,
      tension: .3,
      pointRadius: dateKeys.length > 30 ? 0 : 4,
      borderWidth: 2,
    }],
  };
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: { callbacks: { label: ctx => ctx.raw + '건' } },
    },
    scales: {
      x: { ticks: { maxTicksLimit: 12, font: { size: 10 } } },
      y: { ticks: { font: { size: 10 }, stepSize: 1 } },
    },
  };
  return <Line id={id} data={data} options={options} />;
}

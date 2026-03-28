import { fmt } from '../utils.js';

export default function KpiGrid({ agg }) {
  const cards = [
    { label: '총 건수',      value: agg.total,                        color: 'blue',   sub: '필터 적용 결과' },
    { label: '메뉴요청',     value: agg.byStage['메뉴요청']    || 0,  color: 'orange'  },
    { label: '설치준비완료', value: agg.byStage['설치준비완료'] || 0, color: 'purple'  },
    { label: '설계검수 완료',value: agg.byStage['설계검수 완료']|| 0, color: 'green'   },
    { label: '대기중',       value: agg.byStage['대기중']       || 0, color: ''        },
    { label: '경비(운영중)', value: agg.statusCount['경비'],           color: 'blue'    },
    { label: '예정',         value: agg.statusCount['예정'],           color: ''        },
    { label: '해약',         value: agg.statusCount['해약'],           color: 'red'     },
  ];

  return (
    <div className="kpi-grid">
      {cards.map((c, i) => (
        <div key={i} className={`kpi-card${c.color ? ' ' + c.color : ''}`}>
          <div className="kpi-label">{c.label}</div>
          <div className="kpi-value">{fmt(c.value)}</div>
          {c.sub && <div className="kpi-sub">{c.sub}</div>}
        </div>
      ))}
    </div>
  );
}

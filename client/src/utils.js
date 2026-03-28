export const PALETTE = [
  '#1a56db','#059669','#d97706','#dc2626','#7c3aed',
  '#0891b2','#ea580c','#16a34a','#e11d48','#6366f1',
  '#0d9488','#ca8a04','#be185d','#4f46e5','#0284c7',
  '#65a30d','#c026d3','#0369a1','#b91c1c','#7e22ce',
];

export const FILTER_DEFS = [
  { key: 'stage',       label: '진행단계' },
  { key: 'curStatus',   label: '현상태' },
  { key: 'service',     label: '제공서비스' },
  { key: 'serviceType', label: '서비스구분' },
  { key: 'contDept',    label: '계약부서' },
  { key: 'mgmtDept',    label: '관리부서' },
  { key: 'condition',   label: '접수조건' },
  { key: 'approval',    label: '승인상태' },
];

export const LOOKUP_FIELDS = [
  { key: 'contractNo',   label: '계약번호' },
  { key: 'storeName',    label: '경비상호' },
  { key: 'condition',    label: '계약접수조건' },
  { key: 'approval',     label: '승인상태' },
  { key: 'stage',        label: '진행단계' },
  { key: 'approvalDate', label: '가맹승인일' },
  { key: 'opinion',      label: '진행확인의견' },
  { key: 'curStatus',    label: '현상태' },
  { key: 'quantity',     label: '수량' },
  { key: 'pos',          label: 'POS' },
  { key: 'tid',          label: 'TID' },
  { key: 'accessInfo',   label: '접속정보' },
  { key: 'service',      label: '제공서비스' },
  { key: 'serviceType',  label: '서비스구분' },
  { key: 'contractDate', label: '계약서작성일' },
  { key: 'ceo',          label: '대표자' },
  { key: 'startDate',    label: '경비개시일' },
  { key: 'applyDate',    label: '계약적용일' },
  { key: 'endDate',      label: '중지일자' },
  { key: 'cancelDate',   label: '해약일자' },
  { key: 'contDept',     label: '계약부서' },
  { key: 'contManager',  label: '계약담당' },
  { key: 'mgmtDept',     label: '관리부서' },
  { key: 'mgmtManager',  label: '관리담당' },
  { key: 'stratDept',    label: '지역전략부서' },
  { key: 'stratContMgr', label: '지역전략계약담당' },
  { key: 'stratMgmtMgr', label: '지역전략관리담당' },
];

export function fmt(n) { return (n || 0).toLocaleString('ko-KR'); }
export function fmtPct(n) { return (n || 0).toFixed(1) + '%'; }

export function sortedEntries(obj, limit) {
  let entries = Object.entries(obj)
    .filter(([k, v]) => k && v > 0)
    .sort((a, b) => b[1] - a[1]);
  if (limit && entries.length > limit) {
    const top = entries.slice(0, limit);
    const etc = entries.slice(limit).reduce((s, x) => s + x[1], 0);
    if (etc > 0) top.push(['기타', etc]);
    return top;
  }
  return entries;
}

export function aggregate(filtered, mapped) {
  const agg = {
    total: filtered.length,
    totalQty: 0,
    byStage: {}, byStatus: {}, byService: {}, bySvcType: {},
    byMgmtDept: {}, byContDept: {}, byCond: {}, byPos: {}, byDate: {},
    cross: {},
    statusCount: { '경비': 0, '예정': 0, '해약': 0 },
  };

  for (const r of filtered) {
    agg.totalQty += r._qty || 0;
    const stage   = String(r[mapped.stage]       || '미분류');
    const status  = String(r[mapped.curStatus]   || '미분류');
    const svc     = String(r[mapped.service]     || '미분류');
    const svcType = String(r[mapped.serviceType] || '미분류');
    const mgmt    = String(r[mapped.mgmtDept]    || '미분류');
    const cont    = String(r[mapped.contDept]    || '미분류');
    const cond    = String(r[mapped.condition]   || '미분류');
    const pos     = String(r[mapped.pos]         || '없음');

    agg.byStage[stage]     = (agg.byStage[stage] || 0) + 1;
    agg.byStatus[status]   = (agg.byStatus[status] || 0) + 1;
    agg.byService[svc]     = (agg.byService[svc] || 0) + 1;
    agg.bySvcType[svcType] = (agg.bySvcType[svcType] || 0) + 1;
    agg.byMgmtDept[mgmt]  = (agg.byMgmtDept[mgmt] || 0) + 1;
    agg.byContDept[cont]  = (agg.byContDept[cont] || 0) + 1;
    agg.byCond[cond]      = (agg.byCond[cond] || 0) + 1;
    if (pos && pos !== '없음') agg.byPos[pos] = (agg.byPos[pos] || 0) + 1;

    if (status in agg.statusCount) agg.statusCount[status]++;

    if (r._date) agg.byDate[r._date] = (agg.byDate[r._date] || 0) + 1;

    if (!agg.cross[mgmt]) agg.cross[mgmt] = {};
    agg.cross[mgmt][stage] = (agg.cross[mgmt][stage] || 0) + 1;
  }
  return agg;
}

export function applyFilters({ rows, mapped, filterState, dateFrom, dateTo }) {
  return rows.filter(r => {
    if (dateFrom && r._date && r._date < dateFrom) return false;
    if (dateTo   && r._date && r._date > dateTo)   return false;
    for (const [key, selected] of Object.entries(filterState)) {
      const col = mapped[key];
      if (!col) continue;
      if (selected.size === 0) return false;
      const val = String(r[col] ?? '');
      if (!selected.has(val)) return false;
    }
    return true;
  });
}

export function ts() {
  const d = new Date();
  return `${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}_${String(d.getHours()).padStart(2,'0')}${String(d.getMinutes()).padStart(2,'0')}`;
}

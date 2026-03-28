import { useState, useMemo } from 'react';
import * as XLSX from 'xlsx';
import { aggregate, sortedEntries, ts } from '../utils.js';
import FilterPanel from './FilterPanel.jsx';
import ContractLookup from './ContractLookup.jsx';
import OverviewTab from './OverviewTab.jsx';
import ProgressTab from './ProgressTab.jsx';
import DeptTab from './DeptTab.jsx';
import ServiceTab from './ServiceTab.jsx';
import ContractTab from './ContractTab.jsx';
import DetailTab from './DetailTab.jsx';

const TABS = [
  { id: 'overview',  label: 'Overview' },
  { id: 'progress',  label: '진행현황' },
  { id: 'dept',      label: '부서별현황' },
  { id: 'service',   label: '서비스분석' },
  { id: 'contract',  label: '계약현황' },
  { id: 'detail',    label: '거래상세' },
];

function DownloadIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 14, height: 14, flexShrink: 0 }}>
      <path d="M12 3v12m0 0l-4-4m4 4l4-4"/>
      <path d="M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2"/>
    </svg>
  );
}

/* ─── xlsx 다운로드 헬퍼 ─── */
function cleanVal(v) {
  if (v == null) return '';
  return v;
}

function dataToSheet(dataArr, headers) {
  const rows = dataArr.map(r => {
    const obj = {};
    headers.forEach(h => { obj[h] = cleanVal(r[h]); });
    return obj;
  });
  const ws = XLSX.utils.json_to_sheet(rows, { header: headers });
  // 컬럼 너비 자동
  ws['!cols'] = headers.map(h => {
    let max = h.length;
    for (const row of dataArr) {
      const len = [...String(row[h] ?? '')].reduce((s, c) => s + (c.charCodeAt(0) > 127 ? 2 : 1), 0);
      if (len > max) max = len;
    }
    return { wch: Math.min(max + 2, 40) };
  });
  return ws;
}

function appendSummarySheet(wb, byObj, keyLabel, sheetName, total) {
  const aoa = [[keyLabel, '건수', '비율']];
  sortedEntries(byObj).forEach(([k, v]) => {
    aoa.push([k, v, total ? (v / total * 100).toFixed(1) + '%' : '0%']);
  });
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(aoa), sheetName);
}

export default function Dashboard({
  dashData, filtered, filterState, setFilterState,
  dateFrom, dateTo, setDateFrom, setDateTo, showToast,
}) {
  const [activeTab, setActiveTab] = useState('overview');

  const agg = useMemo(() => aggregate(filtered, dashData.mapped), [filtered, dashData.mapped]);

  /* ─── 전체 엑셀 다운로드 ─── */
  function downloadAll() {
    if (!dashData.rows.length) return showToast('⚠️ 데이터가 없습니다.');
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, dataToSheet(dashData.rows, dashData.headers), '전체데이터');
    XLSX.utils.book_append_sheet(wb, dataToSheet(filtered, dashData.headers), '필터적용데이터');
    appendSummarySheet(wb, agg.byStage,    '진행단계', '진행단계별요약',   agg.total);
    appendSummarySheet(wb, agg.byStatus,   '현상태',   '현상태별요약',     agg.total);
    appendSummarySheet(wb, agg.byMgmtDept, '관리부서', '관리부서별요약',   agg.total);
    appendSummarySheet(wb, agg.byContDept, '계약부서', '계약부서별요약',   agg.total);
    appendSummarySheet(wb, agg.bySvcType,  '서비스구분','서비스구분별요약', agg.total);
    XLSX.writeFile(wb, `캡스_스마트오더_전체_${ts()}.xlsx`);
    showToast('✅ 전체 엑셀 다운로드 완료');
  }

  /* ─── 필터 데이터 다운로드 ─── */
  function downloadFiltered() {
    if (!filtered.length) return showToast('⚠️ 필터 결과 데이터가 없습니다.');
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, dataToSheet(filtered, dashData.headers), '필터적용데이터');
    XLSX.writeFile(wb, `캡스_스마트오더_필터결과_${ts()}.xlsx`);
    showToast('✅ 필터 데이터 다운로드 완료');
  }

  /* ─── 요약 리포트 다운로드 ─── */
  function downloadSummary() {
    if (!filtered.length) return showToast('⚠️ 필터 결과 데이터가 없습니다.');
    const wb = XLSX.utils.book_new();
    appendSummarySheet(wb, agg.byStage,    '진행단계', '진행단계별',   agg.total);
    appendSummarySheet(wb, agg.byStatus,   '현상태',   '현상태별',     agg.total);
    appendSummarySheet(wb, agg.byMgmtDept, '관리부서', '관리부서별',   agg.total);
    appendSummarySheet(wb, agg.byContDept, '계약부서', '계약부서별',   agg.total);
    appendSummarySheet(wb, agg.bySvcType,  '서비스구분','서비스구분별', agg.total);
    XLSX.writeFile(wb, `캡스_스마트오더_요약리포트_${ts()}.xlsx`);
    showToast('✅ 요약 리포트 다운로드 완료');
  }

  /* ─── 조회 결과 다운로드 ─── */
  function downloadLookupResult(rows) {
    if (!rows.length) return;
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, dataToSheet(rows, dashData.headers), '조회결과');
    XLSX.writeFile(wb, `캡스_스마트오더_조회결과_${ts()}.xlsx`);
    showToast('✅ 조회 결과 다운로드 완료');
  }

  return (
    <div>
      <ContractLookup
        rows={dashData.rows}
        mapped={dashData.mapped}
        onDownloadResult={downloadLookupResult}
      />

      <FilterPanel
        uniqueVals={dashData.uniqueVals}
        filterState={filterState}
        setFilterState={setFilterState}
        dateFrom={dateFrom}
        dateTo={dateTo}
        setDateFrom={setDateFrom}
        setDateTo={setDateTo}
        totalRows={dashData.rows.length}
        filteredCount={filtered.length}
      />

      <div className="dl-bar">
        <button className="btn-dl green" onClick={downloadAll}>
          <DownloadIcon /> 전체 엑셀 다운로드
        </button>
        <button className="btn-dl primary" onClick={downloadFiltered}>
          <DownloadIcon /> 필터 데이터 다운로드
        </button>
        <button className="btn-dl" onClick={downloadSummary}>
          <DownloadIcon /> 요약 리포트 다운로드
        </button>
      </div>

      <div className="tab-bar">
        {TABS.map(t => (
          <button
            key={t.id}
            className={`tab-btn${activeTab === t.id ? ' active' : ''}`}
            onClick={() => setActiveTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {activeTab === 'overview'  && <OverviewTab  agg={agg} />}
      {activeTab === 'progress'  && <ProgressTab  agg={agg} filtered={filtered} mapped={dashData.mapped} />}
      {activeTab === 'dept'      && <DeptTab      agg={agg} />}
      {activeTab === 'service'   && <ServiceTab   agg={agg} />}
      {activeTab === 'contract'  && <ContractTab  agg={agg} />}
      {activeTab === 'detail'    && (
        <DetailTab
          filtered={filtered}
          headers={dashData.headers}
          mapped={dashData.mapped}
          onDownload={downloadFiltered}
        />
      )}
    </div>
  );
}

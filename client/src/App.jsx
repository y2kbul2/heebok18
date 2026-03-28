import { useState, useMemo, useCallback, useRef } from 'react';
import { uploadFile } from './api.js';
import { FILTER_DEFS, applyFilters } from './utils.js';
import UploadZone from './components/UploadZone.jsx';
import Dashboard from './components/Dashboard.jsx';
import Toast from './components/Toast.jsx';

export default function App() {
  const [loading, setLoading]       = useState(false);
  const [dashData, setDashData]     = useState(null); // { headers, rows, mapped, dateRange, uniqueVals }
  const [filterState, setFilterState] = useState({});
  const [dateFrom, setDateFrom]     = useState('');
  const [dateTo, setDateTo]         = useState('');
  const [toast, setToast]           = useState('');
  const toastTimerRef               = useRef(null);

  const showToast = useCallback((msg) => {
    setToast(msg);
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(''), 2500);
  }, []);

  // fileA: 계약번호 설계검수, fileB: 공사일정
  const handleUpload = useCallback(async (fileA, fileB) => {
    setLoading(true);
    try {
      const result = await uploadFile(fileA);
      // 필터 초기값: 모든 값 선택
      const initFilter = {};
      FILTER_DEFS.forEach(({ key }) => {
        const vals = result.uniqueVals[key] || [];
        initFilter[key] = new Set(vals);
      });
      setFilterState(initFilter);
      setDateFrom(result.dateRange.min || '');
      setDateTo(result.dateRange.max || '');
      // fileB(공사일정)는 추후 활용을 위해 result에 파일명만 보관
      setDashData({ ...result, scheduleFileName: fileB.name });
    } catch (err) {
      showToast('⚠️ ' + err.message);
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  const filtered = useMemo(() => {
    if (!dashData) return [];
    return applyFilters({
      rows: dashData.rows,
      mapped: dashData.mapped,
      filterState,
      dateFrom,
      dateTo,
    });
  }, [dashData, filterState, dateFrom, dateTo]);

  const today = new Date().toLocaleDateString('ko-KR', {
    year: 'numeric', month: 'long', day: 'numeric', weekday: 'short',
  });

  return (
    <>
      {loading && (
        <div className="loading-overlay">
          <div className="spinner" />
          <div style={{ fontSize: 13, color: 'var(--text-sub)' }}>데이터를 처리하고 있습니다...</div>
        </div>
      )}

      <header className="app-header">
        <div className="logo">
          <span className="logo-badge">ADT CAPS</span>
          <div>
            <h1>스마트오더 현황 대시보드</h1>
            <div className="meta">
              {dashData
                ? `${dashData.total}건 로드 | ${dashData.dateRange.min || ''} ~ ${dashData.dateRange.max || ''}`
                : '엑셀 파일을 업로드하여 시작하세요'}
            </div>
          </div>
        </div>
        <div className="meta">{today}</div>
      </header>

      <Toast message={toast} />

      <div className="main-container">
        {!dashData ? (
          <UploadZone onUpload={handleUpload} />
        ) : (
          <Dashboard
            dashData={dashData}
            filtered={filtered}
            filterState={filterState}
            setFilterState={setFilterState}
            dateFrom={dateFrom}
            dateTo={dateTo}
            setDateFrom={setDateFrom}
            setDateTo={setDateTo}
            showToast={showToast}
          />
        )}
      </div>
    </>
  );
}

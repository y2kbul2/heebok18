import { useState, useMemo } from 'react';
import { fmt } from '../utils.js';

function DownloadIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 14, height: 14 }}>
      <path d="M12 3v12m0 0l-4-4m4 4l4-4"/>
      <path d="M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2"/>
    </svg>
  );
}

export default function DetailTab({ filtered, headers, mapped, onDownload }) {
  const [search, setSearch]         = useState('');
  const [pageSize, setPageSize]     = useState(50);
  const [page, setPage]             = useState(0);
  const [sort, setSort]             = useState({ col: null, asc: true });

  const searched = useMemo(() => {
    const q = search.toLowerCase().trim();
    let data = q
      ? filtered.filter(r => headers.some(h => String(r[h] || '').toLowerCase().includes(q)))
      : filtered;
    if (sort.col) {
      data = [...data].sort((a, b) => {
        let va = a[sort.col], vb = b[sort.col];
        if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * (sort.asc ? 1 : -1);
        va = String(va || ''); vb = String(vb || '');
        return va.localeCompare(vb, 'ko') * (sort.asc ? 1 : -1);
      });
    }
    return data;
  }, [filtered, headers, search, sort]);

  const totalRows  = searched.length;
  const totalPages = Math.max(1, Math.ceil(totalRows / pageSize));
  const safePage   = Math.min(page, totalPages - 1);
  const start      = safePage * pageSize;
  const end        = Math.min(start + pageSize, totalRows);
  const pageData   = searched.slice(start, end);

  function handleSort(col) {
    setSort(s => ({ col, asc: s.col === col ? !s.asc : true }));
    setPage(0);
  }

  function handleSearch(val) {
    setSearch(val);
    setPage(0);
  }

  function renderPager() {
    const btns = [];
    const go = p => setPage(Math.max(0, Math.min(p, totalPages - 1)));
    btns.push(<button key="first" disabled={safePage === 0} onClick={() => go(0)}>≪</button>);
    btns.push(<button key="prev"  disabled={safePage === 0} onClick={() => go(safePage - 1)}>‹</button>);
    let s = Math.max(0, safePage - 3);
    let e = Math.min(totalPages, s + 7);
    if (e - s < 7) s = Math.max(0, e - 7);
    for (let i = s; i < e; i++) {
      btns.push(
        <button key={i} className={i === safePage ? 'active' : ''} onClick={() => go(i)}>{i + 1}</button>
      );
    }
    btns.push(<button key="next" disabled={safePage >= totalPages - 1} onClick={() => go(safePage + 1)}>›</button>);
    btns.push(<button key="last" disabled={safePage >= totalPages - 1} onClick={() => go(totalPages - 1)}>≫</button>);
    return btns;
  }

  return (
    <div className="tbl-wrap">
      <div className="tbl-toolbar">
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <input
            type="text"
            placeholder="검색 (계약번호/경비상호/부서/담당자 등)"
            value={search}
            onChange={e => handleSearch(e.target.value)}
          />
          <select value={pageSize} onChange={e => { setPageSize(Number(e.target.value)); setPage(0); }}>
            <option value={50}>50행</option>
            <option value={100}>100행</option>
            <option value={200}>200행</option>
          </select>
        </div>
        <div className="tbl-info">총 {fmt(totalRows)}건{search ? ' (검색 적용)' : ''}</div>
        <button className="btn-dl" onClick={onDownload} style={{ marginLeft: 'auto' }}>
          <DownloadIcon /> 엑셀 다운로드
        </button>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table className="data-tbl">
          <thead>
            <tr>
              {headers.map(h => {
                const icon = sort.col === h ? (sort.asc ? '↑' : '↓') : '↕';
                return (
                  <th key={h} onClick={() => handleSort(h)}>
                    {h} <span className="sort-icon">{icon}</span>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {pageData.length === 0 ? (
              <tr>
                <td colSpan={headers.length} style={{ textAlign: 'center', padding: 24, color: 'var(--text-sub)' }}>
                  데이터가 없습니다.
                </td>
              </tr>
            ) : (
              pageData.map((r, ri) => (
                <tr key={ri}>
                  {headers.map(h => {
                    let v = r[h];
                    if (v == null || v === '') v = '-';
                    const val = String(v);

                    if (h === mapped.curStatus && ['경비', '예정', '해약'].includes(val)) {
                      return <td key={h}><span className={`status-tag ${val}`}>{val}</span></td>;
                    }
                    if (h === mapped.stage) {
                      const cls = val.replace(/\s/g, '');
                      return <td key={h}><span className={`stage-tag ${cls}`}>{val}</span></td>;
                    }
                    return <td key={h}>{val}</td>;
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="tbl-footer">
        <div className="tbl-info">
          {totalRows > 0 ? `${fmt(start + 1)}-${fmt(end)} / ${fmt(totalRows)}건` : ''}
        </div>
        <div className="pager">{renderPager()}</div>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { LOOKUP_FIELDS } from '../utils.js';

export default function ContractLookup({ rows, mapped, onDownloadResult }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null); // null = 미조회, [] = 없음, [...] = 결과

  function doLookup() {
    const q = query.trim();
    if (!q) { setResults(null); return; }
    const col = mapped.contractNo;
    const found = rows.filter(r => String(r[col] || '').includes(q));
    setResults(found);
  }

  function clearLookup() {
    setQuery('');
    setResults(null);
  }

  return (
    <>
      <div className="lookup-bar">
        <label>🔍 계약번호 조회</label>
        <input
          type="text"
          placeholder="계약번호를 입력하세요"
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && doLookup()}
        />
        <button className="btn-search" onClick={doLookup}>조회</button>
        <button className="btn-clear" onClick={clearLookup}>초기화</button>

        {results && results.length > 0 && (
          <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginLeft: 'auto' }}>
            <button className="btn-dl" onClick={() => onDownloadResult && onDownloadResult(results)}>
              <DownloadIcon /> 조회 원본 다운로드
            </button>
          </div>
        )}
      </div>

      {results !== null && (
        <div className="lookup-result">
          {results.length === 0 ? (
            <div className="lr-not-found">⚠️ 계약번호 "{query}"에 해당하는 데이터가 없습니다.</div>
          ) : (
            results.map((r, idx) => {
              const status = String(r[mapped.curStatus] || '');
              const badgeClass = status === '경비' ? 'badge-경비'
                : status === '예정' ? 'badge-예정'
                : status === '해약' ? 'badge-해약'
                : 'badge-default';
              return (
                <div key={idx} style={idx > 0 ? { marginTop: 20, paddingTop: 16, borderTop: '1px solid var(--border)' } : {}}>
                  <div className="lr-header">
                    <div className="lr-title">{r[mapped.storeName] || '-'}</div>
                    <div>
                      <span className={`lr-badge ${badgeClass}`}>{status || '-'}</span>
                      <span className="lr-badge badge-default" style={{ marginLeft: 4 }}>{r[mapped.stage] || '-'}</span>
                    </div>
                  </div>
                  <div className="lr-grid">
                    {LOOKUP_FIELDS.map(({ key, label }) => {
                      const colName = mapped[key];
                      let val = colName ? (r[colName] ?? '') : '';
                      if (val === '' || val == null) val = '-';
                      return (
                        <div key={key} className="lr-item">
                          <div className="lr-label">{label}</div>
                          <div className="lr-value">{String(val)}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </>
  );
}

function DownloadIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 3v12m0 0l-4-4m4 4l4-4"/>
      <path d="M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2"/>
    </svg>
  );
}

import { useState, useRef, useEffect } from 'react';
import { FILTER_DEFS } from '../utils.js';

function MultiSelect({ filterKey, label, options, selected, onChange }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    function handleClick(e) {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, []);

  const total = options.length;
  const count = selected.size;
  let btnText = '전체';
  if (count === 0) btnText = '없음';
  else if (count < total) {
    const vals = [...selected];
    btnText = vals.length <= 2 ? vals.join(', ') : `${count}개 선택`;
  }

  function toggleAll(selectAll) {
    onChange(filterKey, selectAll ? new Set(options) : new Set());
  }

  function toggle(val) {
    const next = new Set(selected);
    if (next.has(val)) next.delete(val);
    else next.add(val);
    onChange(filterKey, next);
  }

  return (
    <div className="filter-group">
      <label>{label}</label>
      <div className="ms-wrap" ref={wrapRef}>
        <button className="ms-btn" type="button" onClick={() => setOpen(o => !o)}>
          {btnText}
        </button>
        <div className={`ms-dropdown${open ? ' open' : ''}`}>
          <div className="ms-actions">
            <button type="button" onClick={() => toggleAll(true)}>전체 선택</button>
            <button type="button" onClick={() => toggleAll(false)}>전체 해제</button>
          </div>
          {options.map(val => (
            <label key={val}>
              <input
                type="checkbox"
                checked={selected.has(val)}
                onChange={() => toggle(val)}
              />
              {' '}{val}
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function FilterPanel({
  uniqueVals, filterState, setFilterState,
  dateFrom, dateTo, setDateFrom, setDateTo,
  totalRows, filteredCount,
}) {
  function handleFilterChange(key, nextSet) {
    setFilterState(prev => ({ ...prev, [key]: nextSet }));
  }

  const chips = [];
  FILTER_DEFS.forEach(({ key, label }) => {
    const vals = uniqueVals[key] || [];
    if (!vals.length) return;
    const sel = filterState[key] || new Set();
    if (sel.size < vals.length && sel.size > 0) {
      const arr = [...sel];
      const display = arr.length <= 3 ? arr.join(', ') : `${arr.slice(0, 2).join(', ')} 외 ${arr.length - 2}건`;
      chips.push({ label, display });
    }
  });

  return (
    <div className="filter-panel">
      <div className="filter-row">
        <div className="filter-group">
          <label>계약서작성일 시작</label>
          <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} />
        </div>
        <div className="filter-group">
          <label>계약서작성일 종료</label>
          <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} />
        </div>

        {FILTER_DEFS.map(({ key, label }) => {
          const opts = uniqueVals[key] || [];
          if (!opts.length) return null;
          return (
            <MultiSelect
              key={key}
              filterKey={key}
              label={label}
              options={opts}
              selected={filterState[key] || new Set()}
              onChange={handleFilterChange}
            />
          );
        })}
      </div>

      {chips.length > 0 && (
        <div className="filter-chips">
          {chips.map((c, i) => (
            <span key={i} className="filter-chip">{c.label}: {c.display}</span>
          ))}
        </div>
      )}

      <div className="filter-summary">
        필터 결과: {filteredCount}건 / 전체 {totalRows}건
      </div>
    </div>
  );
}

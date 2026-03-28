const XLSX = require('xlsx');

/* ═══ 컬럼 매핑 정의 ═══ */
const COL = {
  contractNo:   ['계약번호'],
  storeName:    ['경비상호'],
  condition:    ['계약접수조건', '계약검수조건'],
  approval:     ['승인상태'],
  stage:        ['진행단계'],
  approvalDate: ['가맹승인일'],
  opinion:      ['진행확인의견'],
  quantity:     ['수량'],
  pos:          ['POS'],
  tid:          ['TID'],
  accessInfo:   ['접속정보'],
  service:      ['제공서비스'],
  serviceType:  ['서비스구분'],
  contractDate: ['계약서작성일'],
  curStatus:    ['현상태'],
  startDate:    ['경비개시일'],
  applyDate:    ['계약적용일'],
  endDate:      ['중지일자'],
  restartDate:  ['재경비일자'],
  cancelDate:   ['해약일자'],
  ceo:          ['대표자'],
  contDept:     ['계약부서'],
  contManager:  ['계약담당'],
  mgmtDept:     ['관리부서'],
  mgmtManager:  ['관리담당'],
  stratDept:    ['지역전략부서'],
  stratContMgr: ['지역전략계약담당'],
  stratMgmtMgr: ['지역전약관리담당'],
};

const KNOWN_COLS = ['계약번호', '경비상호', '승인상태', '진행단계', '현상태', '계약부서', '관리부서'];

function findCol(headers, candidates) {
  for (const c of candidates) {
    const f = headers.find(h => h.trim() === c.trim());
    if (f) return f;
  }
  for (const c of candidates) {
    const f = headers.find(h => h.includes(c) || c.includes(h));
    if (f) return f;
  }
  return null;
}

function parseDate(v) {
  if (!v) return null;
  if (v instanceof Date && !isNaN(v)) return v;
  if (typeof v === 'number') {
    const d = new Date((v - 25569) * 86400000);
    return isNaN(d) ? null : d;
  }
  const s = String(v).replace(/\./g, '-').replace(/\//g, '-');
  const d = new Date(s);
  return isNaN(d) ? null : d;
}

function fmtDate(d) {
  if (!d) return '';
  return d.getFullYear() + '-' +
    String(d.getMonth() + 1).padStart(2, '0') + '-' +
    String(d.getDate()).padStart(2, '0');
}

function parseNum(v) {
  if (v == null) return 0;
  if (typeof v === 'number') return v;
  return parseFloat(String(v).replace(/[^0-9.\-]/g, '')) || 0;
}

/**
 * 엑셀 버퍼를 파싱하여 { headers, rows, mapped, dateRange, uniqueVals } 반환
 */
function parseExcel(buffer) {
  const wb = XLSX.read(buffer, { type: 'buffer', cellDates: true });

  // 'Data' 시트 우선, 없으면 첫번째
  const sheetName = wb.SheetNames.includes('Data') ? 'Data' : wb.SheetNames[0];
  const ws = wb.Sheets[sheetName];

  const aoa = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });

  // 헤더행 자동 감지
  let headerRowIdx = 0;
  for (let i = 0; i < Math.min(aoa.length, 15); i++) {
    const row = aoa[i];
    if (!row || !row.length) continue;
    const rowVals = row.map(v => String(v || '').trim());
    const matchCount = KNOWN_COLS.filter(kc => rowVals.some(rv => rv === kc)).length;
    if (matchCount >= 3) {
      headerRowIdx = i;
      break;
    }
  }

  const headerRow = aoa[headerRowIdx].map((v, ci) => {
    const s = String(v || '').trim();
    return s || ('col_' + ci);
  });

  const json = [];
  for (let i = headerRowIdx + 1; i < aoa.length; i++) {
    const row = aoa[i];
    if (!row || !row.length) continue;
    if (!row[0] && !row[1]) continue;
    const obj = {};
    for (let c = 0; c < headerRow.length; c++) {
      let val = c < row.length ? row[c] : '';
      // Date 객체는 문자열로 변환
      if (val instanceof Date) val = fmtDate(val);
      obj[headerRow[c]] = val;
    }
    json.push(obj);
  }

  if (!json.length) throw new Error('데이터가 비어있습니다.');

  let headers = headerRow.filter(h => !h.startsWith('col_'));
  headerRow.forEach(h => {
    if (h.startsWith('col_') && json.some(r => r[h] && String(r[h]).trim())) {
      headers.push(h);
    }
  });

  // 컬럼 매핑
  const mapped = {};
  for (const [key, candidates] of Object.entries(COL)) {
    mapped[key] = findCol(headers, candidates) || null;
  }

  // 날짜 파싱 및 범위
  let minDate = null, maxDate = null;
  if (mapped.contractDate) {
    json.forEach(r => {
      const d = parseDate(r[mapped.contractDate]);
      if (d) {
        r._date = fmtDate(d);
        if (!minDate || d < new Date(minDate)) minDate = fmtDate(d);
        if (!maxDate || d > new Date(maxDate)) maxDate = fmtDate(d);
      }
    });
  }

  // 수량 파싱
  if (mapped.quantity) {
    json.forEach(r => { r._qty = parseNum(r[mapped.quantity]); });
  }

  // 유니크 값 (필터용)
  const FILTER_KEYS = ['stage', 'curStatus', 'service', 'serviceType', 'contDept', 'mgmtDept', 'condition', 'approval'];
  const uniqueVals = {};
  FILTER_KEYS.forEach(key => {
    const col = mapped[key];
    if (col) {
      uniqueVals[key] = [...new Set(json.map(r => String(r[col] ?? '')).filter(v => v !== ''))].sort();
    } else {
      uniqueVals[key] = [];
    }
  });

  return {
    headers,
    rows: json,
    mapped,
    dateRange: { min: minDate, max: maxDate },
    uniqueVals,
    total: json.length,
  };
}

module.exports = { parseExcel };

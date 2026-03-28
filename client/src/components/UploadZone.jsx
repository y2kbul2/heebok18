import { useRef, useState } from 'react';

function DropBox({ label, icon, file, onFile }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  function handleFile(f) {
    const ext = f.name.split('.').pop().toLowerCase();
    if (!['xlsx', 'xlsm', 'xls', 'csv'].includes(ext)) return;
    onFile(f);
  }

  return (
    <div
      className={`dropzone${dragging ? ' dragover' : ''}${file ? ' uploaded' : ''}`}
      style={{ flex: 1, maxWidth: 420 }}
      onDragOver={e => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={e => {
        e.preventDefault();
        setDragging(false);
        if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
      }}
      onClick={() => inputRef.current?.click()}
    >
      <div className="icon">{file ? '✅' : icon}</div>
      <h2>{label}</h2>
      {file ? (
        <p style={{ color: 'var(--caps-green)', fontWeight: 600 }}>{file.name}</p>
      ) : (
        <p>.xlsx / .xlsm / .xls 파일을 드래그앤드롭 하거나 버튼을 클릭하세요</p>
      )}
      <button
        className="btn-primary"
        style={file ? { background: 'var(--caps-green)' } : {}}
        onClick={e => { e.stopPropagation(); inputRef.current?.click(); }}
      >
        {file ? '파일 변경' : '파일 선택'}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept=".xlsx,.xlsm,.xls,.csv"
        style={{ display: 'none' }}
        onChange={e => { if (e.target.files[0]) handleFile(e.target.files[0]); }}
      />
    </div>
  );
}

export default function UploadZone({ onUpload }) {
  const [fileA, setFileA] = useState(null); // 계약번호 설계검수
  const [fileB, setFileB] = useState(null); // 공사일정

  const canProceed = fileA && fileB;

  return (
    <div className="dropzone-wrap" style={{ flexDirection: 'column', gap: 32 }}>
      <div style={{ display: 'flex', gap: 24, width: '100%', maxWidth: 900, justifyContent: 'center' }}>
        <DropBox
          label="계약번호 설계검수"
          icon="📋"
          file={fileA}
          onFile={setFileA}
        />
        <DropBox
          label="공사일정"
          icon="🗓️"
          file={fileB}
          onFile={setFileB}
        />
      </div>

      <button
        className="btn-primary"
        disabled={!canProceed}
        style={{
          padding: '12px 60px',
          fontSize: 16,
          fontWeight: 700,
          opacity: canProceed ? 1 : 0.4,
          cursor: canProceed ? 'pointer' : 'not-allowed',
          borderRadius: 10,
        }}
        onClick={() => canProceed && onUpload(fileA, fileB)}
      >
        진행 →
      </button>

      {!canProceed && (
        <p style={{ color: 'var(--text-sub)', fontSize: 12 }}>
          두 파일을 모두 업로드하면 진행 버튼이 활성화됩니다.
        </p>
      )}
    </div>
  );
}

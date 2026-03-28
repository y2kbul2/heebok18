import { useRef, useState } from 'react';

export default function UploadZone({ onUpload }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState('');

  function handleFile(file) {
    const ext = file.name.split('.').pop().toLowerCase();
    if (!['xlsx', 'xlsm', 'xls', 'csv'].includes(ext)) {
      setError('⚠️ .xlsx, .xlsm, .xls, .csv 파일만 지원합니다.');
      return;
    }
    setError('');
    onUpload(file);
  }

  return (
    <div className="dropzone-wrap">
      <div
        className={`dropzone${dragging ? ' dragover' : ''}`}
        onDragOver={e => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={e => {
          e.preventDefault();
          setDragging(false);
          if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
        }}
        onClick={() => inputRef.current?.click()}
      >
        <div className="icon">📋</div>
        <h2>엑셀 파일 업로드</h2>
        <p>.xlsx / .xlsm / .xls 파일을 드래그앤드롭 하거나 버튼을 클릭하세요</p>
        <button
          className="btn-primary"
          onClick={e => { e.stopPropagation(); inputRef.current?.click(); }}
        >
          파일 선택
        </button>
        <input
          ref={inputRef}
          type="file"
          accept=".xlsx,.xlsm,.xls,.csv"
          style={{ display: 'none' }}
          onChange={e => { if (e.target.files[0]) handleFile(e.target.files[0]); }}
        />
        {error && <div className="err-msg">{error}</div>}
      </div>
    </div>
  );
}

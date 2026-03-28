const express = require('express');
const multer = require('multer');
const { v4: uuidv4 } = require('uuid');
const { parseExcel } = require('../parser');

const router = express.Router();

// 메모리 스토리지 (파일을 디스크에 저장하지 않음)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
  fileFilter: (req, file, cb) => {
    const ext = file.originalname.split('.').pop().toLowerCase();
    if (['xlsx', 'xlsm', 'xls', 'csv'].includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('.xlsx, .xlsm, .xls, .csv 파일만 지원합니다.'));
    }
  },
});

// 세션 데이터 저장소 (Map)
const sessionStore = new Map();

// POST /api/upload
router.post('/', upload.single('file'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: '파일이 없습니다.' });
    }

    const result = parseExcel(req.file.buffer);
    const sessionId = uuidv4();

    sessionStore.set(sessionId, result);

    // 1시간 후 자동 삭제
    setTimeout(() => sessionStore.delete(sessionId), 60 * 60 * 1000);

    res.json({
      sessionId,
      ...result,
    });
  } catch (err) {
    console.error('[upload] 파싱 오류:', err.message);
    res.status(422).json({ error: err.message });
  }
});

// GET /api/data/:sessionId (필요 시 재요청)
router.get('/data/:sessionId', (req, res) => {
  const data = sessionStore.get(req.params.sessionId);
  if (!data) return res.status(404).json({ error: '세션이 만료되었거나 존재하지 않습니다.' });
  res.json(data);
});

module.exports = router;

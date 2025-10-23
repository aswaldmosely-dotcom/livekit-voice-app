// server.js - Express server to issue LiveKit tokens and serve static files

require('dotenv').config();
const express = require('express');
const path = require('path');
const { AccessToken } = require('livekit-server-sdk');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// تحقق من تحميل المتغيرات البيئية
console.log('🔍 ENV CHECK:', process.env.LIVEKIT_URL, process.env.LIVEKIT_API_KEY, process.env.LIVEKIT_API_SECRET);

app.post('/token', async (req, res) => {
  const { identity, room } = req.body;
  try {
    const at = new AccessToken(
      process.env.LIVEKIT_API_KEY,
      process.env.LIVEKIT_API_SECRET,
      { identity }
    );
    at.addGrant({ roomJoin: true, room });
    const token = await at.toJwt();

    res.json({
      token,
      url: process.env.LIVEKIT_URL
    });
  } catch (err) {
    console.error('❌ Error creating token:', err);
    res.status(500).json({ error: 'Failed to create token' });
  }
});

// ✅ غيّرنا البورت لتفادي التعارض
const port = 4000;

// ✅ استمع على المنفذ الجديد مع معالجة للأخطاء
app.listen(port, () => {
  console.log(`✅ Server running on http://localhost:${port}`);
}).on('error', (err) => {
  console.error(`⚠️ Server failed to start on port ${port}:`, err.message);
  if (err.code === 'EADDRINUSE') {
    console.error('❌ المنفذ مستخدم بالفعل، جرّب تغيير الرقم إلى 5000 مثلًا');
  }
});

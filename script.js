const joinButton = document.getElementById('join');
const roomInput = document.getElementById('room');
const nameInput = document.getElementById('name');
const pitchSlider = document.getElementById('pitchSlider');
const pitchValue = document.getElementById('pitchValue');

joinButton.addEventListener('click', async () => {
  const identity = nameInput.value.trim();
  const room = roomInput.value.trim();

  if (!identity || !room) {
    alert('من فضلك اكتب اسمك واسم الغرفة');
    return;
  }

  try {
    console.log('🔹 Requesting token...');
    const res = await fetch('/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identity, room })
    });

    const data = await res.json();
    console.log('🔹 Token received:', data);

    const { connect } = await import('https://cdn.jsdelivr.net/npm/livekit-client/dist/livekit-client.esm.js');
    const roomObj = await connect(data.url, data.token);
    console.log('✅ Connected to room:', roomObj.name);

    // 🎤 إعداد الصوت وتطبيق تأثير النغمة
    await Tone.start();
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const source = new Tone.UserMedia();
    await source.open();
    
    const pitchShift = new Tone.PitchShift(-6);
    const dest = Tone.context.createMediaStreamDestination();

    source.connect(pitchShift);
    pitchShift.connect(dest);

    const modifiedStream = dest.stream;
    const track = modifiedStream.getAudioTracks()[0];
    await roomObj.localParticipant.publishTrack(track);

    // 🔊 تحديث قيمة pitch من السلايدر
    pitchSlider.addEventListener('input', () => {
      const val = (pitchSlider.value / 100) * -12 + 6; // مدى مناسب بين -6 و +6
      pitchShift.pitch = val;
      pitchValue.textContent = (pitchSlider.value / 100).toFixed(2);
    });

    // 🎧 تشغيل صوت المشاركين
    roomObj.on('trackSubscribed', (track, publication, participant) => {
      if (track.kind === 'audio') {
        const audioEl = track.attach();
        document.body.appendChild(audioEl);
      }
    });

    alert(`🎧 تم الاتصال بالغرفة "${roomObj.name}" والصوت تم تعديله بنجاح!`);
  } catch (err) {
    console.error('❌ Error joining room:', err);
    alert('حدث خطأ أثناء محاولة الانضمام إلى الغرفة');
  }
});
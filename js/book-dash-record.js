(function () {
  'use strict';
  window.KakaBookRecording = {
    create({ audio, onChange }) {
      const root = document.querySelector('[data-recording]');
      const start = root.querySelector('[data-record-start]');
      const stop = root.querySelector('[data-record-stop]');
      const replay = root.querySelector('[data-record-play]');
      const status = root.querySelector('[data-record-status]');
      const timer = root.querySelector('[data-record-time]');
      const parent = root.querySelector('[data-record-parent]');
      const bypass = root.querySelector('[data-record-bypass]');
      let recorder = null, stream = null, clip = null, clipUrl = null, chunks = [];
      let recorded = false, epoch = 0, clock = null, started = 0, hold = null, requesting = false;
      const notify = () => onChange();
      function stopTracks() { if (stream) { stream.getTracks().forEach(track => track.stop()); stream = null; } }
      function stopClip() { if (clip) { clip.pause(); clip.currentTime = 0; } }
      function clearClip() { stopClip(); clip = null; if (clipUrl) URL.revokeObjectURL(clipUrl); clipUrl = null; replay.disabled = true; }
      function reset() {
        epoch++; requesting = false; clearInterval(clock); clock = null; clearTimeout(hold); hold = null;
        if (recorder && recorder.state !== 'inactive') { try { recorder.stop(); } catch {} }
        recorder = null; stopTracks(); clearClip(); chunks = []; recorded = false;
        start.disabled = false; stop.disabled = true; timer.textContent = '00:00';
        parent.hidden = true; parent.open = false; status.textContent = '先聽故事，然後錄低你讀嘅聲音。'; notify();
      }
      function unavailable(message) {
        epoch++; recorded = false; chunks = []; clearClip();
        clearInterval(clock); clock = null; stopTracks(); recorder = null; requesting = false;
        start.disabled = false; stop.disabled = true; parent.hidden = false;
        status.textContent = message; notify();
      }
      async function begin() {
        if (requesting || recorder) return;
        const current = ++epoch; requesting = true; recorded = false; clearClip(); notify();
        audio.pause();
        if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) { unavailable('呢部裝置暫時未能錄音，請家長幫手。'); return; }
        start.disabled = true; status.textContent = '正在準備咪高峰…';
        let media;
        try { media = await navigator.mediaDevices.getUserMedia({ audio: true }); }
        catch { if (current === epoch) unavailable('未能使用咪高峰，請再試或請家長幫手。'); return; }
        if (current !== epoch) { media.getTracks().forEach(track => track.stop()); return; }
        try {
          audio.pause(); stream = media; chunks = []; recorder = new MediaRecorder(stream); const active = recorder;
          active.ondataavailable = e => { if (current === epoch && e.data && e.data.size) chunks.push(e.data); };
          active.onerror = () => { if (current === epoch) unavailable('錄音中斷咗，請再試或請家長幫手。'); };
          active.onstop = () => {
            if (current !== epoch) return;
            clearInterval(clock); clock = null; stopTracks(); recorder = null; requesting = false; stop.disabled = true; start.disabled = false;
            const blob = new Blob(chunks, { type: active.mimeType || chunks[0]?.type || '' }); chunks = [];
            if (!blob.size) { unavailable('未錄到聲音，請再試或請家長幫手。'); return; }
            clipUrl = URL.createObjectURL(blob); clip = new Audio(clipUrl); replay.disabled = false; recorded = true;
            parent.hidden = true; status.textContent = '錄好喇！可以聽返，或者去下一頁。'; notify();
          };
          active.start(); requesting = false; parent.hidden = true; start.disabled = true; stop.disabled = false;
          status.textContent = '錄音中，讀完就撳停止。'; started = Date.now();
          clock = setInterval(() => { const seconds = Math.floor((Date.now() - started) / 1000); timer.textContent = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`; }, 250);
        } catch { media.getTracks().forEach(track => track.stop()); unavailable('錄音未能開始，請再試或請家長幫手。'); }
      }
      start.addEventListener('click', begin);
      stop.addEventListener('click', () => { if (!recorder || recorder.state === 'inactive') return; stop.disabled = true; status.textContent = '正在完成錄音…'; try { recorder.stop(); } catch { unavailable('未能完成錄音，請再試或請家長幫手。'); } stopTracks(); });
      replay.addEventListener('click', () => { if (!clip) return; audio.pause(); clip.currentTime = 0; clip.play().catch(() => { status.textContent = '未能播放錄音，請再撳一次。'; }); });
      audio.addEventListener('play', () => { stopClip(); if (requesting || (recorder && recorder.state === 'recording')) { audio.pause(); status.textContent = requesting ? '正在準備咪高峰…' : '錄音中，讀完就撳停止。'; } });
      function beginHold(e) { if (e.type === 'keydown' && (e.repeat || !['Enter', ' '].includes(e.key))) return; e.preventDefault(); clearTimeout(hold); hold = setTimeout(() => { recorded = true; parent.hidden = true; status.textContent = '家長已協助，可以去下一頁。'; notify(); }, 2000); }
      function endHold() { clearTimeout(hold); hold = null; }
      bypass.addEventListener('pointerdown', beginHold); ['pointerup', 'pointercancel', 'pointerleave'].forEach(type => bypass.addEventListener(type, endHold));
      bypass.addEventListener('keydown', beginHold); bypass.addEventListener('keyup', endHold); bypass.addEventListener('blur', endHold);
      return { reset, dispose: reset, canAdvance: () => recorded, remind: () => { status.textContent = '錄好呢一頁，先去下一頁呀。'; } };
    }
  };
})();

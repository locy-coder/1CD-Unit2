const speakingTakes = new Map();
const recordingLimitSeconds = 90;
const recordingLimitBytes = 5 * 1024 * 1024;
const assignmentSetting = document.querySelector('meta[name="speaking-assignment-url"]');
const recordingDate = new Intl.DateTimeFormat('en-CA',{
  timeZone:'Asia/Hong_Kong',year:'numeric',month:'2-digit',day:'2-digit'
});

function assignmentUrl() {
  try {
    const url = new URL(assignmentSetting?.content.trim());
    return url.protocol === 'https:' ? url.href : '';
  } catch {
    return '';
  }
}

async function encodeRecordingMp3(blob) {
  const AudioDecoder = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  if (!AudioDecoder || !window.Worker) throw new Error('MP3 encoding is unavailable');
  const decoder = new AudioDecoder(1,44100,44100);
  const audio = await decoder.decodeAudioData(await blob.arrayBuffer());
  if (!audio.length) throw new Error('The recording is empty');
  const channels = Array.from({length:audio.numberOfChannels}, (_,index) => audio.getChannelData(index).slice());
  const worker = new Worker(new URL('mp3-recording-worker.js',document.baseURI));
  try {
    return await new Promise((resolve,reject) => {
      worker.onmessage = event => {
        const mp3 = event.data;
        if (mp3?.size && mp3.type === 'audio/mpeg') resolve(mp3);
        else reject(new Error('MP3 encoding failed'));
      };
      worker.onerror = reject;
      worker.onmessageerror = reject;
      worker.postMessage({channels,sampleRate:audio.sampleRate},channels.map(samples => samples.buffer));
    });
  } finally {
    worker.terminate();
  }
}

function renderSpeakingRecorder(lesson) {
  const assignment = assignmentUrl();
  return `<section class="speaking-recorder" aria-labelledby="recording-title">
    <h5 id="recording-title">Record and download</h5>
    <p>Record your speaking task. Listen to it, then save it to your device.</p>
    <div class="controls">
      <button class="action" data-record type="button">Start recording</button>
      <button class="secondary" data-stop type="button" disabled>Stop recording</button>
    </div>
    <p>Up to ${recordingLimitSeconds} seconds</p>
    <p class="recording-message" data-record-status role="status"></p>
    <div data-record-review hidden>
      <audio data-take controls aria-label="Your recording"></audio>
      <div class="source model-compare">
        <h5>Listen and compare</h5>
        <p>Listen to your recording and the example. What can you say more clearly? Choose <strong>Record again</strong> to try it once more.</p>
        <audio controls preload="none" src="${escapeHTML(lesson.demoAudio)}" aria-label="Listen to the speaking example"></audio>
      </div>
      <div class="controls">
        <a class="action" data-record-download download hidden>Download MP3</a>
        <button type="button" class="secondary" data-retry-mp3 hidden>Try making the MP3 again</button>
        ${assignment ? `<a class="secondary" href="${escapeHTML(assignment)}" target="_blank" rel="noopener noreferrer">Open assignment</a>` : ''}
      </div>
      <p class="recording-message" data-mp3-status role="status"></p>
      <p>${assignment ? 'Upload the file to your school assignment when you are ready.' : 'Send the saved file to your teacher when you are ready.'}</p>
    </div>
  </section>`;
}

function setupSpeakingRecorder(container, lessonId) {
  const record = container.querySelector('[data-record]');
  const stop = container.querySelector('[data-stop]');
  const status = container.querySelector('[data-record-status]');
  const review = container.querySelector('[data-record-review]');
  const preview = review.querySelector('audio');
  const download = review.querySelector('[data-record-download]');
  const retry = review.querySelector('[data-retry-mp3]');
  const mp3Status = review.querySelector('[data-mp3-status]');
  const draft = speakingTakes.get(lessonId) ?? {};
  speakingTakes.set(lessonId, draft);

  let mic;
  let recorder;
  let autoStop;
  let url;
  let mp3Url;
  let waiting = false;
  let closed = false;
  const canRecord = Boolean(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);
  if (!canRecord) status.textContent = 'This browser cannot record. Try Chrome, Edge or Safari on a device with a microphone.';

  function refresh() {
    const recording = recorder?.state === 'recording';
    record.disabled = !canRecord || waiting || recording || Boolean(draft.encoding);
    stop.disabled = !recording;
    record.textContent = draft.blob ? 'Record again' : 'Start recording';
    review.hidden = !draft.blob || recording;
  }

  function refreshDownload() {
    download.hidden = !draft.mp3;
    retry.hidden = !draft.mp3Error || Boolean(draft.encoding);
    mp3Status.textContent = draft.encoding ? 'Making your MP3…' :
      draft.mp3Error ? 'Could not make an MP3. Try again, or use another browser.' : '';
    if (draft.mp3 && !mp3Url) {
      mp3Url = URL.createObjectURL(draft.mp3);
      const parts = recordingDate.formatToParts(draft.recordedAt);
      const date = ['year','month','day'].map(type => parts.find(part => part.type === type).value).join('-');
      download.href = mp3Url;
      download.download = 'S1CD-' + lessonId + '-' + date + '.mp3';
    }
    refresh();
  }

  function showTake() {
    if (url) URL.revokeObjectURL(url);
    if (mp3Url) URL.revokeObjectURL(mp3Url);
    mp3Url = undefined;
    if (draft.blob) {
      url = URL.createObjectURL(draft.blob);
      preview.src = url;
    }
    refreshDownload();
  }

  async function makeMp3() {
    if (!draft.blob || draft.encoding) return;
    draft.encoding = true;
    draft.mp3Error = false;
    refreshDownload();
    try {
      draft.mp3 = await encodeRecordingMp3(draft.blob);
    } catch {
      draft.mp3Error = true;
    } finally {
      draft.encoding = false;
      document.dispatchEvent(new Event('speaking-mp3-ready'));
    }
  }

  function releaseMic() {
    clearTimeout(autoStop);
    mic?.getTracks().forEach(track => track.stop());
    mic = undefined;
  }

  record.onclick = async () => {
    waiting = true;
    status.textContent = 'Allow the microphone to start.';
    refresh();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({audio:true});
      if (closed) {
        stream.getTracks().forEach(track => track.stop());
        return;
      }
      mic = stream;
      preview.pause();
      const mime = ['audio/webm;codecs=opus','audio/mp4','audio/ogg;codecs=opus'].find(type => MediaRecorder.isTypeSupported(type));
      recorder = new MediaRecorder(mic, {...(mime && {mimeType:mime}), audioBitsPerSecond:64000});
      const chunks = [];
      let bytes = 0;
      let failed = false;
      recorder.ondataavailable = event => {
        if (event.data.size) {
          bytes += event.data.size;
          if (bytes <= recordingLimitBytes) chunks.push(event.data);
          else if (recorder.state === 'recording') recorder.stop();
        }
      };
      recorder.onerror = () => {
        failed = true;
        releaseMic();
        status.textContent = 'The recording stopped. Please try again.';
      };
      recorder.onstop = () => {
        releaseMic();
        if (closed) return;
        if (!failed && bytes && bytes <= recordingLimitBytes) {
          Object.assign(draft, {
            blob:new Blob(chunks, {type:recorder.mimeType || chunks[0].type}),
            recordedAt:Date.now(),
            mp3:undefined,
            mp3Error:false
          });
          status.textContent = 'Listen to your recording, then download it to save a copy.';
        } else if (!failed) {
          status.textContent = 'We could not save that recording. Please try again.';
        }
        showTake();
        if (!failed && bytes && bytes <= recordingLimitBytes) makeMp3();
      };
      recorder.start(500);
      status.textContent = 'Recording. Speak now.';
      autoStop = setTimeout(() => {
        if (recorder.state === 'recording') recorder.stop();
      }, recordingLimitSeconds * 1000);
    } catch {
      releaseMic();
      if (!closed) status.textContent = 'We could not use the microphone. Check your browser settings and try again.';
    } finally {
      waiting = false;
      if (!closed) refresh();
    }
  };
  stop.onclick = () => {
    if (recorder?.state === 'recording') recorder.stop();
  };

  retry.onclick = makeMp3;
  document.addEventListener('speaking-mp3-ready',refreshDownload);
  showTake();
  return () => {
    closed = true;
    if (recorder?.state === 'recording') recorder.stop();
    releaseMic();
    preview.pause();
    if (url) URL.revokeObjectURL(url);
    if (mp3Url) URL.revokeObjectURL(mp3Url);
    document.removeEventListener('speaking-mp3-ready',refreshDownload);
  };
}

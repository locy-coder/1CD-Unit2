const speakingTakes = new Map();
const recordingLimitSeconds = 90;
const recordingLimitBytes = 5 * 1024 * 1024;
const assignmentSetting = document.querySelector('meta[name="speaking-assignment-url"]');
const downloadPractice = Boolean(assignmentSetting);

function assignmentUrl() {
  try {
    const url = new URL(assignmentSetting?.content.trim());
    return url.protocol === 'https:' ? url.href : '';
  } catch {
    return '';
  }
}

function renderSpeakingRecorder() {
  const assignment = downloadPractice ? assignmentUrl() : '';
  return `<section class="speaking-recorder" aria-labelledby="recording-title">
    <h5 id="recording-title">${downloadPractice ? 'Record and download' : 'Record and send'}</h5>
    <p>${downloadPractice ? 'Record your speaking task. Listen to it, then download it.' : 'Record your speaking task. Listen to it, then send it to your teacher.'}</p>
    <div class="controls">
      <button class="action" data-record type="button">Start recording</button>
      <button class="secondary" data-stop type="button" disabled>Stop recording</button>
    </div>
    <p>Up to ${recordingLimitSeconds} seconds</p>
    <p class="recording-message" data-record-status role="status"></p>
    <div data-record-review hidden>
      <audio data-take controls aria-label="Your recording"></audio>
      ${downloadPractice ? `<div class="controls">
        <a class="action" data-record-download download>Download recording</a>
        ${assignment ? `<a class="secondary" href="${escapeHTML(assignment)}" target="_blank" rel="noopener noreferrer">Open assignment</a>` : ''}
      </div>
      <p>${assignment ? 'Upload the file to your school assignment.' : 'Upload the file to the assignment your teacher gives you.'}</p>` :
      `<form data-send-form>
        <label>Your first name and class number
          <input name="student" maxlength="70" placeholder="e.g. Sam 12" required>
        </label>
        <label>Class code
          <input name="code" maxlength="14" placeholder="Ask your teacher" autocapitalize="characters" spellcheck="false" autocomplete="off" required>
        </label>
        <button class="action" type="submit">Send to teacher</button>
        <p class="recording-message" data-send-status role="status"></p>
      </form>`}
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
  const form = review.querySelector('[data-send-form]');
  const send = form?.querySelector('button');
  const sendStatus = form?.querySelector('[data-send-status]');
  const draft = speakingTakes.get(lessonId) ?? {};
  speakingTakes.set(lessonId, draft);

  let mic;
  let recorder;
  let autoStop;
  let url;
  let waiting = false;
  let closed = false;
  const canRecord = Boolean(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);
  if (!canRecord) status.textContent = 'This browser cannot record. Try Chrome, Edge or Safari on a device with a microphone.';

  function refresh() {
    const recording = recorder?.state === 'recording';
    record.disabled = !canRecord || waiting || recording || Boolean(draft.sending);
    stop.disabled = !recording;
    record.textContent = draft.blob ? 'Record again' : 'Start recording';
    review.hidden = !draft.blob || recording;
    if (form) {
      send.disabled = !draft.blob || Boolean(draft.sending || draft.sent);
      sendStatus.textContent = draft.message ?? '';
    }
  }

  function showTake() {
    if (url) URL.revokeObjectURL(url);
    if (draft.blob) {
      url = URL.createObjectURL(draft.blob);
      preview.src = url;
      if (download) {
        const extensions = {'audio/webm':'webm','audio/mp4':'m4a','audio/ogg':'ogg'};
        const extension = extensions[draft.blob.type.split(';')[0]] || 'webm';
        const date = new Date(Number(draft.id.split('-')[0])).toISOString().slice(0,10);
        download.href = url;
        download.download = 'S1CD-' + lessonId + '-' + date + '.' + extension;
      }
    }
    refresh();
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
            id:Date.now() + '-' + crypto.randomUUID(),
            sent:false,
            message:''
          });
          status.textContent = downloadPractice
            ? 'Listen to your recording before you download it.'
            : 'Listen to your recording before you send it.';
        } else if (!failed) {
          status.textContent = 'We could not save that recording. Please try again.';
        }
        showTake();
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

  if (form) form.onsubmit = async event => {
    event.preventDefault();
    if (!draft.blob || draft.sending || draft.sent) return;
    const student = form.elements.student.value.trim();
    const code = form.elements.code.value.trim();
    if (!student || !code) {
      sendStatus.textContent = 'Write your first name, class number and class code.';
      return;
    }
    draft.sending = true;
    draft.message = 'Sending your recording…';
    refresh();
    try {
      const response = await fetch('/api/speaking/' + draft.id, {
        method:'PUT',
        headers:{
          'Content-Type':draft.blob.type,
          'X-Lesson':lessonId,
          'X-Student':encodeURIComponent(student),
          'X-Class-Code':code
        },
        body:draft.blob
      });
      if (response.status === 403) throw new Error('Check the class code and try again.');
      if (response.status === 413 || response.status === 415) throw new Error('Please make a new, shorter recording.');
      if (response.status === 502) throw new Error('We could not confirm the email. Please try again.');
      if (!response.ok) throw new Error('Could not send it. Please try again.');
      draft.sent = true;
      draft.message = response.headers.get('X-Speaking-Delivery') === 'email'
        ? 'Emailed to your teacher.' : 'Sent to your teacher.';
    } catch (error) {
      draft.message = error instanceof TypeError ? 'Check your internet and try again.' : error.message;
    } finally {
      draft.sending = false;
      document.dispatchEvent(new Event('speaking-send-change'));
    }
  };

  document.addEventListener('speaking-send-change', refresh);
  showTake();
  return () => {
    closed = true;
    if (recorder?.state === 'recording') recorder.stop();
    releaseMic();
    preview.pause();
    if (url) URL.revokeObjectURL(url);
    document.removeEventListener('speaking-send-change', refresh);
  };
}

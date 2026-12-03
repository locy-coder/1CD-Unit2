const reviewGaps = [1,3,7,14,28];
const day = 24 * 60 * 60 * 1000;
const reviewDate = new Intl.DateTimeFormat('en-HK',{dateStyle:'medium',timeZone:'Asia/Hong_Kong'});

function schoolAssignmentLink() {
  const url = assignmentUrl();
  return url ? `<a class="secondary" href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer">Open assignment</a>` : '';
}

function studentDetails() {
  const form = document.querySelector('#student-form');
  if (!form.reportValidity()) return null;
  return [form.elements.studentName.value.trim(),form.elements.studentClass.value.trim(),form.elements.classNumber.value.trim()];
}

function downloadFile(text, type, filename) {
  const url = URL.createObjectURL(new Blob([text],{type}));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url),1000);
}

function downloadWriting(lesson, text) {
  const student = studentDetails();
  if (!student || !text.trim()) return false;
  const notes = ['S1CD English Studio',lesson.title,'Name: ' + student[0],
    'Class: ' + student[1],'Class number: ' + student[2],'',text.trim()];
  downloadFile(notes.join('\n'),'text/plain;charset=utf-8','S1CD-' + lesson.id + '.txt');
  return true;
}

function reportCell(value) {
  const text = String(value ?? '');
  const safe = /^[\s]*[=+\-@]/.test(text) ? "'" + text : text;
  return '"' + safe.replaceAll('"','""') + '"';
}

function setupStudentForm() {
  const form = document.querySelector('#student-form');
  const fields = ['studentName','studentClass','classNumber'];
  fields.forEach(key => form.elements[key].value = studentProfile[key] ?? '');
  form.addEventListener('input', () => {
    fields.forEach(key => studentProfile[key] = form.elements[key].value);
    save('studio-student-details',studentProfile);
  });
  form.querySelector('[data-school-assignment]').innerHTML = schoolAssignmentLink();
  form.addEventListener('submit', event => {
    event.preventDefault();
    const student = studentDetails();
    if (!student) return;
    const date = reviewDate.format(new Date());
    const rows = [
      ['Name','Class','Class number','Date (Hong Kong)'],[...student,date],[],
      ['Skill','Lesson','Progress','First check','Latest check','Best score','Answer checks','My answer','Extra answer']
    ];
    for (const skill of skills) for (const lesson of skill.lessons) {
      const quiz = quizRecords[lesson.id];
      const own = openResponses[lesson.id];
      const outOf = score => score == null ? '' : score + '/' + lesson.questions.length;
      const done = completed.has(lesson.id);
      const progress = done ? 'Done' : quiz?.checks || drafts[lesson.id] || own?.core ? 'In progress' : 'Not started';
      rows.push([skill.name,lesson.title,progress,outOf(quiz?.first),outOf(quiz?.score),outOf(quiz?.best),
        quiz?.checks || '',own?.core ?? '',own?.extra ?? '']);
    }
    rows.push([],['Hobby word','Reviews done','Next review (Hong Kong)']);
    for (const item of hobbyWords) {
      const record = reviews[item.word];
      rows.push([item.word,record?.count ?? 0,record?.next ? reviewDate.format(record.next) : '']);
    }
    downloadFile('\uFEFF' + rows.map(row => row.map(reportCell).join(',')).join('\r\n'),'text/csv;charset=utf-8','S1CD-progress.csv');
    form.querySelector('[role="status"]').textContent = 'Progress report downloaded. Upload it to your school assignment.';
  });
}

function renderGrammarDiagram(idea) {
  if (!idea?.diagram) return '';
  return `<div class="grammar-diagram" aria-label="Look at the words">${idea.diagram.map(([label,example,detail]) =>
    `<div><span>${escapeHTML(label)}</span><strong>${escapeHTML(example)}</strong>${detail ? `<small>${escapeHTML(detail)}</small>` : ''}</div>`
  ).join('')}</div>`;
}

function renderWordBank() {
  return `<section class="word-bank source" aria-labelledby="word-bank-title">
    <h5 id="word-bank-title">Hobby words</h5>
    <p>Look at the word. Listen to it. Say the word and its sentence.</p>
    <div class="word-list">${hobbyWords.map(item => `<div class="word-card">
      <strong>${escapeHTML(item.word)}</strong>
      <p>${escapeHTML(item.meaning)}</p>
      <p>${escapeHTML(item.example)}</p>
      <audio controls preload="none" src="${item.audio}" aria-label="Hear ${escapeHTML(item.word)}"></audio>
    </div>`).join('')}</div>
    <a class="secondary" href="#word-review">Review the words</a>
  </section>`;
}

function setupWordReview() {
  const body = document.querySelector('#word-review-body');
  const recordFor = word => reviews[word] ?? {count:0,next:0};
  const dueWords = () => hobbyWords.filter(({word}) => {
    const record = recordFor(word);
    return record.count < reviewGaps.length + 1 && record.next <= Date.now();
  });

  function showOverview() {
    const nextDates = hobbyWords.map(item => recordFor(item.word).next).filter(value => value > Date.now());
    const due = dueWords().length;
    let note = 'All six words are done. Try using them in another lesson.';
    if (due) note = due + (due === 1 ? ' word to review today.' : ' words to review today.');
    else if (nextDates.length) note = 'Next word review: ' + reviewDate.format(Math.min(...nextDates)) + '.';
    body.innerHTML = `<p>${note}</p>${due ? '<button class="secondary" type="button">Start word review</button>' : ''}`;
    const start = body.querySelector('button');
    if (start) start.onclick = showWord;
  }

  function showWord() {
    const [item] = dueWords();
    if (!item) {
      showOverview();
      return;
    }
    const record = recordFor(item.word);
    const question = record.count % 2 === 0 ? item.meaning : item.gap;
    const others = shuffle(hobbyWords.filter(word => word !== item)).slice(0,2);
    const choices = shuffle([item,...others]);
    body.innerHTML = `<p><strong>${escapeHTML(question)}</strong></p>
      <div class="controls">${choices.map((choice,index) => `<button type="button" class="secondary" data-word="${index}">${escapeHTML(choice.word)}</button>`).join('')}</div>
      <p class="recording-message" data-word-status role="status"></p>
      <div data-word-result hidden>
        <p>${escapeHTML(item.example)}</p>
        <audio controls preload="none" src="${item.audio}" aria-label="Hear ${escapeHTML(item.word)}"></audio>
        <button class="secondary" type="button" data-next-word>Next word</button>
      </div>`;
    const buttons = [...body.querySelectorAll('[data-word]')];
    const status = body.querySelector('[data-word-status]');
    buttons.forEach((button,index) => button.onclick = () => {
      if (choices[index] !== item) {
        status.textContent = 'Try another word.';
        button.disabled = true;
        return;
      }
      buttons.forEach(option => option.disabled = true);
      const gap = reviewGaps[record.count];
      reviews[item.word] = {count:record.count + 1,next:gap ? Date.now() + gap * day : 0};
      save('studio-word-reviews',reviews);
      status.innerHTML = `<span class="answer-heart" aria-hidden="true">♥</span> Right: <strong>${escapeHTML(item.word)}</strong>.`;
      body.querySelector('[data-word-result]').hidden = false;
      const next = body.querySelector('[data-next-word]');
      next.onclick = showWord;
      next.focus();
    });
    body.querySelector('button').focus();
  }
  showOverview();
}

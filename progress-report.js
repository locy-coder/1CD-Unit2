function wrapReportText(context, value, width) {
  const lines = [];
  for (const paragraph of value.split(/\r\n|\r|\n/)) {
    let line = '';
    for (const word of paragraph.split(/(\s+)/)) {
      const candidate = line ? line + word : word.trimStart();
      if (context.measureText(candidate).width <= width) {
        line = candidate;
        continue;
      }
      if (line.trim()) lines.push(line.trimEnd());
      line = '';
      for (const character of word.trimStart()) {
        if (line && context.measureText(line + character).width > width) {
          lines.push(line);
          line = '';
        }
        line += character;
      }
    }
    lines.push(line.trimEnd());
  }
  return lines;
}

function makeProgressReport({student,date,groups,vocabulary}) {
  const width = 595;
  const height = 842;
  const margin = 38;
  const right = width - margin;
  const bodyWidth = right - margin;
  const bottom = 782;
  const ink = '#211b3b';
  const purple = '#594091';
  const pages = [];
  const canvas = document.createElement('canvas');
  canvas.width = width * 2;
  canvas.height = height * 2;
  const context = canvas.getContext('2d',{alpha:false});
  if (!context) throw new Error('PDF rendering is unavailable');
  context.scale(2,2);
  context.textBaseline = 'top';
  let y;

  function font(size, weight) {
    context.font = weight + ' ' + size + 'px Arial, "PingFang HK", "Microsoft JhengHei", "Noto Sans CJK HK", sans-serif';
  }

  function text(value, x, top, {size=10,weight=500,color=ink,align='left'}={}) {
    font(size,weight);
    context.fillStyle = color;
    context.textAlign = align;
    context.fillText(value,x,top);
  }

  function rectangle(color, x, top, w, h) {
    context.fillStyle = color;
    context.fillRect(x,top,w,h);
  }

  function savePage() {
    rectangle('#e4dcec',margin,800,bodyWidth,1);
    text('S1CD English Studio',margin,810,{size:9,color:purple});
    text('Page ' + (pages.length + 1),right,810,{size:9,color:purple,align:'right'});
    const jpeg = canvas.toDataURL('image/jpeg',.93);
    if (!jpeg.startsWith('data:image/jpeg;base64,')) throw new Error('PDF image could not be created');
    pages.push(Uint8Array.from(atob(jpeg.slice(jpeg.indexOf(',') + 1)),character => character.charCodeAt(0)));
  }

  function openPage(title) {
    if (y !== undefined) savePage();
    rectangle('#ffffff',0,0,width,height);
    rectangle('#eee8fb',0,0,width,91);
    rectangle('#594091',0,0,width,5);
    text('S1CD ENGLISH STUDIO',margin,24,{size:10,weight:800,color:purple});
    text(date + ' · Hong Kong',right,24,{size:10,color:purple,align:'right'});
    text(title,margin,45,{size:28,weight:800});
    y = 108;
  }

  function heading(value) {
    text(value,margin,y,{size:14,weight:700});
    y += 21;
  }

  openPage('Progress report');
  const fields = [
    ['Name',student[0],margin,296],
    ['Class',student[1],margin + 312,77],
    ['Class number',student[2],margin + 410,109]
  ];
  let fieldDepth = 0;
  for (const [label,value,x,fieldWidth] of fields) {
    text(label,x,y,{size:9,weight:700,color:purple});
    font(12,600);
    const lines = wrapReportText(context,value,fieldWidth);
    lines.forEach((line,index) => text(line,x,y + 14 + index * 15,{size:12,weight:600}));
    fieldDepth = Math.max(fieldDepth,lines.length);
  }
  y += 23 + fieldDepth * 15;
  const lessons = groups.flatMap(group => group.lessons);
  text(lessons.filter(lesson => lesson.done).length + ' of ' + lessons.length + ' lessons done',
    margin,y,{size:11,weight:700,color:purple});
  y += 24;

  heading('Lesson results');
  const scoreColumns = [344,405,462,526];
  rectangle('#eae2f7',margin,y,bodyWidth,21);
  text('Lesson',margin + 8,y + 5,{weight:700});
  text('Progress',253,y + 5,{weight:700});
  ['First check','Latest check','Best score','Checks'].forEach((label,index) =>
    text(label,scoreColumns[index],y + 5,{size:9,weight:700,align:'center'}));
  y += 21;

  for (const group of groups) {
    rectangle('#f2edf9',margin,y,bodyWidth,17);
    text(group.name,margin + 8,y + 3,{size:9,weight:800,color:purple});
    y += 17;
    for (const lesson of group.lessons) {
      text(lesson.title,margin + 8,y + 3,{size:9.5});
      text(lesson.status,253,y + 3,{size:9.5,color:lesson.done ? '#24593a' : ink});
      lesson.scores.forEach((score,index) =>
        text(score,scoreColumns[index],y + 3,{size:9.5,weight:index === 2 ? 700 : 500,align:'center'}));
      rectangle('#ebe6f1',margin,y + 17,bodyWidth,.5);
      y += 18;
    }
  }

  y += 14;
  if (y + 42 + vocabulary.length * 18 > bottom) openPage('Progress report');
  heading('Word review');
  rectangle('#eae2f7',margin,y,bodyWidth,21);
  text('Hobby word',margin + 8,y + 5,{weight:700});
  text('Reviews done',284,y + 5,{weight:700,align:'center'});
  text('Next review',right - 8,y + 5,{weight:700,align:'right'});
  y += 21;
  for (const [word,count,next] of vocabulary) {
    text(word,margin + 8,y + 3);
    text(count,284,y + 3,{align:'center'});
    text(next,right - 8,y + 3,{align:'right'});
    rectangle('#ebe6f1',margin,y + 17,bodyWidth,.5);
    y += 18;
  }

  const answered = lessons.filter(lesson => lesson.answer || lesson.extra);
  if (answered.length) openPage('Your answers');
  for (const lesson of answered) {
    if (y + 66 > bottom) openPage('Your answers');
    heading(lesson.title);
    for (const [label,answer] of [['My answer',lesson.answer],['Extra answer',lesson.extra]]) {
      if (!answer) continue;
      if (y + 34 > bottom) openPage('Your answers');
      text(label,margin,y,{weight:700,color:purple});
      y += 16;
      font(11,500);
      for (const line of wrapReportText(context,answer,bodyWidth)) {
        if (y + 15 > bottom) openPage('Your answers');
        text(line,margin,y,{size:11});
        y += 15;
      }
      y += 9;
    }
    y += 8;
  }
  savePage();
  return makeImagePdf(pages,width,height,canvas.width,canvas.height);
}

// Each PDF page embeds the finished report image, with no form fields or editable text layers.
function makeImagePdf(pages, width, height, pixelWidth, pixelHeight) {
  const encoder = new TextEncoder();
  const parts = [];
  const offsets = [0];
  let byteLength = 0;

  function append(value) {
    const bytes = typeof value === 'string' ? encoder.encode(value) : value;
    parts.push(bytes);
    byteLength += bytes.byteLength;
  }

  function object(id, ...contents) {
    offsets[id] = byteLength;
    append(id + ' 0 obj\n');
    contents.forEach(append);
    append('\nendobj\n');
  }

  append('%PDF-1.4\n');
  append(Uint8Array.of(37,226,227,207,211,10));
  object(1,'<< /Type /Catalog /Pages 2 0 R >>');
  const references = pages.map((_,index) => (3 + index * 3) + ' 0 R').join(' ');
  object(2,'<< /Type /Pages /Count ' + pages.length + ' /Kids [' + references + '] >>');
  pages.forEach((image,index) => {
    const page = 3 + index * 3;
    object(page,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + width + ' ' + height +
      '] /Resources << /XObject << /Sheet ' + (page + 1) + ' 0 R >> >> /Contents ' + (page + 2) + ' 0 R >>');
    object(page + 1,'<< /Type /XObject /Subtype /Image /Width ' + pixelWidth + ' /Height ' + pixelHeight +
      ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + image.length +
      ' >>\nstream\n',image,'\nendstream');
    const draw = 'q\n' + width + ' 0 0 ' + height + ' 0 0 cm\n/Sheet Do\nQ\n';
    object(page + 2,'<< /Length ' + draw.length + ' >>\nstream\n',draw,'endstream');
  });
  const xref = byteLength;
  append('xref\n0 ' + offsets.length + '\n0000000000 65535 f \n');
  offsets.slice(1).forEach(offset => append(String(offset).padStart(10,'0') + ' 00000 n \n'));
  append('trailer\n<< /Size ' + offsets.length + ' /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF\n');
  return new Blob(parts,{type:'application/pdf'});
}

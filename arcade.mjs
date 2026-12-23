import { CircleUserRound, CreditCard, ShieldCheck, CircleHelp, BriefcaseBusiness, ClipboardCheck, Code, Component, FileText, GraduationCap, Layers, MousePointer2, PanelsTopLeft, PenTool, Search, Users } from 'lucide-react';
import { createRoot } from 'react-dom/client';
import { ReviewOutcomes } from './components/review-outcomes';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ShinyButton } from './components/ui/shiny-button';
import {tracks,lessons,questions,isCorrect} from './public/content.mjs';

const view=document.querySelector('#view');

const appName='design-arcade-v1';
let progress;
try { progress=JSON.parse(localStorage.getItem(appName))??{coins:0,done:{},games:0}; }
catch { progress={coins:0,done:{},games:0}; }
let exercise={};
let game=null;
let busy=false;
let notice='';
let playerName=progress.displayName ?? '';
let generation=0;
const escape=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const route=()=>location.hash.slice(1)||'learn';
function save(){localStorage.setItem(appName,JSON.stringify(progress));window.dispatchEvent(new Event('arcade-progress'));}
function shiny(label, props) {
  return renderToStaticMarkup(createElement(ShinyButton, props, label));
}
function button(label, action, kind='primary', props={}) {
  return shiny(label, {className:kind, 'data-action':action, ...props});
}
function icon(id){
  const shapes={
    hierarchy:'<path d="M5 7h26M5 15h19M5 23h12M5 31h8"/>',
    contrast:'<circle cx="18" cy="18" r="12"/><path d="M18 6a12 12 0 0 0 0 24Z" fill="currentColor"/>',
    proximity:'<rect x="6" y="6" width="8" height="8" rx="2"/><rect x="17" y="6" width="8" height="8" rx="2"/><rect x="6" y="17" width="8" height="8" rx="2"/><rect x="24" y="24" width="7" height="7" rx="2"/>',
    hick:'<path d="M18 31V17m0 0L7 6m11 11L29 6M7 14V6h8m6 0h8v8"/>',
    fitts:'<circle cx="18" cy="18" r="12"/><circle cx="18" cy="18" r="6"/><circle cx="18" cy="18" r="1" fill="currentColor"/>',
    hci:'<rect x="5" y="6" width="26" height="18" rx="3"/><path d="M18 24v6m-6 0h12M11 13l3 3 5-5"/>',
    heuristics:'<rect x="8" y="5" width="20" height="26" rx="3"/><path d="m12 13 2 2 4-4m-6 12 2 2 4-4m3-8h3m-3 10h3"/>',
    prevention:'<path d="M18 4l11 5v8c0 7-5 12-11 15-6-3-11-8-11-15V9Z"/><path d="m13 18 3 3 7-7"/>',
    research:'<circle cx="15" cy="15" r="9"/><path d="m22 22 9 9"/>',
    bolt:'<path d="m20 3-13 17h10l-1 13 13-17H19z" fill="currentColor"/>'
  };
  return `<svg viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shapes[id]}</svg>`;
}
function learn(){
  const next=lessons.find(lesson=>!progress.done[lesson.id])??lessons[0];
  const lessonButton=shiny('Try a lesson →',{href:'#lesson/'+next.id,className:'invite-start'});
  return `<section class="hero">
        <div class="hero-pointers" aria-hidden="true"><span class="pointer-mira">Mira</span><span class="pointer-kai">Kai</span></div>
    <div class="hero-copy"><h1>Good design starts<br>with <em>practice.</em></h1><p>Learn the principles. Try them on an interface.<br>Challenge other designers in a live quiz.</p>

    <div class="hero-actions">${lessonButton}<a class="arena-shortcut" href="#arena">Enter quiz arena →</a></div></div>
    <div class="hero-lessons" aria-label="Featured lessons">${['proximity','contrast','hierarchy','fitts','hick'].map(id=>{
      const lesson=lessons.find(item=>item.id===id);
      return `<div class="poster poster-${id}"><strong>${lesson.title}</strong><small>${lesson.time} min · Lesson</small><div class="poster-art" aria-hidden="true"><i></i><i></i><i></i></div></div>`;
    }).join('')}</div>
  </section>
  <section class="curriculum"><div class="path-intro"><div class="float-field">${['hierarchy','contrast','fitts','hick','proximity','heuristics'].map((id,i)=>`<span class="float-tile tile-${i}" aria-hidden="true">${icon(id)}</span>`).join('')}</div><div class="section-title"><div><p class="eyebrow"><span></span> LEARNING PATH</p><h2>Design principles,<br>one lesson at a time.</h2><p>From the first principles to evaluating real interfaces.</p></div><span class="completion"><i></i> ${Object.keys(progress.done).length} of ${lessons.length} complete</span></div></div>
  <div class="track-decks subject-posters">${tracks.map(track=>{
    const {artwork, subhead, description} = {
      'visual-foundations': {artwork: 'hierarchy', subhead: 'Guide the eye', description: 'Use size, spacing, and contrast to show readers where to look first.'},
      'interaction-laws': {artwork: 'fitts', subhead: 'Make choices easier', description: 'Try changing a menu or a tap target to see how it affects the next move.'},
      'ux-research': {artwork: 'research', subhead: 'Study how people use a product', description: 'Plan a study, choose a method, and turn observations into design decisions you can test.'},
      'design-systems': {artwork: 'proximity', subhead: 'From one button to a shared system', description: 'Learn how teams turn design decisions into reusable components, document how to use them, and keep design and code in sync.'},
      'ia-flows': {artwork: 'hick', subhead: 'From product structure to user action', description: 'Organize content, map screens, and trace the routes people take to complete a task. Learn when to use a sitemap, task flow, or user flow.'},
      hci: {artwork: 'hci', subhead: 'Spot usability issues', description: 'Use Nielsen’s heuristics to explain where people get stuck and how to help.'}
    }[track.id];
    return `<a class="subject-poster" href="#subject/${track.id}" aria-label="Explore ${track.name}" aria-describedby="summary-${track.id}">
      <span class="subject-mark">${icon(artwork)}</span>
      <div class="subject-intro"><h3>${track.name}</h3><p class="subject-subhead">${subhead}</p><p id="summary-${track.id}">${description}</p></div>
      <div class="subject-action"><span class="button shiny-cta"><span>Explore →</span></span></div>
    </a>`;
  }).join('')}</div>
  </section>
  <section class="why-arcade" aria-labelledby="benefits-heading">
    <h2 id="benefits-heading">Why learn with Design Arcade?</h2>
    <div class="why-grid">
      <article class="why-tile why-wide">
        <div><h3>See a design decision in action.</h3><p>Change the emphasis on a receipt and see where your eye lands.</p></div>
        <div class="why-paper" aria-hidden="true"><small>Visual hierarchy</small><b>Order summary</b><div class="why-line"><span>Subtotal</span>₹800</div><div class="why-line"><span>Delivery</span>₹120</div><div class="why-total">Total <strong>₹920</strong></div></div>
      </article>
      <article class="why-tile">
        <div class="why-number">${tracks.find(track=>track.id==='interaction-laws').lessons.length}</div>
        <div><h3>Laws &amp; effects</h3><p>Explore what shapes each click and choice.</p></div>
      </article>
      <article class="why-tile">
        <div class="why-round" role="radiogroup" aria-label="Quiz round preview">
          <small>Quiz round</small>
          <div class="why-steps">${[1,2,3,4,5].map(round => `<label>
            <input type="radio" name="preview-round" aria-label="Round ${round} of 5" ${round === 1 ? 'checked' : ''}>
            <span aria-hidden="true">${round}</span>
          </label>`).join('')}</div>
        </div>
        <div><h3>Test your recall.</h3><p>Play five timed questions solo or with friends.</p></div>
      </article>
      <article class="why-tile why-wide">
        <div><h3>Give sharper design feedback.</h3><p>Use Nielsen’s ten heuristics to pinpoint a usability issue and explain a fix.</p></div>
        <div class="why-paper" aria-hidden="true"><small>Design review</small><b>Saving changes</b><div class="why-note">Before <span>Submit</span></div><div class="why-note">After <strong>✓ Changes saved</strong></div></div>
      </article>
      <article class="why-tile why-wide why-progress">
        <div><h3>Track your progress with Design Arcade.</h3><p>See which lessons you’ve finished and when you practiced each week.</p></div>
        ${landingPracticeChart()}
      </article>
    </div>
  </section>
  <section class="learning-outcomes" aria-labelledby="outcomes-heading">
    <h2 id="outcomes-heading">What you’ll take into<br>your next design review</h2>
    <div id="review-outcomes"></div>
  </section>
  <section class="practice-invite" aria-labelledby="invite-title">
    <div class="invite-copy">
      <h2 id="invite-title">Put one principle<br>into <em>practice.</em></h2>
      <p>Pick a lesson, compare two designs, and see what a single change can do.</p>
      <div class="invite-actions">${lessonButton}<a href="#arena">Play a quiz →</a></div>
    </div>
    <div class="invite-fan">${['fitts','contrast','hierarchy'].map(id=>{
      const lesson=lessons.find(item=>item.id===id);
      return `<div class="invite-card"><small>${lesson.time} min · Interactive lesson</small><h3>${lesson.title}</h3><p>${lesson.summary}</p><span aria-hidden="true">${icon(id)}</span></div>`;
    }).join('')}</div>
  </section>`;
}
function example(lesson,choice){
  const active=choice??0;
  const previews={
    hierarchy:`<div class="receipt ${active===1?'emphasis':''}"><span>CHECKOUT SUMMARY</span><div>Subtotal <b>₹800</b></div><div class="total">Order total <b>₹920</b></div></div>`,
    contrast:`<div class="contrast-sample ${active===1?'high':''}">Your payment is due Friday.</div>`,
    proximity:`<div class="field-sample ${active===1?'even':''}"><span>Full name</span><i></i><span>Email address</span><i></i></div>`,
    hick:active===1?'<div class="menu-sample"><span>Profile ›</span><span>Privacy & security ›</span><span>Preferences ›</span></div>':'<div class="menu-sample"><span>Language</span><span>Password</span><span>Email</span><span>Visibility</span><span>Theme</span><span>Notifications</span></div>',
    fitts:`<div class="target-sample ${active===1?'far':''}"><i></i><span>TARGET</span></div>`,
    hci:active===1?'<div class="story-sample"><b>Task observation</b><span>“I thought Renew meant signing in again.”</span></div>':'<div class="story-sample"><b>New kiosk theme</b><span>Yellow buttons · New typography</span></div>',
    heuristics:active===0?'<div class="story-sample"><b>Uploading portfolio.pdf · 65%</b><progress value="65" max="100"></progress></div>':'<div class="story-sample"><b>portfolio.pdf</b><span>Upload</span></div>',
    prevention:active===0?'<div class="story-sample"><b>Project deleted</b><span>All shared files were removed.</span></div>':'<div class="story-sample"><b>Delete “Portfolio review”?</b><span>This permanently removes the project and shared files.</span><div>Cancel · Delete project</div></div>'
  };
  return previews[lesson.id] ?? `<div class="story-sample"><b>Proposed design</b><span>${lesson.options[active]}</span></div>`;
}
const heuristicExamples=[
  ['Visibility of system status','Show when a file is uploading and when it has finished.'],
  ['Match between system and the real world','Use “Shopping cart” in place of a database term.'],
  ['User control and freedom','Let people cancel an edit or undo a change.'],
  ['Consistency and standards','Use the same label and icon for the same action throughout the product.'],
  ['Error prevention','Block an end date that falls before the start date.'],
  ['Recognition rather than recall','Show recently opened files so people can recognize them.'],
  ['Flexibility and efficiency of use','Offer keyboard shortcuts alongside visible controls.'],
  ['Aesthetic and minimalist design','Keep information that supports the current task easy to find.'],
  ['Help users recognize, diagnose, and recover from errors','Explain which field needs attention and how to fix it.'],
  ['Help and documentation','Make task-specific help searchable and easy to follow.']
];
function heuristicGuide(){
  return `<details class="heuristic-guide"><summary>Explore the ten heuristics</summary><dl>${heuristicExamples.map(([name,example])=>`<dt>${name}</dt><dd>${example}</dd>`).join('')}</dl></details>`;
}
const returnExamples = [
  ['Group returns under Orders and label the entry “Start a return.”', 'Information architecture', 'This decision sets the organization and language.'],
  ['Account → Orders → Order details. Help → Returns policy.', 'Sitemap', 'These paths show relationships between pages.'],
  ['Select item → Choose reason → Confirm return.', 'Task flow', 'This sequence follows one eligible return from start to finish.'],
  ['Signed in? Open order history. Guest? Verify the order by email. Then check eligibility.', 'User flow', 'Different starting conditions lead to different routes.']
];
function artifactPractice() {
  const options = returnExamples.map(([,name]) => `<option>${name}</option>`).join('');
  return `<div class="artifact-practice"><h2>Match the returns examples</h2>${returnExamples.map(([prompt], index) =>
    `<label>${prompt}<select data-artifact="${index}"><option value="">Choose an artifact</option>${options}</select><span aria-live="polite"></span></label>`
  ).join('')}</div>`;
}
view.addEventListener('change', event => {
  const select = event.target.closest('select[data-artifact]');
  if (!select) return;
  const [,name,reason] = returnExamples[Number(select.dataset.artifact)];
  select.nextElementSibling.textContent = select.value ? (select.value === name ? 'Correct. ' + reason : 'Try again. ' + reason) : '';
});
const courseGuides = {
  'visual-foundations': {
    icon:'hierarchy', intro:'Shape what people notice first with type, space, color, and composition.',
    modules:[['Directing attention',6],['Type, color, and composition',8]],
    skills:['Create a clear reading order','Group related elements','Choose legible type','Adapt layouts across screens'],
    audience:[['Design students', GraduationCap], ['Interface designers', PanelsTopLeft], ['Visual designers', PenTool]]
  },
  'interaction-laws': {
    icon:'fitts', intro:'Use principles of perception, movement, and memory to explain how people interact with interfaces.',
    modules:[['Decisions and movement',7],['Perceptual grouping',6],['Attention and behavior',9]],
    skills:['Size interactive targets','Reduce choice overload','Recognize perceptual groups','Form testable design predictions'],
    audience:[['Interaction designers', MousePointer2], ['Product designers', Layers], ['UX students', GraduationCap]]
  },
  hci: {
    icon:'hci', intro:'Evaluate everyday interfaces using Nielsen’s ten usability heuristics.',
    modules:[['Understanding HCI',2],['Feedback, control, and prevention',5],['Recognition, efficiency, and recovery',5]],
    skills:['Observe a task in context','Identify usability issues','Explain the impact of an error','Recommend a concrete fix'],
    audience:[['UX students', GraduationCap], ['Product designers', Layers], ['Design reviewers', ClipboardCheck]]
  },
  'design-systems': {
    icon:'proximity', intro:'Learn how teams turn individual design decisions into components they can share and maintain.',
    modules:[['Understand and use a system',3],['Build the foundations',4],['Ship and maintain',3]],
    skills:['Select an existing pattern','Define semantic tokens','Specify component behavior','Plan a component migration'],
    audience:[['UI designers', PanelsTopLeft], ['Frontend developers', Code], ['Design system contributors', Component]]
  },
  'ia-flows': {
    icon:'hick', intro:'Organize content and map the routes people take from a first visit to a completed task.',
    modules:[['Structure and findability',4],['Tasks, routes, and decisions',4]],
    skills:['Distinguish IA from a sitemap','Test navigation labels','Map a successful task','Account for alternate routes'],
    audience:[['UX designers', MousePointer2], ['Content designers', FileText], ['Product teams', Users]]
  },
  'ux-research': {
    icon:'research', intro:'Plan, run, and analyze UX research, from choosing the right method to sharing evidence your team can act on.',
    modules:[['Plan a study',5],['Run research sessions',6],['Analyze and share findings',4]],
    skills:['Frame a research question','Recruit and obtain consent','Choose qualitative and quantitative methods','Turn evidence into a recommendation'],
    audience:[['Junior UX researchers', Search], ['Product managers', BriefcaseBusiness], ['Product and UX designers', Layers]]
  }
};
function syllabusGroups(track) {
  const sequence = [...(track.readings ?? []), ...track.lessons];
  let offset = 0;
  return courseGuides[track.id].modules.map(([title,count]) => {
    const entries = sequence.slice(offset,offset + count);
    offset += count;
    return {title,entries};
  });
}
function subjectPage(track){
  const guide = courseGuides[track.id];
  const sequence = [...(track.readings ?? []), ...track.lessons];
  const complete = sequence.filter(lesson => progress.done[lesson.id]).length;
  const next = sequence.find(lesson => !progress.done[lesson.id]) ?? sequence[0];
  const action = shiny(complete === sequence.length ? 'Review course →' : complete ? 'Continue course →' : 'Start course for free →', {href:'#lesson/'+next.id});
  const duration = sequence.reduce((sum, lesson) => sum + Number(lesson.time), 0);
  const modules = syllabusGroups(track).map(({title,entries},index)=>{
    return `<details class="course-module" ${entries.includes(next)?'open':''}><summary><span>Module ${index+1}</span> ${title}</summary><ul>${entries.map(lesson=>`<li><a href="#lesson/${lesson.id}"><span>${lesson.title}</span><small>${progress.done[lesson.id]?'✓ Complete':lesson.time+' min'}</small></a></li>`).join('')}</ul></details>`;
  }).join('');
  return `<section class="subject-page course-view">
    <header class="course-head"><div><nav aria-label="Breadcrumb"><a class="back" href="#learn">Learning path</a> / ${track.name}</nav>
    <h1>${track.name}</h1><p>${guide.intro}</p>${action}</div>
    <div class="course-art" aria-hidden="true"><i></i><b>${icon(guide.icon)}</b><em>${icon('heuristics')}</em></div></header>
    <div class="course-facts">${[[sequence.length,'Lessons'],[guide.modules.length,'Modules'],[duration+' min','Estimated study time'],['Self-paced','Online course']].map(([value,label])=>`<div><b>${value}</b><small>${label}</small></div>`).join('')}</div>
    <div class="course-layout"><div class="course-content">
    <section><h2>About this course</h2><p>${track.introduction}</p></section>
    <section><h2>Skills you’ll learn</h2><ul class="course-skills">${guide.skills.map(skill=>`<li>${skill}</li>`).join('')}</ul></section>
    <section><h2>Who this course is for</h2><ul class="course-audience">${guide.audience.map(([role, Icon])=>`<li>${renderToStaticMarkup(createElement(Icon, {size:26, strokeWidth:1.6, fill:'none', 'aria-hidden':true}))}<span>${role}</span></li>`).join('')}</ul></section>
    <section><h2>Syllabus</h2><div>${modules}</div></section></div>
    <aside class="course-progress"><div class="course-seal" aria-hidden="true">${icon(guide.icon)}</div><h2>Your course progress</h2>
    <p>${complete} of ${sequence.length} lessons completed</p><progress aria-label="Course completion" value="${complete}" max="${sequence.length}"></progress>${action}</aside></div></section>`;
}
function lessonPage(lesson){
  const track=tracks.find(item=>item.lessons.includes(lesson)||item.readings?.includes(lesson));
  progress.startedCourses ??= {};
  if (!progress.startedCourses[track.id]) {
    progress.startedCourses[track.id] = true;
    save();
  }
  const answer=exercise[lesson.id]??{};
  const sequence=[...(track.readings??[]), ...track.lessons];
  const next=sequence[sequence.indexOf(lesson)+1];
  return `<a class="back" href="#subject/${track.id}">← ${track.name}</a><div class="lesson-page">
  <section class="lesson-copy"><span class="lesson-icon ${track.color}">${icon(lesson.icon)}</span><p class="eyebrow">${track.label} · ${lesson.time} MIN</p><h1>${lesson.title}</h1><p class="intro">${lesson.concept}</p>${lesson.id==='heuristics'?heuristicGuide():''}${lesson.id==='ia-comparison'?artifactPractice():''}${lesson.source?`<a class="source" href="${lesson.source}" target="_blank" rel="noopener noreferrer">Read Nielsen’s ten heuristics ↗</a>`:''}</section>
  <section class="lab"><p class="eyebrow"><span></span> TRY IT</p><h2>Test the principle</h2><p>${lesson.task}</p><div class="lab-demo ${track.color}" aria-live="polite">${example(lesson,answer.choice)}</div><div class="choice-row">${lesson.options.map((text,index)=>button(text,'pick','choice',{'data-choice':index,'aria-pressed':answer.choice===index})).join('')}</div>
  ${answer.checked!==undefined?`<div class="feedback ${answer.checked?'good':'retry'}" role="status"><b>${answer.checked?'That’s right!':'Try the other version.'}</b> ${answer.checked?lesson.feedback:'Compare how the two examples affect the task.'}</div>`:''}
  <div class="lab-actions">${button('Check answer','check','primary',{disabled:answer.choice===undefined})}${answer.checked?shiny(next?'Next lesson →':'Back to subject →',{href:next?'#lesson/'+next.id:'#subject/'+track.id,className:'secondary'}):''}</div></section></div>`;
}
function progressCourse(track) {
  const groups = syllabusGroups(track);
  const entries = groups.flatMap(group => group.entries);
  const completed = entries.filter(lesson => progress.done[lesson.id]).length;
  return `<details class="progress-course"><summary><strong>${track.name}</strong><small>${completed} / ${entries.length} complete</small></summary>
    <div class="progress-syllabus">${groups.map(({title,entries}, index) => `<details class="progress-module">
      <summary><strong>Module ${index + 1}. ${title}</strong><small>${entries.length} lessons</small></summary>
      <ul>${entries.map(lesson => `<li><a href="#lesson/${lesson.id}"><span>${lesson.title}</span><small>${progress.done[lesson.id] ? '<span class="lesson-done-tick" aria-hidden="true">✓</span>Complete' : 'Start →'}</small></a></li>`).join('')}</ul>
    </details>`).join('')}</div></details>`;
}
function localDay(date) {
  return [date.getFullYear(), String(date.getMonth()+1).padStart(2,'0'), String(date.getDate()).padStart(2,'0')].join('-');
}
function recordPractice() {
  progress.practiceDays ??= {};
  progress.practiceDays[localDay(new Date())] = true;
  save();
}
function streakCard() {
  const days = progress.practiceDays ?? {};
  const today = new Date();
  const practicedToday = Boolean(days[localDay(today)]);
  const cursor = new Date(today);
  if (!practicedToday) cursor.setDate(cursor.getDate()-1);
  let count = 0;
  while (days[localDay(cursor)]) {
    count++;
    cursor.setDate(cursor.getDate()-1);
  }
  const monday = new Date(today);
  monday.setDate(monday.getDate() - (today.getDay()+6)%7);
  const week = Array.from({length:7}, (_,index)=>{
    const date = new Date(monday);
    date.setDate(date.getDate()+index);
    const active = Boolean(days[localDay(date)]);
    const current = date.toDateString() === today.toDateString();
    const label = date.toLocaleDateString('en',{weekday:'long',month:'short',day:'numeric'}) + (active ? ', practiced' : ', no activity');
    return `<li class="${active?'practiced':''}" ${current?'aria-current="date"':''}><abbr title="${label}" aria-label="${label}">${date.toLocaleDateString('en',{weekday:'narrow'})}</abbr></li>`;
  }).join('');
  const hint = practicedToday ? 'You practiced today. Come back tomorrow.' : count ? 'Finish a lesson or quiz today to keep your streak.' : 'Finish a lesson or quiz to start a streak.';
  return `<div class="streak-card"><a class="streak-open" href="#progress/streak">Practice streak <span aria-hidden="true">→</span></a><div class="streak-count"><strong>${count}</strong> ${count===1?'day':'days'} ${icon('bolt')}</div><ol aria-label="Practice this week">${week}</ol><p>${hint}</p><small class="streak-hint">Tap to see your progress</small></div>`;
}
function offsetDay(date, amount) {
  const shifted = new Date(date);
  shifted.setDate(shifted.getDate() + amount);
  return shifted;
}
function landingPracticeChart() {
  const history = progress.practiceDays ?? {};
  const sample = !Object.keys(history).length;
  const today = new Date();
  const monday = offsetDay(today,-((today.getDay()+6)%7));
  const bars = Array.from({length:7}, (_,i)=>{
    const start = offsetDay(monday,(i-6)*7);
    const count = sample ? [2,4,3,5,4,6,7][i] : Array.from({length:7},(_,day)=>history[localDay(offsetDay(start,day))]).filter(Boolean).length;
    const label = start.toLocaleDateString('en',{month:'short',day:'numeric'});
    const detail = `Week of ${label} · ${count} practice ${count===1?'day':'days'}`;
    return `<button type="button" class="practice-bar" aria-label="${detail}" data-detail="${detail}"><i style="height:${count/7*100}%"></i><small>${label}</small></button>`;
  });
  return `<figure class="landing-practice"><figcaption>${sample?'Example practice history':'Your practice history'}</figcaption><output>Practice days per week</output><div class="practice-bars">${bars.join('')}</div></figure>`;
}
function showPracticeBar(event) {
  const bar = event.target.closest('.practice-bar');
  if(bar) bar.closest('figure').querySelector('output').textContent = bar.dataset.detail;
}
for(const event of ['pointerover','focusin','click']) view.addEventListener(event,showPracticeBar);

function practiceWeek(selectedKey) {
  const today = new Date();
  const todayKey = localDay(today);
  const candidate = new Date(selectedKey + 'T12:00:00');
  const selected = localDay(candidate) === selectedKey && selectedKey <= todayKey ? candidate : today;
  const monday = offsetDay(selected, -((selected.getDay()+6)%7));
  const dates = Array.from({length:7}, (_,i)=>offsetDay(monday,i));
  const format = (date, options) => date.toLocaleDateString('en',options);
  const days = progress.practiceDays ?? {};
  let total = 0;
  const points = dates.map(date=>{
    const key = localDay(date);
    if(days[key]) total++;
    return {date,key,total,future:key>todayKey};
  });
  const weekLink = date => '#progress/streak/'+localDay(date);
  const previous = offsetDay(selected,-7);
  const following = offsetDay(selected,7);
  const currentWeek = localDay(dates[6]) >= todayKey;
  const selectedDate = localDay(selected);
  return `<article class="week-page"><a class="back" href="#progress">← My progress</a>
    <header class="page-heading"><h1>Practice streak</h1><p>Track the days you finish a lesson or quiz.</p></header>
    <section class="week-panel"><div class="week-toolbar"><h2>${format(monday,{month:'short',day:'numeric'})} – ${format(dates[6],{month:'short',day:'numeric',year:'numeric'})}</h2>
    <div><a href="${weekLink(previous)}" aria-label="Previous week">←</a>${currentWeek?'<button disabled aria-label="Next week">→</button>':`<a href="${weekLink(following>today?today:following)}" aria-label="Next week">→</a>`}<a href="#progress/streak">This week</a></div></div>
    <label class="week-filter">Choose a day <input type="date" id="practice-date" value="${selectedDate}" max="${todayKey}"></label>
    <figure><figcaption><strong>${total} of 7 days practiced</strong><span>Cumulative practice days this week</span></figcaption>
    <div class="week-chart">${points.map(({date,key,total,future})=>`<div class="week-column"><div class="week-track"><i style="height:${future?0:total/7*100}%"></i></div>
    <small>${future?'—':total}</small>${future?`<span>${format(date,{weekday:'short'})}</span>`:`<a href="#progress/streak/${key}" ${key===selectedDate?'aria-current="date"':''}>${format(date,{weekday:'short'})}</a>`}</div>`).join('')}</div></figure>
    <p class="week-detail"><strong>${format(selected,{weekday:'long',month:'short',day:'numeric'})}</strong> · ${days[selectedDate]?'Practice recorded':'No practice recorded'}</p>
    </section></article>`;
}

function progressPage(){
  const started = tracks.filter(track => progress.startedCourses?.[track.id] ||
    [...(track.readings ?? []), ...track.lessons].some(lesson => progress.done[lesson.id]));
  const prompt = started.length ? 'Start another course to track it here.' : 'Start a lesson to see your course progress here.';
  return `<div class="page-heading"><p class="eyebrow"><span></span> YOUR RECORD</p><h1>Progress</h1><p>See what you’ve learned and what to explore next.</p></div><div class="stat-grid practice-stats">${streakCard()}<div><span>Lessons completed</span><strong>${Object.keys(progress.done).length} / ${lessons.length}</strong></div><div><span>Quiz games finished</span><strong>${progress.games}</strong></div><div><span>Coins earned</span><strong>✦ ${progress.coins}</strong></div></div><section class="progress-courses"><h2>My courses</h2>${started.map(progressCourse).join('')}${started.length < tracks.length ? `<p class="course-discovery">${prompt} <a href="#learn">Explore courses →</a></p>` : ''}</section>`;}
function arena(){
  if(game)return gamePage();
  return `<div class="page-heading arena-heading"><span class="lesson-icon lilac">${icon('bolt')}</span><p class="eyebrow"><span></span> DESIGN TRIVIA</p><h1>Quiz arena</h1><p>Type the design term before the clock runs out. The fastest correct answer earns the most coins.</p></div><div class="arena-grid">
  <section class="arena-card"><h2>Solo practice</h2><p>Five timed questions with an explanation after each answer.</p>${button('Play solo →','solo')}</section>
  <section class="arena-card multiplayer"><h2>Live multiplayer</h2><p>Queue for a three-player match or invite friends to a room for two to four.</p>
  <label for="player-name">Player name</label><input id="player-name" maxlength="24" placeholder="e.g. PixelPilot" value="${escape(playerName)}"><div class="arena-actions">${button('Find a match','random','primary',{disabled:busy})}${button('Create room','create','secondary',{disabled:busy})}</div>
  <form id="join-code" class="join-row"><label for="room-code">Have a room code?</label><div><input id="room-code" maxlength="6" placeholder="Room code" required>${shiny('Join',{type:'submit',className:'secondary',disabled:busy})}</div></form><p class="error" role="status">${escape(notice)}</p></section></div>`;
}
function quizOutcome(ranked) {
  if (game.mode === 'solo') return '<h1>Game complete</h1>';

  const leaders = ranked.filter(player => player.score === ranked[0].score);
  const tied = leaders.length > 1;
  const inFirst = leaders.some(player => player.me);
  const names = new Intl.ListFormat('en').format(leaders.map(player => player.name));
  const headline = tied ? 'Tied for first' : inFirst ? 'You won!' : 'Quiz winner';
  const trophy = inFirst && !tied ? `
    <div class="quiz-trophy" aria-hidden="true">
      <svg viewBox="0 0 48 48" width="48" height="48" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round">
        <path d="M13 10H4Q4 25 16 25M35 10H44Q44 25 32 25M24 31V41M15 42H33" stroke-linecap="round"/>
        <path d="M12 6H36Q36 31 24 31T12 6Z" fill="#ffdc80"/>
        <path d="M24 10L26 15L31 15L27 19L28 24L24 21L20 24L21 19L17 15L22 15Z" fill="currentColor" stroke="none"/>
      </svg>
    </div>` : '';
  return `<div class="quiz-outcome" role="status">
    ${trophy}
    <h1>${headline}</h1>
    <p><strong>${escape(names)}</strong> · ${leaders[0].score} coins${tied ? ' each' : ''}</p>
    ${inFirst ? '' : '<p>You tried well! Start practising to win next time.</p>'}
  </div>`;
}

function gamePage(){
  const g=game.state;
  const me=g.players.find(player=>player.me);
  const seconds=Math.max(0,Math.ceil((g.deadline-Date.now()+game.offset)/1000));
  const ranked=[...g.players].sort((a,b)=>b.score-a.score);
  const scores=`<ul class="players">${ranked.map(player=>`<li><span>${escape(player.name)}${player.me?' <small>(you)</small>':''}</span><b>✦ ${player.score}</b></li>`).join('')}</ul>`;
  const lobby=`<h1>${g.type==='random'?'Finding players':'Your room'}</h1><p>${g.type==='random'?`${g.players.length} of 3 players joined. The round starts when all three arrive.`:'Share this code. The host can start when at least two players have joined.'}</p>${g.type==='private'?`<div class="room-code">${g.code}</div>`:''}${scores}${g.canStart?button('Start match','start'):''}`;
  const question=`<div class="game-meta"><span>Question ${g.round} of ${g.total}</span><span id="timer">${seconds}s</span></div><h1>${escape(g.prompt??'')}</h1>${g.phase==='question'?(g.result?'<p role="status">Answer submitted. Waiting for the reveal…</p>':`<form id="answer-form"><label for="answer-field">Your answer</label><div class="answer-row"><input id="answer-field" required maxlength="160" autocomplete="off" placeholder="Type the term">${shiny('Submit',{type:'submit',className:'primary'})}</div></form>`):`<div class="feedback ${g.result?.correct?'good':'retry'}" role="status"><b>${escape(g.reveal?.answer??'')}</b><p>${escape(g.reveal?.why??'')}</p><span>${g.result?.correct?'✦ +'+g.result.coins+' coins':g.result?'No coins this round':'Time’s up'}</span></div>`}${scores}`;
  const final = g.phase === 'finished' ? `${quizOutcome(ranked)}
    ${game.mode === 'solo' || me?.score < ranked[0].score ? `<p>You earned <strong>${me?.score ?? 0} coins</strong>.</p>` : ''}
    ${scores}${button('Play again','leave')}` : '';
  return `<div class="game-wrapper">${button('← Arena','leave','quiet')}<section class="game-card"><p class="eyebrow"><span></span> ${game.mode==='solo'?'SOLO PRACTICE':'LIVE QUIZ'}</p>${g.phase==='lobby'?lobby:g.phase==='finished'?final:question}<p class="error" role="status">${escape(notice)}</p></section></div>`;
}
const accountSections = [
  ['profile','Profile',CircleUserRound], ['plan','Plan and pricing',CreditCard],
  ['privacy','Privacy and data',ShieldCheck], ['help','Help and support',CircleHelp]
];
function accountPage(key = 'profile') {
  const selected = accountSections.find(([id])=>id===key) ?? accountSections[0];
  const name = progress.displayName || progress.firstName || 'Your profile';
  const initials = escape(name.split(/\s+/).slice(0,2).map(part=>Array.from(part)[0]).join('').toUpperCase());
  const avatar = `<span class="settings-avatar" aria-hidden="true">${progress.picture ? `<img src="${escape(progress.picture)}" alt="">` : initials}</span>`;
  const panels = {
    profile: `<form id="account-profile"><div class="settings-identity">${avatar}<div><strong>${escape(name)}</strong><p>Profile saved on this browser</p><label class="picture-picker"><span>${progress.picture?'Change picture':'Upload picture'}</span><input name="pictureFile" type="file" accept="image/jpeg,image/png,image/webp"></label></div></div>
      <div class="settings-fields">
        <label>First name<input name="firstName" autocomplete="given-name" maxlength="60" value="${escape(progress.firstName ?? '')}"></label>
        <label>Last name<input name="lastName" autocomplete="family-name" maxlength="60" value="${escape(progress.lastName ?? '')}"></label>
        <label class="nickname">Display name<input name="displayName" autocomplete="nickname" maxlength="24" value="${escape(progress.displayName ?? '')}" aria-describedby="nickname-hint"></label>
      </div><p id="nickname-hint">Other players see your display name in live quizzes.</p>
      <div class="settings-actions"><output role="status"></output><button type="reset">Cancel</button>${shiny('Save profile',{type:'submit'})}</div></form>`,
    plan: `<div class="pricing-options">
      <section><small>Current plan</small><h3>Free plan</h3><p>Explore all six courses, practice lessons, and solo and multiplayer quizzes for free.</p><a href="#learn">Browse courses →</a></section>
      <section><small>Coming soon</small><h3>Pro plan</h3><p>Pricing and features will be announced here.</p></section>
    </div>`,

  };
  return `<article class="settings-shell"><aside class="settings-side"><div class="settings-person">${avatar}<strong>${escape(name)}</strong></div><nav aria-label="Account settings"><small>Your account</small>${accountSections.map(([id,label,Icon])=>`<a href="${id==='profile'?'#account':'#account/'+id}" ${id===selected[0]?'aria-current="page"':''}>${renderToStaticMarkup(createElement(Icon,{size:19,'aria-hidden':true}))}${label}</a>`).join('')}</nav></aside>
    <section class="settings-main"><header><h1>Account</h1></header><div class="settings-body"><h2>${selected[1]}</h2>${panels[selected[0]] ?? resourcePanel(selected[0])}</div></section></article>`;
}
const faq = [
    ['How do I start a course?', 'Choose a learning-path card, then start the course or open a lesson from its syllabus. Return to the course page to continue with your next unfinished lesson.'],
    ['How do I earn coins?', 'Check the correct answer in a lesson to earn 25 coins the first time you complete it. You can also earn coins in quiz games.'],
    ['What counts toward my streak?', 'Finish a lesson or quiz to mark a practice day. Multiple completions on one day count once. Check Progress to see your current streak.'],
    ['How do I join a multiplayer room?', 'Enter your player name in the Quiz arena, then join with the host’s six-character room code. For automatic matchmaking, keep the arena open until three players arrive.'],
    ['Why can’t I join an old room?', 'Inactive rooms expire. Ask the host to create a fresh room and share the new code.'],
    ['Where is my progress saved?', 'Your record stays in this browser. Open Privacy and data to download a copy of your profile, learning activity, and saved feedback.']
  ];
function resourcePanel(key){
  const privacyBody = `<section><h3>What is stored</h3><ul><li>This browser stores your profile, completed lessons, quiz totals, coins, practice days, and feedback.</li><li>In live quizzes, your player name and answers go to the game server. Room participants can see player names and scores. Inactive rooms expire.</li></ul></section>
    <section><h3>Export your data</h3><p>Download a JSON copy of your Design Arcade record from this browser.</p><button type="button" data-action="export-record">Download my data</button></section>
    <section class="delete-section"><h3>Delete everything</h3><p>Permanently remove your Design Arcade record from this browser. Download a copy first if you want to keep it.</p><button type="button" data-action="delete-record">Delete my data</button><output role="status"></output></section>`;
  const helpBody = `<section><h3 id="faq-heading">Common questions</h3><div id="help-questions"></div></section>
    <section><form id="support-feedback">
    <label>What would you like us to know?<textarea name="message" required maxlength="3000" rows="4"></textarea></label>
    <button type="submit" disabled>Save feedback</button><p>Feedback stays on this device. You can include it in your data export.</p><output role="status"></output></form></section>`;
  return `<div class="account-resource">${key==='privacy'?privacyBody:helpBody}</div>`;
}
let outcomesRoot;
function render(){
  outcomesRoot?.unmount();
  outcomesRoot = undefined;
  const page=route();
  const active=page.startsWith('lesson/')?'learn':page;
  for(const link of document.querySelectorAll('[data-nav]')){
    if(link.dataset.nav===active)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');
  }
  const current=lessons.find(lesson=>page==='lesson/'+lesson.id);
  const subject=tracks.find(track=>page==='subject/'+track.id);
  view.innerHTML=subject?subjectPage(subject):['privacy','data','support','help'].includes(page)?accountPage(['privacy','data'].includes(page)?'privacy':'help'):current?lessonPage(current):page==='arena'?arena():page==='progress'?progressPage():page.split('/').slice(0,2).join('/')==='progress/streak'?practiceWeek(page.split('/')[2]):page.split('/')[0]==='account'?accountPage(page.split('/')[1]):learn();
  const outcomesHost = view.querySelector('#review-outcomes, #help-questions');
  if (outcomesHost) {
    outcomesRoot = createRoot(outcomesHost);
    outcomesRoot.render(createElement(ReviewOutcomes, outcomesHost.id==='help-questions' ? {
      labelledBy:'faq-heading', items:faq.map(([title,detail],i)=>({id:String(i),title,detail}))
    } : {}));
  }
}
async function api(action, data){
  const response=await fetch('/api/'+action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
  const payload=await response.json();
  if(!response.ok)throw Error(payload.error);
  return payload;
}
function credentials(current=game){return {code:current.state.code,token:current.token};}
function setState(next){
  const previous=game.state;
  game.offset=next.now-Date.now();
  game.state=next;
  if(next.phase==='finished'&&!game.credited){
    game.credited=true;
    progress.coins+=next.players.find(player=>player.me)?.score??0;
    progress.games++;
    recordPractice();
  }
  const phaseChanged=previous.phase!==next.phase||previous.round!==next.round;
  const detailsChanged=JSON.stringify([previous.players,previous.result,previous.canStart])!==JSON.stringify([next.players,next.result,next.canStart]);
  if(route()==='arena'&&(phaseChanged||detailsChanged)){
    const previousInput=document.querySelector('#answer-field');
    const typed=previousInput?.value;
    const hadFocus=document.activeElement===previousInput;
    render();
    const input=document.querySelector('#answer-field');
    if(input&&phaseChanged)input.focus();
    if(input&&!phaseChanged&&typed!==undefined){input.value=typed;if(hadFocus)input.focus();}
  }
}
function makeSolo(){
  const deck=[...questions];
  for(let index=deck.length-1;index>0;index--){
    const random=Math.floor(Math.random()*(index+1));
    [deck[index],deck[random]]=[deck[random],deck[index]];
  }
  const now=Date.now();
  game={mode:'solo',deck:deck.slice(0,5),offset:0,state:{phase:'question',round:1,total:5,players:[{name:'Solo player',score:0,me:true}],deadline:now+18000,prompt:deck[0].prompt,result:null,now}};
  render();
  document.querySelector('#answer-field')?.focus();
}
function revealSolo(value){
  const current=game.state;
  const question=game.deck[current.round-1];
  const correct=value!==undefined&&isCorrect(question,value);
  const coins=correct?100:0;
  const now=Date.now();
  setState({...current,phase:'reveal',now,deadline:now+4200,reveal:question,result:value===undefined?null:{correct,coins},players:[{...current.players[0],score:current.players[0].score+coins}]});
}
async function join(mode,code){
  if(busy)return;
  playerName=document.querySelector('#player-name')?.value.trim()??playerName;
  if(!playerName){document.querySelector('#player-name')?.focus();notice='Enter a player name to join.';document.querySelector('.error').textContent=notice;return;}
  busy=true;notice='';
  const version=++generation;
  try {
    const response=await api('join',{mode,code,name:playerName});
    if(version!==generation)return;
    game={mode:'live',...response,offset:response.state.now-Date.now()};
  } catch(error){notice=error.message;}
  finally{busy=false;if(route()==='arena')render();}
}
async function sendGame(action,data={}){
  if(busy||!game)return;
  busy=true;
  const current=game;
  try {
    const next=await api(action,{...credentials(current),...data});
    if(game===current)setState(next);
  } catch(error){
    if(game===current){notice=error.message;const target=document.querySelector('.error');if(target)target.textContent=notice;}
  } finally{busy=false;}
}
view.addEventListener('click',event=>{
  const control=event.target.closest('[data-action]');
  if(!control)return;
  const action=control.dataset.action;
  if(action==='export-record'){
    const url=URL.createObjectURL(new Blob([JSON.stringify(progress,null,2)],{type:'application/json'}));
    const link=document.createElement('a');
    link.href=url; link.download='design-arcade-data.json'; link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
    return;
  }
  if(action==='delete-record'){
    if(!window.confirm('Permanently delete your Design Arcade profile, progress, and feedback from this browser?')) return;
    localStorage.removeItem(appName);
    progress={coins:0,done:{},games:0}; playerName=''; exercise={}; game=null;
    window.dispatchEvent(new Event('arcade-progress'));
    render();
    view.querySelector('.delete-section output').textContent='Your local Design Arcade data has been deleted.';
    return;
  }
  const current=lessons.find(lesson=>route()==='lesson/'+lesson.id);
  if(action==='pick'&&current){
    exercise[current.id]={choice:Number(control.dataset.choice)};
    render();
    view.querySelector(`[data-choice="${control.dataset.choice}"]`)?.focus();
  }
  if(action==='check'&&current){
    const answer=exercise[current.id];
    answer.checked=answer.choice===current.correct;
    if(answer.checked&&!progress.done[current.id]){
      progress.done[current.id]=true;progress.coins+=25;
    }
    if(answer.checked) recordPractice();
    render();
    view.querySelector('[data-action=check]')?.focus();
  }
  if(action==='solo'&&!busy){notice='';makeSolo();}
  if(action==='random'||action==='create')join(action);
  if(action==='start')sendGame('start');
  if(action==='leave'){
    if(game?.mode==='live')api('leave',credentials()).catch(()=>{});
    generation++;game=null;notice='';render();
  }
});
view.addEventListener('input',event=>{
  const form=event.target.closest('#support-feedback');
  if(form) form.querySelector('button').disabled=!form.elements.message.value.trim();
});
view.addEventListener('change',event=>{
  if(event.target.id==='practice-date' && event.target.value && event.target.validity.valid)
    location.hash='progress/streak/'+event.target.value;
});
view.addEventListener('change',async event=>{
  const input=event.target;
  if(input.name!=='pictureFile') return;
  const file=input.files[0];
  if(!file) return;
  const form=input.form;
  const status=form.querySelector('output');
  const submit=form.querySelector('[type=submit]');
  submit.disabled=true;
  try {
    if(!['image/jpeg','image/png','image/webp'].includes(file.type)) throw Error();
    const image=await createImageBitmap(file);
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=256;
    const edge=Math.min(image.width,image.height);
    canvas.getContext('2d').drawImage(image,(image.width-edge)/2,(image.height-edge)/2,edge,edge,0,0,256,256);
    image.close();
    if(!form.isConnected || input.files[0]!==file) return;
    const preview=new Image();
    preview.alt='';
    preview.src=canvas.toDataURL('image/webp',0.85);
    form.querySelector('.settings-avatar').replaceChildren(preview);
    form.dataset.picture=preview.src;
    form.querySelector('.picture-picker span').textContent='Change picture';
    status.textContent='Preview ready. Save profile to apply.';
  } catch {
    if(input.files[0]===file) status.textContent='Choose a valid PNG, JPEG, or WebP image.';
  } finally {
    if(input.files[0]===file) submit.disabled=false;
  }
});
view.addEventListener('reset',event=>{
  if(event.target.id==='account-profile'){
    render();
    view.querySelector('.picture-picker input').focus();
  }
});
view.addEventListener('submit',event=>{
  event.preventDefault();
  if(event.target.id==='support-feedback'){
    const form=event.target;
    const message=form.elements.message.value.trim();
    if(!message) return;
    const entry={message,createdAt:new Date().toISOString()};
    progress.feedback ??= [];
    progress.feedback.push(entry);
    try { save(); }
    catch { progress.feedback.pop(); form.querySelector('output').textContent='Browser storage is unavailable or full. Your message is still in the form.'; return; }
    form.reset(); form.querySelector('button').disabled=true;
    form.querySelector('output').textContent='Feedback saved on this device.';
    return;
  }
  if(event.target.id==='account-profile'){
    const form = event.target;
    const name = form.elements.displayName.value.trim();
    const previous=progress;
    progress={...previous,firstName:form.elements.firstName.value.trim(),lastName:form.elements.lastName.value.trim(),displayName:name};
    if(form.dataset.picture) progress.picture=form.dataset.picture;
    try { save(); }
    catch { progress=previous; form.querySelector('output').textContent='Browser storage is unavailable or full. Your changes could not be saved.'; return; }
    playerName=name;
    render();
    view.querySelector('#account-profile button[type=submit]').focus();
    view.querySelector('#account-profile output').textContent = 'Profile saved.';
    return;
  }
  if(event.target.id==='join-code')join('code',document.querySelector('#room-code').value);
  if(event.target.id==='answer-form'&&game?.state.phase==='question'){
    const value=document.querySelector('#answer-field').value.trim();
    if(!value)return;
    if(game.mode==='solo')revealSolo(value);
    else sendGame('answer',{answer:value,round:game.state.round});
  }
});
let polling=false;
setInterval(async()=>{
  const current=game;
  if(!current||current.state.phase==='finished')return;
  const g=current.state;
  const now=Date.now();
  const timer=document.querySelector('#timer');
  if(timer)timer.textContent=Math.max(0,Math.ceil((g.deadline-now+current.offset)/1000))+'s';
  if(current.mode==='solo'){
    if(now<g.deadline)return;
    if(g.phase==='question')revealSolo();
    else if(g.phase==='reveal'){
      if(g.round===g.total)setState({...g,phase:'finished',now});
      else setState({...g,phase:'question',round:g.round+1,prompt:current.deck[g.round].prompt,deadline:now+18000,result:null,reveal:null,now});
    }
    return;
  }
  if(polling||busy)return;
  polling=true;
  try {
    const next=await api('state',credentials(current));
    if(game===current&&!busy&&game.state===g)setState(next);
  } catch(error){
    if(game===current&&error.message.includes('room has ended')){game=null;notice=error.message;if(route()==='arena')render();}
  } finally{polling=false;}
},550);
window.addEventListener('storage',event=>{
  if(event.storageArea!==localStorage || (event.key!==appName && event.key!==null)) return;
  progress=JSON.parse(localStorage.getItem(appName)) ?? {coins:0,done:{},games:0};
  playerName=progress.displayName ?? '';
  if(!event.newValue){exercise={};game=null;render();}
});
window.addEventListener('hashchange',()=>{notice='';render();document.querySelector('.arcade-scroll')?.scrollTo(0,0);});
render();

// Run once per document, after the initial route has its content.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const targets = view.querySelectorAll('.hero-copy h1, .hero-copy > p, .hero-actions');
  const openingElements = targets.length ? targets : view.querySelectorAll('h1');
  openingElements.forEach((element, index) => {
    element.style.setProperty('--jump-delay', (80 + index * 65) + 'ms');
    element.classList.add('opening-jump');
  });
  document.body.classList.add('opening-reveal');
  window.setTimeout(() => {
    document.body.classList.remove('opening-reveal');
    openingElements.forEach(element => {
      element.classList.remove('opening-jump');
      element.style.removeProperty('--jump-delay');
    });
  }, 900);
}

view.addEventListener('pointermove',event=>{
  const hero=event.target.closest('.hero');
  if(!hero||event.pointerType==='touch'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const box=hero.getBoundingClientRect();
  hero.style.setProperty('--x',((event.clientX-box.left)/box.width*100)+'%');
  hero.style.setProperty('--y',((event.clientY-box.top)/box.height*100)+'%');
});


import { useEffect, useSyncExternalStore } from 'react';
import { createRoot } from 'react-dom/client';
import { MotionConfig } from 'framer-motion';
import { BookOpen, Zap, ChartNoAxesColumn, CircleUserRound } from 'lucide-react';
import { ShinyButton } from '@/components/ui/shiny-button';
import { lessons } from './public/content.mjs';
import { NotchNav } from '@/components/ui/adaptive-notch-navigation-bar';

const items = [
  {id:'learn', label:'Learn', icon:BookOpen},
  {id:'arena', label:'Quiz arena', icon:Zap},
  {id:'progress', label:'Progress', icon:ChartNoAxesColumn},
];
function subscribe(listener: () => void) {
  const events = ['hashchange', 'arcade-progress', 'storage'];
  for (const event of events) window.addEventListener(event, listener);
  return () => { for (const event of events) window.removeEventListener(event, listener); };
}
function nextLessonId() {
  try {
    const done = JSON.parse(localStorage.getItem('design-arcade-v1') || '{}').done ?? {};
    return (lessons.find(lesson => !done[lesson.id]) ?? lessons[0]).id;
  } catch { return lessons[0].id; }
}
function savedProfilePicture(): string {
  try { return JSON.parse(localStorage.getItem('design-arcade-v1') || '{}').picture || ''; }
  catch { return ''; }
}
function Arcade() {
  const picture = useSyncExternalStore(subscribe, savedProfilePicture);
  const nextLesson = useSyncExternalStore(subscribe, nextLessonId);
  const hash = useSyncExternalStore(subscribe, () => location.hash.slice(1));
  const section = hash.split('/')[0];
  const accountPage = ['account', 'privacy', 'data', 'help', 'support'].includes(section);
  const activeId = accountPage ? '' : items.find(item => item.id === section)?.id ?? 'learn';
  useEffect(() => { void import('./arcade.mjs'); }, []);
  return <MotionConfig reducedMotion="user"><NotchNav
    items={items} activeId={activeId}
    onActiveChange={id => { location.hash = id; }}
    logo={<a className="notch-brand" href="#learn">Design Arcade</a>}
    rightContent={<a className="notch-account" href="#account" aria-label="Open account profile" title="Account">{picture ? <img src={picture} alt="" width={30} height={30}/> : <CircleUserRound size={20} aria-hidden="true"/>}</a>}
  ><main id="view" className="main" tabIndex={-1}/>
    <footer className="arcade-footer">
      <div className="footer-inner">
        <div className="footer-name">
          <a href="#learn">Design Arcade</a>
          <p>Practice design principles through interactive lessons.</p>
          <ShinyButton href={'#lesson/'+nextLesson} className="invite-start">Try a lesson →</ShinyButton>
        </div>
        <nav aria-label="Footer navigation"><strong>Practice</strong><a href="#learn">Learning path</a><a href="#arena">Quiz arena</a></nav>
        <nav aria-label="Your progress"><strong>Progress</strong><a href="#progress">Your progress</a><a href="#account">Account</a></nav>
        <nav aria-label="Resources"><strong>Support</strong>{['Support','Help','Privacy','Data'].map(label=><a key={label} href={['Privacy','Data'].includes(label)?'#account/privacy':'#account/help'}>{label}</a>)}</nav>
      </div>
      <div className="footer-bottom"><small>© 2026 Design Arcade</small>
        <button type="button" onClick={()=>{document.getElementById('view')?.focus({preventScroll:true});document.querySelector('.arcade-scroll')?.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});}}>Back to top ↑</button>
      </div>
    </footer></NotchNav></MotionConfig>;
}
createRoot(document.getElementById('root')!).render(<Arcade/>);

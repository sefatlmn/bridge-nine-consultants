import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ViennaIllustration } from './components/vienna-illustration';
import { usePageMotion } from './lib/use-page-motion';
import { Link, Route, Switch, useLocation } from 'wouter';
import { Button } from '@workspace/bridge-nine-design-system/components/ui/button';
import { Card } from '@workspace/bridge-nine-design-system/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@workspace/bridge-nine-design-system/components/ui/alert';
import { Badge } from '@workspace/bridge-nine-design-system/components/ui/badge';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@workspace/bridge-nine-design-system/components/ui/collapsible';
import {
  BookOpenText, CalendarDays, Check, ChevronDown, Compass, Globe2, HeartHandshake, Layers3,
  House, Landmark, Menu, ScanSearch, ShoppingBag,
  Users, X, type LucideIcon,
} from 'lucide-react';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@workspace/bridge-nine-design-system/components/ui/alert-dialog';
import { cn } from '@workspace/bridge-nine-design-system/lib/utils';
import { confirmDecision, formatScore, needsReloadWarning, scoreBand as getScoreBand, scoreUnits as getScoreUnits, type AnswerRecord } from './lib/simulation';
import { focusMainHeading, focusTipControl, isPlainNavigation } from './lib/navigation';

type Option = { id: string; text: string; feedback: string };
type Question = {
  day: string;
  dayTitle: string;
  title: string;
  scenario: string;
  prompt: string;
  options: Option[];
  correct: string;
  tip: string;
  explanation: string;
  theory: string;
};

const questions: Question[] = [
  {
    day: 'Monday', dayTitle: 'Your First Day', title: 'An Email to a Client',
    scenario: 'Your manager asks you to send an email to a client, Dr. Franz Gruber, to arrange a meeting. You haven’t spoken to him before, and his previous email to your manager was quite formal.',
    prompt: 'How would you start your email?',
    options: [
      { id: 'A', text: 'Hi Franz,', feedback: 'Starting with his first name might be a bit too informal. You don’t know him yet, so it’s better to wait until he suggests using first names.' },
      { id: 'B', text: 'Dear Dr. Gruber,', feedback: 'Correct! Using his title and last name is a good way to show respect when contacting a new client.' },
      { id: 'C', text: 'Hello Mr. Gruber,', feedback: 'This is polite, but since you know he has an academic title and communicates formally, it’s better to use it.' },
    ],
    correct: 'B', tip: 'Academic and professional titles can play an important role in Austria.',
    explanation: 'Business communication in Austria can be quite formal, especially when meeting new clients. Academic titles are still used in many professional situations. This can also happen in Belgium, but it’s useful to pay attention to it when working in Austria.',
    theory: 'Business etiquette and professional communication.',
  },
  {
    day: 'Monday', dayTitle: 'Your First Day', title: 'Is Everyone on the Same Page?',
    scenario: 'At the end of your first team meeting, everyone receives a task. You’re responsible for researching the target audience of the app. You and another colleague seem to have understood the task differently.',
    prompt: 'What would you do?',
    options: [
      { id: 'A', text: 'Ask your manager to clarify the task and send a short summary to your colleague.', feedback: 'Correct! By checking the instructions and sharing them, you make sure that both of you know what needs to be done.' },
      { id: 'B', text: 'Work on your own interpretation and compare your work tomorrow.', feedback: 'You could compare your work tomorrow, but you might both end up doing unnecessary work.' },
      { id: 'C', text: 'Follow your colleague’s interpretation since they’ve been working there longer.', feedback: 'Your colleague has more experience in the company, but that doesn’t mean their interpretation is correct.' },
    ],
    correct: 'A', tip: 'Not everyone understands the same message in the same way.',
    explanation: 'The Communicating scale in The Culture Map compares low-context and high-context communication. In low-context communication, people prefer messages that are clear and don’t leave too much room for interpretation.\n\nBelgium and Austria have the same position on this scale. This means that the way people communicate might already feel familiar to Belgian employees. Asking questions and making sure everyone understands the task is useful in both countries.',
    theory: 'Communicating – The Culture Map.',
  },
  {
    day: 'Tuesday', dayTitle: 'A Change of Plans', title: 'The Meeting Schedule',
    scenario: 'You have a meeting at 10 AM to discuss the design of the app. The meeting is supposed to end at 11 AM.\n\nAt 10:50, you think of another feature that could be added to the app. Some of your colleagues have another meeting at 11 AM.',
    prompt: 'What would you do?',
    options: [
      { id: 'A', text: 'Bring up the new feature and continue the discussion until everyone has shared their opinion.', feedback: 'Your idea might be useful, but continuing the meeting could cause problems for colleagues who have other appointments.' },
      { id: 'B', text: 'Send your idea to everyone after the meeting without discussing it.', feedback: 'Sending your idea afterwards is an option, but briefly mentioning it allows the team to plan when to discuss it.' },
      { id: 'C', text: 'Briefly mention your idea and suggest discussing it during the next meeting.', feedback: 'Correct! You can still share your idea without disturbing the rest of the team’s schedule.' },
    ],
    correct: 'C', tip: 'According to the Lewis Model, Austria is closer to the linear-active side than Belgium.',
    explanation: 'This situation is about Scheduling. In linear-time cultures, people prefer to follow a schedule and complete tasks within the planned time.\n\nOn The Culture Map, Austria is closer to linear-time scheduling than Belgium. Following schedules and respecting deadlines can therefore be more important in Austria. This also matches what we found in the Lewis Model in Part 1.\n\nThat doesn’t mean Austrians never change their plans, but it’s better to discuss changes with the team.',
    theory: 'Scheduling – The Culture Map and the Lewis Model.',
  },
  {
    day: 'Wednesday', dayTitle: 'Working Together', title: 'A Bit Too Direct?',
    scenario: 'You’ve spent most of the morning working on a design for the app. When you show it to your colleague Katharina, she says:\n\n“I don’t think this works. The menu is too complicated.”\n\nYou’re surprised because you thought the design looked good.',
    prompt: 'How would you respond?',
    options: [
      { id: 'A', text: 'Explain why you think the menu works well and keep your design for now.', feedback: 'You can explain your design choices, but first you should try to understand why she thinks the menu is too complicated.' },
      { id: 'B', text: 'Ask her which parts are confusing and discuss possible changes.', feedback: 'Correct! By discussing the problem with Katharina, you can understand her feedback and improve your design.' },
      { id: 'C', text: 'Ask another colleague for their opinion before responding to her feedback.', feedback: 'A second opinion can be useful, but talking to Katharina first might help you understand what she actually means.' },
    ],
    correct: 'B', tip: 'Direct feedback doesn’t always mean someone is angry or unhappy with you.',
    explanation: 'In The Culture Map, Evaluating is about how people give negative feedback. Some people say quite directly what they think, while others try to say it in a softer way.\n\nAustria is closer to direct negative feedback than Belgium. As a Belgian employee, you might need some time to get used to this.\n\nIn this situation, Katharina is talking about your work, not about you as a person. Try not to take it personally.',
    theory: 'Evaluating – The Culture Map.',
  },
  {
    day: 'Wednesday', dayTitle: 'Working Together', title: 'Convincing the Client',
    scenario: 'Your team wants to add a feature that makes the app easier to use for older people.\n\nDuring the meeting, Dr. Gruber asks how you came to the conclusion that this feature is needed.',
    prompt: 'How would you continue your presentation?',
    options: [
      { id: 'A', text: 'Show a working example of the feature first and explain the research afterwards.', feedback: 'A working example can help the client understand the feature, but it doesn’t immediately answer his question about why it’s needed.' },
      { id: 'B', text: 'Explain that most people in your team prefer the new feature and show their ideas.', feedback: 'The opinion of your team is useful, but the client also wants to understand what your decision is based on.' },
      { id: 'C', text: 'Explain your research and the reasons behind your decision before showing the feature.', feedback: 'Correct! By explaining your research first, the client can better understand why you made this decision.' },
    ],
    correct: 'C', tip: 'Some people want to understand the reasoning behind an idea before seeing a practical example.',
    explanation: 'The Persuading scale in The Culture Map explains two different ways of presenting ideas.\n\nWith a principles-first approach, you start with the reasoning and theory before giving a practical example. With an applications-first approach, you start with an example and explain the reasoning afterwards.\n\nBoth Belgium and Austria are close to principles-first, although Belgium is slightly closer to this side of the scale. This way of presenting ideas might already feel familiar to Belgian employees.',
    theory: 'Persuading – The Culture Map.',
  },
  {
    day: 'Thursday', dayTitle: 'An Important Decision', title: 'Your Manager Has a Different Idea',
    scenario: 'Your manager wants to keep a certain feature in the app. However, the results from your user research show that many people find this feature confusing.\n\nYou’re still new to the team and you’re not sure if you should disagree with your manager.',
    prompt: 'What would you do?',
    options: [
      { id: 'A', text: 'Share the research results, explain your concerns and discuss the feature with your manager.', feedback: 'Correct! Even though you’re new to the team, you can still share your opinion. Your research could help your manager make a better decision.' },
      { id: 'B', text: 'Keep the feature because your manager has more experience with the project.', feedback: 'Your manager has more experience, but that doesn’t mean you should ignore the results of your research.' },
      { id: 'C', text: 'Discuss the problem with your colleagues and ask one of them to bring it up later.', feedback: 'Talking to your colleagues can help, but there’s no need to avoid discussing the problem with your manager yourself.' },
    ],
    correct: 'A', tip: 'Respecting your manager doesn’t mean you always have to agree with them.',
    explanation: 'According to The Culture Map, Austria is more hierarchical than Belgium. Austria is also closer to top-down decision-making, while Belgium is more focused on reaching an agreement together.\n\nHowever, Austria is more open to confrontation than Belgium on the Disagreeing scale. This means that openly discussing different opinions can be more common.\n\nYou can share your opinion and explain your reasons, but you should also respect the way decisions are made in your company. Your manager might still have the final say.',
    theory: 'Leading, Disagreeing and Deciding – The Culture Map.',
  },
  {
    day: 'Friday', dayTitle: 'Finishing the Project', title: 'Can Your Team Count on You?',
    scenario: 'It’s almost the end of your first week. You promised to send your colleague the finished prototype at 3 PM so they could test it before going home.\n\nIt’s now 2:30 PM and you notice a problem that will take at least another hour to fix.',
    prompt: 'What would you do?',
    options: [
      { id: 'A', text: 'Send the prototype at 3 PM with a short note about the problem and fix it later.', feedback: 'You’re respecting the original deadline, but sending an unfinished prototype without discussing it first could cause problems during testing.' },
      { id: 'B', text: 'Contact your colleague now, explain the problem and agree on a new plan.', feedback: 'Correct! Your colleague can adjust their plans because you told them about the problem in advance. This also shows that they can rely on you.' },
      { id: 'C', text: 'Finish fixing the problem first and send the prototype when it’s ready.', feedback: 'It’s good that you want to deliver finished work, but your colleague won’t know why the prototype is late.' },
    ],
    correct: 'B', tip: 'Think about how trust can develop between people who have only recently started working together.',
    explanation: 'In The Culture Map, there is a difference between task-based trust and relationship-based trust.\n\nTask-based trust develops when people work well together, keep their promises and show that they are reliable. Relationship-based trust develops more through personal relationships and getting to know each other.\n\nBelgium and Austria are very close to each other on the Trusting scale. Both countries lean towards task-based trust, although Austria is slightly more relationship-based than Belgium.\n\nBeing reliable, honest and taking responsibility for your work can help you build trust in both countries.',
    theory: 'Trusting – The Culture Map.',
  },
];

const guideSections = [
  {
    title: 'Family, relationships & privacy',
    expect: 'Family structures and lifestyles differ from person to person. People may value private lives and prefer to arrange visits in advance rather than expect friends or relatives to arrive without warning. A preference for privacy is not a sign that someone dislikes you.',
    action: 'Respect personal time, communicate clearly and give relationships room to develop. Ask when someone is available before visiting. The report notes that personal independence may feel familiar to people from Belgium too.',
  },
  {
    title: 'Neighbours, greetings & shared spaces',
    expect: 'Consideration for others matters in shared buildings. Noise late at night may cause problems. In some settings, such as a small shop or waiting room, a simple greeting is considered polite. “Grüß Gott” is common in many Austrian regions; “Hallo” is also heard informally.',
    action: 'Introduce yourself to neighbours, keep shared spaces clean, greet people politely and respect building rules and quiet-hour arrangements. Ask your landlord about local rules if unsure; noise rules can depend on local regulations in Austria and Belgium.',
  },
  {
    title: 'Public services & administration',
    expect: 'Procedures and documentation for services such as healthcare, residence registration and taxation may be difficult to navigate, particularly without German. Requirements depend on the service and on your situation.',
    action: 'Keep documents organised, check the applicable requirements and procedure with the relevant official service before an appointment, and learn basic German administrative vocabulary. Ask your employer or a qualified adviser for help if needed. Check applicable residence-registration requirements and deadlines; do not assume the Belgian process applies.',
  },
  {
    title: 'Customer service & shopping',
    expect: 'Customer service may feel more formal to some newcomers. Polite, direct communication can help. Many shops close on Sundays, although exceptions exist, including some shops in railway stations and tourist areas.',
    action: 'Check opening hours in advance and plan shopping before Sunday rather than assuming your usual supermarket will be open. Greet staff, use bitte and danke, keep receipts when a return may be needed, and ask about return policies before making assumptions.',
  },
  {
    title: 'Social life, leisure & friendship',
    expect: 'Cafés, museums, local festivals, hiking and skiing are among the leisure activities described in the report. Social traditions vary between Vienna, smaller cities and rural areas. Close friendships may take time to build, and regional dialects differ from standard German.',
    action: 'Try clubs or community activities connected to shared interests, accept invitations when possible, explore local events and practise German in everyday situations. Stay patient as you build relationships and a new social network.',
  },
  {
    title: 'Austria compared with Belgium',
    expect: 'The report describes both countries as having established public services and rich cultural traditions. It notes possible differences around greetings, punctuality, shopping hours, privacy, preparation for procedures and German-language use, while stressing that experiences vary by region and person.',
    action: 'Observe the setting instead of assuming a single national rule. Learn local greetings, plan journeys and appointments, check official requirements, plan Sunday shopping and learn basic German. A move from Brussels may feel different from one from a smaller Belgian town; Vienna may also differ from a village.',
  },
];

const guideIcons = [HeartHandshake, House, Landmark, ShoppingBag, Users, Globe2];

function HighlightedText({ text, phrase }: { text: string; phrase: string }) {
  const start = text.indexOf(phrase);
  if (start < 0) return <>{text}</>;
  const end = start + phrase.length;
  return <>{text.slice(0, start)}<mark className="paragraph-highlight">{phrase}</mark>{text.slice(end)}</>;
}

function SectionIcon({ icon: Icon, className }: { icon: LucideIcon; className?: string }) {
  return <Icon aria-hidden="true" focusable="false" className={cn('heading-icon', className)} />;
}

function Brand() {
  return <span className="brand"><span className="brand-mark" aria-hidden="true" />Bridge Nine Consultants</span>;
}

function Footer() {
  return <footer className="footer"><Brand /><span>Fictional agency · University project for Intercultural Communication.</span></footer>;
}

function Header({ path, onNavigate }: { path: string; onNavigate: (to: string) => void }) {
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => { setMenuOpen(false); }, [path]);
  const links = [
    ['Home', '/'], ['Play the Simulation', '/play'], ['Living in Austria', '/living'], ['Our Approach', '/approach'],
  ];
  const navigationLinks = links.map(([label, href]) => <Button key={href} asChild variant="ghost" size="sm" className="nav-link"><Link href={href} data-testid={`link-nav-${href.slice(1) || 'home'}`} aria-current={path === href ? 'page' : undefined} onClick={(e) => { if (!isPlainNavigation(e)) return; e.preventDefault(); setMenuOpen(false); onNavigate(href); }}>{label}</Link></Button>);
  return <Collapsible open={menuOpen} onOpenChange={setMenuOpen} asChild><header className="site-header">
    <Link href="/" className="brand" data-testid="link-home-brand" onClick={(e) => { if (!isPlainNavigation(e)) return; e.preventDefault(); setMenuOpen(false); onNavigate('/'); }}><span className="brand-mark" aria-hidden="true" />Bridge Nine Consultants</Link>
    <nav className="nav hidden lg:flex" aria-label="Main navigation">
      {navigationLinks}
    </nav>
    {path !== '/play' && <Button asChild className="hidden lg:inline-flex"><Link href="/play" data-testid="link-header-start" onClick={(e) => { if (!isPlainNavigation(e)) return; e.preventDefault(); onNavigate('/play'); }}>Start the week <span aria-hidden="true">↗</span></Link></Button>}
    <CollapsibleTrigger asChild><Button variant="ghost" className="mobile-menu-trigger lg:hidden" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} data-testid="button-navigation-menu">{menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}<span>Menu</span></Button></CollapsibleTrigger>
    <CollapsibleContent className="mobile-navigation lg:hidden"><nav aria-label="Mobile navigation">{navigationLinks}</nav></CollapsibleContent>
  </header></Collapsible>;
}

function HomePage({ onNavigate }: { onNavigate: (to: string) => void }) {
  return <>
    <main id="main-content" tabIndex={-1}>
    <section className="home-hero">
      <div>
        <h1>Your first week.<br />A new <em>working</em> rhythm.</h1>
        <p className="lead">A decision-based simulation for Belgian employees joining an Austrian team. Seven everyday workplace moments. A little more context for the ones you haven’t met yet.</p>
        <div className="hero-actions">
          <Button size="lg" data-testid="button-hero-start" onClick={() => onNavigate('/play')}>Start Your First Week <span aria-hidden="true">↗</span></Button>
          <Button size="lg" variant="outline" data-testid="button-hero-living" onClick={() => onNavigate('/living')}>Explore Living in Austria</Button>
        </div>
      </div>
      <div className="hero-art"><ViennaIllustration /></div>
    </section>
    <section className="section dark-band" data-scroll-reveal>
      <div className="section-inner">
        <h2 className="section-title">A Belgian colleague.<br />A Vienna team. Seven decisions.</h2>
        <p className="section-intro">Your company in Belgium is expanding to Austria, and you’ve been asked to join a new team in Vienna. Together with your new colleagues, you’ll be working on an app. It’s your first week, so you don’t really know what to expect yet. Some things might be different from what you’re used to in Belgium.</p>
        <div className="learning-grid">
          <div className="learning-item"><b><Check aria-hidden="true" focusable="false" className="learning-icon" /><span>Decide</span></b><p>Respond to real-feeling moments from a first week at work. No timer; take the time to consider.</p></div>
          <div className="learning-item"><b><Compass aria-hidden="true" focusable="false" className="learning-icon" /><span>Explore</span></b><p>See the explanation, source framework and answer feedback after each choice is confirmed.</p></div>
          <div className="learning-item"><b><BookOpenText aria-hidden="true" focusable="false" className="learning-icon" /><span>Reflect</span></b><p>Review all seven decisions and notice where context, preparation or a Culture Tip helped.</p></div>
        </div>
      </div>
    </section>
    <section className="section" data-scroll-reveal>
      <div className="section-inner">
        <h2 className="section-title">Five days. Seven conversations to navigate.</h2>
        <p className="section-intro">Choose an approach, confirm it when you’re ready, then learn what the course materials say about the situation. Your choices stay locked once confirmed.</p>
        <div className="week-strip">
          {[['MON','First day','2 decisions'],['TUE','Change of plans','1 decision'],['WED','Working together','2 decisions'],['THU','An important decision','1 decision'],['FRI','Finishing the project','1 decision']].map(([day,title,num]) => <div className="week-day" key={day}><strong>{day}</strong><span>{title}</span><small>{num}</small></div>)}
        </div>
      </div>
    </section>
    <section className="section pt-0 lg:pt-0" data-scroll-reveal>
      <div className="section-inner split-callout">
        <div><h2>Let’s see how well prepared you are.</h2></div>
        <Button size="lg" data-testid="button-callout-start" onClick={() => onNavigate('/play')}>Start Your First Week <span aria-hidden="true">↗</span></Button>
      </div>
    </section>
    </main>
    <Footer />
  </>;
}

function LivingPage({ onNavigate }: { onNavigate: (to: string) => void }) {
  return <>
    <main id="main-content" tabIndex={-1} className="page-wrap">
      <header className="page-heading">
        <h1>Make room for the everyday.</h1>
        <p><HighlightedText text="Moving abroad means learning more than workplace habits. This guide draws on the course report to help Belgian employees prepare for daily life in Austria—without treating broad patterns as rules about every person." phrase="prepare for daily life in Austria" /></p>
      </header>
      <div className="guide-list">
        {guideSections.map((section, index) => {
          const Icon = guideIcons[index];
          const highlight = [
            'give relationships room to develop',
            'respect building rules and quiet-hour arrangements',
            'check the applicable requirements and procedure',
            'plan shopping before Sunday',
            'Try clubs or community activities',
            'Observe the setting instead of assuming a single national rule',
          ][index];
          return <article className="guide-card" key={section.title} data-scroll-reveal data-testid={`card-guide-${index}`} aria-labelledby={`guide-heading-${index}`}>
          <h2 id={`guide-heading-${index}`}><SectionIcon icon={Icon} /><span>{section.title}</span></h2>
          <div className="guide-copy">
            <div><h3>What to expect</h3><p>{section.expect}</p></div>
            <div><h3>Practical action</h3><p><HighlightedText text={section.action} phrase={highlight} /></p></div>
          </div>
        </article>;
        })}
      </div>
      <aside className="guide-route" data-scroll-reveal>
        <div><h2>Try the workplace simulation.</h2></div>
        <Button size="lg" data-testid="button-route-play" onClick={() => onNavigate('/play')}>Play the Simulation <span aria-hidden="true">↗</span></Button>
      </aside>
      <p className="small-note mt-6">This is educational guidance, not legal advice. Check applicable requirements and official information for your individual circumstances.</p>
    </main>
    <Footer />
  </>;
}

function ApproachPage({ onNavigate }: { onNavigate: (to: string) => void }) {
  return <>
    <main id="main-content" tabIndex={-1} className="page-wrap">
      <header className="page-heading">
        <h1>Curiosity before certainty.</h1>
        <p><HighlightedText text="Bridge Nine Consultants is a fictional agency created for a university course in Intercultural Communication. This public learning experience is for Belgian employees preparing to relocate to Austria and join a team in Vienna." phrase="preparing to relocate to Austria" /></p>
      </header>
      <section className="about-block" data-scroll-reveal>
        <h2><SectionIcon icon={CalendarDays} /><span>Why a first week?</span></h2>
        <div><p><HighlightedText text="The simulation turns the project’s cultural material into seven workplace decisions across Monday to Friday. Players make a choice, see answer-specific feedback, and then read the explanation and theory label. The purpose is preparation and reflection—not a test of whether someone is “Austrian enough.”" phrase="preparation and reflection" /></p><p><HighlightedText text="The scenario is fictional and created for the course. It does not represent a real client, employer, employee account or consultancy engagement." phrase="fictional and created for the course" /></p></div>
      </section>
      <section className="about-block" data-scroll-reveal>
        <h2><SectionIcon icon={Layers3} /><span>Three lenses, kept distinct.</span></h2>
        <div className="model-list">
          <article className="model"><h3>The Culture Map · Erin Meyer</h3><p><HighlightedText text="The game draws on scales named in the course material, including Communicating, Scheduling, Evaluating, Persuading, Leading, Disagreeing, Deciding and Trusting. In the supplied project, these help frame differences in communication and collaboration; they are prompts to notice and discuss, not predictions about individuals." phrase="not predictions about individuals" /></p></article>
          <article className="model"><h3>Hofstede’s Cultural Dimensions</h3><p><HighlightedText text="The living report uses broad country comparisons across Power Distance, Individualism, Masculinity, Uncertainty Avoidance, Long-Term Orientation and Indulgence. Power Distance is a Hofstede dimension. It is not the same construct as The Culture Map’s Leading scale, and the two comparisons should not be combined into one hierarchy score." phrase="should not be combined into one hierarchy score" /></p></article>
          <article className="model"><h3>The Lewis Model</h3><p><HighlightedText text="The report introduces linear-active, multi-active and reactive as broad communication-style categories and associates Austria with a generally linear-active style. It also says Belgium has organised, task-focused professional environments and emphasizes variation. The game’s scheduling explanation references both Lewis and The Culture Map; the frameworks retain their own scope." phrase="the frameworks retain their own scope" /></p></article>
        </div>
      </section>
      <section className="about-block" data-scroll-reveal>
        <h2><SectionIcon icon={ScanSearch} /><span>Models have edges.</span></h2>
        <div><p><HighlightedText text="National comparisons describe broad tendencies, not fixed personalities. Behaviour also varies with the person, workplace, profession, region, age and experience. Belgium and Austria share similarities too: the course material notes overlap in some Culture Map comparisons and in the importance of leisure, as well as familiar personal independence." phrase="not fixed personalities" /></p><p><HighlightedText text="Framework language is not the same as practical professional advice. For example, checking task instructions is useful in either country; it should not be treated as proof of a national communication style. Observe the situation, ask respectfully and adapt with the people around you." phrase="Observe the situation, ask respectfully and adapt" /></p><p><HighlightedText text="Resident experiences are not presented here as personal interviews by Bridge Nine. The course report’s examples summarize published interviews and reporting; this project does not claim to have conducted them." phrase="does not claim to have conducted them" /></p></div>
      </section>
      <section className="about-block" data-scroll-reveal>
        <h2><SectionIcon icon={BookOpenText} /><span>Sources & acknowledgements</span></h2>
        <div>
          <p><HighlightedText text="Content and wording are grounded in the supplied university-course materials. The bibliography in the living report contains several entries as short labels only; where author, title, publisher or link details were not supplied, that limitation is shown rather than completed by guesswork." phrase="shown rather than completed by guesswork" /></p>
          <ul className="source-list">
            <li><strong>Part 2 – Your First Week at Work in Austria</strong>, Bridge Nine Consultants course document. Game concept, scenarios, answer options, tips, feedback, explanations and result copy supplied in the project materials.</li>
            <li><strong>Team 9 – Living in Austria Final Report</strong>, course report. The report’s references include “NorQuest College — Lewis diagram, page 44”; “Austria — local quiet-hour rules”; “Belgium — authorities responsible for noise nuisance”; “Austria — address registration”; “Belgium — change of address”; “Austria — shop opening hours”; and “Antwerp — Sunday shopping.” These are incomplete reference entries as supplied in the course materials.</li>
            <li><strong>D – Photoshoot Concept & Moodboard</strong>, supplied creative-direction document. Names the direction “Bold, Playful, Editorial” and the phrase “Louder than color, Softer than shadow.”</li>
            <li>The living report also names <a href="https://www.theculturefactor.com/country-comparison-tool" target="_blank" rel="noreferrer">The Culture Factor’s Austria–Belgium Country Comparison Tool</a> and records an access date of 23 November 2026. It mentions The Local Austria articles in 2024 and September 2026; complete publication details and dependable full citations were not supplied consistently. They are not used here as direct resident testimony.</li>
          </ul>
          <p className="small-note">No claims of original research, client work, testimonials or measured outcomes are made by this fictional university project.</p>
        </div>
      </section>
      <aside className="guide-route" data-scroll-reveal>
        <div><h2>Try a first-week decision.</h2></div>
        <Button size="lg" data-testid="button-route-play" onClick={() => onNavigate('/play')}>Play the Simulation <span aria-hidden="true">↗</span></Button>
      </aside>
    </main>
    <Footer />
  </>;
}

function GameProgress({ questionIndex, scoreUnits, completedCount }: { questionIndex: number; scoreUnits: number; completedCount: number }) {
  const activeDay = questionIndex < 2 ? 'Monday' : questionIndex === 2 ? 'Tuesday' : questionIndex < 5 ? 'Wednesday' : questionIndex === 5 ? 'Thursday' : 'Friday';
  const score = formatScore(scoreUnits);
  return <>
    <div className="game-meta game-progress-meta">
      <span>{completedCount === 7 ? 'Week complete' : <>Day <strong>{activeDay}</strong></>}</span><span>{completedCount === 7 ? 'Decisions' : 'Question'} <strong>{completedCount === 7 ? 7 : questionIndex + 1} / 7</strong></span><span>Score <strong>{score} / 7</strong></span>
    </div>
    <div className="progress-line" role="progressbar" aria-label="Decisions completed" aria-valuemin={0} aria-valuemax={7} aria-valuenow={completedCount} aria-valuetext={`${completedCount} of 7 decisions completed`}>
      {questions.map((_, i) => <span key={i} aria-hidden="true" className={`progress-bit ${i < completedCount ? 'done' : i === questionIndex ? 'current' : ''}`} />)}
    </div>
    <ol className="days-rail" aria-label="Week schedule">
      {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map(day => <li aria-current={completedCount < 7 && activeDay === day ? 'step' : undefined} className={completedCount < 7 && activeDay === day ? 'active' : ''} key={day}>{day}</li>)}
    </ol>
  </>;
}

function GamePage({
  stage, setStage, questionIndex, setQuestionIndex, answers, setAnswers, selected, setSelected, tipUsed, setTipUsed, onNavigate,
}: {
  stage: 'welcome' | 'question' | 'results' | 'end';
  setStage: (stage: 'welcome' | 'question' | 'results' | 'end') => void;
  questionIndex: number;
  setQuestionIndex: (index: number) => void;
  answers: Array<AnswerRecord | null>;
  setAnswers: (answers: Array<AnswerRecord | null>) => void;
  selected: string | null;
  setSelected: (value: string | null) => void;
  tipUsed: boolean[];
  setTipUsed: (value: boolean[]) => void;
  onNavigate: (to: string) => void;
}) {
  const [showTip, setShowTip] = useState(false);
  const [askTip, setAskTip] = useState(false);
  const tipTriggerRef = useRef<HTMLButtonElement>(null);
  const tipCloseRef = useRef<HTMLButtonElement>(null);
  const restoreTipFocus = useRef(false);
  const feedbackRef = useRef<HTMLDivElement>(null);
  const firstScreen = useRef(true);
  const submitGuard = useRef(-1);
  const confirmedCount = answers.filter(Boolean).length;
  const scoreUnits = getScoreUnits(answers);
  const usedTips = tipUsed.filter(Boolean).length;
  const formattedScore = formatScore(scoreUnits);
  const q = questions[questionIndex];
  const record = answers[questionIndex];
  const scoreBand = getScoreBand(scoreUnits) === 'preparation' ? {
    title: 'You Need More Preparation!',
    message: 'You still have some things to learn about Austrian working culture, or maybe you needed quite a few Culture Tips during the week.\n\nHave another look at the explanations and try again.',
  } : getScoreBand(scoreUnits) === 'on-track' ? {
    title: "You're on the Right Track!",
    message: "You're already familiar with several aspects of Austrian working culture. There are still a few things you could improve, but you're getting there!",
  } : {
    title: "You're Well Prepared!",
    message: "You've handled most of the situations well and shown that you understand some important aspects of working in Austria.\n\nKeep an open mind when meeting your new colleagues, because every person and company is different.",
  };

  useLayoutEffect(() => {
    if (firstScreen.current) { firstScreen.current = false; return; }
    focusMainHeading();
  }, [stage, questionIndex]);

  useEffect(() => {
    if (record) {
      feedbackRef.current?.focus({ preventScroll: true });
      feedbackRef.current?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    }
  }, [record]);

  useEffect(() => {
    if (showTip || restoreTipFocus.current) {
      restoreTipFocus.current = false;
      focusTipControl(showTip, tipCloseRef.current, tipTriggerRef.current);
    }
  }, [showTip]);

  function openTip() {
    const next = [...tipUsed];
    next[questionIndex] = true;
    setTipUsed(next);
    setShowTip(true);
    setAskTip(false);
  }
  function confirmAnswer() {
    if (!selected || record || askTip || submitGuard.current === questionIndex) return;
    const next = confirmDecision(answers, questionIndex, selected, q, tipUsed[questionIndex]);
    if (next === answers) return;
    submitGuard.current = questionIndex;
    setAnswers(next);
    setAskTip(false);
  }
  function continueGame() {
    if (!record) return;
    if (questionIndex === 6) {
      setStage('results');
      return;
    }
    setQuestionIndex(questionIndex + 1);
    setSelected(null);
    setShowTip(false);
    setAskTip(false);
    submitGuard.current = -1;
  }
  function playAgain() {
    setAnswers(Array(7).fill(null));
    setTipUsed(Array(7).fill(false));
    setQuestionIndex(0);
    setSelected(null);
    setShowTip(false);
    setAskTip(false);
    submitGuard.current = -1;
    setStage('welcome');
  }

  return <div className="game-shell">
    <main id="main-content" tabIndex={-1} className="game-main">
      {(stage === 'question' || stage === 'results') && <GameProgress questionIndex={stage === 'results' ? 7 : questionIndex} scoreUnits={scoreUnits} completedCount={confirmedCount} />}
      {stage === 'welcome' && <section className="game-content welcome-content">
        <div className="welcome-intro">
          <h1>Welcome to Austria!</h1>
          <p>You’ll have to make 7 decisions throughout the week. Choose carefully and use a Culture Tip if you’re not sure.</p>
          <Button size="lg" data-testid="button-game-start" onClick={() => setStage('question')}>Start Your First Week <span aria-hidden="true">↗</span></Button>
        </div>
        <h2>Before you begin</h2>
        <ul className="rules">
          <li>There are 7 questions with 3 possible answers each.</li>
          <li>A correct answer gives you 1 point. A wrong answer gives you 0 points.</li>
          <li>If you need help, you can open a Culture Tip before answering. A correct answer will then only give you 0.5 points.</li>
        </ul>
        <Collapsible className="welcome-details">
          <CollapsibleTrigger asChild><Button variant="ghost" className="disclosure-trigger">Answer rules and progress<ChevronDown aria-hidden="true" /></Button></CollapsibleTrigger>
          <CollapsibleContent>
            <ul className="rules">
          <li>After choosing an answer, you get feedback and an explanation. If your answer is wrong, the correct answer is also shown.</li>
          <li>You can change your selection before confirming. After confirmation, your answer is locked and points are awarded once.</li>
          <li>Your current score, day, question number and progress stay visible during the game. Continue advances to the next decision; no questions can be skipped.</li>
            </ul>
          </CollapsibleContent>
        </Collapsible>
        <Collapsible className="welcome-details">
          <CollapsibleTrigger asChild><Button variant="ghost" className="disclosure-trigger">Your first-week scenario<ChevronDown aria-hidden="true" /></Button></CollapsibleTrigger>
          <CollapsibleContent className="scenario-intro">
            <p>Your company in Belgium is expanding to Austria, and you’ve been asked to join a new team in Vienna. Together with your new colleagues, you’ll be working on an app.</p>
            <p>It’s your first week, so you don’t really know what to expect yet. Some things might be different from what you’re used to in Belgium.</p>
            <p>Let’s see how well prepared you are!</p>
          </CollapsibleContent>
        </Collapsible>
      </section>}
      {stage === 'question' && <section className="game-content" key={questionIndex}>
        <p className="day-context">{q.day} – {q.dayTitle}</p>
        <Card className="scenario-card" data-scroll-reveal>
          <Badge variant="outline" className="font-mono">Question {questionIndex + 1}/7</Badge>
          <h1 className="scenario-title">{q.title}</h1>
          {q.scenario.split('\n\n').map((part, i) => <p key={i}>{part}</p>)}
          <h2>{q.prompt}</h2>
          <div className="options" role="group" aria-label={`Answer options for ${q.title}`}>
            {q.options.map(option => {
              const isChosen = record ? record.selected === option.id : selected === option.id;
              return <Button key={option.id} type="button" variant="outline" disabled={!!record} data-testid={`button-option-${option.id}`} className={cn('option h-auto min-h-16 justify-start gap-3 whitespace-normal px-4 py-4 text-left text-base font-normal leading-normal disabled:opacity-100', isChosen && 'border-2 border-primary bg-muted')} aria-pressed={isChosen} onClick={() => setSelected(option.id)}>
                <span className="option-letter">{option.id}</span><span>{option.text}</span>
              </Button>;
            })}
          </div>
          {!record && !tipUsed[questionIndex] && !showTip && <Button ref={tipTriggerRef} variant="outline" data-testid="button-tip-ask" onClick={() => setAskTip(true)}>Open Culture Tip</Button>}
          {!record && tipUsed[questionIndex] && !showTip && <Button ref={tipTriggerRef} variant="outline" data-testid="button-tip-show" onClick={() => setShowTip(true)}>Show Culture Tip again</Button>}
          <AlertDialog open={askTip} onOpenChange={(open) => { if (!open) setAskTip(false); }}>
            <AlertDialogContent aria-label="Culture Tip scoring notice" onCloseAutoFocus={(event) => {
              event.preventDefault();
              if (tipTriggerRef.current) tipTriggerRef.current.focus();
              else tipCloseRef.current?.focus();
            }}>
              <AlertDialogHeader>
                <AlertDialogTitle>Open Culture Tip</AlertDialogTitle>
                <AlertDialogDescription className="tip-warning">Opening this Culture Tip will permanently mark it as used for this question. A correct answer after opening it is worth 0.5 points instead of 1. You can close the tip later, but the scoring consequence remains.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter className="flex-col gap-2 sm:flex-row">
                <AlertDialogCancel className="mt-0" data-testid="button-tip-cancel">Not now</AlertDialogCancel>
                <AlertDialogAction data-testid="button-tip-confirm" onClick={openTip}>Open Culture Tip</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          {showTip && <Alert className="tip-box bg-muted" role="note" data-testid="text-culture-tip"><AlertTitle className="font-semibold">Culture Tip</AlertTitle><AlertDescription><p className="m-0">{q.tip}</p>{!record && <Button ref={tipCloseRef} variant="outline" size="sm" className="mt-3" data-testid="button-tip-close" onClick={() => { restoreTipFocus.current = true; setShowTip(false); }}>Close tip</Button>}</AlertDescription></Alert>}
          {!record && <div className="game-actions"><Button size="lg" data-testid="button-confirm-answer" disabled={!selected || askTip} onClick={confirmAnswer}>Confirm Answer</Button></div>}
          {record && <>
            <div ref={feedbackRef} tabIndex={-1} className={`feedback ${record.correct ? 'correct' : 'incorrect'}`} role="status" aria-live="polite">
              <h3>{record.correct ? 'Correct — ' : 'Not quite — '}{record.points / 2} {record.points === 2 ? 'point' : 'points'} earned</h3>
              <p><strong>Your answer ({record.selected}):</strong> {q.options.find(option => option.id === record.selected)?.feedback}</p>
              {!record.correct && <p><strong>Correct answer ({q.correct}):</strong> {q.options.find(option => option.id === q.correct)?.text}</p>}
              <p><strong>Cultural explanation:</strong></p>
              {q.explanation.split('\n\n').map((part, i) => <p key={i}>{part}</p>)}
              <div className="theory-label">Theory / {q.theory}</div>
            </div>
            <div className="game-actions"><Button size="lg" data-testid="button-continue" onClick={continueGame}>{questionIndex === 6 ? 'View Results' : 'Continue'} <span aria-hidden="true">→</span></Button></div>
          </>}
          <div className="sr-only" aria-live="polite">Current score: {formattedScore} out of 7. {confirmedCount} of 7 decisions confirmed.</div>
        </Card>
      </section>}
      {stage === 'results' && <section className="game-content">
        <h1>Your week, in review.</h1>
        <div className="result-heading"><h2>{scoreBand.title}</h2><p>{scoreBand.message}</p></div>
        <div className="score-banner" aria-label="Final score and results">
          <div className="score-stat"><strong>{formattedScore} / 7</strong><span>Earned score</span></div>
          <div className="score-stat"><strong>{answers.filter(answer => answer?.correct).length} / 7</strong><span>Correct decisions</span></div>
          <div className="score-stat"><strong>{usedTips} / 7</strong><span>Culture Tips opened</span></div>
        </div>
        <p>Your score reflects the scoring rules: a correct answer without a tip earns 1 point; a correct answer after opening a tip earns 0.5; an incorrect answer earns 0. Tips used and correct decisions are shown separately.</p>
        <h2 className="review">Review all seven decisions</h2>
        {questions.map((question, i) => {
          const answer = answers[i];
          if (!answer) return null;
          const chosen = question.options.find(option => option.id === answer.selected);
          const correct = question.options.find(option => option.id === question.correct);
          return <article className="review-item" data-scroll-reveal key={question.title}>
            <b>{String(i + 1).padStart(2, '0')}</b>
            <div><h3>{question.day} / {question.title}</h3><p><strong>Your choice ({answer.selected}):</strong> {chosen?.text}</p><p><strong>Correct answer ({question.correct}):</strong> {correct?.text}</p><p><strong>Culture Tip:</strong> {answer.tipUsed ? 'Opened — correct answer valued at 0.5 points.' : 'Not opened.'}</p><p><strong>Points earned:</strong> {answer.points / 2}</p><p><strong>Explanation:</strong> {question.explanation.replaceAll('\n\n', ' ')}</p><p className="theory-label">Theory / {question.theory}</p></div>
            <div className="review-points"><strong>{answer.points / 2} {answer.points === 2 ? 'point' : 'points'}</strong><br /><Badge variant={answer.correct ? 'default' : 'outline'} className="mt-1">{answer.correct ? 'Correct' : 'Incorrect'}</Badge></div>
          </article>;
        })}
        <div className="game-actions"><Button size="lg" data-testid="button-results-continue" onClick={() => setStage('end')}>Continue <span aria-hidden="true">→</span></Button></div>
        <div className="sr-only" role="status" aria-live="polite">Final score {formattedScore} out of 7. {answers.filter(answer => answer?.correct).length} correct decisions. {usedTips} Culture Tips used.</div>
      </section>}
      {stage === 'end' && <section className="finish-card" role="status">
        <h1>Your First Week Is Over!</h1>
        <p>Thank you for playing!</p>
        <p>We hope this game has given you a better idea of what it’s like to work in Austria and how to deal with cultural differences at work.</p>
        <p>Good luck with your new job in Austria!</p>
        <p className="mt-6"><strong>Created by Bridge Nine Consultants.</strong></p>
        <div className="hero-actions justify-center">
          <Button size="lg" data-testid="button-play-again" onClick={playAgain}>Play Again</Button>
          <Button size="lg" variant="outline" data-testid="button-end-home" onClick={() => onNavigate('/')}>Back to Home</Button>
        </div>
      </section>}
    </main>
    {stage !== 'end' && <Footer />}
  </div>;
}

function App() {
  const [path, setLocation] = useLocation();
  const [stage, setStage] = useState<'welcome' | 'question' | 'results' | 'end'>('welcome');
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Array<AnswerRecord | null>>(Array(7).fill(null));
  const [selected, setSelected] = useState<string | null>(null);
  const [tipUsed, setTipUsed] = useState<boolean[]>(Array(7).fill(false));
  const [pendingPath, setPendingPath] = useState<string | null>(null);
  const firstRoute = useRef(true);
  const navigationOrigin = useRef<HTMLElement | null>(null);
  const navigationConfirmed = useRef(false);
  const unfinished = stage === 'question' && answers.filter(Boolean).length < 7;
  const routeContentRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (firstRoute.current) { firstRoute.current = false; return; }
    focusMainHeading();
  }, [path]);

  usePageMotion(routeContentRef, `${path}:${stage}:${questionIndex}`);

  useEffect(() => {
    if (!needsReloadWarning(stage)) return;
    const warnBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', warnBeforeUnload);
    return () => window.removeEventListener('beforeunload', warnBeforeUnload);
  }, [stage]);

  useEffect(() => {
    const page = {
      '/': {
        title: 'Bridge Nine Consultants — Work and Live in Austria',
        description: 'Prepare for working and living in Austria with a seven-decision workplace simulation and practical guide for Belgian employees.',
      },
      '/play': {
        title: 'Play Your First Week — Bridge Nine Consultants',
        description: 'Make seven workplace decisions across a first week with an Austrian team, then explore the cultural explanations.',
      },
      '/living': {
        title: 'Living in Austria — Bridge Nine Consultants',
        description: 'A source-based practical guide to everyday life in Austria for Belgian employees preparing to relocate.',
      },
      '/approach': {
        title: 'Our Approach — Bridge Nine Consultants',
        description: 'Learn about this fictional university project, its intercultural frameworks, and the sources behind the guide.',
      },
    }[path] ?? {
      title: 'Bridge Nine Consultants',
      description: 'A fictional university project for Intercultural Communication.',
    };

    document.title = page.title;
    document.querySelector<HTMLMetaElement>('meta[name="description"]')?.setAttribute('content', page.description);
    document.querySelector<HTMLMetaElement>('meta[property="og:title"]')?.setAttribute('content', page.title);
    document.querySelector<HTMLMetaElement>('meta[property="og:description"]')?.setAttribute('content', page.description);
    document.querySelector<HTMLMetaElement>('meta[name="twitter:title"]')?.setAttribute('content', page.title);
    document.querySelector<HTMLMetaElement>('meta[name="twitter:description"]')?.setAttribute('content', page.description);
  }, [path]);

  function navigate(to: string) {
    if (to === path) return;
    if (path === '/play' && unfinished && to !== '/living') {
      navigationOrigin.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      navigationConfirmed.current = false;
      setPendingPath(to);
      return;
    }
    if (to === '/play' && stage === 'end') {
      setAnswers(Array(7).fill(null));
      setTipUsed(Array(7).fill(false));
      setQuestionIndex(0);
      setSelected(null);
      setStage('welcome');
    }
    setLocation(to);
  }
  function confirmNavigation() {
    navigationConfirmed.current = true;
    if (pendingPath) setLocation(pendingPath);
    setPendingPath(null);
  }
  return <div className="shell">
    <a className="skip-link" href="#main-content">Skip to main content</a>
    <Header path={path} onNavigate={navigate} />
    <div className="route-content" ref={routeContentRef}>
    <Switch>
      <Route path="/">
        <HomePage onNavigate={navigate} />
      </Route>
      <Route path="/play">
        <GamePage stage={stage} setStage={setStage} questionIndex={questionIndex} setQuestionIndex={setQuestionIndex} answers={answers} setAnswers={setAnswers} selected={selected} setSelected={setSelected} tipUsed={tipUsed} setTipUsed={setTipUsed} onNavigate={navigate} />
      </Route>
      <Route path="/living">
        <LivingPage onNavigate={navigate} />
      </Route>
      <Route path="/approach">
        <ApproachPage onNavigate={navigate} />
      </Route>
      <Route>
        <><main id="main-content" tabIndex={-1} className="page-wrap"><Card className="max-w-md p-8"><h1 className="mb-6 font-display text-3xl font-semibold">Page not found</h1><Button data-testid="button-notfound-home" onClick={() => navigate('/')}>Back to Home</Button></Card></main><Footer /></>
      </Route>
    </Switch>
    </div>
    <AlertDialog open={pendingPath !== null} onOpenChange={(open) => { if (!open) setPendingPath(null); }}>
      <AlertDialogContent onCloseAutoFocus={(event) => {
        event.preventDefault();
        if (navigationConfirmed.current) {
          focusMainHeading();
        } else if (navigationOrigin.current?.isConnected) {
          navigationOrigin.current.focus({ preventScroll: true });
        } else {
          const menu = document.querySelector<HTMLButtonElement>('[data-testid="button-navigation-menu"]');
          if (menu && menu.getClientRects().length) menu.focus({ preventScroll: true });
          else focusMainHeading();
        }
      }}>
        <AlertDialogHeader>
          <AlertDialogTitle className="font-display text-3xl tracking-tight">Leave this decision?</AlertDialogTitle>
          <AlertDialogDescription>Your first-week run is unfinished. Leaving this screen will not erase it; your confirmed answers and score will be here when you return. Are you sure you want to leave?</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="flex-col gap-2 sm:flex-row">
          <AlertDialogCancel className="mt-0" data-testid="button-stay">Stay here</AlertDialogCancel>
          <AlertDialogAction data-testid="button-leave" onClick={confirmNavigation}>Leave run</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </div>;
}

export default App;

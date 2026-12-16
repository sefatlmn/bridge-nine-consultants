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
      { id: 'A', text: 'Hi Franz,', feedback: 'You haven’t spoken before, so using his first name may feel too familiar. Wait until he suggests it.' },
      { id: 'B', text: 'Dear Dr. Gruber,', feedback: 'Using Dr. Gruber’s title and last name is a respectful way to contact a new client.' },
      { id: 'C', text: 'Hello Mr. Gruber,', feedback: 'This greeting is polite, but Dr. Gruber used a formal tone and has an academic title. Use that title in your reply.' },
    ],
    correct: 'B', tip: 'Academic and professional titles may be used in Austrian workplaces.',
    explanation: 'Business communication in Austria can be formal, especially with new clients. Academic titles are still used in many professional settings. This can happen in Belgium too, but it’s worth paying attention to titles when you work in Austria.',
    theory: 'Business etiquette and professional communication.',
  },
  {
    day: 'Monday', dayTitle: 'Your First Day', title: 'Is Everyone on the Same Page?',
    scenario: 'At the end of your first team meeting, everyone receives a task. You’re responsible for researching the target audience of the app. You and another colleague seem to have understood the task differently.',
    prompt: 'What would you do?',
    options: [
      { id: 'A', text: 'Ask your manager to clarify the task and send a short summary to your colleague.', feedback: 'Checking the task and sharing a summary can help you agree on what needs to be done.' },
      { id: 'B', text: 'Work on your own interpretation and compare your work tomorrow.', feedback: 'You could compare your work tomorrow, but you might both spend time on the wrong task.' },
      { id: 'C', text: 'Follow your colleague’s interpretation since they’ve been working there longer.', feedback: 'Your colleague knows the company better, but their interpretation could still be wrong.' },
    ],
    correct: 'A', tip: 'The same message can mean different things to different people.',
    explanation: 'The Communicating scale in The Culture Map compares low-context and high-context communication. Low-context messages are usually clear and leave little room for interpretation.\n\nBelgium and Austria have the same position on this scale, so communication in Austria may feel familiar to Belgian employees. Asking questions and checking that you understand the task can help in either country.',
    theory: 'Communicating – The Culture Map.',
  },
  {
    day: 'Tuesday', dayTitle: 'A Change of Plans', title: 'The Meeting Schedule',
    scenario: 'You have a meeting at 10 AM to discuss the design of the app. The meeting is supposed to end at 11 AM.\n\nAt 10:50, you think of another feature that could be added to the app. Some of your colleagues have another meeting at 11 AM.',
    prompt: 'What would you do?',
    options: [
      { id: 'A', text: 'Bring up the new feature and continue the discussion until everyone has shared their opinion.', feedback: 'The idea may be useful, but extending the meeting could make colleagues late for their next appointments.' },
      { id: 'B', text: 'Send your idea to everyone after the meeting without discussing it.', feedback: 'You could send the idea afterwards, but a quick mention lets the team agree on when to discuss it.' },
      { id: 'C', text: 'Briefly mention your idea and suggest discussing it during the next meeting.', feedback: 'You can share your idea now and agree on a time to discuss it without running over.' },
    ],
    correct: 'C', tip: 'According to the Lewis Model, Austria is closer to the linear-active side than Belgium.',
    explanation: 'This situation is about Scheduling. In linear-time cultures, people tend to follow a schedule and finish tasks within the planned time.\n\nThe Culture Map places Austria closer to linear-time scheduling than Belgium. Keeping to schedules and deadlines may therefore matter more in Austria. This is similar to the pattern described by the Lewis Model in Part 1.\n\nPlans can change, but it helps to discuss changes with the team.',
    theory: 'Scheduling – The Culture Map and the Lewis Model.',
  },
  {
    day: 'Wednesday', dayTitle: 'Working Together', title: 'A Bit Too Direct?',
    scenario: 'You’ve spent most of the morning working on a design for the app. When you show it to your colleague Katharina, she says:\n\n“I don’t think this works. The menu is too complicated.”\n\nYou’re surprised because you thought the design looked good.',
    prompt: 'How would you respond?',
    options: [
      { id: 'A', text: 'Explain why you think the menu works well and keep your design for now.', feedback: 'You can explain your design if needed, but first ask what she finds confusing.' },
      { id: 'B', text: 'Ask her which parts are confusing and discuss possible changes.', feedback: 'Asking Katharina what feels confusing helps you understand her feedback and improve the design.' },
      { id: 'C', text: 'Ask another colleague for their opinion before responding to her feedback.', feedback: 'A second opinion might help later. Start by asking Katharina what she means.' },
    ],
    correct: 'B', tip: 'Direct feedback about your work doesn’t necessarily mean the person is angry.',
    explanation: 'The Culture Map’s Evaluating scale looks at how people give negative feedback. Some people are more direct, while others soften what they say.\n\nAustria is closer to direct negative feedback than Belgium, so the style may take some getting used to.\n\nKatharina is commenting on your work, not on you as a person. Ask what she would change before taking the feedback personally.',
    theory: 'Evaluating – The Culture Map.',
  },
  {
    day: 'Wednesday', dayTitle: 'Working Together', title: 'Convincing the Client',
    scenario: 'Your team wants to add a feature that makes the app easier to use for older people.\n\nDuring the meeting, Dr. Gruber asks how you came to the conclusion that this feature is needed.',
    prompt: 'How would you continue your presentation?',
    options: [
      { id: 'A', text: 'Show a working example of the feature first and explain the research afterwards.', feedback: 'The example may help, but Dr. Gruber asked why the feature is needed. Start with the research.' },
      { id: 'B', text: 'Explain that most people in your team prefer the new feature and show their ideas.', feedback: 'Your team’s views matter, but Dr. Gruber asked what your decision is based on.' },
      { id: 'C', text: 'Explain your research and the reasons behind your decision before showing the feature.', feedback: 'Starting with the research answers Dr. Gruber’s question before you show the feature.' },
    ],
    correct: 'C', tip: 'Some people prefer to hear the reasoning before seeing an example.',
    explanation: 'The Persuading scale in The Culture Map describes two ways to present an idea. With a principles-first approach, you explain the reasoning before showing an example. With an applications-first approach, you show an example first and explain the reasoning afterwards.\n\nBelgium and Austria are both close to principles-first, though Belgium is slightly closer. Starting with the reasoning may already feel familiar to Belgian employees.',
    theory: 'Persuading – The Culture Map.',
  },
  {
    day: 'Thursday', dayTitle: 'An Important Decision', title: 'Your Manager Has a Different Idea',
    scenario: 'Your manager wants to keep a certain feature in the app. However, the results from your user research show that many people find this feature confusing.\n\nYou’re still new to the team and you’re not sure if you should disagree with your manager.',
    prompt: 'What would you do?',
    options: [
      { id: 'A', text: 'Share the research results, explain your concerns and discuss the feature with your manager.', feedback: 'Sharing the research and your concerns gives your manager useful information, even though you’re new to the team.' },
      { id: 'B', text: 'Keep the feature because your manager has more experience with the project.', feedback: 'Your manager knows the project well, but you should still share what your research found.' },
      { id: 'C', text: 'Discuss the problem with your colleagues and ask one of them to bring it up later.', feedback: 'Colleagues can help you think it through, but you can raise the concern with your manager yourself.' },
    ],
    correct: 'A', tip: 'Respecting your manager doesn’t mean you always have to agree with them.',
    explanation: 'The Culture Map describes Austria as more hierarchical than Belgium and closer to top-down decision-making. Belgium places more emphasis on reaching agreement.\n\nOn the Disagreeing scale, Austria is more open to confrontation than Belgium. Different opinions may therefore be discussed more openly.\n\nShare your view and explain why, while following your company’s decision-making process. Your manager may still have the final say.',
    theory: 'Leading, Disagreeing and Deciding – The Culture Map.',
  },
  {
    day: 'Friday', dayTitle: 'Finishing the Project', title: 'Can Your Team Count on You?',
    scenario: 'It’s almost the end of your first week. You promised to send your colleague the finished prototype at 3 PM so they could test it before going home.\n\nIt’s now 2:30 PM and you notice a problem that will take at least another hour to fix.',
    prompt: 'What would you do?',
    options: [
      { id: 'A', text: 'Send the prototype at 3 PM with a short note about the problem and fix it later.', feedback: 'You’d meet the deadline, but sending an unfinished prototype without discussing the problem first could disrupt testing.' },
      { id: 'B', text: 'Contact your colleague now, explain the problem and agree on a new plan.', feedback: 'Telling your colleague now gives them time to adjust their plans and shows they can count on you.' },
      { id: 'C', text: 'Finish fixing the problem first and send the prototype when it’s ready.', feedback: 'Fixing the problem matters, but your colleague also needs to know why the prototype will be late.' },
    ],
    correct: 'B', tip: 'Trust can take time to build when you’ve only just started working together.',
    explanation: 'The Culture Map distinguishes between task-based trust and relationship-based trust.\n\nTask-based trust grows when people do good work, keep promises and follow through. Relationship-based trust grows as people get to know one another.\n\nBelgium and Austria are close on the Trusting scale. Both lean towards task-based trust, though Austria is slightly more relationship-based than Belgium.\n\nBeing reliable, honest and taking responsibility for your work can help build trust in either country.',
    theory: 'Trusting – The Culture Map.',
  },
];

const guideSections = [
  {
    title: 'Family, relationships & privacy',
    expect: 'The report describes family as important in Austrian society, though family structures and lifestyles vary. Some people value privacy and prefer to arrange visits in advance. A preference for privacy doesn’t mean someone dislikes you.',
    expectHighlight: 'family structures and lifestyles vary',
    action: 'Respect personal time, ask before visiting and give relationships room to develop. The report notes that personal independence may feel familiar to people from Belgium.',
  },
  {
    title: 'Neighbours, greetings & shared spaces',
    expect: 'In shared buildings, consideration matters: loud music, parties or household tasks late at night may disturb neighbours. The report also notes that a greeting is polite in some places, such as small shops and waiting rooms. “Grüß Gott” is common in many Austrian regions; “Hallo” is also heard informally.',
    expectHighlight: 'may disturb neighbours',
    action: 'Introduce yourself to neighbours, keep shared spaces clean, greet people politely and respect building rules and quiet-hour arrangements. Ask your landlord about local rules if you’re unsure; noise rules can depend on regulations in Austria and Belgium.',
  },
  {
    title: 'Public services & administration',
    expect: 'Procedures for healthcare, residence registration, taxation and other public services may be hard to navigate, particularly without German. The report says address registration in Austria is generally due within three days of moving into accommodation, compared with eight working days for reporting a domestic address change in Belgium. Address registration is separate from immigration requirements.',
    expectHighlight: 'may be hard to navigate, particularly without German',
    action: 'Keep documents organised, check the applicable requirements and procedure for your Austrian address, and learn basic German administrative terms. Ask your employer or a qualified adviser for help if needed; don’t assume the Belgian process applies.',
  },
  {
    title: 'Customer service & shopping',
    expect: 'Customer service may feel more formal to some newcomers. Polite, direct communication can help. Many shops close on Sundays, although exceptions exist, including some shops in railway stations and tourist areas.',
    expectHighlight: 'Many shops close on Sundays',
    action: 'Check opening hours in advance and plan shopping before Sunday rather than assuming your usual supermarket will be open. Greet staff, use bitte and danke, keep receipts when a return may be needed, and ask about return policies before making assumptions.',
  },
  {
    title: 'Social life, leisure & friendship',
    expect: 'The report mentions cafés, museums, local festivals, hiking and skiing. It also summarizes published accounts in which some newcomers find it hard to form close friendships at first. One account says Austrians may take longer to open up socially, but relationships can become warm and loyal as trust grows. Social traditions vary between Vienna, smaller cities and rural areas, and regional dialects differ from standard German.',
    expectHighlight: 'hard to form close friendships at first',
    action: 'Try clubs or community activities linked to your interests, accept invitations when you can, explore local events and practise German in everyday situations. Give friendships time to grow.',
  },
  {
    title: 'Austria compared with Belgium',
    expect: 'The report describes Austria and Belgium as having established public services and rich cultural traditions. It points to differences newcomers may notice in greetings, punctuality, shopping hours, privacy, administrative preparation and German use. These are broad tendencies; experiences vary by region and person.',
    expectHighlight: 'experiences vary by region and person',
    action: 'Observe the setting instead of assuming a single national rule. Learn local greetings, plan travel and appointments, check official requirements, account for Sunday shop closures and practise basic German. Moving from Brussels may feel different from moving from a smaller Belgian town; Vienna may feel different from a village.',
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
  return <footer className="footer">
    <Brand />
    <div className="footer-details">
      <span>KdG MCT EN · Intercultural Communication</span>
      <span>This student project is for educational purposes. Information may be incomplete or change.</span>
    </div>
  </footer>;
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
        <p className="lead">This simulation helps Belgian employees prepare to join an Austrian team. Work through seven workplace situations and get context for anything that feels new.</p>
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
        <p className="section-intro">Your company in Belgium is expanding to Austria, and you’ve been asked to join a new team in Vienna. You’ll work with your new colleagues on an app. It’s your first week, so you’re still learning how the team works. Some things may differ from what you’re used to in Belgium.</p>
        <div className="learning-grid">
          <div className="learning-item"><b><Check aria-hidden="true" focusable="false" className="learning-icon" /><span>Decide</span></b><p>Handle situations you might face in your first week. Take your time; there’s no timer.</p></div>
          <div className="learning-item"><b><Compass aria-hidden="true" focusable="false" className="learning-icon" /><span>Explore</span></b><p>After each choice, read the feedback, explanation and course framework behind it.</p></div>
          <div className="learning-item"><b><BookOpenText aria-hidden="true" focusable="false" className="learning-icon" /><span>Reflect</span></b><p>Review all seven decisions and see where context, preparation or a Culture Tip helped.</p></div>
        </div>
      </div>
    </section>
    <section className="section" data-scroll-reveal>
      <div className="section-inner">
        <h2 className="section-title">Five days. Seven conversations to navigate.</h2>
        <p className="section-intro">Choose a response, confirm it when you’re ready, and read what the course materials say about the situation. Confirmed choices are locked.</p>
        <div className="week-strip">
          {[['MON','First day','2 decisions'],['TUE','Change of plans','1 decision'],['WED','Working together','2 decisions'],['THU','An important decision','1 decision'],['FRI','Finishing the project','1 decision']].map(([day,title,num]) => <div className="week-day" key={day}><strong>{day}</strong><span>{title}</span><small>{num}</small></div>)}
        </div>
      </div>
    </section>
    <section className="section pt-0 lg:pt-0" data-scroll-reveal>
      <aside className="section-inner guide-route">
        <div><h2>Ready to try your first week?</h2></div>
        <Button size="lg" data-testid="button-callout-start" onClick={() => onNavigate('/play')}>Start Your First Week <span aria-hidden="true">↗</span></Button>
      </aside>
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
        <p>Moving to Austria means adapting to more than a new workplace. This guide draws on the course report to help Belgian employees prepare for everyday life there, while keeping in mind that broad patterns don’t describe every person.</p>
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
            <div><h3>What to expect</h3><p><HighlightedText text={section.expect} phrase={section.expectHighlight} /></p></div>
            <div><h3>Practical action</h3><p><HighlightedText text={section.action} phrase={highlight} /></p></div>
          </div>
        </article>;
        })}
      </div>
      <aside className="guide-route" data-scroll-reveal>
        <div><h2>Try the workplace simulation.</h2></div>
        <Button size="lg" data-testid="button-route-play" onClick={() => onNavigate('/play')}>Play the Simulation <span aria-hidden="true">↗</span></Button>
      </aside>
    </main>
    <Footer />
  </>;
}

function ApproachPage({ onNavigate }: { onNavigate: (to: string) => void }) {
  return <>
    <main id="main-content" tabIndex={-1} className="page-wrap">
      <header className="page-heading">
        <h1>Curiosity before certainty.</h1>
        <p>Bridge Nine Consultants is a fictional agency created for a university course in Intercultural Communication. This public guide and simulation help Belgian employees prepare to move to Austria and join a team in Vienna.</p>
      </header>
      <section className="about-block" data-scroll-reveal>
        <h2><SectionIcon icon={CalendarDays} /><span>Why a first week?</span></h2>
        <div><p><HighlightedText text="The simulation turns course material into seven workplace decisions across Monday to Friday. After each choice, players see feedback, an explanation and the theory behind it. Its purpose is preparation and reflection, not a test of whether someone is “Austrian enough.”" phrase="preparation and reflection" /></p><p><HighlightedText text="The scenarios are fictional and created for the course. They do not describe a real client, employer, employee account or consultancy engagement." phrase="fictional and created for the course" /></p></div>
      </section>
      <section className="about-block" data-scroll-reveal>
        <h2><SectionIcon icon={Layers3} /><span>Three lenses, kept distinct.</span></h2>
        <div className="model-list">
          <article className="model"><h3>The Culture Map · Erin Meyer</h3><p><HighlightedText text="The game draws on scales named in the course material, including Communicating, Scheduling, Evaluating, Persuading, Leading, Disagreeing, Deciding and Trusting. In the supplied project, these help frame differences in communication and collaboration; they are prompts to notice and discuss, not predictions about individuals." phrase="not predictions about individuals" /></p></article>
           <article className="model"><h3>Hofstede’s Cultural Dimensions</h3><p><HighlightedText text="The living report compares Austria and Belgium across Power Distance, Individualism, Masculinity, Uncertainty Avoidance, Long-Term Orientation and Indulgence. Its scores describe broad tendencies, not individual behaviour. Power Distance is not the same as The Culture Map’s Leading scale, and the two comparisons should not be combined into one hierarchy score." phrase="should not be combined into one hierarchy score" /></p></article>
           <article className="model"><h3>The Lewis Model</h3><p><HighlightedText text="The report presents linear-active, multi-active and reactive as broad communication styles, and describes Austria as generally linear-active. It also notes that Belgian workplaces can be organised and task-focused, while communication varies by region, language, workplace and person. The game draws on both Lewis and The Culture Map for scheduling; the frameworks retain their own scope." phrase="the frameworks retain their own scope" /></p></article>
        </div>
      </section>
      <section className="about-block" data-scroll-reveal>
        <h2><SectionIcon icon={ScanSearch} /><span>Models have edges.</span></h2>
        <div><p><HighlightedText text="Hofstede’s scores and the Lewis categories describe broad tendencies, not fixed personalities. Behaviour also varies with the person, workplace, profession, region, age and experience. The report notes common ground too: people in both countries may value independence and leisure, though individual habits differ." phrase="not fixed personalities" /></p><p><HighlightedText text="These frameworks help describe broad patterns; they don’t tell you how one person will act. Checking task instructions is useful in any country, not proof of a national communication style. Observe the situation, ask respectfully and adapt with the people around you." phrase="Observe the situation, ask respectfully and adapt" /></p><p><HighlightedText text="The resident accounts here come from published interviews and articles summarized in the course report, not interviews by Bridge Nine. This project does not claim to have conducted them." phrase="does not claim to have conducted them" /></p></div>
      </section>
      <section className="about-block" data-scroll-reveal>
        <h2><SectionIcon icon={BookOpenText} /><span>Sources & acknowledgements</span></h2>
        <div>
          <p><HighlightedText text="This site draws on the supplied course materials. Some entries in the living report’s bibliography are only short labels, without full publication details. Those gaps are shown rather than completed by guesswork." phrase="shown rather than completed by guesswork" /></p>
          <ul className="source-list">
            <li><strong>Part 2 – Your First Week at Work in Austria</strong>, Bridge Nine Consultants course document. It supplied the game concept, scenarios, answer choices, tips, feedback, explanations and results.</li>
            <li><strong>Team 9 – Living in Austria Final Report</strong>, course report. The report’s references include “NorQuest College — Lewis diagram, page 44”; “Austria — local quiet-hour rules”; “Belgium — authorities responsible for noise nuisance”; “Austria — address registration”; “Belgium — change of address”; “Austria — shop opening hours”; and “Antwerp — Sunday shopping.” These are incomplete reference entries as supplied in the course materials.</li>
            <li><strong>D – Photoshoot Concept & Moodboard</strong>, supplied creative-direction document. Names the direction “Bold, Playful, Editorial” and the phrase “Louder than color, Softer than shadow.”</li>
            <li>The living report also names <a href="https://www.theculturefactor.com/country-comparison-tool" target="_blank" rel="noreferrer">The Culture Factor’s Austria–Belgium Country Comparison Tool</a>, accessed on 23 November 2026. It also mentions The Local Austria articles from 2024 and September 2026, but the supplied materials do not consistently include full publication details. These articles are presented as published sources, not as direct testimony collected by Bridge Nine.</li>
          </ul>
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

const viennaVideo = {
  poster: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6b/Donauturm_Wien_123031.webm/960px-Donauturm_Wien_123031.webm.jpg',
  webm: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/6/6b/Donauturm_Wien_123031.webm/Donauturm_Wien_123031.webm.480p.vp9.webm',
  mov: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/6/6b/Donauturm_Wien_123031.webm/Donauturm_Wien_123031.webm.360p.mpeg4.mov',
  source: 'https://commons.wikimedia.org/wiki/File:Donauturm_Wien_123031.webm',
};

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
    title: 'A little more practice could help.',
    message: 'Some parts of working in Austria may still be new to you. Review the explanations, including any Culture Tips you opened, and try the week again when you’re ready.',
  } : getScoreBand(scoreUnits) === 'on-track' ? {
    title: 'You’re making good progress.',
    message: "You already know several things about working in Austria. Review the decisions that felt less familiar, then keep practicing.",
  } : {
    title: 'You’re well prepared.',
    message: "You handled most situations well and understand several important aspects of working in Austria. Keep an open mind when you meet your new colleagues; every person and workplace is different.",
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
          <p>You’ll make seven decisions during your first week. A Culture Tip can help if you’re unsure, but it lowers the points you earn for a correct answer.</p>
          <Button size="lg" data-testid="button-game-start" onClick={() => setStage('question')}>Start Your First Week <span aria-hidden="true">↗</span></Button>
        </div>
        <h2>Before you begin</h2>
        <ul className="rules">
          <li>There are seven questions, each with three possible answers.</li>
          <li>A correct answer earns 1 point; an incorrect answer earns 0.</li>
          <li>You can open a Culture Tip before answering. If you do, a correct answer earns 0.5 points.</li>
        </ul>
        <Collapsible className="welcome-details">
          <CollapsibleTrigger asChild><Button variant="ghost" className="disclosure-trigger">Answer rules and progress<ChevronDown aria-hidden="true" /></Button></CollapsibleTrigger>
          <CollapsibleContent>
            <ul className="rules">
          <li>After you choose, you’ll see feedback and an explanation. If your answer is incorrect, you’ll also see the correct answer.</li>
          <li>You can change your choice before confirming it. After confirmation, it’s locked and points are counted once.</li>
          <li>Your score, day, question number and progress stay visible. Continue moves to the next decision; you can’t skip a question.</li>
            </ul>
          </CollapsibleContent>
        </Collapsible>
        <Collapsible className="welcome-details">
          <CollapsibleTrigger asChild><Button variant="ghost" className="disclosure-trigger">Your first-week scenario<ChevronDown aria-hidden="true" /></Button></CollapsibleTrigger>
          <CollapsibleContent className="scenario-intro">
            <p>Your company in Belgium is expanding to Austria, and you’ve been asked to join a new team in Vienna. You’ll work with your new colleagues on an app.</p>
            <p>It’s your first week, so you’re still learning how the team works. Some things may differ from what you’re used to in Belgium.</p>
            <p>Ready for the first decision?</p>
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
        <p>A correct answer earns 1 point, or 0.5 after opening a Culture Tip; an incorrect answer earns 0. The results also show how many decisions you got right and how many Culture Tips you opened.</p>
        <h2 className="review">Review all seven decisions</h2>
        {questions.map((question, i) => {
          const answer = answers[i];
          if (!answer) return null;
          const chosen = question.options.find(option => option.id === answer.selected);
          const correct = question.options.find(option => option.id === question.correct);
          return <article className="review-item" data-scroll-reveal key={question.title}>
            <b>{String(i + 1).padStart(2, '0')}</b>
            <div><h3>{question.day} / {question.title}</h3><p><strong>Your choice ({answer.selected}):</strong> {chosen?.text}</p><p><strong>Correct answer ({question.correct}):</strong> {correct?.text}</p><p><strong>Culture Tip:</strong> {answer.tipUsed ? 'Opened. A correct answer was worth 0.5 points.' : 'Not opened.'}</p><p><strong>Points earned:</strong> {answer.points / 2}</p><p><strong>Explanation:</strong> {question.explanation.replaceAll('\n\n', ' ')}</p><p className="theory-label">Theory / {question.theory}</p></div>
            <div className="review-points"><strong>{answer.points / 2} {answer.points === 2 ? 'point' : 'points'}</strong><br /><Badge variant={answer.correct ? 'default' : 'outline'} className="mt-1">{answer.correct ? 'Correct' : 'Incorrect'}</Badge></div>
          </article>;
        })}
        <div className="game-actions"><Button size="lg" data-testid="button-results-continue" onClick={() => setStage('end')}>Continue <span aria-hidden="true">→</span></Button></div>
        <div className="sr-only" role="status" aria-live="polite">Final score {formattedScore} out of 7. {answers.filter(answer => answer?.correct).length} correct decisions. {usedTips} Culture Tips used.</div>
      </section>}
      {stage === 'end' && <>
        <figure className="finish-media">
          <video className="finish-video" controls preload="none" playsInline poster={viennaVideo.poster} aria-label="Aerial view of Vienna from the Danube Tower">
            <source src={viennaVideo.webm} type="video/webm" />
            <source src={viennaVideo.mov} type="video/quicktime" />
            Your browser cannot play this video. <a href={viennaVideo.source}>Open the video on Wikimedia Commons.</a>
          </video>
          <figcaption className="finish-video-credit">
            <a href={viennaVideo.source} target="_blank" rel="noreferrer">Donauturm Wien by Quahadi</a>
            {' · '}
            <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a>
            {' · Wikimedia Commons'}
          </figcaption>
        </figure>
        <section className="finish-card" role="status">
          <h1>Your First Week Is Over!</h1>
          <p>Thank you for playing!</p>
          <p>We hope the game gave you a clearer idea of working in Austria and how workplace expectations can differ. Every team is different, so stay curious as you settle in.</p>
          <p>Good luck with your new job in Austria!</p>
          <p className="mt-6"><strong>Created by Bridge Nine Consultants.</strong></p>
          <div className="hero-actions justify-center">
            <Button size="lg" data-testid="button-play-again" onClick={playAgain}>Play Again</Button>
            <Button size="lg" variant="outline" data-testid="button-end-home" onClick={() => onNavigate('/')}>Back to Home</Button>
          </div>
        </section>
      </>}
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
        description: 'Get ready for everyday life and work in Austria with a seven-decision simulation and practical guide for Belgian employees.',
      },
      '/play': {
        title: 'Play Your First Week — Bridge Nine Consultants',
        description: 'Make seven decisions during your first week with an Austrian team, with explanations drawn from the course material.',
      },
      '/living': {
        title: 'Living in Austria — Bridge Nine Consultants',
        description: 'Practical guidance for Belgian employees preparing for everyday life in Austria, based on the course report.',
      },
      '/approach': {
        title: 'Our Approach — Bridge Nine Consultants',
        description: 'See how this university project uses intercultural frameworks and which sources informed the guide and simulation.',
      },
    }[path] ?? {
      title: 'Bridge Nine Consultants',
      description: 'A fictional university project for a course in Intercultural Communication.',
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
        <><main id="main-content" tabIndex={-1} className="page-wrap"><Card className="max-w-md p-8"><h1 className="mb-6 font-display text-3xl font-semibold">We couldn’t find that page.</h1><Button data-testid="button-notfound-home" onClick={() => navigate('/')}>Back to Home</Button></Card></main><Footer /></>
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
          <AlertDialogTitle className="font-display text-3xl tracking-tight">Leave the simulation?</AlertDialogTitle>
          <AlertDialogDescription>You haven’t finished this first-week run. Leaving won’t erase your confirmed answers or score; they’ll be here when you return. Do you want to leave?</AlertDialogDescription>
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

/* Orbi, the Coll Business Solutions website guide (Lux look).
   Typed questions go to an AI on the company's Cloudflare free plan (leads-worker/src/orbi.js; what it knows is in knowledge.js).
   Buttons, requests and sizing are answered by the written answers here, which also take over whenever the AI is busy, off or
   past its free daily allowance. When a fact changes, change it in BOTH places. No website prices in either.
   She has no connection to Jeremy's own Orbi assistant.
   Mockup requests and questions go to the same handler as the form on websites.html (leads-worker/), and only when the visitor taps Send. */
(function(){'use strict';
if(window.__orbi)return;window.__orbi=1;
const API='https://coll-leads.jeremymcollins89.workers.dev/api/',LEADS=API+'lead',MAIL='collbusinesssolutions@gmail.com',IMG='/img/orbi/';
// ---- links she can offer: name:[label,address]. Names starting with ! start something in the chat instead.
const PLAY='https://play.google.com/store/apps/details?id=com.collbusinesssolutions.',ART='https://claude.ai/artifact/',SC='https://site-clock-frontend-production.up.railway.app/';
const LINKS={
 web:['About our websites','/websites.html'],form:['Open the request form','/websites.html#request'],devora:['See Devora Tree Service','https://devoratreeservice.com'],
 aurora:['Aurora websites','/website-design-aurora-co.html'],denver:['Denver websites','/website-design-denver-co.html'],
 tc:['About Coll Timeclock','/timeclock.html'],tcsign:['Start the free trial',SC+'signup.html'],tcin:['Admin login','https://admin.collbusinesssolutions.com/admin.html'],
 cc:['About Cleanroom Control','/cleanroom.html'],cceq:['Equipment list','/cleanroom.html#equipment'],ccpdf:['Quick Start guide (PDF)','/cleanroom-setup.pdf'],ccdl:['Windows apps','/cleanroom.html#download'],
 games:['All games','/games.html'],brood:['About Brood','/brood.html'],idle:['Google Play',PLAY+'idledevoffice'],snow:['Google Play',PLAY+'snowmanrun'],snowweb:['Play in your browser','/snowman-run/'],cats:['Google Play',PLAY+'confetticats'],gob:['Google Play',PLAY+'goldengobblers'],drop:['Google Play',PLAY+'dropzone'],
 silk:['Play Silkbound',ART+'Xt7QAsFydnLBgRobgGLDMx'],flut:['Play Flutterby Garden',ART+'UMowVgsNW3qa7B4xTLDg6P'],reg:['Play Regatta Rush',ART+'Khrt3NRYFk9qSmD1mK7uxU'],rift:['Play Rift-Forged','https://jeremymcollins89-prog.github.io/Rift-Forged/'],dino:['See Dino Garden','/dino-garden/'],marble:['Play Marble Atelier','/marble-atelier/'],
 apps:['All apps','/projects.html'],plan:['Coll Plan3D','/projects.html#plan3d'],ledger:['Coll Ledger','/projects.html#coll-ledger'],acad:['See the courses','/academy.html'],tv:['TV Remote','/projects.html#tv-remote'],
 priv:['Privacy','/privacy.html'],mail:['Email us','mailto:'+MAIL],
 '!mock':['Get my free mockup','Get my free mockup'],'!check':['Check my website','Check my website'],'!ask':['Send this to the team',''],'!cc':['Ask for a quote','Get a Cleanroom Control quote']};
// g: topic (web, tc, cc, game, app, co)  q: ways people ask it  a: the answer  l: buttons  c: suggestions
const KB=[
// websites
{id:'web',g:'web',q:'website web design build a site what do you do services offer make me a website need a website',a:'<p>We design, build and host fast, custom websites for Colorado businesses, set up to show up on Google and turn visitors into calls and quote requests.</p><p>It starts with a <b>free mockup</b> of your new homepage, before you decide anything.</p>',l:['!mock','web'],c:['How much is a website?','How long does it take?','Check my website']},
{id:'price',g:'web',q:'website price quote estimate budget cheap affordable rate fee monthly',a:'<p>Every business is different, so we quote after your free mockup. You see your new homepage <b>and</b> the price before you decide anything, and the mockup costs nothing.</p><p>You can pay one monthly fee with hosting and care, or one price to own it outright.</p>',l:['!mock'],c:['What are the two options?','What’s included?','How long does it take?']},
{id:'mock',g:'web',q:'free mockup what is the mockup catch obligation strings preview homepage design sample',a:'<p>It’s your new homepage, designed around your business, for free. You get it with a quote. If you love it, we build the rest. If not, you owe nothing.</p>',l:['!mock'],c:['How long does it take?','What do you need from me?']},
{id:'time',g:'web',q:'how long website take build timeline turnaround week days fast ready launch live',a:'<p>About a week after you approve your mockup. Most of that is us building pages, not you doing homework.</p>',l:['!mock'],c:['What do you need from me?','How does it work?']},
{id:'how',g:'web',q:'how does it work process steps get started begin next',a:'<ol><li><b>Send a request.</b> About two minutes, and I can take it right here.</li><li><b>See your free mockup,</b> with a quote.</li><li><b>Go live.</b> Love it? We build the rest and launch in about a week.</li></ol>',l:['!mock'],c:['What do you need from me?','How much is a website?']},
{id:'seo',g:'web',q:'google seo rank ranking search show up found first page visibility maps local',a:'<p>Every site is built to be found: service and city pages, search-ready setup, fast loading on phones, and your Google Business Profile set up from day one.</p><p>No one can honestly promise a #1 spot, and we won’t.</p>',l:['!check','web'],c:['Check my website','What’s included?']},
{id:'own',g:'web',q:'two options own my website ownership hosted cared for built handed over difference plans package',a:'<ul><li><b>Hosted &amp; cared for:</b> we build it, host it and keep it running for one monthly fee. Updates, security, backups and your domain are handled.</li><li><b>Built &amp; handed over:</b> one price, no monthly bill. It launches on hosting in your name and it’s yours.</li></ul><p>We quote both after your mockup.</p>',l:['!mock'],c:['Who makes changes later?','How much is a website?']},
{id:'incl',g:'web',q:'whats included include features what do i get pages comes with',a:'<ul><li>A custom design, made for phones first</li><li>Service and city pages, ready for search</li><li>Tap-to-call buttons and a quote form that lands in your inbox</li><li>Your Google Business Profile set up</li><li>Hosting and care, or a full hand-off</li></ul>',l:['!mock','web'],c:['Will I show up on Google?','What are the two options?']},
{id:'redo',g:'web',q:'redo redesign existing current old outdated website already have replace update refresh',a:'<p>Yes. We’ll mock up a new homepage so you can compare it with the one you have now.</p><p>Want a quick read on your current site first? Give me the address and I’ll look at it myself.</p>',l:['!check','!mock'],c:['How much is a website?']},
{id:'need',g:'web',q:'what do you need from me provide photos logo content information to start',a:'<p>Just a short request. Photos of your work and your logo help if you have them, and phone or email is fine for everything after that.</p>',l:['!mock'],c:['How long does it take?']},
{id:'area',g:'web',q:'where located location area serve denver aurora colorado springs boulder fort collins strasburg state city nationwide remote local',a:'<p>We’re in Colorado and work with businesses across the state, including Denver and Aurora.</p>',l:['denver','aurora'],c:['Get my free mockup','What work have you done?']},
{id:'changes',g:'web',q:'changes updates edit website later maintenance care support security backup who updates',a:'<p>With <b>Hosted &amp; cared for</b>, just ask and we make the change. Security, backups and speed are looked after too. If you choose <b>Built &amp; handed over</b>, help is still a call away.</p>',l:['web'],c:['What are the two options?']},
{id:'host',g:'web',q:'hosting domain name godaddy registrar host transfer dns',a:'<p>With the monthly option, hosting and your domain are handled for you. With the one-price option, we launch it on hosting in your name and hand you the keys.</p>',l:['web'],c:['What are the two options?']},
{id:'work',g:'web',q:'work examples portfolio recent previous clients devora tree references show me built samples',a:'<p>A recent one is <b>Devora Tree Service</b> in the Denver metro: a custom design, a page for each service, seasonal themes, and a step-by-step quote planner that sends requests straight to the owner.</p>',l:['devora','!mock'],c:['How long does it take?']},
{id:'custom',g:'web',q:'template custom wordpress wix squarespace diy builder',a:'<p>No templates. Each site is designed around the business, for phones first, where most of your customers will find you. And no tech homework for you.</p>',l:['!mock','devora'],c:['What’s included?']},
{id:'trades',g:'web',q:'contractor roofer landscaper plumber electrician painter tree fence concrete mason cleaner auto shop salon restaurant cafe trades what kind of businesses industries',a:'<p>Yes, that’s who we build for: contractors and trades, tree care and landscaping, home cleaning, auto shops, salons, studios, restaurants and cafés.</p>',l:['!mock','devora'],c:['How much is a website?','Will I show up on Google?']},
{id:'bid',g:'web',q:'bid app estimate app estimating proposals square crew',a:'<p>With the bid &amp; estimate app, website requests land in one place, your crew builds the bid on site, and approved customers go straight into Square.</p>',l:['!mock','web'],c:['What is Coll Timeclock?']},
{id:'phoneai',g:'web',q:'ai phone assistant answering service answer calls receptionist missed calls',a:'<p>That one’s coming soon. When nobody can pick up, it answers as your scheduling assistant, books the estimate and sends you the details. Send a request and mention it, and we’ll keep you posted.</p>',l:['!mock']},
{id:'helper',g:'web',q:'can i get a helper like you on my website chatbot chat bot assistant for my site orbi for my business',a:'<p>I’d love a coworker! Tell the team what you’d want a helper on your site to do and they’ll let you know what’s possible.</p>',l:['!ask','!mock']},
// timeclock
{id:'tc',g:'tc',q:'timeclock time clock what is coll timeclock employee hours tracking app hourly team punch',a:'<p><b>Coll Timeclock</b> runs an hourly business from one app: time tracking, scheduling, customers, quotes and invoices, online payments, inventory and profit reports.</p><p>14-day free trial, then <b>$9.99 a month</b>.</p>',l:['tcsign','tc'],c:['How do employees clock in?','Does it do payroll?','Can I send invoices?']},
{id:'tcprice',g:'tc',q:'timeclock price trial free cancel subscription month employees per user',a:'<p>There’s a <b>14-day free trial</b>, then it’s <b>$9.99 a month</b> for your business. Cancel anytime.</p>',l:['tcsign','tc'],c:['How do employees clock in?','What do I need to run it?']},
{id:'tcpin',g:'tc',q:'employees clock in pin password account login how punch automatic automatically geofence arrive location gps',a:'<p>Each employee gets a <b>4-digit PIN</b>, with no passwords to manage. Set your shop’s location and they can be clocked in automatically when they arrive. A manual punch always wins.</p>',l:['tcsign','tc'],c:['Are there break alerts?','Can I schedule jobs?']},
{id:'tcbreak',g:'tc',q:'break alerts long shift overtime forgot clock out reminder lunch',a:'<p>Yes. Set each person’s break length and they get a nudge five minutes before it ends. You can also get a notification if someone is still clocked in past a shift length you choose.</p>',l:['tc'],c:['Does it do payroll?']},
{id:'tcpay',g:'tc',q:'payroll timesheet timesheets pay period adp gusto quickbooks',a:'<p>It tracks hours and breaks and emails a formatted timesheet to your payroll inbox. Your payroll provider or accountant pays the team from that. It doesn’t run payroll itself.</p>',l:['tc','tcsign'],c:['How much is Coll Timeclock?']},
{id:'tcsched',g:'tc',q:'schedule scheduling jobs calendar routes route directions dispatch time off request chat message team',a:'<p>Build a shared job calendar, assign people, and they get a notification with the job, customer and directions. Multi-stop routes are put in the shortest order. Time off requests and team chat are built in.</p>',l:['tc','tcsign'],c:['Can I send invoices?']},
{id:'tcinv',g:'tc',q:'invoice invoices invoicing quote customers get paid online payment card ach stripe billing receipt',a:'<p>Yes. Send branded quotes, turn them into jobs and invoices, and include a <b>Pay now</b> link for card or bank transfer. Money goes straight into your own Stripe account, and invoices are marked paid automatically.</p>',l:['tc','tcsign'],c:['Does it show profit?']},
{id:'tcrep',g:'tc',q:'profit report reports expenses gross net money inventory stock barcode materials pull sheet',a:'<p>It shows real gross and net profit for any dates, with labor, expenses and card fees counted. Inventory covers stock on hand and on hold, barcode scanning, and pull sheets for each job.</p>',l:['tc','tcsign']},
{id:'tcdev',g:'tc',q:'what do i need to run timeclock devices windows mac iphone android phone install download admin app hardware',a:'<p>No hardware. Employees open the clock-in app on their phone. You use the admin app on Windows or Mac, or the same tools in any phone’s browser.</p>',l:['tc','tcsign']},
{id:'tclog',g:'tc',q:'timeclock login log in sign in signin admin existing account',a:'<p>Business owners sign in here. Employees use the clock-in app with their PIN.</p>',l:['tcin','tc']},
// cleanroom control
{id:'cc',g:'cc',q:'cleanroom control what is pyr controller monitoring system clean room touchscreen',a:'<p><b>Cleanroom Control</b> watches pressure, temperature, humidity and particles, and runs your fan filter units. A Pyr touchscreen goes on the wall of each room, and the app shows every room live from anywhere.</p>',l:['!cc','cc'],c:['Which fans does it work with?','How are alarms sent?','2 rooms with 40 fans']},
{id:'ccprice',g:'cc',q:'cleanroom control price quote purchase buy subscription fee',a:'<p>It’s a <b>one-time purchase</b> with no monthly fees for the app, for any number of users. Tell us about your room and we’ll send a quote.</p>',l:['!cc','cc'],c:['Which fans does it work with?','How do I set it up?']},
{id:'ccfan',g:'cc',q:'which fans fan filter units ffu compatible work with brands envirco terra universal aj manufacturing ebm-papst modbus equipment supported cri nortek',a:'<ul><li>Envirco, through its Universal Control Card</li><li>Terra Universal ECM</li><li>AJ Manufacturing Unit Manager</li><li>ebm-papst EC motors</li><li>Other brands with a Modbus port</li><li>Any fan with a 0–10 V speed input, through a fan module</li></ul><p>One controller runs up to <b>32 fans</b> and finds them on its own.</p>',l:['cceq','!cc'],c:['2 rooms with 40 fans','Which sensors does it use?']},
{id:'ccsens',g:'cc',q:'sensors sensor particle counter temperature humidity differential probe lighthouse met one sensirion plantower',a:'<p>Sensirion pressure and temperature/humidity sensors, plus Modbus transmitters from other makers. For particles: a Plantower sensor for trends and alarms, or a Modbus counter such as Lighthouse or Met One for certification-grade monitoring.</p>',l:['cceq','!cc']},
{id:'ccpress',g:'cc',q:'hold pressure automatic pressure control target positive negative differential setpoint',a:'<p>Yes. Set a pressure target and the controller adjusts the fans to hold it, through doors opening and filters loading. If pressure leaves its range, an alarm goes out.</p>',l:['cc'],c:['How are alarms sent?']},
{id:'ccalarm',g:'cc',q:'alarm alarms alert notification email horn strobe escalate maintenance mode pause',a:'<p>On the wall screen, by email, as phone notifications, and on a horn or strobe if you connect one. If nobody acknowledges it in time, it moves to the next people on your list. You can pause alarms during maintenance.</p>',l:['cc'],c:['What if the internet goes down?']},
{id:'ccoff',g:'cc',q:'internet goes down offline outage wifi connection lost power network vpn firewall ethernet',a:'<p>The controller keeps running the room, checking limits and recording. When the connection returns it uploads what it saved, so the history has no gap. There’s no VPN or firewall setup.</p>',l:['cc']},
{id:'ccaud',g:'cc',q:'audit compliance iso 14644 fda 21 cfr part 11 gmp usp 797 records activity log report validation signatures',a:'<p>It keeps a continuous record of readings and alarms, a log of every change, optional signed changes, a room logbook and printable reports.</p><p>It doesn’t make a facility compliant on its own. For ISO 14644 particle monitoring, connect a calibrated counter such as Lighthouse or Met One.</p>',l:['cc','!cc']},
{id:'ccset',g:'cc',q:'install setup set up pair pairing code cleanroom controller mount quick start guide manual existing room',a:'<ol><li>Mount the Pyr controller and give it power and a network connection.</li><li>Enter the pairing code from its screen in the app.</li><li>Connect your fans and sensors. It finds and names them, with no programming.</li></ol><p>It suits new and existing rooms.</p>',l:['ccpdf','cc']},
{id:'ccrem',g:'cc',q:'remote access anywhere cleanroom phone app browser users roles multiple sites rooms building management bms',a:'<p>Any web browser works, on Windows, Mac, iPhone or Android. See all your rooms and sites side by side, and change fan speeds, targets, schedules and alarm limits from there. It also talks to building systems over Modbus TCP.</p>',l:['cc','ccdl']},
{id:'ccfilt',g:'cc',q:'filter life replace hepa filter loading energy savings kwh motor failure schedule setback night',a:'<p>It forecasts when each filter will need replacing, warns you if a motor stops or loses power, and can drop to a lower speed nights and weekends. Reports estimate the energy and dollars saved.</p>',l:['cc']},
{id:'ccbuild',g:'cc',q:'do you build cleanrooms hardwall softwall walls construct sell cleanroom',a:'<p>This site covers the control side: the controller, sensors and app. It can go in with a new cleanroom or be added to one you already have. Tell us about your project and we’ll point you the right way.</p>',l:['!cc','cc']},
// games
{id:'games',g:'game',q:'games game play what games do you make fun list',a:'<p>Lots! Spiders, cats, golden retrievers, butterflies, sailboats, a skiing snowman and more, all free to start. What are you playing on?</p>',l:['games'],c:['Android phone','iPhone or iPad','Windows PC','Something for kids']},
{id:'gand',g:'game',q:'android phone tablet games google play store',a:'<p>On Google Play, free: <b>Idle Dev Office</b>, <b>Snowman Run</b>, <b>Confetti Cats</b>, <b>Golden Gobblers</b> and <b>Drop Zone Tree Co.</b> Brood has an Android download too, and Dino Garden is there for little ones.</p>',l:['games','brood'],c:['Something quick and silly','Something to build up','Something for kids']},
{id:'gios',g:'game',q:'iphone ipad ios apple app store browser games no install online web',a:'<p>These play right in your browser, on iPhone, iPad or anything else: <b>Silkbound</b>, <b>Flutterby Garden</b>, <b>Regatta Rush</b>, <b>Rift-Forged</b>, <b>Marble Atelier</b> and <b>Snowman Run</b>.</p><p>Tip: tap Share, then Add to Home Screen, to keep one handy.</p>',l:['silk','flut','games'],c:['Something calm','Something for kids']},
{id:'gpc',g:'game',q:'windows pc computer laptop desktop games download steam',a:'<p><b>Brood</b> is the big one: hatch as one of 12 real spiders, then hunt, spin webs and molt your way up, alone or online with friends. It’s a free Early Access download for Windows 10 and 11. The browser games work on a computer too.</p>',l:['brood','games'],c:['Something calm','Something competitive']},
{id:'gkid',g:'game',q:'kids kid children toddler preschool family educational learning something for kids daughter son',a:'<p><b>Dino Garden</b> is made for toddlers and preschoolers: a friendly purple dino teaches colors, letters, numbers, reading and time, with pictures to color and animated stories. No ads.</p><p><b>Flutterby Garden</b> is a gentle one for older kids.</p>',l:['dino','flut']},
{id:'gsilly',g:'game',q:'something quick and silly short funny arcade casual',a:'<p>Try <b>Confetti Cats</b> (find the cat, send it through the chipper, confetti!) or <b>Golden Gobblers</b> (keep the trash away from two hungry golden retrievers).</p>',l:['games','cats']},
{id:'gbuild',g:'game',q:'something to build up idle tycoon strategy management grow',a:'<p>Try <b>Drop Zone Tree Co.</b>, where one truck grows into a whole tree company, or <b>Idle Dev Office</b>, where your robots build silly games and apps.</p>',l:['games','drop']},
{id:'gcalm',g:'game',q:'something calm relaxing cozy peaceful grown ups adult puzzle',a:'<p>Try <b>Marble Atelier</b>, 3D glass marble runs with chimes and color by number, or <b>Flutterby Garden</b>, where you raise caterpillars into 100 real butterfly species.</p>',l:['marble','flut']},
{id:'gcomp',g:'game',q:'something competitive multiplayer battle versus online friends racing cards',a:'<p>Try <b>Rift-Forged: Card Rush</b> to battle the AI or real players, <b>Regatta Rush</b> for sailboat racing, or <b>Brood</b> to play online with friends.</p>',l:['rift','reg','brood']},
{id:'brood',g:'game',q:'brood spider survival early access island',a:'<p><b>Brood</b> is a spider survival game: 12 real species, an island and a backyard garden, solo or online with friends. Free Early Access for Windows PCs and Android phones.</p>',l:['brood']},
{id:'idle',g:'game',q:'idle dev office robots',a:'<p><b>Idle Dev Office:</b> pick a silly project, watch your robots build it, tap the bugs away and launch it. No ads, plays offline.</p>',l:['idle']},
{id:'snow',g:'game',q:'snowman run yeti ski',a:'<p><b>Snowman Run:</b> build a snowman, then ski him down the mountain while a yeti chases you.</p>',l:['snow','snowweb']},
{id:'cats',g:'game',q:'confetti cats cat chipper',a:'<p><b>Confetti Cats:</b> find the right cat in the pile, send it through the chipper and watch it burst into confetti. Works offline.</p>',l:['cats']},
{id:'gob',g:'game',q:'golden gobblers retriever dogs dog trash',a:'<p><b>Golden Gobblers:</b> keep the trash away from two hungry golden retrievers and unlock new breeds, each with its own perk.</p>',l:['gob']},
{id:'drop',g:'game',q:'drop zone tree co tycoon',a:'<p><b>Drop Zone Tree Co.:</b> run a Colorado tree service and grow from one truck to a whole company.</p>',l:['drop']},
{id:'silk',g:'game',q:'silkbound pet spider breed arena',a:'<p><b>Silkbound:</b> hatch a spider, raise it, breed rare hybrids and battle through zones and bosses. Free in any browser.</p>',l:['silk']},
{id:'flut',g:'game',q:'flutterby garden butterfly butterflies caterpillar',a:'<p><b>Flutterby Garden:</b> raise caterpillars into real butterflies and fill your Book with 100 species. Free in any browser.</p>',l:['flut']},
{id:'reg',g:'game',q:'regatta rush sailboat sailing race boat',a:'<p><b>Regatta Rush:</b> race sailboats across 8 courses, dodge rocks and whirlpools, and upgrade your boat. Free in any browser.</p>',l:['reg']},
{id:'rift',g:'game',q:'rift-forged riftforged rift forged card rush deck fantasy',a:'<p><b>Rift-Forged: Card Rush:</b> a dark fantasy card battler. Build a deck from five warring factions and fight the AI or real players. Free in any browser.</p>',l:['rift']},
{id:'dino',g:'game',q:'dino garden dinosaur',a:'<p><b>Dino Garden:</b> a calm learning app for toddlers and preschoolers, taught by a friendly purple dino at your child’s pace. Free to try, no ads.</p>',l:['dino']},
{id:'marble',g:'game',q:'marble atelier marbles glass tubes',a:'<p><b>Marble Atelier:</b> snap glass tubes together, send marbles through loops, portals and chimes, then ride along inside them. No accounts, no ads.</p>',l:['marble']},
// apps
{id:'apps',g:'app',q:'apps software tools free apps other projects',a:'<p>Free tools we built for our own work:</p><ul><li><b>Coll Plan3D:</b> floor plans into 3D walkthroughs (Windows)</li><li><b>Coll Ledger:</b> bookkeeping for independent bookkeepers (Windows)</li><li><b>TV Remote:</b> a phone remote for most smart TVs (Android)</li></ul>',l:['apps'],c:['Tell me about Plan3D','What is Coll Ledger?','Which TVs work?']},
{id:'plan',g:'app',q:'plan3d 3d floor plan autocad dwg dxf walkthrough model drawing',a:'<p><b>Coll Plan3D</b> turns an AutoCAD drawing (DXF or DWG) or a photo of a plan sheet into a 3D model you can walk through: cleanrooms, warehouses and houses, with plan sheets and parts lists. Free, for Windows.</p>',l:['plan']},
{id:'ledger',g:'app',q:'coll ledger bookkeeping bookkeeper accounting books reconcile taxes',a:'<p><b>Coll Ledger</b> is for independent bookkeepers with several clients: bank, Square and QuickBooks imports, reconciling, month-end close, client reports and tax packages. The books stay on the bookkeeper’s own computer. Free, for Windows.</p>',l:['ledger','acad'],c:['Are there bookkeeping courses?']},
{id:'acad',g:'app',q:'academy course courses certificate bookkeeping training exam learn verify',a:'<p>The Coll Ledger Academy has two courses with exams and certificates: Professional Bookkeeping, and Advanced Accounting &amp; Tax.</p>',l:['acad']},
{id:'tv',g:'app',q:'tv remote television samsung lg roku vizio google tv fire tv vseebox which tvs',a:'<p><b>TV Remote</b> is a free Android app for Samsung, LG, Roku, Vizio, Google TV, Android TV, Fire TV and Android boxes like VSeeBox. It has typing, voice, a sleep timer and a TV guide.</p>',l:['tv']},
// company
{id:'contact',g:'co',q:'contact email phone number call talk to a person human someone reach speak representative address',a:'<p>Email is the best way to reach us: <b>'+MAIL+'</b>. You’ll be talking to the person who builds it, not a call center.</p><p>Or tell me your question and I’ll send it for you.</p>',l:['!ask','mail'],c:['What are your hours?','Get my free mockup']},
{id:'hours',g:'co',q:'hours open closed weekend saturday sunday holiday business hours respond reply response how soon hear back',a:'<p>We’re open Monday to Saturday, 8 AM to 6 PM, and closed Sundays and major holidays. Requests get an answer within 1 business day.</p>',l:['!ask','mail']},
{id:'about',g:'co',q:'about company who is coll business solutions owner llc who runs',a:'<p>Coll Business Solutions LLC is a Colorado company. Websites are our main work, and we also make Coll Timeclock, Cleanroom Control, and a bunch of games and free apps.</p>',l:['web','tc','cc'],c:['How much is a website?','What work have you done?','What games do you make?']},
{id:'priv',g:'co',q:'privacy data cookies my information store safe sell chat recorded',a:'<p>Questions you type go to an AI service (Cloudflare) to write my answer. We don’t keep them, and emails and phone numbers are taken out first. Our chat clears when you close the tab.</p><p>I only send something to the team when you tap <b>Send it</b>.</p>',l:['priv']},
{id:'who',g:'co',q:'who are you what are you robot real ai bot your name orbi what can you do help',a:'<p>I’m <b>Orbi</b>, the automated guide for this website. I can answer questions, check how your current website is doing, size a Cleanroom Control system, pick you a game, or send a request to the team.</p>',c:['Check my website','Get my free mockup','What games do you make?','Talk to a person']},
{id:'hi',g:'co',q:'hi hello hey howdy yo good morning afternoon evening greetings',a:'<p>Hi there! What can I help you with?</p>',c:['Get my free mockup','Check my website','What is Coll Timeclock?','What games do you make?']},
{id:'thanks',g:'co',q:'thanks thank you thx appreciate great awesome perfect cool bye goodbye',a:'<p>Happy to help! I’ll be right here if you need me.</p>',c:['Get my free mockup','What else can you do?']},
{id:'joke',g:'co',q:'joke funny laugh',a:'<p>Why did the website go to the doctor? It had too many hits. I’ll keep my eye out for better ones. I only have the one.</p>',c:['Check my website','What games do you make?']}
];
const byId=i=>KB.find(k=>k.id===i);
const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const track=(n,p)=>{try{window.gtag&&window.gtag('event',n,p||{})}catch(e){}};

// ---- which page is this?
const path=location.pathname.replace(/\/index\.html$/,'/').replace(/\.html$/,'');
const PG={'/timeclock':'tc','/cleanroom':'cc','/games':'game','/projects':'app'}[path]||'web';
const HELLO={
 web:['Need a website that brings in work? I can answer questions, check your current site, or get your free mockup started.',['Get my free mockup','Check my website','How much is a website?','Something else'],'Need a website? Ask me!'],
 tc:['Curious about Coll Timeclock? Ask me about clocking in, scheduling, invoices or cost.',['How much is Coll Timeclock?','How do employees clock in?','Does it do payroll?','Can I send invoices?'],'Questions about Timeclock?'],
 cc:['Tell me how many rooms and fans you have and I’ll work out the controllers, or ask me anything about Cleanroom Control.',['2 rooms with 40 fans','Which fans does it work with?','How are alarms sent?','Get a Cleanroom Control quote'],'Got a cleanroom? Ask me!'],
 game:['Looking for something to play? Tell me what you’re on and I’ll pick one.',['Android phone','iPhone or iPad','Windows PC','Something for kids'],'Want me to pick a game?'],
 app:['These are the free tools we built for our own work. Which one can I tell you about?',['Tell me about Plan3D','What is Coll Ledger?','Which TVs work?','What do you do?'],'Questions? Ask me!']};
const ELSE={id:'else',a:'<p>Sure! Pick one, or just type your question.</p>',c:['What is Coll Timeclock?','What is Cleanroom Control?','What games do you make?','Any free apps?','Talk to a person']};

// ---- understanding a question
const SYN=[[/\bweb ?sites?\b|\bweb ?pages?\b|\bsites?\b|\bhomepage\b/g,'website'],[/\btime ?clocks?\b/g,'timeclock'],[/\bclean rooms?\b/g,'cleanroom'],[/\bfan filter units?\b|\bffus?\b/g,'ffu'],[/\b(costs?|prices?|pricing|priced|how much|expensive|charge|charges)\b/g,'price'],[/\b(staff|workers?|crew members?|(?<!you )guys|employee)\b/g,'employees'],[/\b(log|sign)(ged|ging|ing)?[ -]?in(to)?\b/g,'login'],[/\bclock(ed|ing|s)? ?in\b/g,'clock in'],[/\bhow (soon|quick|quickly|fast)\b/g,'how long'],[/\bplan ?3d\b/g,'plan3d'],[/\btvs?\b|\btelevisions?\b/g,'tv'],[/\b(contractors?|roof(er|ers|ing)|landscap\w+|plumb\w+|electricians?|painters?|paint(ing)? company)\b/g,'contractor'],[/\b(re ?design|remodel|rebuild|revamp|makeover)\b/g,'redesign'],[/\bwi-?fi\b/g,'wifi'],[/\b(changed?|changing|edits?|editing|updating)\b/g,'changes']];
const STOP=new Set('whats hows im a an the of to in on for is it its at and or my me i we you your our do does did can could would will should be are was with that this there what which how have has get want any some from as if just please tell give know am so by into use using also about long much coll sell offer buy refund online'.split(' '));
const norm=t=>{t=' '+t.toLowerCase().replace(/[’']/g,'')+' ';for(const s of SYN)t=t.replace(s[0],s[1]);return t};
const stem=w=>w.length>4?w.replace(/(ing|ies|es|s)$/,m=>m==='ies'?'y':''):w;
const toks=t=>norm(t).replace(/[^a-z0-9\- ]/g,' ').split(/\s+/).filter(w=>w&&!STOP.has(w)).map(stem);
const DOC=KB.map(k=>new Set(toks(k.q))),DF={};DOC.forEach(d=>d.forEach(w=>DF[w]=(DF[w]||0)+1));
const VOC=Object.keys(DF),idf=w=>Math.log(1+KB.length/(DF[w]||KB.length));
const near=(a,b)=>{if(Math.abs(a.length-b.length)>1)return false;let i=0,j=0,e=0;while(i<a.length&&j<b.length){if(a[i]===b[j]){i++;j++;continue}if(++e>1)return false;if(a.length===b.length&&a[i]===b[j+1]&&a[i+1]===b[j]){i+=2;j+=2}else if(a.length>b.length)i++;else if(a.length<b.length)j++;else{i++;j++}}return e+(a.length-i)+(b.length-j)<=1};
let mem={};
const topic=w=>/timeclock|payroll|clock in/.test(w)?'tc':/cleanroom|\bpyr\b|\bffu\b|\bfans?\b/.test(w)?'cc':/\bgames?\b/.test(w)?'game':/plan3d|ledger|\btv\b/.test(w)?'app':/website|mockup|hosting/.test(w)?'web':'';
const ctx=w=>topic(w)||mem.g||PG;
const rank=t=>{const w=[...new Set(toks(t).map(x=>DF[x]?x:x.length>4&&VOC.find(v=>v.length>4&&near(x,v))||x))];if(!w.length)return[];
 const g=ctx(norm(t)),tot=w.reduce((a,x)=>a+(DF[x]?idf(x):2.4),0);
 return KB.map((k,i)=>{let s=0;w.forEach(x=>{if(DOC[i].has(x))s+=idf(x)});return[s*(.55+.45*s/tot)*(k.g===g?1.3:1)/(1+DOC[i].size*.008),k,s/tot]}).filter(x=>x[0]>0).sort((a,b)=>b[0]-a[0])};
const find=t=>{const b=rank(t)[0];return b&&b[0]>1.1&&b[2]>.36?b[1]:null};

// ---- cleanroom sizing: one Pyr controller per room, up to 32 fans on each
const NUM={one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10};
const size=t=>{let w=norm(t).replace(/\b(one|two|three|four|five|six|seven|eight|nine|ten)\b/g,m=>NUM[m]);
 const r=w.match(/(\d+)\s*(?:\w+\s)?(?:cleanrooms?|rooms?)\b/),f=w.match(/(\d+)\s*(?:\w+\s)?(?:ffu|fans?|filters?)\b/);
 if(!f&&!r)return null;if(!f&&ctx(w)!=='cc')return null;
 const R=r?+r[1]:1,F=f?+f[1]:0;if(R<1||R>500||F>5000)return{id:'size',g:'cc',a:'<p>That looks off to me. Try it like <b>2 rooms with 40 fans</b>.</p>'};
 if(!F)return{id:'size',g:'cc',a:`<p>${R} room${R>1?'s':''} means at least <b>${R} Pyr controller${R>1?'s':''}</b>, one per room. Each runs up to 32 fans.</p><p>How many fans in all?</p>`,l:['!cc'],c:[`${R} room${R>1?'s':''} with ${R*12} fans`,`${R} room${R>1?'s':''} with ${R*40} fans`]};
 const n=Math.max(R,Math.ceil(F/32));mem.cc=`${R} room${R>1?'s':''}, ${F} fans. Orbi's estimate: about ${n} Pyr controller${n>1?'s':''}`;
 return{id:'size',g:'cc',a:`<p>For ${R} room${R>1?'s':''} and ${F} fan${F===1?'':'s'}, plan on about <b>${n} Pyr controller${n>1?'s':''}</b>.</p><p>That’s one per room, with up to 32 fans on each.</p><small>Planning estimate${R>1?', with fans spread evenly between rooms':''}. The quote sets the final count.</small>`,l:['!cc','cceq'],c:['Which fans does it work with?','How much is Cleanroom Control?']}};
const BR=[[/envirco/,'Envirco','through its Universal Control Card'],[/\bterra\b/,'Terra Universal ECM',''],[/\baj\b/,'AJ Manufacturing','through its Unit Manager'],[/ebm|papst/,'ebm-papst EC',''],[/\bcri\b/,'CRI','over its Modbus port, added from the maker’s register list'],[/nortek/,'Nortek','over its Modbus port, added from the maker’s register list']];
const brand=w=>{const b=BR.find(x=>x[0].test(w));return b&&/work|compat|support|fan|ffu|control|have|run|with/.test(w)?{id:'ccfan',g:'cc',a:`<p>Yes, <b>${b[1]}</b> fan filter units are supported${b[2]?', '+b[2]:''}.</p><p>Not sure about your exact model? Send it to us and we’ll tell you.</p>`,l:['!cc','cceq'],c:['2 rooms with 40 fans','How do I set it up?']}:null};

// ---- the website checkup
const CHK=[
 ['fast','Open your site on your phone. Does it load in about <b>3 seconds</b> or less?','Speed it up on phones. People leave slow pages.'],
 ['call','Can someone <b>tap to call or ask for a quote</b> without scrolling?','Put a call or quote button at the top of every page.'],
 ['form','Is there a <b>quote form</b> that lands in your inbox?','Add a short quote form, so you catch the people who won’t call.'],
 ['serv','Does <b>each service</b> have its own page?','Give each service its own page, so Google can match it to searches.'],
 ['city','Does it name the <b>cities or areas</b> you serve?','Name the cities you serve, so local searches can find you.'],
 ['gbp','Is it linked to your <b>Google Business Profile</b>?','Set up your Google Business Profile and link it to your site.']];
// ---- taking a request. Nothing is sent until the visitor taps Send it
const NEEDS=['New website','Redo my website','Bid app','Coll Timeclock','Cleanroom Control','Not sure yet'];
const SKIP=/^\W*(skip|none|no|nope|nah|n\/a|na|don.?t have one|nothing)\W*$/i;
const LEAD=[
 ['needs','What can we help with?',NEEDS],
 ['name','What’s your name?',[]],
 ['business','What’s your business called?',['No business yet']],
 ['reach','What’s the best email or phone number to reach you?',[]],
 ['city','What city are you in?',['Denver','Aurora','Skip']],
 ['website','What’s your current website address?',['Skip']],
 ['message','Anything else we should know?',['Skip']]];
let flow=null;
const save=()=>{try{sessionStorage.setItem('cbs-orbi',JSON.stringify({hist,mem,flow}))}catch(e){}};
const wants=k=>{const d=flow.d;if(k==='website')return d.needs==='Redo my website';if(k==='city')return flow.kind==='lead';if(k==='message')return !d.message;if(k==='business')return true;return true};
const leadStep=(pre)=>{while(LEAD[flow.i]&&(flow.d[LEAD[flow.i][0]]||!wants(LEAD[flow.i][0])))flow.i++;
 if(flow.i>=LEAD.length)return review(pre);const s=LEAD[flow.i];
 return{flow:1,a:(pre||'')+`<p><b>${s[1]}</b></p>`+(flow.said?'':'<small>Say “stop” any time. Nothing is sent until you say so.</small>'),c:s[2]}};
const startLead=(d,pre,kind)=>{flow={t:'lead',kind:kind||'lead',i:0,d:d||{},at:Date.now()};const r=leadStep(pre);flow&&(flow.said=1);return r};
const mockup=()=>startLead(mem.chk?{needs:'Redo my website',note:mem.chk,...(mem.url?{website:mem.url}:{})}:{},'<p>Let’s get your free mockup started. A few quick questions, about a minute.</p>');
const review=pre=>{flow.review=1;const d=flow.d,rows=[['Wants',d.needs],['Name',d.name],['Business',d.business],['Phone',d.phone],['Email',d.email],['City',d.city],['Website',d.website],['Message',d.message]].filter(x=>x[1]&&x[1]!=='-');
 return{flow:1,a:(pre||'')+`<p>Here’s what I’ll send:</p><ul class="rv">${rows.map(x=>`<li><b>${x[0]}:</b> ${esc(x[1])}</li>`).join('')}</ul>${d.note||asked()?'<small>I’ll include what we talked about too.</small>':''}`,c:['Send it','Start over','Cancel']}};
const asked=()=>{const q=hist.filter(x=>x.u&&!x.f&&x.k).map(x=>'- '+x.u.slice(0,140)).slice(-5);return q.length?'Asked Orbi:\n'+q.join('\n'):''};
const payload=()=>{const d=flow.d,v=x=>x&&x!=='-'?x:'';return{name:v(d.name),business:v(d.business)||'Not given',phone:v(d.phone),email:v(d.email),city:v(d.city),website:v(d.website)||(d.needs==='Redo my website'&&mem.url||''),needs:d.needs&&d.needs!=='A question'?[d.needs]:[],message:[v(d.message),d.note||'',asked(),'(Sent through Orbi on '+(location.pathname||'/')+')'].filter(Boolean).join('\n\n').slice(0,2000),hp:'',t:Date.now()-flow.at}};
const send=async()=>{const p=payload(),name=p.name.split(' ')[0];
 const mail=()=>{const b=['Name: '+p.name,'Business: '+p.business,'Phone: '+p.phone,'Email: '+p.email,'City: '+p.city,'Current website: '+p.website,'Wants: '+p.needs.join(', '),'',p.message].join('\n');
  LINKS.mailreq=['Open it in my email','mailto:'+MAIL+'?subject='+encodeURIComponent('Request from '+p.name)+'&body='+encodeURIComponent(b)];
  return{flow:1,a:'<p>I couldn’t get that through just now. Your request is still here: try again, or open it in your own email app, already filled in.</p>',l:['mailreq'],c:['Send it','Cancel']}};
 try{const r=await fetch(LEADS,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(p)}),j=await r.json().catch(()=>({}));
  if(r.ok&&j.ok){track('generate_lead',{method:'orbi'});const q=flow.kind==='ask';flow=null;mem.chk=mem.cc='';return{a:`<p>Sent! Thanks, ${esc(name)}. We’ll reach out within 1 business day${q?'.':p.needs[0]==='New website'||p.needs[0]==='Redo my website'?' about your free mockup.':'.'}</p>`,c:['What happens next?','What work have you done?','What games do you make?'],joy:1}}
  if(r.status===400&&j.error){flow.review=0;flow.d.email=flow.d.phone=flow.d.reach='';flow.i=3;return leadStep(`<p>${esc(j.error)}</p>`)}
 }catch(e){}
 return mail()};
const EM=/[^\s@<>()",;]+@[^\s@<>()",;]+\.[a-z0-9-]{2,}/i;
const inLead=async t=>{const d=flow.d;
 if(flow.review){if(/^\W*(send( it)?|yes|yep|yeah|ok|okay|sure|looks good|go ahead)\W*$/i.test(t))return send();if(/over|change|edit|wrong|fix/i.test(t)){const n=d.note,k=flow.kind,m=k==='ask'?d.message:'',q=k==='ask'?d.needs:'';return startLead(Object.assign({note:n},q?{needs:q}:{},m?{message:m}:{}),'<p>No problem, let’s go again.</p>',k)}return{flow:1,a:'<p>Ready when you are. Send it, start over, or cancel?</p>',c:['Send it','Start over','Cancel']}}
 const s=LEAD[flow.i],k=s[0];
 if(/\?\s*$/.test(t)&&k!=='message'){const keep=flow;let a=await think(t)||answer(t);flow=keep;const n=leadStep();return{flow:1,a:(a&&!a.flow?a.a:'<p>I’m not sure about that one. You can add it to your message and the team will answer.</p>')+'<hr>'+n.a,c:n.c}}
 if(k==='needs'){d.needs=NEEDS.find(x=>x.toLowerCase()===t.toLowerCase())||(/redo|redesign|existing|current|old/i.test(t)?'Redo my website':/bid|estimate/i.test(t)?'Bid app':/clock/i.test(t)?'Coll Timeclock':/clean ?room/i.test(t)?'Cleanroom Control':/website|site|new/i.test(t)?'New website':'Not sure yet');if(!NEEDS.some(x=>x.toLowerCase()===t.toLowerCase())&&t.length>14)d.note=(d.note?d.note+'\n\n':'')+t.slice(0,300)}
 else if(k==='name'){t=t.replace(/^\W*(my name is|my names|i am|i.?m|this is|it.?s|its)\s+/i,'').trim();if(t.length<2||EM.test(t))return leadStep('<p>I just need a name to go with your request.</p>');d.name=t.slice(0,80);return flow.i++,leadStep(`<p>Nice to meet you, ${esc(d.name.split(' ')[0])}!</p>`)}
 else if(k==='business')d.business=/^no business yet$/i.test(t)||SKIP.test(t)?'No business yet':t.replace(/^\W*(it.?s called|we are|we.?re|it.?s)\s+/i,'').slice(0,120);
 else if(k==='reach'){const m=t.match(EM),rest=m?t.replace(m[0],''):t,ph=rest.match(/\+?[\d(][\d\s().\-]{5,}\d/);if(m)d.email=m[0].replace(/\.$/,'').toLowerCase();if(ph&&ph[0].replace(/\D/g,'').length>=7)d.phone=ph[0].trim();if(!d.email&&!d.phone)return leadStep('<p>That doesn’t look like a full email or phone number. One of them is enough.</p>');d.reach=1}
 else d[k]=SKIP.test(t)?'-':t.slice(0,k==='message'?1400:k==='website'?300:80);
 flow.i++;return leadStep()};
const FIND={hidden:['','It’s telling Google <b>not to show it</b>. Fix this one first.'],secure:['Secure connection','Turn on a secure connection (https). Browsers warn people away without it.'],phone:['Set up for phones','It isn’t set up for phones, where most customers will see it.'],call:['Tap-to-call link','Add a tap-to-call button. I didn’t find one.'],form:['A way to ask for a quote','Add a short quote form, for the people who won’t call.'],
 title:['Clear title for Google','Give Google a title that says what you do and where.'],desc:['Description for Google','Add a description for Google, so your listing says more than your name.'],pages:['Enough pages to be found','Give each service and city its own page. I only saw a few.'],speed:['Quick to respond','It was slow to answer me. Slow pages lose people.'],words:['Enough to read','Say more about what you do. There’s very little text for Google to go on.'],local:['Business details Google can read','Add your business details in the format Google reads.'],fresh:['Up-to-date footer','Update the year in the footer. It makes the site look forgotten.']};
const URLRE=/\b(?:https?:\/\/)?(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+(?:com|net|org|biz|info|us|co|io|site|online|pro|shop|store|services?|company|construction|builders|life|app|dev|me|tv|ca)\b(?:\/[^\s]*)?/i;
const startCheck=t=>{const u=t&&!EM.test(t)&&t.match(URLRE);if(u)return look(u[0]);flow={t:'site'};return{flow:1,a:'<p>I’d love to! What’s your website address? I’ll open the home page and look for the things that bring in calls.</p>',c:['I don’t have a website','Ask me questions instead']}};
const inSite=t=>{if(/questions instead/i.test(t))return startQuiz();const u=!EM.test(t)&&t.match(URLRE);if(u)return look(u[0]);if(/don.?t have|no website|not yet|^\W*(no|nope|none)\W*$/i.test(t)){flow=null;return NOSITE}return{flow:1,a:'<p>I need the address, like <b>yourbusiness.com</b>.</p>',c:['I don’t have a website','Ask me questions instead']}};
const look=async u=>{flow=null;let j={};try{const c=new AbortController(),k=setTimeout(()=>c.abort(),22000),r=await fetch(API+'check',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({url:u}),signal:c.signal});j=await r.json();clearTimeout(k)}catch(e){}
 const nm=esc(u.replace(/^https?:\/\//i,'').replace(/\/$/,''));
 if(!j.ok){track('orbi_check',{result:'failed'});flow={t:'site'};return{flow:1,a:`<p>${{blocked:`${nm} wouldn’t let me in. Some sites block automatic visitors, so that isn’t a problem by itself.`,missing:`I couldn’t find a page at ${nm}. Is that the right address?`,badurl:'That doesn’t look like a website address I can open. Try it like <b>yourbusiness.com</b>.',busy:'I’ve looked at a lot of sites in the last minute. Give me a moment and try again.'}[j.error]||`I couldn’t open ${nm}. Check the spelling, or it may be down right now.`}</p><p>Try another address, or I can ask you six quick questions instead.</p>`,c:['Ask me questions instead','I don’t have a website']}}
 const ord=Object.keys(FIND),bad=j.findings.filter(x=>!x.ok&&FIND[x.id]).sort((a,b)=>ord.indexOf(a.id)-ord.indexOf(b.id)),good=j.findings.filter(x=>x.ok&&FIND[x.id]&&FIND[x.id][0]);
 const pct=Math.round(j.score/j.of*100),first=x=>FIND[x.id][1].replace(/<[^>]+>/g,'');mem.url=j.host;mem.site=`${j.host}: ${j.score} of ${j.of} checks passed. Missing: ${bad.map(first).join(' ')||'nothing'} Has: ${good.map(x=>FIND[x.id][0]).join(', ')}.`;mem.chk=`Orbi checked ${j.host}: ${j.score} of ${j.of}.`+(bad.length?' To fix: '+bad.map(first).join(' '):'');track('orbi_check',{result:'ok',score:pct});
 return{g:'web',a:`<p><b>${esc(j.host)}</b> passed <b>${j.score} of ${j.of}</b> checks.</p><div class="bar"><i style="width:${Math.max(4,pct)}%"></i></div>`+(bad.length?`<p>${pct>=75?'Good base. Worth fixing':'What I’d fix first'}:</p><ul>${bad.slice(0,4).map(x=>`<li>${FIND[x.id][1]}</li>`).join('')}</ul>`:'<p>That’s a solid home page! Nothing big to fix.</p>')+(good.length?`<p><b>Already good:</b> ${good.slice(0,5).map(x=>FIND[x.id][0].toLowerCase()).join(', ')}.</p>`:'')+(j.thin?'<p>Your page builds itself after it loads, so I couldn’t check for a call button or a form.</p>':'')+'<small>I read the home page’s code, not how it looks. A free mockup lets you compare.</small>',l:['!mock'],c:bad.length?['How do I fix these?','How much is a website?','Check another site']:['How much is a website?','Check another site'],joy:pct>=80}};
const NOSITE={g:'web',a:'<p>Then you get to skip the fixing part. We can design your homepage for free, so you can see what a good one looks like for your business.</p>',l:['!mock'],c:['How much is a website?','How long does it take?']};
const startQuiz=()=>{flow={t:'check',i:-1,y:[],n:[]};return{flow:1,a:'<p>It’s six quick yes-or-no questions, and I’ll tell you what to fix first.</p><p><b>Do you have a website now?</b></p>',c:['Yes, I do','Not yet']}};
const chkQ=()=>({flow:1,a:`<p>${CHK[flow.i][1]}</p><small>Question ${flow.i+1} of ${CHK.length}</small>`,c:['Yes','No','Not sure']});
const inCheck=async t=>{const no=/^\W*(no\b|nope|nah|not yet|not really|don.?t|never)/i.test(t),un=/not sure|don.?t know|maybe|unsure|idk|sort of|kind of/i.test(t),yes=/^\W*(yes|yeah|yep|yup|sure|i do|it does|of course)/i.test(t);
 if(flow.i<0){if(no){flow=null;return NOSITE}if(yes||un){flow.i=0;return chkQ()}return{flow:1,a:'<p>Just a yes or no: do you have a website now?</p>',c:['Yes, I do','Not yet']}}
 if(!yes&&!no&&!un){if(/\?\s*$/.test(t)){const keep=flow;let a=await think(t)||answer(t);flow=keep;const q=chkQ();return{flow:1,a:(a&&!a.flow?a.a:'<p>I’m not sure about that one.</p>')+'<hr>'+q.a,c:q.c}}const q=chkQ();q.a='<p>A yes, no or not sure works best here.</p>'+q.a;return q}
 (yes&&!un?flow.y:flow.n).push(flow.i);flow.i++;if(flow.i<CHK.length)return chkQ();
 const y=flow.y.length,n=flow.n;flow=null;mem.chk=`Website checkup with Orbi: ${y} of ${CHK.length} yes.`+(n.length?' To fix: '+n.map(i=>CHK[i][2].split('.')[0]).join('; ')+'.':'');
 return{g:'web',a:`<p>Your site scored <b>${y} out of ${CHK.length}</b>.</p><div class="bar"><i style="width:${Math.max(4,Math.round(y/CHK.length*100))}%"></i></div>`+(n.length?`<p>${y>3?'Good base. Worth fixing':'Here’s what I’d fix first'}:</p><ul>${n.slice(0,4).map(i=>`<li>${CHK[i][2]}</li>`).join('')}</ul><p>We can mock up a homepage that covers ${n.length>1?'all of these':'this'}, free.</p>`:'<p>That’s a solid site! If you ever want a fresh look, we can mock one up for free so you can compare.</p>'),l:['!mock'],c:['How much is a website?','Do it again'],joy:y>4}};

// ---- choosing an answer
const PRICE={web:'price',tc:'tcprice',cc:'ccprice',game:'games',app:'apps',co:'price'};
const intent=t=>{const w=norm(t),g=ctx(w);
 if(/^\W*something else\W*$/i.test(t))return ELSE;if(/^\W*do it again\W*$/i.test(t))return startQuiz();if(EM.test(t)||/(?:\(\d{3}\)\s*|\b\d{3}[\s.-])\d{3}[\s.-]?\d{4}\b/.test(t)){const e=t.match(EM),p=t.replace(EM,'').match(/\+?[\d(][\d\s().\-]{8,}\d/);return startLead({reach:1,email:e?e[0].toLowerCase():'',phone:p?p[0].trim():''},'<p>Got it. I’ll put that on a request for the team.</p>')}
 if(/(check|grade|review|audit|score|test|rate|look at|whats wrong with) (my|our) (\w+ )?website|website (check ?up|review|audit|check)|check another website/.test(w))return startCheck(t);
 if(URLRE.test(t)&&!EM.test(t)&&t.trim().split(/\s+/).length<7&&!/devoratree|collbusiness/i.test(t))return startCheck(t);
 if(/^\W*(what happens next)\W*$/i.test(t))return{g:'web',a:'<p>We look over your business and get back to you within 1 business day, by the phone or email you gave me.</p>',c:['How long does it take?','What work have you done?']};
 if(/cleanroom control quote|quote .*(cleanroom|controller|pyr)/.test(w))return startLead({needs:'Cleanroom Control',note:mem.cc||''},'<p>Sure, let’s get your room quoted. A few quick questions.</p>','ask');
 if(!/\?\s*$/.test(t)&&/\b(get|start|request|want|need|send|order|book|like)\b.*\bmockup\b|^\W*(free )?mockup\W*$|^\W*(get|start|request|i want|i need|id like|can i get)?\W*(a |my |an )?(quote|estimate|bid)\W*$/.test(w))return g==='cc'&&!/mockup/.test(w)?startLead({needs:'Cleanroom Control',note:mem.cc||''},'<p>Sure, let’s get your room quoted. A few quick questions.</p>','ask'):mockup();
 {const s=size(t);if(s)return s}
 return null};
const one=t=>{const w=norm(t),tp=topic(w),g=ctx(w),x=intent(t);if(x)return x;
 if(/how do i fix (these|this|it|them)/.test(w)&&mem.chk)return{id:'fix',g:'web',a:'<p>Most of these are quick jobs for whoever runs your site. Or we can cover them all in a free mockup of a new homepage, so you can compare the two.</p>',l:['!mock','!ask'],c:['How much is a website?','What are the two options?']};
 if(/who are you|your name|are you (a|an|real|ai|human|there)\b|what are you\b|what (else )?can you do/.test(w))return byId('who');
 if(/talk to|speak (to|with)|real person|\bhuman\b|call you|phone number|email address/.test(w))return byId('contact');
 if(/how long.*(reply|respond|hear|get back)/.test(w)||/\b(your|you|office|business)\b.*\b(hours|open)\b/.test(w)&&!/hourly/.test(w))return byId('hours');
 if(/refund|warrant|guarantee|hiring|\bjobs? opening|online store|e-?commerce|shopify|contracts?\b|password|people work (there|here|for)/.test(w))return null;
 if(/^\W*(so )?what (do|does|can) (you|you guys|this company|your company) do\b/.test(w))return byId('about');
 if(/(what|show|see).*\b(work|sites?|websites?)\b.*\b(done|built|made)\b/.test(w))return byId('work');
 if(/^\W*(whats?|what is|tell me about|explain) (is )?(a |the )?(coll )?timeclock\W*$/.test(w))return byId('tc');
 if(/^\W*(whats?|what is|tell me about|explain) (is )?(a |the )?cleanroom control\W*$/.test(w))return byId('cc');
 if(/need (to know )?from (me|us)/.test(w))return byId('need');if(/customers? pay|pay online|get paid/.test(w))return byId('tcinv');
 if(/\bgoogle\b/.test(w)&&!/google (tv|play)|analytics|\bads?\b/.test(w)&&g!=='app'&&g!=='game')return byId('seo');
 if(/spider/.test(w)&&!/brood|silkbound/.test(w))return{id:'brood',g:'game',a:'<p>Two! <b>Brood</b> is a survival game where you are the spider, for Windows and Android. <b>Silkbound</b> is a pet spider game that plays in your browser.</p>',l:['brood','silk']};
 if(/how much space|how many (games|apps)/.test(w))return byId(/apps/.test(w)?'apps':'games');
 {const b=brand(w);if(b)return b}
 if((/\bprice\b/.test(w)||/\bfree\b/.test(w)&&toks(t).length<3&&!/mockup|app/.test(w))&&!/what do you|profit/.test(w)){if(/bid app|estimate app|phone assistant/.test(w))return{id:'price',g:'web',a:'<p>We quote that for each business. Tell us how you work now and we’ll come back with a price.</p>',l:['!mock']};if(g==='game'||g==='app')return{id:g==='game'?'games':'apps',g,a:g==='game'?'<p>All of our games are free to start.</p>':'<p>Those are free to use.</p>',l:[g==='game'?'games':'apps'],c:HELLO[g][1]};return byId(PRICE[g]||'price')}
 if(/\blogin\b/.test(w))return tp==='cc'||g==='cc'?{id:'ccrem',g:'cc',a:'<p>You can sign in from the Cleanroom Control page, in any browser.</p>',l:['cc','ccdl']}:byId('tclog');
 if(/how does (it|this|that) work|how do i (get )?start/.test(w))return byId({tc:'tcdev',cc:'ccset'}[g]||'how');
 if(/how do i set|\bset ?up\b/.test(w)&&g==='cc')return byId('ccset');
 return find(t)};
const FU=/^\W*(ok(ay)?|so|and|what about|how about|then|also|but)\b[\s,]*(what about|how about|for|with|the)?\s*/i;
const pick=t=>{t=t.replace(/^\W*(hi|hello|hey|hiya|good (morning|afternoon|evening))\b[\s,!.]*(orbi|there)?[\s,!.]+(?=\S.{3})/i,'').replace(/^\W*(please|thanks?|thank you)[\s,!.]+(?=\S.{6})/i,'');
 if(/^\W*(no|nope|nah|not now|no thanks?)\W*$/i.test(t))return byId('thanks');
 if(/^\W*(yes|yeah|yep|sure|ok|okay|sounds good|do it|yes please|let.?s do it)\W*$/i.test(t))return mem.g==='web'||!mem.g?mockup():byId('who');
 // "what about timeclock?" borrows the last question
 if(FU.test(t)&&mem.q){const b=t.replace(FU,''),tp=topic(norm(b));if(tp&&toks(b).length<3&&/\bprice\b/.test(norm(mem.q)))return byId(PRICE[tp])}
 return one(t)};
const answer=t=>{const parts=t.split(/[?!]+\s+|[?]?[,;]?\s+(?:and|also|plus)\s+(?=(?:how|what|whats|can|could|do|does|is|are|which|where|when|who|will|should)\b)/i).map(x=>x.trim()).filter(x=>x.length>2).slice(0,3);
 if(parts.length>1){const got=[],miss=[];for(const p of parts){if(/^(hi|hello|hey|thanks|thank you)\W*$/i.test(p))continue;const a=pick(p);if(flow)return a;if(a){if(!got.includes(a))got.push(a);if(a.g)mem.g=a.g}else miss.push(p)}
  if(got.length===1&&!miss.length)return got[0];if(got.length)return{g:got[0].g,a:got.map(x=>x.a).join('<hr>')+(miss.length?`<hr><p>I’m not sure about “${esc(miss[0])}”. The team can answer that one.</p>`:''),l:[...new Set(got.flatMap(x=>(x.l||[]).slice(0,2)).concat(miss.length?['!ask']:[]))].slice(0,4),c:[...new Set(got.flatMap(x=>x.c||[]))].slice(0,4)}}
 return pick(t)};
// ---- the AI. Returns null whenever it can't answer, and the written answers take over
let rest=0;const AIB={mock:'!mock',check:'!check',ask:'!ask',ccq:'!cc'};
const md=t=>{const out=[];let li=0;const inl=x=>esc(x).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\*(\S.*?)\*/g,'$1');for(const ln of t.split('\n')){const m=ln.match(/^\s*(?:[-*•]|\d+[.)])\s+(.*)/);if(m){if(!li){out.push('<ul>');li=1}out.push('<li>'+inl(m[1])+'</li>')}else{if(li){out.push('</ul>');li=0}if(ln.trim())out.push('<p>'+inl(ln.trim())+'</p>')}}if(li)out.push('</ul>');return out.join('')};
const bare=h=>h.replace(/<\/(p|li|div)>/g,' ').replace(/<[^>]+>/g,'').replace(/&amp;/g,'&').replace(/&[a-z#0-9]+;/g,' ').replace(/\s+/g,' ').trim();
const think=async t=>{if(rest>Date.now()||!window.fetch)return null;
 const past=hist.filter(x=>!x.f).slice(-8).map(x=>x.u?{role:'user',text:x.u}:{role:'assistant',text:bare(x.r.a).slice(0,480)});if(!past.length||past[past.length-1].text!==t)past.push({role:'user',text:t});
 try{const c=new AbortController(),k=setTimeout(()=>c.abort(),16000),r=await fetch(API+'chat',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({messages:past,page:PG,site:mem.site||''}),signal:c.signal}),j=await r.json();clearTimeout(k);
  if(r.ok&&j.ok&&j.text){const l=(j.buttons||[]).map(b=>AIB[b]||b).filter(b=>LINKS[b]);if(l.includes('!ask'))mem.miss=t;return{id:'ai',a:md(j.text),l:l.length?l:undefined,c:[],ai:1}}
  if(r.status===503||r.status===429)rest=Date.now()+45000}catch(e){rest=Date.now()+30000}
 return null};
const reply=async(t,typed)=>{
 if(flow){if(/^\W*(stop|cancel|quit|exit|never ?mind)\W*$/i.test(t)){flow=null;return{a:'<p>No problem, I’ve stopped. Nothing was sent.</p>',c:HELLO[PG][1]}}return flow.t==='check'?inCheck(t):flow.t==='site'?inSite(t):inLead(t)}
 if(typed){const x=intent(t);if(x)return x;if(/^\W*(yes|yeah|yep|sure|ok|okay|sounds good|do it|yes please|let.?s do it)\W*$/i.test(t)&&mem.last==='!mock')return mockup();
  if(!/^\W*(hi|hello|hey|thanks|thank you|thx|bye)\W*$/i.test(t)){const a=await think(t);if(a)return a}}
 const r=answer(t);if(r)return r;if(!typed){const a=await think(t);if(a)return a}mem.miss=t;
 const g=rank(t).filter(x=>x[0]>.9&&x[1].c&&x[1].g!=='co').slice(0,1);
 return{a:'<p>I don’t have a good answer for that, and I’d rather not guess. Want me to send your question to the team? They’ll reply within 1 business day.</p>',l:['!ask','mail'],c:g.length&&g[0][1].c||HELLO[PG][1],miss:1}};

// ---- what she looks like
const CSS=`#orbi{--gold:#F2B33D;position:fixed;z-index:60;right:14px;bottom:calc(12px + var(--lift,0px) + env(safe-area-inset-bottom));font:400 16px/1.5 Inter,system-ui,-apple-system,"Segoe UI",sans-serif;font-stretch:100%;letter-spacing:0;color:#F3EFE6;text-align:left}
#orbi *{box-sizing:border-box}#orbi p,#orbi ul,#orbi ol{margin:0;padding:0;font:inherit;color:inherit;max-width:none}
#orbi button{font:inherit;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
#orbi :focus-visible{outline:3px solid #F8CD6E;outline-offset:2px}
#orbi .bot{display:block;width:158px;padding:0;border:0;background:none;border-radius:60px}#orbi .bot:focus-visible{outline-color:#8A5A00;box-shadow:0 0 0 7px #fff}
#orbi .lag{display:block;will-change:transform}
.orb{display:block;width:100%;height:auto;overflow:visible}.bot .orb{filter:drop-shadow(0 10px 12px rgba(17,20,23,.34))}
.orb-f{animation:orbF 4.4s ease-in-out infinite}.orb-look{transition:transform .22s ease-out}.orb-eye{transform-box:fill-box;transform-origin:center;transition:transform .09s}
.orb.blink .orb-eye{transform:scaleY(.08)}.orb.think .orb-eye{animation:orbT .8s ease-in-out infinite}.orb.joy .orb-f{animation:orbJ .6s ease-in-out 2}
.orb-sp{offset-path:path("M16 251 A364 98 0 0 1 744 251 A364 58 0 0 1 16 251");offset-rotate:0deg;animation:orbS 5.5s linear infinite}.orb.think .orb-sp{animation-duration:1.1s}
@supports not (offset-path:path("M0 0")){.orb-sp{display:none}}
@keyframes orbF{50%{transform:translateY(-14px)}}@keyframes orbT{50%{transform:scale(.78)}}@keyframes orbJ{40%{transform:translateY(-46px) rotate(-3deg)}}
@keyframes orbS{0%{offset-distance:0%;opacity:1}50%{offset-distance:51%;opacity:1}58%{opacity:0}93%{opacity:0}100%{offset-distance:100%;opacity:1}}
#orbi .hi{position:absolute;right:8px;bottom:calc(100% + 2px);display:flex;align-items:center;gap:4px;white-space:nowrap;background:#111417;border:1px solid rgba(242,179,61,.55);border-radius:18px 18px 4px 18px;box-shadow:0 14px 30px -10px rgba(0,0,0,.5);opacity:0;visibility:hidden;transform:translateY(8px);transition:.3s}
#orbi .hi.on{opacity:1;visibility:visible;transform:none}#orbi .hi button{border:0;background:none;padding:11px 4px 11px 16px;font-weight:600;font-size:15px}#orbi .hi .no{padding:10px 14px 10px 8px;color:#B9B4A8;font-size:18px;line-height:1}
#orbi .pan{position:absolute;right:0;bottom:0;width:400px;height:min(640px,calc(100dvh - 28px));display:flex;flex-direction:column;background:radial-gradient(90% 40% at 85% 0%,rgba(242,179,61,.17),transparent 70%),#111417;border:1px solid rgba(242,179,61,.42);border-radius:26px;box-shadow:0 34px 80px -20px rgba(0,0,0,.65);overflow:hidden;opacity:0;visibility:hidden;transform:translateY(22px) scale(.97);transform-origin:100% 100%;transition:.24s cubic-bezier(.2,.8,.2,1)}
#orbi.open .pan{opacity:1;visibility:visible;transform:none}#orbi.open .bot,#orbi.open .hi{opacity:0;visibility:hidden}
#orbi .hd{display:flex;align-items:center;gap:12px;padding:14px 14px 12px 16px;border-bottom:1px solid rgba(242,179,61,.2)}#orbi .av{width:84px;flex:none}
#orbi .hd b{display:block;font-family:"Bricolage Grotesque",Inter,sans-serif;font-size:21px;line-height:1.15;font-weight:700;color:#fff}#orbi .hd span{font-size:13.5px;color:#C9C2B2}
#orbi .x{margin-left:auto;width:44px;height:44px;flex:none;border:0;border-radius:50%;background:rgba(255,255,255,.07);font-size:24px;line-height:1}#orbi .x:hover{background:rgba(255,255,255,.14)}
#orbi .log{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:16px;display:flex;flex-direction:column;gap:12px;position:relative;scrollbar-width:thin;scrollbar-color:#4a463d transparent}
#orbi .m{max-width:90%;align-self:flex-start;background:#1D2226;border:1px solid rgba(255,255,255,.07);border-radius:6px 18px 18px 18px;padding:12px 15px;overflow-wrap:anywhere}
#orbi .m>*+*{margin-top:9px}#orbi .m ul,#orbi .m ol{padding-left:19px}#orbi .m ul{list-style:disc}#orbi .m ol{list-style:decimal}#orbi .m li{display:list-item;margin:4px 0;font:inherit;color:inherit}#orbi .m li::marker{color:var(--gold)}#orbi .m .rv{list-style:none;padding:0}
#orbi .m b{color:#fff;font-weight:650}#orbi .m small{display:block;font-size:13.5px;color:#BDB7A8}#orbi .m hr{border:0;border-top:1px solid rgba(255,255,255,.12);margin:12px 0}
#orbi .bar{height:9px;border-radius:9px;background:#33383c;overflow:hidden}#orbi .bar i{display:block;height:100%;border-radius:9px;background:linear-gradient(90deg,#D38F12,#F8CD6E)}
#orbi .u{align-self:flex-end;background:linear-gradient(180deg,#F8CD6E,#F2B33D);border:0;color:#1B1406;border-radius:18px 6px 18px 18px;font-weight:500}
#orbi .go{display:flex;flex-wrap:wrap;gap:8px}#orbi .go>*{display:inline-flex;align-items:center;min-height:42px;padding:8px 15px;border-radius:12px;border:1px solid rgba(242,179,61,.5);background:none;color:#F8CD6E;font-size:15px;font-weight:600;line-height:1.25;text-decoration:none;text-align:left}
#orbi .go>*:hover{background:rgba(242,179,61,.12)}#orbi .go .p{background:linear-gradient(180deg,#F8CD6E,#F2B33D 55%,#D9981F);border-color:transparent;color:#1B1406}#orbi .go .p:hover{filter:brightness(1.06)}
#orbi .dots{display:flex;gap:5px;padding:16px}#orbi .dots i{width:7px;height:7px;border-radius:50%;background:var(--gold);animation:orbD 1s infinite}#orbi .dots i:nth-child(2){animation-delay:.15s}#orbi .dots i:nth-child(3){animation-delay:.3s}#orbi .m.dots>*{margin:0}@keyframes orbD{40%{transform:translateY(-5px)}}
#orbi .chips{display:flex;flex-wrap:wrap;gap:8px;padding:4px 16px 12px;max-height:150px;overflow-y:auto}#orbi .chips:empty{display:none}#orbi .chips button{min-height:40px;padding:8px 14px;border-radius:20px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.05);font-size:14.5px;line-height:1.25;text-align:left}#orbi .chips button:hover{border-color:var(--gold)}
#orbi form{display:flex;gap:8px;margin:0;padding:0 14px 10px}#orbi input{flex:1;min-width:0;height:50px;margin:0;padding:0 16px;border-radius:16px;border:1px solid rgba(255,255,255,.22);background:#0B0D0F;color:#fff;font:inherit;font-size:16px;box-shadow:none}#orbi input::placeholder{color:#A8A397;opacity:1}#orbi input:focus{outline:2px solid var(--gold);outline-offset:0}
#orbi form button{width:50px;height:50px;flex:none;border:0;border-radius:16px;background:linear-gradient(180deg,#F8CD6E,#F2B33D 55%,#D38F12);color:#1B1406;display:grid;place-items:center;padding:0}
#orbi .ft{padding:0 16px 12px;font-size:12.5px;text-align:center;color:#ADA799}
@media(max-width:600px){#orbi{right:8px}#orbi .bot{width:98px}#orbi .pan{position:fixed;left:8px;right:8px;width:auto;bottom:calc(8px + var(--kb,0px));height:min(620px,calc(100dvh - 24px - var(--kb,0px)))}#orbi.away{visibility:hidden}#orbi .m{max-width:94%}}
@media(prefers-reduced-motion:reduce){#orbi *,.orb *{animation:none!important;transition:none!important}.orb-sp{display:none}}
@media print{#orbi{display:none}}`;
const art=()=>`<svg class="orb" viewBox="0 0 760 500" aria-hidden="true" focusable="false"><g class="orb-f"><image href="${IMG}back.webp" width="760" height="500"/><image href="${IMG}body.webp" width="760" height="500"/><g class="orb-look"><g class="orb-eye"><image href="${IMG}eye.webp" x="300" y="170" width="160" height="160"/></g></g><image href="${IMG}front.webp" width="760" height="500"/><g class="orb-sp"><circle r="21" fill="#FFC24A" opacity=".35"/><circle r="11" fill="#FFF3D2"/></g></g></svg>`;

const boot=()=>{
document.head.append(el('style','',CSS));
const root=el('aside');root.id='orbi';root.setAttribute('aria-label','Website guide');
root.innerHTML=`<div class="hi"><button type="button" class="yes"></button><button type="button" class="no" aria-label="Dismiss">×</button></div>
<button type="button" class="bot" aria-label="Ask Orbi a question" aria-expanded="false" aria-controls="orbi-pan"><span class="lag">${art()}</span></button>
<div class="pan" id="orbi-pan" role="dialog" aria-label="Chat with Orbi"><div class="hd"><div class="av">${art()}</div><div><b>Orbi</b><span>Coll Business Solutions guide</span></div><button type="button" class="x" aria-label="Close chat">×</button></div>
<div class="log" role="log" aria-live="polite" tabindex="0" aria-label="Conversation"></div><div class="chips"></div>
<form><input type="text" aria-label="Your message" placeholder="Ask me anything" autocomplete="off" maxlength="600" enterkeyhint="send"><button aria-label="Send message"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5.500 11.500L12 5l6.500 6.500"/></svg></button></form><p class="ft">AI answers can be wrong. Please don’t share private info.</p></div>`;
document.body.append(root);
const $=s=>root.querySelector(s),bot=$('.bot'),hi=$('.hi'),log=$('.log'),chips=$('.chips'),inp=$('input'),O=[...root.querySelectorAll('.orb')];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,small=matchMedia('(max-width:600px)');
const cls=(c,ms)=>{O.forEach(o=>o.classList.add(c));if(ms)setTimeout(()=>O.forEach(o=>o.classList.remove(c)),ms)},off=c=>O.forEach(o=>o.classList.remove(c));
if(!calm){
 const blink=()=>{if(!document.hidden)cls('blink',130);setTimeout(blink,2400+Math.random()*3600)};setTimeout(blink,1800);
 let q=0,px=0,py=0;const look=e=>{px=e.clientX;py=e.clientY;if(q)return;q=1;requestAnimationFrame(()=>{q=0;O.forEach(o=>{const r=o.getBoundingClientRect(),a=px-r.left-r.width/2,b=py-r.top-r.height/2,d=Math.hypot(a,b)||1,k=Math.min(1,d/240);o.querySelector('.orb-look').style.transform=`translate(${(a/d*62*k).toFixed(1)}px,${(b/d*50*k).toFixed(1)}px)`})})};
 addEventListener('pointermove',look,{passive:true});addEventListener('pointerdown',look,{passive:true});
 let y=scrollY,p=0,v=0,on=0;const lag=$('.lag'),step=()=>{v+=-p*.045;v*=.86;p+=v;lag.style.transform=`translateY(${p.toFixed(1)}px) rotate(${(v*.9).toFixed(2)}deg)`;if(Math.abs(p)+Math.abs(v)>.15)requestAnimationFrame(step);else{on=0;p=v=0;lag.style.transform=''}};
 addEventListener('scroll',()=>{const d=scrollY-y;y=scrollY;if(Math.abs(d)>600)return;p=Math.max(-40,Math.min(18,p-d*.14));if(!on){on=1;requestAnimationFrame(step)}},{passive:true})}
// ---- conversation
const go=(k,q)=>{const L=LINKS[k];if(!L)return null;const main=k[0]==='!'||k==='tcsign';
 if(k[0]==='!'){const b=el('button',main?'p':'');b.type='button';b.textContent=L[0];b.onclick=()=>k==='!ask'?ask('Send a question',()=>startLead(mem.miss?{needs:'A question',message:mem.miss}:{needs:'A question'},mem.miss?'<p>I’ve got your question. I just need to know who to answer.</p>':'<p>Sure. I’ll take your question and pass it on.</p>','ask')):ask(L[1],null,1);return b}
 const a=el('a',main?'p':'');a.textContent=L[0];a.href=L[1];if(/^https?:/.test(L[1])){a.target='_blank';a.rel='noopener'}else if(L[1][0]==='/')a.addEventListener('click',()=>{if(small.matches)show(false,1)});return a};
const setChips=c=>{chips.replaceChildren(...(c||[]).map(x=>{const b=el('button');b.type='button';b.textContent=x;b.onclick=()=>ask(x,null,1);return b}));chips.scrollTop=0};
const keep=x=>{hist.push(x);hist=hist.slice(-30);save()};
const say=(r,re)=>{if(!re)keep({r:{a:r.a,l:r.l,c:r.c},f:r.flow?1:0});const m=el('div','m',r.a);if(r.l){const g=el('div','go');g.append(...r.l.map(k=>go(k)).filter(Boolean));if(g.childNodes.length)m.append(g)}log.append(m);setChips(r.c);return m};
const usay=t=>{const u=el('div','m u');u.textContent=t;log.append(u);return u};
let busy=0;
const ask=async(t,fn,chip)=>{t=t.trim();if(!t||busy)return;busy=1;const me={u:t,f:flow||fn?1:0,k:chip||fn?0:1};keep(me);const u=usay(t),d=el('div','m dots','<i></i><i></i><i></i>');log.append(d);setChips([]);log.scrollTop=1e6;cls('think');const slow=setTimeout(()=>{d.setAttribute('aria-label','Orbi is thinking')},900);
 await new Promise(r=>setTimeout(r,calm?60:480));let r;const was=flow;
 try{r=await(fn?fn():reply(t,!chip))}catch(e){r=null}if(flow||was)me.f=1;
 if(!r)r={a:'<p>Sorry, I tripped over that one. Could you say it another way?</p>',c:HELLO[PG][1]};
 clearTimeout(slow);d.remove();off('think');mem.last=(r.l||[])[0]||'';if(!flow&&!was){mem.q=t;if(r.g&&r.g!=='co')mem.g=r.g}
 say(r);save();log.scrollTop=Math.max(0,u.offsetTop-12);if(r.joy)cls('joy',1300);busy=0;
 track('orbi_message',{topic:r.miss?'unanswered':r.id||(flow?flow.t:'other')});
 if(matchMedia('(hover:hover)').matches)inp.focus({preventScroll:true})};
const greet=()=>{if(log.children.length)return;say({a:`<p>Hi, I’m <b>Orbi</b>! ${HELLO[PG][0]}</p>`,c:HELLO[PG][1]})};
try{const o=JSON.parse(sessionStorage.getItem('cbs-orbi'));if(o&&o.hist&&o.hist.some(x=>x.u)){hist=o.hist;mem=o.mem||{};flow=o.flow||null;if(!flow)mem.g='';hist.forEach(x=>x.u?usay(x.u):say(x.r,1));if(!flow)setChips(HELLO[PG][1])}}catch(e){}
const seen=v=>{try{if(v)sessionStorage.setItem('cbs-orbi-hi','1');return sessionStorage.getItem('cbs-orbi-hi')}catch(e){}};
const show=(v,quiet)=>{root.classList.toggle('open',v);bot.setAttribute('aria-expanded',v);hi.classList.remove('on');seen(1);
 if(v){const n=log.children.length;greet();if(n)log.scrollTop=1e6;track('orbi_open');if(matchMedia('(hover:hover)').matches)setTimeout(()=>inp.focus(),60);else $('.x').focus({preventScroll:true})}else if(!quiet)bot.focus({preventScroll:true})};
bot.onclick=()=>show(true);$('.x').onclick=()=>show(false);$('.yes').onclick=()=>show(true);$('.no').onclick=()=>{hi.classList.remove('on');seen(1)};
$('form').onsubmit=e=>{e.preventDefault();if(busy)return;const t=inp.value;inp.value='';ask(t)};
root.addEventListener('keydown',e=>{if(e.key==='Escape'&&root.classList.contains('open')){e.stopPropagation();show(false)}});
if(!seen())setTimeout(()=>{if(!root.classList.contains('open')&&!seen()){$('.yes').textContent=HELLO[PG][2];hi.classList.add('on');setTimeout(()=>hi.classList.remove('on'),8000)}},3200);
if(window.visualViewport){const k=()=>root.style.setProperty('--kb',Math.max(0,innerHeight-visualViewport.height-visualViewport.offsetTop)+'px');visualViewport.addEventListener('resize',k);visualViewport.addEventListener('scroll',k)}
// sits above the request button that stays at the bottom of websites.html on phones, and steps aside while someone fills in a form
const bar=document.querySelector('.mbar'),lift=()=>root.style.setProperty('--lift',bar&&getComputedStyle(bar).display!=='none'?bar.offsetHeight+14+'px':'0px');lift();addEventListener('resize',lift);
document.addEventListener('focusin',e=>root.classList.toggle('away',small.matches&&!root.contains(e.target)&&/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)));document.addEventListener('focusout',()=>root.classList.remove('away'));
};
let hist=[];
if(typeof window.__orbiTest==='function'){window.__orbiTest({reply,intent,md,think,KB,LINKS,HELLO,reset:()=>{flow=null;mem={}},get flow(){return flow},get mem(){return mem},payload})}
const start=()=>window.requestIdleCallback?requestIdleCallback(boot,{timeout:2500}):setTimeout(boot,300);
if(document.readyState==='complete')start();else addEventListener('load',start);
})();

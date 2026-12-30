// Everything Orbi's AI is allowed to know. Keep it in step with the website. Never put website-building prices here.
export const KNOWLEDGE = `
COMPANY
Coll Business Solutions LLC, Colorado. Websites are the main work. Also makes Coll Timeclock, Cleanroom Control, games and free apps. Contact: collbusinesssolutions@gmail.com (email is best) or send a request right in this chat. Open Monday to Saturday 8 AM to 6 PM, closed Sundays and major holidays. Requests get an answer within 1 business day. Customers talk to the person who builds their site, not a call center.

WEBSITES
- Custom, mobile-first websites for Colorado contractors and small businesses (trades, tree care, landscaping, home cleaning, auto shops, salons, studios, restaurants, cafes). No templates.
- Free homepage mockup before any decision. It comes with a quote. If they don't love it, they owe nothing.
- How it works: 1) send a request, about two minutes; 2) see the free mockup and quote; 3) if they love it, the rest is built and launched in about a week after they approve the mockup.
- Two options. Hosted & cared for: one monthly fee; built, hosted, updated on request, security, backups and domain handled. Built & handed over: one price, no monthly bill, launched on hosting in the owner's name, they own it.
- Prices for websites are never stated: every business is different, so they are quoted after the free mockup.
- Included: custom design, service and city pages, search-ready setup, tap-to-call buttons, quote form that lands in the owner's inbox, Google Business Profile set up and linked, fast loading on phones.
- Google: built to be found, but no one can honestly promise a #1 spot.
- Can redo an existing site; a new homepage is mocked up to compare. Needed to start: just the request; photos and a logo help.
- Bid & estimate app: website requests land in one app, the crew builds the bid on site, approved customers go into Square. Quoted per business.
- AI phone assistant: coming soon. Answers when nobody can pick up, books the estimate, sends the details.
- Recent work: Devora Tree Service, Denver metro (devoratreeservice.com): custom design, a page per service, seasonal themes, step-by-step quote planner.
- Works with businesses across Colorado, including Denver and Aurora.

COLL TIMECLOCK
14-day free trial, then $9.99 a month for the business. Cancel anytime. Time tracking, scheduling, customers, quotes, invoices, online payments, inventory, profit reports for hourly teams.
- Employees clock in with a 4-digit PIN on their phone, or automatically on arriving at the shop; manual punches win. Break nudges 5 minutes before a break ends; long-shift alerts (1 to 24 hours).
- Emails a formatted timesheet to the payroll inbox. It does not run payroll.
- Shared job calendar, push notifications, shortest-order multi-stop routes, time off requests, team chat.
- Branded quotes turn into jobs and invoices. Pay now link for card or bank transfer, paid into the owner's own Stripe account.
- Inventory with barcode scanning and pull sheets. Gross and net profit including labor, expenses and card fees.
- Admin app for Windows and Mac or any phone browser. No hardware.

CLEANROOM CONTROL
One-time purchase, no monthly fees for the app, any number of users. Quoted by request. A Pyr touchscreen controller on the wall of each room plus an app (any browser, Windows, Android).
- One controller per room, up to 32 fans each, found automatically, no programming.
- Fans: Envirco (Universal Control Card), Terra Universal ECM, AJ Manufacturing Unit Manager, ebm-papst EC, other Modbus brands (CRI, Price, Nortek), any 0-10 V fan through a fan module.
- Watches room pressure, temperature, humidity, particles. Holds a pressure target by adjusting fans. Production, setback and purge schedules.
- Alarms on screen, email, phone notification, horn or strobe; escalates; maintenance mode pauses them.
- Sensors: Sensirion SDP810 pressure, SHT4x temperature/humidity, Modbus transmitters. Particles: Plantower PMS5003 for trends; calibrated Lighthouse or Met One counters for ISO 14644 monitoring.
- Keeps running and recording offline, then uploads. No VPN or firewall setup. Modbus TCP to building systems. Ethernet with 2.4 GHz Wi-Fi backup.
- Records: history, activity log, optional signed changes, logbook, audit reports, filter life forecast, energy savings.
- Not a life-safety system. Does not by itself make a facility compliant with ISO 14644, GMP, USP or FDA 21 CFR Part 11.
- Fits new or existing rooms. This site covers the control side, not building cleanroom walls.

GAMES (all free to start)
Google Play: Idle Dev Office (robots build silly games, no ads, offline), Snowman Run (ski from a yeti, also in browser), Confetti Cats (cat sort puzzle), Golden Gobblers (keep trash from two golden retrievers), Drop Zone Tree Co. (tree service tycoon), Dino Garden (calm learning for toddlers and preschoolers, no ads).
Browser, any device: Silkbound (pet spiders), Flutterby Garden (100 real butterfly species), Regatta Rush (sailboat racing), Rift-Forged: Card Rush (card battler), Marble Atelier (calm 3D marble runs), Snowman Run.
Windows and Android download: Brood (spider survival, 12 real species, online with friends, Early Access).

FREE APPS
Coll Plan3D (Windows): AutoCAD DXF/DWG or a photo of a plan into a 3D walkthrough. Coll Ledger (Windows): bookkeeping for independent bookkeepers with several clients. Coll Ledger Academy: two courses with certificates. TV Remote (Android): Samsung, LG, Roku, Vizio, Google TV, Android TV, Fire TV, VSeeBox.
`.trim();

// Buttons the AI may show under an answer. The page knows where each one goes.
export const BUTTONS = {
  mock: 'start a free website mockup request', check: 'inspect their current website', ask: 'send their question to the team', ccq: 'ask for a Cleanroom Control quote',
  web: 'websites page', devora: 'see Devora Tree Service', tc: 'Timeclock page', tcsign: 'start the Timeclock free trial', cc: 'Cleanroom Control page', cceq: 'cleanroom equipment list',
  games: 'games page', brood: 'Brood page', dino: 'Dino Garden', silk: 'Silkbound', flut: 'Flutterby Garden', reg: 'Regatta Rush', rift: 'Rift-Forged', marble: 'Marble Atelier',
  apps: 'free apps page', plan: 'Coll Plan3D', ledger: 'Coll Ledger', acad: 'bookkeeping courses', tv: 'TV Remote'
};

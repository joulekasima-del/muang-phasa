# Audience and safety for Sanuk Lands (two-language social learning game with proximity voice)

Research date: 2026-12-09. Not legal advice: every legal point below is a summary of secondary or official guidance and must be checked by a lawyer (one for Thailand, one for the US/UK/EU) before launch to minors. Evidence strength is marked [strong], [moderate] or [weak].

Current game facts checked in the repo (client code, 2026-12-09): voice is opt-in ("Turn on voice", `client/src/i18n.ts`), players can mute themselves (M key) and mute or block others by tapping them; block is stored per player id in the local save (`app.safety.blocked`, `client/src/buddy.ts`), hides both sides and the blocked person is not told. There is no report flow, no age question, and no server-side moderation record.

## Player motivation models (Bartle, Yee, Quantic Foundry, Hexad) and who likes social co-op vs solo play

### Takeaway
Motivation types are not exclusive: players mix social, achievement and immersion motives, and age matters more than gender. Social/co-op features help a real subgroup (Socializers, Philanthropists) but evidence that tailoring by type changes learning outcomes is mixed and effects are small to moderate, so a social game must also offer a good solo path.

### Cited Findings
- Yee (2006), survey of 3,000 MMORPG players, factor analysis: motives fall into Achievement, Social and Immersion components that "do not suppress each other as Bartle suggested" (a player can be high on several at once). [moderate; MMORPG players, self-selected online sample] — [Yee 2006, CyberPsychology & Behavior 9:772-775](https://www.doi.org/10.1007/S11031-006-9051-8); [full text copy](https://eclass.uniwa.gr/modules/document/file.php/EEE195/2023-2024/Online%20gaming%20addiction/yee%202006.pdf)
- Yee's Immersion component includes escapism, defined as using the online world to avoid thinking about real-life problems. — [Yee 2006 full text](https://eclass.uniwa.gr/modules/document/file.php/EEE195/2023-2024/Online%20gaming%20addiction/yee%202006.pdf)
- Quantic Foundry Gamer Motivation Model: 12 motivations from factor analysis; insight report draws on 520,000+ gamers in 10 age-gender cohorts. Age differences are "far more influential" than gender; for Competition, age explains about twice the variance gender does. [moderate; self-selected, skewed to core PC/console gamers] — [Quantic Foundry Insight Report](https://quanticfoundry.com/insight-report/); [Quantic Foundry home](https://quanticfoundry.com/)
- Competition declines with age in both sexes; past 45 the gender gap in competition nearly vanishes; Strategy is the most age-stable motive; reportedly no motivation increases with age (sample ~140,000 profiles). — [PC Gamer summary of Quantic Foundry](https://www.pcgamer.com/study-analyses-gaming-tastes-as-we-age)
- A 2026 Quantic Foundry "Evolution of Play" report tracks all 12 motivations over 11 years (not read in full here). — [Quantic Foundry, Evolution of Play](https://quanticfoundry.com/evolution-of-play/)
- Hexad (Marczewski 2015) builds on Bartle and adds intrinsic/extrinsic motivation; six user types (Achiever, Free Spirit, Socializer, Philanthropist, Player, Disruptor); validated 24-item scale by Tondello, Mora, Marczewski & Nacke (2018). — [Lopez & Tucker, Computers in Human Behavior 2019](https://sites.lafayette.edu/lopezbec/files/2018/10/Lopez-and-Tucker-CHB-2019-x20zcw.pdf)
- Lopez & Tucker (CHB 2019): once Hexad type was controlled for, gamified users performed better than non-gamified users; player type matters. [moderate] — [Lopez & Tucker CHB 2019](https://sites.lafayette.edu/lopezbec/files/2018/10/Lopez-and-Tucker-CHB-2019-x20zcw.pdf)
- Open and distance learning study (Online Learning Journal 2021): Philanthropists, Free Spirits and Socializers were the most common types among learners in a gamified LMS. [weak-moderate, single course] — [OLJ 2021](https://olj.onlinelearningconsortium.org/index.php/olj/article/download/2276/1129/11985)
- 73 college physics students: high engagement overall but no significant differences in engagement between Hexad types. [weak, small n] — [unpaywall link to ACM paper](https://unpaywall.org/10.1145%2F3377571.3377610)
- 2026 preprint, N = 530, 13 gamification elements vs Hexad type: effects "systematic but generally small-to-moderate". [moderate, preprint] — [arXiv 2603.13267](https://arxiv.org/html/2603.13267v1)

### Inferences
- Sanuk Lands' buddy lantern, high five and Buddy Trials suit Socializers and Philanthropists (helping a partner learn your language is a Philanthropist reward). Free Spirits want exploration (the town, road trips); Achievers want visible progress. Because effects of type are small, do not gate core learning behind co-op: Buddy Trials should be a strong optional path with a solo equivalent.
- Competition motive falls with age, and adult language learners skew older (see next section), so leaderboards and PvP-style scoring are a weak fit; cooperative goals fit better.
- Yee's escapism component is also the one most linked to problematic play in later literature (not verified here); keep it in mind for the wellbeing section.

### Gaps
- No study found that directly compares social co-op vs solo engagement in language-learning games by player type. Tondello's own publications on Hexad-tailored learning were not retrieved.
- Quantic Foundry's specific age curves for Community and Cooperation motives were not retrieved (paywalled/report sections not read).

## Who uses language apps and exchanges; learners of Thai vs Thai learners of English

### Takeaway
App learners span all ages (Duolingo: US median ~22, but about a third aged 40+), and motives shift with age: school/work for the young, travel and family for older learners. Thai learners of English carry strong fear of losing face and "kreng jai" when speaking, which makes live voice with strangers a high-anxiety situation. Reliable data on who learns Thai is almost absent.

### Cited Findings
- Duolingo US: median learner age 23 in 2019, 22 in 2020. [moderate; company data] — [Duolingo US Language Report 2020](https://blog.duolingo.com/us-language-report-2020)
- Duolingo: learners "pretty evenly distributed" across age groups, 36% aged 40+; in India over 75% are under 30. — [Duolingo blog, never too late to learn](https://blog.duolingo.com/never-too-late-to-learn)
- English learners on Duolingo by generation: School is the primary motive for ~27% of Gen Z vs 7% or less for older generations; Travel is primary for ~45% of Boomers, ~36% Gen X, 28% Millennials, 20% Gen Z. — [Duolingo blog, English learner motivations](https://blog.duolingo.com/english-learner-motivations)
- 2016 Duolingo survey (US, Brazil, Mexico adults): Millennials (18-32) and 41-55s most often chose "improving skills for work/school" (31.5%, 28.8%); Gen X (33-40) most often chose travel (22.4%). [weak-moderate, old] — [Duolingo blog, generations](https://blog.duolingo.com/dear-duolingo-how-does-language-learning-differ-between-generations)
- Duolingo language report analyses exclude learners under 13. — [2024 Duolingo Language Report](https://blog.duolingo.com/2024-duolingo-language-report/)
- Curiosity is a main driver of language-app use in US polling. [weak, summary only] — [CivicScience](https://civicscience.com/curiosity-drives-language-learning-apps-success/)
- Thai EFL learners: face-saving concerns and kreng jai intensify presentation and speaking anxiety; authors call for culturally responsive approaches, and suggest peer feedback that frames errors as learning opportunities. [moderate; small mixed-methods studies, partly same authors] — [APBJ 2026](https://so02.tci-thaijo.org/index.php/APBJ/article/download/285190/190744/1372272); [Parichart Journal](https://so05.tci-thaijo.org/index.php/parichartjournal/article/view/283000)
- Thai students in virtual classrooms linked loss of face to fear of negative evaluation when speaking. — [PASAA Paritat](https://so07.tci-thaijo.org/index.php/PasaaParitat/article/download/2541/1892)
- Akkakoson (2016), 282 Thai EFL students: moderate speaking-in-class anxiety; limited vocabulary was the main source. — [ERIC EJ1134520](https://files.eric.ed.gov/fulltext/EJ1134520.pdf)
- Willingness to communicate in English among Thai undergraduates is shaped by confidence and context (thesis). — [Suvongse, Essex](https://www.essex.ac.uk/-/media/langue/suvongse-n--factors-contributing-to-willingness-to-communicate-in-english-of-thai-undergraduate-stud.pdf?la=en)
- Language-exchange apps (HelloTalk, Tandem) publish no age or demographic data I could find; HelloTalk positions itself as "not a dating app". — [HelloTalk blog](https://www.hellotalk.com/en/blog/is-hellotalk-a-dating-app-language-exchange-boundaries)

### Inferences
- Two different audiences meet in the town. English speakers learning Thai are likely adults (expats, retirees, partners of Thais, travellers, heritage learners) with motives of family, daily life and travel and limited, irregular time. Thai speakers learning English are likely younger (school and university students, workers needing English for jobs) with exam and career motives. This age mismatch is itself a safety issue: adult foreigners meeting Thai teenagers by voice.
- Because Thai learners fear losing face, a stranger voice call is a high-pressure first step. Low-stakes steps first (preset phrases, emotes, text, scripted Buddy Trial lines, then voice) should raise participation for Thai players and lower anxiety for both groups.
- Expect an imbalance: more Thai English-learners than foreign Thai-learners (English is the bigger market). Pairing logic must handle long waits and should not let one adult foreigner be swarmed by many young Thai players.

### Gaps
- No survey found on who learns Thai as a foreign language (expats, spouses, retirees); this is a real evidence gap. A short in-game onboarding question ("Why are you learning?") would fill it.
- No published age/gender data for HelloTalk or Tandem users.
- Current Duolingo age distribution (2024-2026) not found; figures above are 2016-2020.

## Teens vs adults: motivation, social risk sensitivity, what teen-friendly vs adult-friendly learning games look like

### Takeaway
Adolescents are measurably more sensitive to being watched and evaluated by peers, and internalise rejection more than adults. A game that puts teens on live voice in front of strangers, where mistakes are heard, maximises the thing teens find most aversive; adults are more tolerant but have less time and lower interest in competition.

### Cited Findings
- Somerville (2013, Current Directions in Psychological Science), review: adolescents show heightened attention and emotional response to social evaluation ("social sensitivity"). [strong, review] — [Somerville 2013, SAGE](https://journals.sagepub.com/doi/10.1177/0963721413476512); [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC3992953)
- Somerville et al. (2013, Psychological Science): being merely watched by a peer produced embarrassment, physiological arousal and medial prefrontal cortex activation that peaked in adolescence (ages ~8-22 studied). [moderate, lab study] — [Psychological Science 2013](https://journals.sagepub.com/doi/10.1177/0956797613475633); [APS summary](https://psychologicalscience.org/?p=87345)
- Heightened sensitivity to peers' opinions in adolescence is normative and in many ways adaptive (Guyer et al. 2013). — [PMC3742683](https://pmc.ncbi.nlm.nih.gov/articles/PMC3742683)
- Adolescents internalised peer rejection (drop in self-views) while adults externalised it (blamed others). [moderate] — [PMC5740641](https://pmc.ncbi.nlm.nih.gov/articles/PMC5740641)
- Age differences dominate gaming motivation; competition declines with age (see section 1). — [Quantic Foundry](https://quanticfoundry.com/insight-report/)

### Inferences
- Teen-friendly design: private practice before public speaking, no public scoreboards of mistakes, positive-only peer feedback (high fives, stickers, "nice try"), clear exit, humour and avatar expression, short sessions, preset phrases. Pair teens with same-age peers or teachers, not adult strangers.
- Adult-friendly design: purposeful content (real situations: market, taxi, family dinner), flexible short sessions, respect for time, low competition, optional social. Adults learning Thai for a partner's family would value scripted practice with native speakers.
- Humour and embarrassment: self-deprecating NPC humour and silly emotes lower stakes for both groups; mocking another player's accent is the main harassment risk in a language game (inferred, not measured).

### Gaps
- No study found comparing teens vs adults specifically in voice-based language exchange or language games.
- Attention-span and humour differences by age were not researched with primary sources in this session.

## Online safety with voice chat: harassment, grooming, and industry practice

### Takeaway
Harassment in online multiplayer games is the norm, not the exception (about three in four US players aged 10-45), and ADL says voice chat is the main place it happens. Only about a third of players ever report. The industry has moved from self-declared ages to age checks and age-banded chat, voice off for under-13s, personal space bubbles, and AI voice moderation; the cheap parts of this (defaults, bubbles, age bands, quick mute/block, simple reports) are within reach of a free-tier game.

### Cited Findings
Harassment and grooming
- ADL "Hate is No Game" 2023: 1,971 US gamers aged 10-45 (n=2,006 with oversample), fielded 4-17 Aug 2023 with Newzoo. 76% of adults experienced harassment (down from 86% in 2022); about three-quarters of 10-17s (up from 67%); identity-based harassment of 10-17s rose to 37% from 29%. [strong, large representative survey] — [ADL 2023 report](https://www.adl.org/resources/report/hate-no-game-hate-and-harassment-online-games-2023); [ADL press release](https://www.adl.org/resources/press-release/three-quarters-young-people-experienced-harassment-online-gaming-2023-new)
- ADL 2023: women (48%) and Black adult gamers (50%) faced most identity-based harassment; 15% of adults and 9% of young people were exposed to white supremacist ideology. — [ADL 2023 report](https://www.adl.org/resources/report/hate-no-game-hate-and-harassment-online-games-2023)
- ADL 2023: "voice chat is still the main place where hate and harassment occur in online games" (no numeric voice vs text split in the report text). — [ADL 2023 report](https://www.adl.org/resources/report/hate-no-game-hate-and-harassment-online-games-2023)
- ADL 2023: only about one-third of players report harassment they experience or witness, unchanged since 2020; players called reporting tedious and opaque and rarely learned the outcome. 20% spend less money because of harassment. — [ADL 2023 report](https://www.adl.org/resources/report/hate-no-game-hate-and-harassment-online-games-2023); [ADL press release](https://www.adl.org/resources/press-release/three-quarters-young-people-experienced-harassment-online-gaming-2023-new)
- ADL recommendations to companies: better reporting and blocking tools, stronger voice chat moderation, transparency reports. — [ADL 2023 report](https://www.adl.org/resources/report/hate-no-game-hate-and-harassment-online-games-2023)
- Thorn 2024 Youth Perspectives: 30% of 9-12-year-olds reported an online sexual interaction with someone they believed to be an adult, up 9 points since 2020; perpetrators target young boys across gaming, social and messaging platforms. Thorn's 2025 release frames a related figure as 24% of those who had an interaction; the two numbers use different denominators. [strong source, US survey; no gaming-specific split found] — [Thorn blog 2024](https://www.thorn.org/blog/2024-youth-perspectives/); [Thorn press release](https://www.thorn.org/press-releases/report-1-in-3-boys-age-9-12-reported-online-sexual-interactions-in-2024/)
- Thorn 2022 Online Grooming report (youth survey on grooming experiences) is the primary source for grooming patterns; not read in full here. — [Thorn 2022 Online Grooming Report](https://info.thorn.org/hubfs/Research/2022_Online_Grooming_Report.pdf)

Industry practice
- Roblox (Nov 2025): age check by facial age estimation (vendor Persona, images deleted after) or ID (13+) required to unlock chat; voluntary from 19 Nov 2025, enforced in Australia, New Zealand and the Netherlands from early Dec 2025, worldwide from early Jan 2026. Users are placed in six bands (under 9, 9-12, 13-15, 16-17, 18-20, 21+) and can chat only with similar bands unless "Trusted Connections". Chat off by default under 9 without parental consent; chat outside experiences restricted under 13; strict text filtering for under 13; AI monitoring of voice and text. — [Roblox newsroom, Nov 2025](https://about.roblox.com/newsroom/2025/11/roblox-requires-age-checks-limits-minor-and-adult-chat); [Roblox, Sep 2025](https://about.roblox.com/newsroom/2025/09/roblox-to-expand-age-estimation-to-all-users)
- Roblox's earlier defaults prevented under-13s from private chat and voice chat (voice was 13+, self-declared). — [PC Gamer](https://www.pcgamer.com/gaming-industry/roblox-to-make-facial-age-checks-mandatory-to-access-any-chat-features-and-will-put-common-sense-limits-on-the-age-ranges-users-can-chat-within)
- Rec Room: under-13 "Junior" accounts have voice and text chat disabled and auto-generated usernames; described as COPPA compliant and kidSAFE certified. A personal space bubble is on at medium size by default; players who enter it become invisible to you. (A secondary source says Junior accounts only restrict who kids speak with; the official guide is more reliable.) — [Rec Room parents guide](https://recroom.com/parents-guide); [Rec Room Comfort and Safety](https://www.recroom.com/comfortandsafety)
- Meta Horizon: personal boundary on by default for people you don't know, for users 13+. — [Meta help](https://www.meta.com/help/quest/195981279862866/)
- VRChat: Personal Space feature keeps others from getting too close; parent guide urges its use. Avatars can look youthful regardless of the user's age (an age-masking risk). — [VRChat safety for parents](https://help.vrchat.com/hc/en-us/articles/33301610887443-Safety-Resources-For-Parents); [Qustodio guide](https://www.qustodio.com/en/blog/is-vrchat-safe/)
- Fair Play Alliance + ADL "Disruption and Harms in Online Gaming Framework" (Dec 2020): catalogue of disruptive conduct; companion guides map a game's "touchpoints" (lobby, matchmaking, text/voice chat, DMs) and how to build penalty and reporting systems. — [FPA framework](https://thrivingingames.org/framework); [FPA PDF](https://thrivingingames.org/wp-content/uploads/2020/12/FPA-Framework.pdf); [ADL page](https://www.adl.org/resources/report/disruption-and-harms-online-gaming-framework)

### Inferences
- In Sanuk Lands, proximity voice + name tags + an always-visible "looking for a buddy" lantern + local-only saves means: (1) anyone can approach anyone; (2) a blocked or banned person can return with a fresh save; (3) there is no record to act on a report. The highest-value cheap fixes are defaults and friction, not AI moderation.
- Peer-to-peer WebRTC normally exchanges network candidates between peers, which can reveal a player's IP address (and rough location) to strangers. Forcing relay-only (TURN) transport would hide it; whether a free TURN allowance is enough must be checked (technical inference, not verified in this session).
- Cheap patterns that fit free tiers: voice off by default and opt-in per conversation (consent to talk to *this* person, e.g. both must high five before voice opens); a personal space bubble; one-tap "leave + mute all" panic button; a report button that sends the last few text lines/context and player ids to the Worker and a Durable Object counter (auto-hide players with N reports from distinct reporters); preset phrase chat for unverified or young players; per-device ban list held server-side; name filter for name tags.
- Proactive voice moderation (recording and AI analysis) is expensive and creates its own privacy and COPPA issues (voice recordings are personal data); avoid it unless adults-only.

### Gaps
- No public data found on harassment rates specifically in proximity voice vs party voice, or in language-learning communities.
- Fortnite (Epic) and Minecraft (Microsoft) voice defaults for minors were not retrieved in this session (known from background that Epic uses cabined accounts for under-13s, but unverified here).
- Effectiveness data (e.g., reduction in reports after adding personal space bubbles) was not found; industry adoption is the main evidence, which is weak evidence of effect.

## Legal and policy requirements (COPPA, UK Children's Code, EU DSA, Thailand PDPA, ratings)

### Takeaway
Letting under-13s use voice with strangers triggers the heaviest obligations everywhere (US COPPA verifiable parental consent; UK/EU high-privacy defaults; Thailand parental consent under 10 and possibly up to 20). Teens 13-17 are legal in most places but the UK Code and EU DSA guidelines expect high-privacy defaults, no nudges, easy block/mute and reporting. Adults-only is legally simplest. A lawyer is needed for any choice that includes minors.

### Cited Findings
US: COPPA
- Amended COPPA Rule published 22 Apr 2025, effective 23 Jun 2025; general compliance date 22 Apr 2026 (now passed). — [Federal Register 2025-05904](https://www.federalregister.gov/documents/2025/04/22/2025-05904/childrens-online-privacy-protection-rule)
- Audio exception: an operator may collect a child's voice recording without verifiable parental consent only if no other personal information is collected, the audio is used only to answer the child's specific request, and it is deleted immediately after; notice must say how audio is used and deleted. Live voice chat with other users is not this exception (inference: voice relayed to strangers is disclosure of personal information). — [Hunton summary](https://www.hunton.com/privacy-and-cybersecurity-law-blog/ftc-publishes-final-coppa-rule-amendments); [Latham & Watkins](https://www.lw.com/en/insights/2025/05/ftc-publishes-updates-to-coppa-rule)
- COPPA applies to services directed to under-13s or with actual knowledge of under-13 users (well-established; see FTC rule text). — [Federal Register 2025-05904](https://www.govinfo.gov/content/pkg/FR-2025-04-22/html/2025-05904.htm)

UK: Age Appropriate Design Code (Children's Code), applies to under-18s
- Settings must be "high privacy" by default. — [ICO standard 7, default settings](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/7-default-settings/)
- Geolocation off by default unless a compelling reason; no nudge techniques that lead children to give unnecessary data or weaken privacy (standards 10 and 13). — [ICO Code PDF v2.1](https://ico.org.uk/media/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services-2-1.pdf)
- The Code is statutory guidance explaining how UK GDPR applies, not a new law; ICO's 2024 review found some platforms still nudge children to turn location on. — [ICO Children's Code strategy update Aug 2024](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/children-s-code-strategy-progress-update/); [Osborne Clarke](https://marketinglaw.osborneclarke.com/advertising-regulation/somebody-please-think-children-ico-launches-consultation-period-age-appropriate-design-code/)

EU: Digital Services Act Art. 28 guidelines (14 Jul 2025)
- Not binding but the Commission's compliance benchmark; "accessible to minors" read broadly and a provider cannot escape Art. 28 just by writing an age limit in its terms. — [Freshfields](https://www.freshfields.com/en/our-thinking/blogs/technology-quotient/dsa-decoded-6-the-european-commission-finalises-guidelines-on-the-protection-of-102kv4s); [A&L Goodbody PDF](https://www.algoodbody.com/files/uploads/news_insights_pub/Protection_of_minors_on_online_platforms_DSA_Guidelines.pdf)
- Recommended measures: private-by-default accounts; streaks, read receipts, autoplay and push notifications off by default; no adding children to groups without consent; children can block and mute any user; better reporting with prompt feedback; remove engagement-driven persuasive design; avoid exploiting commercial naivety (virtual currencies, loot boxes). Age verification for adult content and national minimum ages; age estimation where terms set a minimum age below 18 because of identified risks. — [European Commission](https://digital-strategy.ec.europa.eu/en/library/commission-publishes-guidelines-protection-minors); [Official Journal C/2025/5519](https://eur-lex.europa.eu/eli/C/2025/5519/oj)
- GDPR Art. 8 digital consent age is 13-16 depending on member state (background, not re-verified here; see Gaps).

Thailand: PDPA (B.E. 2562 / 2019) and gaming law
- Section 20: for a minor (under 20 unless married) consent must also come from the parent/guardian unless the act is one the minor may do alone under the Civil and Commercial Code; for under-10s parental consent is mandatory. Sources differ in framing for ages 10-19. — [PDPA Section 20 English text](https://pdpathailand.com/pdpa/content_eng/article20_eng.php); [Baker McKenzie](https://resourcehub.bakermckenzie.com/en/resources/global-data-and-cyber-handbook/asia-pacific/thailand/topics/legal-bases-for-processing-of-personal-data); [Tilleke & Gibbins on PDPC consent guidelines](https://www.tilleke.com/insights/thailand-issues-guidelines-on-pdpa-consent-and-notification-requirements)
- PDPC consent guidelines expect controllers to use age-verification measures to decide how consent is obtained. [secondary summary] — [Tilleke & Gibbins](https://www.tilleke.com/insights/thailand-issues-guidelines-on-pdpa-consent-and-notification-requirements)
- Draft Film and Game Act (Ministry of Digital Economy and Society) would add age ratings, parental controls and age verification for mature games; enactment expected end-2025 but not confirmed. A Dec 2025 Thai ruling held loot boxes are not gambling. — [Tilleke & Gibbins](https://www.tilleke.com/insights/thailand-advances-draft-act-to-promote-online-gaming-industry); [Law.asia](https://law.asia/?p=636854)

### Inferences
- Under-13s + stranger voice = COPPA verifiable parental consent, which needs accounts, a parent contact flow and data deletion; incompatible with a no-login, free-tier design. Exclude under-13s from voice at minimum, and practically from the game.
- Thailand's minor = under 20. Voice is personal data; under a strict reading, Thai 10-19-year-olds may need parental consent for processing that is not "relayed only". Voice in P2P WebRTC is not stored by the server, which may reduce PDPA exposure, but the server does process ids, names and positions. Lawyer needed.
- The EU guidelines say an age line in terms is not enough; if minors realistically use the game, the protective measures apply. "18+" written in the terms with no checks would not shield a game that is clearly attractive to Thai school students.
- Small-provider relief: the DSA exempts micro and small enterprises from some obligations (Art. 19), which may cover Art. 28 (not verified; lawyer needed).

### Gaps
- Full text of the DSA guidelines' sections on contact settings, voice and geolocation was not read.
- Current status of Thailand's Film and Game Act not confirmed.
- App store age ratings (IARC questionnaire, Apple/Google requirements for user-generated voice) not researched; if shipped as a PWA only, store rules do not apply, but IARC would apply to any store listing.
- GDPR Art. 8 age per country and UK Online Safety Act duties (Ofcom children's codes, user-to-user service duties, which apply even to small services) not verified in this session; a UK lawyer should check OSA risk assessment duties for a user-to-user voice service.

## Language exchange platform safety problems (dating and harassment) and countermeasures

### Takeaway
On HelloTalk and Tandem the known problem is romantic/sexual approaches toward women disguised as language exchange; evidence is only anecdotal (user reports, reviews, journalism) with no prevalence study. Platforms respond with "not a dating app" rules, block/report, and (Tandem) identity checks and moderation.

### Cited Findings
- 2018 journalism: sexual harassment issues "threaten to derail" HelloTalk's mission. [weak, journalism] — [The World of Chinese](https://theworldofchinese.com/2018/06/learning-difficulties)
- Reviews describe inappropriate messages to women, uncomfortable comments on posts, and pressure to meet off-app. [weak] — [FluentU review](https://www.fluentu.com/blog/hellotalk-review/)
- HelloTalk policy: not a dating app; prohibits unwanted sexual advances regardless of intent; block stops DMs, report sends to safety team. — [HelloTalk, is it a dating app](https://www.hellotalk.com/en/blog/is-hellotalk-a-dating-app-language-exchange-boundaries); [HelloTalk, block and report](https://www.hellotalk.com/en/blog/unwanted-contact-hellotalk-block-report)
- Tandem claims real-identity requirements, anti-harassment/anti-dating rules, safety education and active moderation (vendor claim); Trustpilot reviews allege racism and sexual harassment in Tandem group sessions with no enforcement (unverified). — [Tandem blog](https://tandem.net/blog/safe-language-learning-apps); [Trustpilot](https://ca.trustpilot.com/review/tandem.net)

### Inferences
- Sanuk Lands' buddy lantern ("I'm looking for a partner") plus name tags could be read as a dating signal. Mitigations: frame pairing as activity-first (Buddy Trial tasks, scripted dialogues), no free-text profiles or photos, no off-platform contact exchange (filter phone numbers, LINE IDs, social handles in text), end pairs when the trial ends unless both re-high-five, and a "This isn't a dating app" rule in onboarding in both languages.
- Gender imbalance risk: if foreign Thai-learners are mostly older men and Thai English-learners include many young women and teens, the dating/grooming risk is structural. Track who pairs with whom by age band (if collected) and report rates by gender.

### Gaps
- No peer-reviewed prevalence data on harassment in language exchange apps.

## Wellbeing: compulsive play and dark patterns for teens

### Takeaway
Regulators now name the engagement features to avoid for minors: streaks, push notifications, autoplay, read receipts, nudges to share data, and virtual currency or loot-box tricks. A free game with no monetisation has an easy path to compliance by not building these.

### Cited Findings
- EU DSA guidelines: turn off by default communication streaks, read receipts, autoplay and push notifications; remove persuasive design aimed mainly at engagement; avoid manipulative practices and certain virtual currencies/loot boxes. — [European Commission](https://digital-strategy.ec.europa.eu/en/library/commission-publishes-guidelines-protection-minors)
- UK Children's Code standard 13: no nudge techniques that push children to give data or weaken privacy. — [ICO Code PDF](https://ico.org.uk/media/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services-2-1.pdf)
- Yee's escapism component (playing to avoid real-life problems) is one of the immersion motives. — [Yee 2006](https://eclass.uniwa.gr/modules/document/file.php/EEE195/2023-2024/Online%20gaming%20addiction/yee%202006.pdf)

### Inferences
- If Sanuk Lands uses daily streaks, make them forgiving (freeze days, no loss messages) and do not use social obligation streaks ("your buddy is waiting"), which the DSA guidance flags.
- The in-game shop should use earned coins only, with no paid currency or random rewards.
- Suggest session ends ("Good practice! Come back tomorrow") rather than infinite loops.

### Gaps
- No primary study retrieved on gaming disorder prevalence or on streak harms in language apps specifically.

## Implications for Sanuk Lands (keep / change / remove) and recommended audience

Recommended audience decision: **16+ (or 18+) at launch for voice; 13-15 allowed only in a "no stranger voice" mode; under-13 not allowed.**

| Option | Pros | Cons |
|---|---|---|
| Adults only (18+) | Legally simplest (no COPPA, lighter UK/EU child duties); no adult-teen grooming path; fits older Thai-learners | Loses the biggest Thai English-learner group (students); a self-declared gate is weak, and EU guidelines say terms alone don't take you out of scope if minors use it |
| 13+ | Reaches Thai high-school and university students; matches Roblox/Discord norm | UK Code + DSA defaults apply; adult-teen voice contact is the main grooming risk; Thailand treats under-20s as minors (PDPA consent); needs age bands and teen-safe defaults |
| All ages | Largest reach, schools could use it | COPPA verifiable parental consent for under-13s (needs accounts, parent flow); not workable with no-login local saves on free tiers |

The middle path (age question at first launch, neutral design; 18+ get open proximity voice; 13-17 get same-band voice only or preset phrases and teacher-led Study Center voice; under-13 blocked) follows Roblox's age-band model at near-zero cost, though self-declared age is weak.

1. **Change: add a neutral age question and age bands on first launch** (date of birth or band picker, no hint of the "right" answer, stored with the save and sent to the server as a band only). Use bands like Roblox's (13-15, 16-17, 18+) and only let similar bands hear each other. Evidence: Roblox Nov 2025; DSA age-assurance guidance; PDPC expects age checks. Signal: share of players per band; share who change band after a block.
2. **Keep, and tighten: voice opt-in.** Keep voice off by default. Also require mutual consent per person: voice opens only after both high five. Under-18 voice with strangers off by default. Evidence: UK Code standard 7; ADL says voice is the main harassment channel. Signal: % of sessions with voice; reports per 1,000 voice minutes.
3. **Change: add a personal space bubble** (others who come within N tiles fade and go silent, on by default). Evidence: Rec Room and Meta Horizon defaults. Cheap, client-side. Signal: bubble-triggered fades per session.
4. **Change: add a report flow with server memory.** Block is local and the other person returns with a new save. Add "Report" next to Block: send reporter id, target id, reason, last text lines, timestamp to the Worker; a Durable Object counts distinct reporters per device id and auto-hides or voice-mutes a target above a threshold, with a short plain-language "thanks, we did X" note (ADL: players stop reporting when it feels opaque). Signal: reports per 1,000 sessions; time to action; repeat offenders.
5. **Change: relay voice to hide IP addresses** (WebRTC TURN relay-only if a free TURN allowance covers expected minutes; otherwise disclose the IP exposure and keep voice adults-only). Lawyer and cost check needed.
6. **Change: preset phrases and scripted Buddy Trial lines as the first step**, voice as the second. Good for Thai learners who fear losing face and for teens' sensitivity to evaluation. Evidence: Thai EFL anxiety studies; Somerville 2013. Signal: % of new players who complete a first Buddy Trial; % who later turn voice on.
7. **Change: "not a dating app" rules and contact filters.** Show rules in both languages at onboarding; filter phone numbers, LINE IDs and social handles in text and names; no free-text bios or photos. Evidence: HelloTalk/Tandem problems. Signal: filter hits per 1,000 messages; reports tagged "romantic/sexual".
8. **Keep: Study Center with real teachers, but treat teachers as trusted adults.** Teacher accounts need a server-side role (invite code), teacher-led voice can be the main voice path for 13-17s, and teachers should not be able to private-voice a single minor. Signal: classes held; reports involving teacher accounts (target zero).
9. **Keep: co-op Buddy Trials, with a solo route too.** Hexad research shows only small effects by type; Socializers/Philanthropists benefit, others need a solo path. Signal: completion rate of solo vs buddy route; 7-day return by route.
10. **Remove or never add: engagement dark patterns.** No paid currency, loot boxes, push notifications, or streaks that punish missing a day; no "your buddy is waiting" guilt. Evidence: DSA Art. 28 guidelines, UK Code standard 13. Signal: median session length and late-night (local 23:00-05:00) play share for under-18s.
11. **Change: one-tap safety exit.** A visible button that mutes everyone, leaves the area and teleports home (Esc or long-press). Useful for both ages. Signal: uses per 1,000 sessions, followed by a report or not.
12. **Change: write a short privacy notice and safety page in Thai and English**, naming what is collected (name, position, voice relayed live, not recorded), how long, and how to delete; get legal review (Thai PDPA lawyer; US/UK/EU privacy counsel, including UK Online Safety Act duties for user-to-user services) before allowing under-18s.

Measurable signals to track overall: reports per 1,000 voice minutes by age band and gender; % of players who report vs block (ADL baseline ~1/3 report); block rate in first 5 minutes of a pair; 7-day and 30-day return by language group and band; voice opt-in rate by group; time to first buddy pairing per group (imbalance); share of pairs that are adult+minor (target zero after banding).

# Fun from Japan

What Japanese game makers say makes a game fun, and what that means for Delivery Artist.

**How to read this.** I read the makers in Japanese, and I read our design files and code as they stood at 0.208v. I did not play the game, and no real person has yet. So this is a check on paper against other people's standards. Where I sound sure, I'm sure of what they said, not of how our game feels.

**Scores** are out of 5, always in this order: fun, fit, cost, risk. High fun and fit are good. Low cost and low risk are good. Risk means risk to finishing v1.

"Point 7" means key point 7 in part 2. "S3" means source 3 in part 5. Nearly everything is in my own words. Japanese words are short labels, explained where they appear.

---

## 1. The picks

### Do this before anything else: watch three people

This isn't an idea, so I haven't counted it. Give three people the game and say nothing. Watch their first ten minutes. Write down how long until they first ride, how long until the first shop opens, whether they read a letter, and whether they press G.

Endo showed a room of working makers that what they think is fun and what is fun don't match (S13). Masuda says nearly everything he finds funny is funny only to him (S21). Iwata says people get busy before they've found the bottleneck, the one narrow place that decides how well everything works (S30). Any pick below could change after this.

### v1: ten picks

v1 is the whole game with no bugs, so these mostly make what's there more fun. None of them is a new system.

**1. The little hop**
- **You'd feel:** a small lift in your stomach. You start aiming for humps.
- **It changes:** Biscuit leaves the ground for under half a second off crests, bridge humps and the ends of jetties. There's a shadow, a puff of dust and a soft landing. A big landing costs fragile parcels a little care. Only the drawing goes up, so nothing can be jumped over and road blocks stay safe. BRIEF promises small jumps, and I couldn't find any in the code. Put one low hump right outside the post office, so the first ride has one within ten seconds.
- **Size:** small. **Scores:** 5, 5, 1, 1.
- **From:** points 2 and 21. Sakurai's episode 「浮遊感は落ちてこそ生まれる」 (the feeling of floating comes from being able to fall) (S16).

**2. A slide that pays**
- **You'd feel:** good at riding by minute five, with nothing on screen telling you so.
- **It changes:** a hard turn at speed lets the back end slide, with dust and a rising tyre note. Come out of it straight and you get about a second of extra pace. No meter and no score. It works from steering alone, so phones get it too. Bulky parcels can't slide. Today's drift is only Biscuit being slow to change direction, and there's no reward for doing it well.
- **Size:** medium, mostly tuning. **Scores:** 5, 5, 2, 2.
- **From:** points 1, 2 and 6. Sakurai says a slide is fun because losing control and getting away with it arrive together. Real cars are faster without sliding, and he thinks a game is wise to reward it anyway (S1).

**3. The story in the handlebars**
- **You'd feel:** the second twist in your hands. "It was me all along."
- **It changes:** three small things. First, "You ride like somebody" fires only when somebody actually sees you slide or hop close by, so they're talking about what you just did. Second, Biscuit really does pull left, by a hair, from the first second. Today it's a joke with nothing behind it. After Hinata admits she bent it, you know why. Third, her "Do it again" fires after a real slide. Turn the pull off on Auto, and keep it tiny. If it annoys a tester, drop it.
- **Size:** small. **Scores:** 5, 5, 1, 2.
- **From:** points 9 and 18. Masuda says a game's story is fun because the player's own experience is added to it (S21). Sakurai's 「ほめてやれ！」 (praise them!) says a reward and praise aren't the same thing (S16).

**4. Genzo's g**
- **You'd feel:** "Wait. I've seen that g." The ones who spot it early feel clever. The others go back through the letters they kept.
- **It changes:** each letter is drawn by code in the sender's own hand: slant, wobble, spacing. Every forged letter has the same odd g with a long tail. Then the note saying the handwriting looks like Genzo's can go, and "Your g's give you away" pays off something you could have seen yourself. The sack already has a simple version of this: colour and slant, done in `ui.css`. Also add one key that reads what you're carrying. Today you open the bag and press Read, so someone on Auto could miss the whole twist.
- **Size:** medium. It touches the letter card only. **Scores:** 5, 5, 3, 1.
- **From:** points 17, 18 and 19. Itoi wanted to take a game's stock villager and make each one a particular person (S18). This does that to a letter.

**5. Give the deliveries some pull**
- **You'd feel:** each full bag is a small, pleasant puzzle. Which first?
- **It changes:** 44 of the 70 deliveries are plain letters, and a plain letter asks nothing of the road. Real Japanese post has kinds of letter, so use them. Plain has no clock at all. 速達 (sokutatsu, express) has a red stripe, and only these carry a swift stamp. 書留 (kakitome, registered) has to be handed over slowly, with the thump of a personal seal. Then change the order of a few jobs, so that four to six times your bag holds something hot and something cold going opposite ways. It's flags and job order, then a re-run of the robot.
- **Size:** small to medium. **Scores:** 4, 5, 2, 2.
- **From:** points 6, 7 and 15. Masuda's 前向きに悩む (worrying over good choices) (S20). Sakurai's 「単調な坂は山登りにならない」 (an even slope isn't mountain climbing) (S16).

**6. The first crossing**
- **You'd feel:** you did this, and everyone saw.
- **It changes:** 渡り初め (watarizome) is a real Japanese custom, a small ceremony for the first crossing of a new bridge. Each time a road block clears, a ribbon goes across, with a few people you've helped standing by. The post goes first. You ride through without stopping, the ribbon goes, and they clap. It's one model and one crowd entry per bridge, nine times over.
- **Size:** small to medium. **Scores:** 5, 5, 2, 1.
- **From:** point 8. The Animal Crossing team added a ceremony when a bridge was finished. It changed no rules, only how it felt (S5). Endo told a room of makers that a winner has to be celebrated (S13).

**7. Eight real shortcuts the trail won't show you**
- **You'd feel:** you know this island. You're a local now.
- **It changes:** a plank over a stream, a gap in a hedge, a farm track, a beach under a cliff, a back lane behind Lantern Row. The trail stays on the road, and you find these with your eyes. BRIEF promises shortcuts, and I couldn't find any in the plan. Off-road riding exists, but nothing tempts you to do it. Run the "fill the map" test again, so that no shortcut gets round a blocked bridge.
- **Size:** medium. **Scores:** 5, 5, 3, 2.
- **From:** points 12 and 14. Kojima says the route is the real freedom of an open world (S11).

**8. Everything answers**
- **You'd feel:** the world is alive under your wheels.
- **It changes:** go through everything you can touch and give it an answer. Start with the moment you'll repeat 70 times: the hand-over. The letter arcs from the basket into their hand, and each delivery on one trip rings a note higher, so a long trip plays a small tune. Then the surfaces: planks clatter on bridges, joints go ka-tan, leaves crunch, wet roads hiss, snow creaks. Then the honk: people wave, ducks scatter, a stone fox does nothing, and that's a joke too. Wind chimes ring as you pass. Crows lift off the scarecrow. Bump a vending machine and a can drops. Stop when the time runs out. This fits inside the music and sound step.
- **Size:** small each, medium in all. **Scores:** 5, 5, 2, 1.
- **From:** points 1 and 3. Sakurai's 「ノーリアクションを排除せよ」 (get rid of no-reaction) (S16). Nintendo painted its ground for sound as well as for looks (S9). Wada says small good feelings can carry a whole game (S24).

**9. Coins that mean something**
- **You'd feel:** saving has a point, and you see the result on the last ride.
- **It changes:** the robot bought everything and still had 870 coins left. Reprice the shed, then add three things to spend on. Sana's fortune stall takes a coin for a slip, as the game already jokes. It's nearly always "great misfortune". Very rarely it's a great blessing, and Kichi has to sit down. Nao's ice and Goro's noodles cost a coin and buy a good line. And Akari sells named lanterns. 奉納提灯 (hōnō chōchin) is a real custom, where people pay for a festival lantern with their name on it. Yours hang along the road home.
- **Size:** small. **Scores:** 4, 5, 2, 1.
- **From:** point 10. Sakurai's 「ごほうび要素はまっ先に」 (think of rewards first): numbers that pile up are only half a thing, and spending is the other half (S16).

**10. Hold the music back on the way home**
- **You'd feel:** goosebumps.
- **It changes:** this improves music that's already planned. The ride home starts with no music: engine, wind, Hinata's opinions. The first note comes at the one crest where the lanterns first show ahead. Also build all the island's music on Biscuit's rhythm, and judge it while riding, not while looking at the view.
- **Size:** small. **Scores:** 5, 5, 1, 1.
- **From:** points 4 and 13. Kojima tells of a long walk alone, then a town opening out below just as the song starts, and says some people cry when they first play it themselves (S22). Mario's first overworld tune suited the blue sky, and was thrown out because it fought the rhythm of running (S7).

### Improving what's already planned

These aren't new ideas.
- **Music and sound:** see picks 8 and 10. Kanno picks the tune first and builds the action to it (S10).
- **Helmet stickers:** don't show a count while you're riding. Let people react if you photograph them, and have Kenta pose.
- **The house (v2):** the shelf of gifts is the best part, so keep it. The Animal Crossing team moved from showing off a home to showing off a whole village, and that's where this could go in time (S5).
- **More mopeds (v2):** don't make them better, make them lumpy. A fast one that carries nothing, a slow one that carries anything. Sakurai's 「長所を伸ばし､短所も伸ばす」 (grow the strengths, and the weaknesses too) warns that sanding things down makes them all the same (S16).

### v2: ten picks

**1. Your tracks become roads.** You'd feel: that's my road. Grass you cross often wears to dirt, then to a track that's quicker, and in time people walk on it. It counts wheel passes on a grid and colours the ground to match. Large. Scores: 5, 5, 4, 3. From point 14: Kojima's game about leaving a road behind you, where the road grows from footprints (S22). The ground changing with use comes from the Animal Crossing team (S5).

**2. Write first.** You'd feel: you've become Genzo. After the ending his desk is yours. Pick words from a small tray to write the first letter between two proud people, then deliver it and see what comes back. Ten or so pairs, with no wrong answer, only funny ones. Large. Scores: 5, 5, 4, 3. From points 7 and 18: Masuda's good choices (S20), and a story made by doing it yourself (S23).

**3. People keep hours.** You'd feel: they have lives without you. Shops shut at night, Goro's stall opens only after dark, and reconciled friends walk over to each other at dusk. If nobody's in, you leave a 不在票 (fuzaihyō, a sorry-we-missed-you slip) and get a funny note back. Nothing fails. Large. Scores: 5, 5, 5, 4. From point 16: Ayabe's accidents between people living their own lives (S3).

**4. A real letter to a real friend.** You'd feel: warm, and a bit silly. Write a short note in the game and it makes a link. Your friend opens it and finds a letter from you in their post box. No accounts and no server, because the words live in the link. It earns nothing. Medium. Scores: 4, 5, 3, 2. From points 9 and 17: Kojima's likes that pay nothing, on purpose (S11). And our whole story is that people stopped writing.

**5. Hinata's chalkboard.** You'd feel: you'd like to beat her, and she cuts corners through a farmer's field. The shed has her old times for eight runs, and a faint line shows the way she went. Nothing fails and there's no timer unless you start one. Medium. Scores: 4, 5, 3, 2. From points 6 and 18: Kanno's two right ways to ride (S10), and the player's part in the story (S21).

**6. The book gets real.** You'd feel: that you want one more page. Torii pages become 御朱印 (goshuin, the brushed stamps shrines give visitors), with the date you rode through. Each post box gets a 風景印 (fūkei-in, the real picture postmarks of Japanese post offices). All drawn by code. Medium. Scores: 4, 5, 3, 1. From point 15, and Sakurai's point that a real thing brings a lot of meaning with it (S1, S16).

**7. One-day things.** You'd feel: lucky to be there. Seven small events, one on each day of the week. Wishes on bamboo in Old Town, a market day. People do small things that matter to no one. Medium. Scores: 4, 5, 3, 2. From point 17: the animals who face the lucky direction, for one day only (S5).

**8. Secrets nobody mentions.** You'd feel: you have to tell someone. A dozen things the game never brings up. Leave a coin at the stone fox on a wet night, and the next morning Kichi has a good day. Medium. Scores: 4, 5, 3, 1. From point 17: the blue rose (S5).

**9. The round that never ends.** You'd feel: this is simply where you live now. After the ending, new letters are built from templates, with gossip that follows from what you did. Large. Scores: 4, 5, 4, 2. From points 11 and 16. Kojima keeps the delivery jobs going after the story ends (S11).

**10. Parcels with character.** You'd feel: careful, and amused. Goldfish in a bag that slosh when you lean. A stack of lunch boxes where the top one slides. A wedding cake that takes every slot. Each is a real thing with its own handling. Medium. Scores: 4, 5, 3, 2. From point 6, and Sakurai's lumpy things (S16).

### v3 and later: ten picks

**1. Two on a moped.** You'd feel: a shared giggle. One steers, the other reads the letters out and rings the bell. Large. Scores: 5, 5, 4, 3. Point 9: in Endo's workshop the people watching had as much fun as the player (S13).

**2. Forty years ago.** You'd feel: the old joke finally pays off. A short playable chapter as young Hinata, and you get to bend the moped. Large. Scores: 5, 5, 5, 3. Point 18: the player's part in the story (S21).

**3. The real calendar.** You'd feel: the island keeps your time. The festival and small events follow the real date. Medium. Scores: 3, 4, 3, 2. Point 16: Animal Crossing's shared time (S5).

**4. Radio in the basket.** You'd feel: the island is gossiping about you. A local station of code-made tunes and scrolling news about what you did today. Large. Scores: 4, 5, 4, 2. Point 3: one sound can make a world beyond the screen (S1).

**5. Another island.** You'd feel: the job has grown. A new map, a new post office, and Biscuit on the ferry. Large. Scores: 4, 5, 5, 3. Point 15: real rulers for a new map (S9).

**6. Tides and the ferry.** You'd feel: you know the sea as well as the roads. A tide table, a beach you can ride only at low tide (promised in BRIEF), and Biscuit riding aboard with Captain Nagi. Large. Scores: 4, 5, 4, 3. Points 13 and 14: slow reveals (S9) and free routes (S11).

**7. A small local train.** You'd feel: this could only be Japan. A line with a crossing bell, a tiny station, and a mail bag handed to the guard. Large. Scores: 4, 5, 5, 4. Point 15: real things filmed from the road (S29).

**8. Show off your island.** You'd feel: proud. Share a picture and a link to your house and your helmet. Large. Scores: 3, 4, 4, 2. Point 17: the shift to showing off a village (S5).

**9. Make your own round.** You'd feel: like a maker. People write letters and routes for others. Very large. Scores: 4, 4, 5, 4. Point 17: Miyamoto was stung that he hadn't built a system people would understand and play so deeply (S15).

**10. Come back later.** You'd feel: missed. The game notices real time away. Leave for a month and Kenta has grown, with a letter waiting about it. Small. Scores: 3, 5, 2, 1. Point 23: Itoi's game played a little and left alone (S14).

---

## 2. The key points

Where several makers say the same thing, I've named them. The disagreements are at the end.

**Who's who.** Sakurai made Kirby and Smash Bros. Ayabe made Boku no Natsuyasumi, a country summer holiday game. Kojima made Death Stranding. Kanno worked on the first Crazy Taxi. Fujibayashi and Yonezu made Zelda: Breath of the Wild, shortened to BotW here. Miyamoto and Tezuka made Super Mario, and Kondo wrote its music. Eguchi, Nogami and Kyogoku made Animal Crossing. Iwata ran Nintendo, and was a programmer first. Itoi wrote MOTHER. Horii makes Dragon Quest. Masuda made Ore no Shikabane wo Koete Yuke. Endo made Xevious. Wada made Story of Seasons. Ueda made ICO and The Last Guardian. Suzuki made Out Run.

### How it feels in the hands

**1. Moving has to be fun on its own, before rules or story.** Sakurai says control alone can be fun with no game at all, but it takes careful tuning (S1, S17). Miyamoto, Tezuka and Nakago began Super Mario with a block that moved, and a test of how a big character felt when it jumped (S7). Wada says a game can stand on small good feelings (S24).
*For us:* riding with an empty bag is the test of everything. BRIEF already says so.

**2. Speed only feels good if something can slow you or go wrong.** Sakurai: to make flying feel good, add falling, and in a fast game add ways to be slowed (S16). Cornering fast is risky by nature, and a game should reward the slide (S1).
*For us:* sand, snow, tight bends and little hops aren't flaws. They're what makes the road feel fast.

**3. Everything the player does should get an answer.** Sakurai would rather a spare button did something small than nothing (S16). One door sound makes a world beyond the screen (S1). Nintendo's footsteps change often, on ground painted for sound (S9).
*For us:* the honk, the bump, the surface under the wheels.

**4. Music has to fit the hands, not the view.** The first Mario tune was written to the blue sky and thrown out. The next was written after touching the game, and it stuck (Kondo and Miyamoto, S7). Kanno picks the tune first, because action games live on rhythm (S10).
*For us:* build the koto and flute on the putt-putt.

### Risk, reward and choice

**5. Playing is taking a risk to get a reward, and you set the size on purpose.** Sakurai's リスクとリターン (risk and return), his word for かけひき, give and take (S1, S17). He made Kirby low-risk on purpose, knowing it would thrill less. He also warns that this doesn't cover all of fun, and that more depth loses people.
*For us:* we are on the Kirby side. That's right, but other joys have to carry the game.

**6. Let players choose their own risk.** Sakurai: low risk for low return, high for high, set by the player (S1). Kanno: the neat rider and the one who crashes through are both right (S10).
*For us:* swift stamps stay optional. A slide stays optional. Nobody is told off.

**7. The best choices are between good things.** Masuda's 前向きに悩む, worrying over good choices. He compares it to a sushi belt, where you reach for one plate and see a better one coming. About 70% should be knowable and 30% not, so that a wrong pick still feels fair (S20, S21).
*For us:* hot noodles or cold fish first?

**8. Cozy doesn't mean no knots. Something has to be there to untie.** Sakurai: you can lose the enemies, but not the build-up and the release, and a friend in trouble counts (「はたして敵は必要なのか」, S16). Ayabe disagrees in spirit (see below).
*For us:* each road block is a knot. Clearing one should feel like a real release.

**9. Add, don't take away.** Kanno asked his team for 加点法, scoring by adding, and not 減点法, scoring by taking away (S10). Endo: blank squares disappoint, go-back squares sour the mood, so make everything a plus (S13). Kojima's likes have no dislike (S11). Sakurai: praise openly (S16). Four makers agree.
*For us:* our funny lines for damaged parcels are right. Be careful with a meter that only goes down.

**10. A reward is only half a thing. It needs somewhere to go.** Sakurai: think of rewards first, and pair every number with spending worth doing (S16). In work-like games he likes, the mix of work, earnings and getting better is what holds you (S16). Miyamoto chose the coin because anyone wants money (S7).
*For us:* 870 spare coins is a broken half.

**11. Keep the next thing in view.** Sakurai's 馬の前のにんじん, a carrot in front of the horse: always show what you have and what's next (S1). Nintendo's terrain was built so there's always a goal in sight (S9).
*For us:* the world itself should be the carrot, more than a number.

### The world

**12. Pull, don't push.** BotW's early guidance worked too well. Testers either walked the line or went the other way on purpose, and called it one long road. The fix was 引力 (pull), making places worth reaching, like insects to a light (Fujibayashi, S9). Kanno: too much freedom feels like none, so a map needs limits (S10). Sakurai: being led by the hand makes people go cold (S16).
*For us:* see the trails, in part 3.

**13. Hide things, then show them slowly.** Nintendo's hills are triangles, so you see the next thing bit by bit (Yonezu, S9). Kojima: climb a ridge and you want to see over it (S22).
*For us:* place the bends and hills so that the good views arrive.

**14. Fix the story, free the route.** Kojima: you must go from A to B to C, but over a mountain or across a river is up to you (S11). Miyamoto: leaving goals entirely to players left many of them unsure what to do (S15).
*For us:* exactly our shape, once there are shortcuts.

**15. Use the real world as your ruler.** Fujibayashi measured distance from a map of Kyoto, and density from real shops and post boxes (S9). Suzuki rented a car and filmed from it for Out Run (S29). Kanno wants a place to feel real, not to be a copy (S10). Miyamoto calls removing "something's off" the actual job, and likes staging that fits its size (S8). Ayabe keeps even his wild stories joined to the real world (S2).
*For us:* your rule against the snowman and the picnic is one these makers share.

**16. Let people live without the player.** Ayabe keeps a world where people get on with their lives, and accidents become drama: a big catch just as the fireworks start (S3, S4). In Animal Crossing the night has its own fish, so those who play late still have something (S6).
*For us:* our night is mostly a change of light.

**17. Hide deep details that nobody asked for.** The Animal Crossing team filled the world with hooks, and made each one deep (S5). Miyamoto kept a bug that gave two coins, because two felt better (S8). Endo: fun lives in odder places than your head goes (S13).
*For us:* we already do this in words. Do it in the world too.

### Story and words

**18. Story comes from what the player does.** Ayabe and Wada kept saying their game was the experience of a summer holiday, not a story about one (S23). Masuda: story in a game is fun because of the player's part in it (S21). Sakurai: story can get in the way, so let people skip and start the game first (S16). Kojima: games and storytelling don't really go together (S11). Ueda and the Animal Crossing team make world and story last (S26, S6).
*For us:* tie each twist to something done with your own hands.

**19. Short, funny, and every person is someone.** Horii: 「ふつうの町の人のセリフがいちばん難しい」, the lines of ordinary townsfolk are the hardest (S19). He keeps lines short and tells the story in speech only. Itoi wanted every stock villager to be somebody (S18). Ayabe: humour doesn't run out when you share it (S4).
*For us:* our voice is the strongest thing in the game.

**20. Everything needs a reason that sounds right.** Masuda: "more characters because it's more fun" baffles people, and the same thing with a reason feels natural (S21). The Animal Crossing mayor gave a reason for public works and opening hours in one go (S5). Miyamoto: a good idea solves several problems at once (S8).
*For us:* the road blocks already do this.

### Respecting the player

**21. Start at once, and put the best bit first.** Sakurai: learn while really playing, start the game before the story, and don't open slowly (「最初にクライマックスを」, S16). Iwata tells of students who enjoyed the first Mario with no explanation at all (S7).
*For us:* the game starts fast. The island starts quiet.

**22. Everyone reaches the end, without shame, and without being led.** Ayabe's second rule is that anyone can reach the ending (S2). Sakurai: any rescue beats being stuck, but too much hand-holding kills it (S16). Horii: if it feels easy to the maker, it's about right (S19).
*For us:* no failure is right. Auto is a rescue, so treat it as one.

**23. Playing time is a cost you owe back.** Sakurai: time spent should come from fun, not from size (「いただく時間を意識する」, S16). Itoi: the hardest thing now is being given people's time (S14). The Animal Crossing team closed the shops so that you'd stop (S6). Endo: shorter makes people want another go (S13).
*For us:* "longer is fine" is true only while every part earns it.

**24. Don't ask for 100%.** Nogami made more items than anyone could collect, and the team chose not to say how many, so each person stops at a different place and feels that's enough (S6).
*For us:* see the counters and the free-ride lock.

**25. Your own head lies, so watch someone else.** Endo, Masuda and Iwata, as above (S13, S21, S30). Kondo played before the music went in, for his honest first impression (S7). Miyamoto: stay an ordinary person, and spend time with people who aren't in games (S8).
*For us:* this is the next step.

### Where they agree most

Nearly everyone I read comes back to these: moving must feel good by itself (point 1), add instead of taking away (point 9), make people want to go somewhere instead of leading them (point 12), make the world believable (point 15), let the story come from what you do (point 18), start at once (point 21), respect people's time (point 23), and watch other people play (point 25). Sakurai, Ayabe, Kojima, Kanno, Iwata, Miyamoto and Endo don't make the same kind of game, which is why I trust these most.

### Where they disagree

- **Do you need stress?** Sakurai and Crazy Taxi's new director, 百渓曜, say you need the down to have the up (S16, S10). Ayabe wants no fights, and nothing that reminds you of real hardship (S2). My view: keep Ayabe's rule for failure and Sakurai's for knots. Road blocks are stress with no danger.
- **Do you need a clock?** An early, slow, realistic version of the new Crazy Taxi was no fun, and the team went back to time pressure and tearing through town (S10). Animal Crossing has no such thing (S6). My view: he's talking about his own game, but he's a warning. A cozy ride still needs speed you can feel.
- **Is getting from A to B any good?** Ueda went through a time of seeing little meaning in it, and cut it back (S26). Kojima and Nintendo made a game of it (S11, S9). My view: we've bet on the second, so the ride has to earn it. Ueda is what we risk if it doesn't.
- **System first, or feeling first?** Animal Crossing and Ueda begin with the rules, and make world and story last (S6, S26). Wada begins from a short idea, showing what's good about country life (S25). Itoi and Horii begin with words (S18, S19). My view: we've already started from words. So work on the hands next.
- **Show the goal, or hide it?** Sakurai always shows it (S1). Nogami won't say how many (S6). My view: show the story's goal, hide the collector's total.

---

## 3. Where the game follows them and where it breaks them

### What's already right

- **The start.** Half a second, three bubbles from Genzo, and you ride. Sakurai would approve. (Point 21)
- **Nobody can fail.** That's Ayabe's whole rule, with no enemies, and people react to damage with a joke. (Points 9, 22)
- **Road blocks with real reasons.** After your rewrite they pass Masuda's and Miyamoto's tests. (Points 15, 20)
- **The words.** Two lines a bubble, three bubbles a scene, and everyone is someone. I think the writing is the best thing in the game. (Point 19)
- **"You can read any letter."** This passes Masuda's test: say it in one line and a friend can imagine four or five funny situations. (S21)
- **The world changes where you can see it.** That's what the Animal Crossing team means by showing a result for what you did. (S5)
- **The loop is real work.** Sakurai's work-like games hold people through a real-world job, earnings and better tools. Ours has all three. (S16)

### Where it breaks them, in my honest view

- **Most of the middle may be one flat slope.** 44 of 70 deliveries are plain letters, which can't be hurt and ask nothing of the road. The letters are funny, but funny words don't make the ride better. By Sakurai's standard, this is the biggest risk. (Points 7, 10)
- **There's little in the riding to push against.** No hops, no reward for a slide, no shortcuts to find, and BRIEF promises the first and last of those. "Riding is fun with nothing to deliver" is your own test. On paper I don't think it passes yet. I could be wrong, since I haven't felt it. (Points 1, 2)
- **Trails and Auto push hard.** A coloured line, a tag and a dot show you everything, and G rides it for you. That may leave little route to plan and few roads to learn, and learning them is in the pitch. It's the problem Fujibayashi's testers had. (Point 12)
- **Stamps barely tell riders apart.** The robot took 198 of 210 by hand and 189 of 210 on Auto, so riding by hand earns about five per cent more. A robot isn't a person, so check with real players. But if it holds, the reward isn't saying anything. (Points 5, 6)
- **Coins have nowhere to go.** You flagged this yourself. (Point 10)
- **Time of day matters very little.** Five minutes of day and two of night, yet night changes the light, how fast ice melts, and one lamp. (Point 16)
- **The ending counts things.** "Stamps, torii, lost pages, stickers" is a tally at the moment you most want to feel something. (Points 9, 24)

### What to cut or change

1. **Cut the lock on free ride.** It waits behind every collectible. Riding is the point of the game, so everyone who finishes should get it. (Point 24)
2. **Stop counting torii and stickers on screen.** Count the lost pages, because they're story. Say nothing about how many others there are. (Point 24)
3. **Take the score off the ending.** Replace it with funny facts, like "Tofu lost: three", and move the numbers to the bag. (Point 9)
4. **Let the trails go quiet.** Keep the tag and the dot. Let the darts fade on roads you've ridden a few times, and come back if you stop or head the wrong way. They stay switchable. You asked for trails and I'd keep them. I just wouldn't keep them shouting. (Point 12)
5. **Offer Auto later, and make it pay less.** I disagree a little with "nothing is lost by using it". Let Genzo offer it after the first region, as a joke about Biscuit knowing the way. Let it never earn swift stamps. It stays a rescue, with no shame in it. (Points 5, 22)
6. **Tobishima: drop one leg of the trip.** You already suspect it's long. It may also fail your own test: the crew are forty metres from Mitsu, so why not shout? Either make that the joke ("We did shout. She doesn't talk to us.") or cut job y11, and carry only the keys. (Points 15, 23)
7. **Fix Tomo's three years.** "A man who's been fishing on a frozen lake for three years" reads like the picnic you rejected. One line fixes it: he goes out every morning, and has for three years. (Point 15)
8. **Think about dropping the "delivered" stamp.** You always get it, so it says nothing. Two stamps that can be missed would mean more than three. Cheap to change, but the totals and the coin sums move with it, so re-run the robot. (Point 5)
9. **Make the care meter read as a joke.** Have the tofu look worse, instead of a bar running down. (Point 9)
10. **Bring old notes up to date.** BRIEF still says about 25 deliveries, and `old-town.md` and `first-region.md` still give three years for the bridge and the tractor. This is housekeeping only, but they may mislead the next session.

I would not cut any letters yet. Wait until real players show which parts drag.

---

## 4. All the other ideas

Each has its key point, its scores (fun, fit, cost, risk) and why it didn't make it. Counting the 30 picks, that's 122 ideas in all.

### How riding feels

1. Wheelie when you pull away hard. Point 2. 3, 4, 1, 1. Cute, but it does nothing, so only if time is left.
2. Roads that duck under bridges, so you get the thrill of going under. Point 2. 3, 4, 4, 3. Needs changes to the map.
3. Puddles that splash someone, who shouts a funny line. Point 3. 3, 5, 2, 1. Good, and the first thing to add if pick 8 goes quickly.
4. A pull of speed behind trucks. Point 6. 3, 3, 2, 2. It encourages riding too close to traffic.
5. A little chime for a near miss with a car. Point 6. 3, 2, 2, 2. It rewards dangerous riding, which breaks the tone.
6. The engine sputters on steep hills with a heavy load. Point 2. 2, 3, 2, 2. Funny once, and then just annoying.
7. Wind on the big bridge nudges you sideways. Point 2. 3, 4, 2, 2. A fight with the steering right where you want to enjoy the view.
8. Coast downhill with the engine off, faster and quiet. Point 13. 4, 5, 2, 3. Lovely, but it changes every swift time. First in line for v2.
9. Uphill slows you, so a crest feels earned. Point 2. 3, 5, 2, 3. Same problem as the last one.
10. Rain makes roads slippery, with longer slides. Point 2. 3, 4, 2, 3. It would change the game on a day you didn't choose.
11. Your own ruts in the snow are smoother to ride. Point 14. 3, 5, 3, 2. Worn paths (v2 pick 1) cover it better.
12. A pool of headlight at night. Point 3. 3, 5, 3, 2. A speed risk on phones, so not before v1.
13. A bell for people and a horn for cars. Point 3. 2, 4, 1, 1. A nice touch, but one honk is simpler.
14. The camera swings wider at speed and comes in close near houses. Point 1. 3, 4, 2, 3. Camera bugs are the last thing you want late.
15. Paddy ridges you can ride, narrow and safe. Point 14. 3, 5, 2, 2. Include one as a shortcut in pick 7, and the rest can wait.
16. Trucks wave when you let them by. Point 9. 2, 5, 2, 2. Small, and hard to notice at speed.

### Deliveries

17. 代引 (daibiki, cash on delivery), where you collect coins. Point 10. 2, 4, 2, 1. We have too many coins.
18. Wrong address, the neighbour takes it, you re-route. Point 20. 3, 4, 2, 2. It feels like failing, even as a joke.
19. A batch of New Year cards, a dozen to one street, handed over at a roll. Point 1. 4, 5, 2, 2. A great set piece, but it needs a street built for it, and we have enough for v1.
20. Mochi rides in the basket later on. Point 17. 3, 5, 1, 1. Sweet, but him walking is the joke. Maybe after the ending.
21. Lead a line of ducklings home. Point 7. 3, 5, 3, 3. Pathfinding for ducks is a late risk.
22. Sorting the post as a mini-game. Point 21. 2, 3, 3, 2. Miyamoto once banned mini-games, to keep the fun in the main game (S7). I'd do the same.
23. Rain makes ink run, for a funny reply. Point 9. 3, 4, 2, 2. A penalty on a day you can't plan for.
24. A small gift from people when the parcel arrived perfect. Point 10. 3, 5, 3, 2. It needs the house to go on, so v2.
25. People comment when you're early, "Already?". Point 9. 2, 5, 1, 1. Cheap. Add lines if there's time.
26. Passing a parcel to a person on the move, like a moving cart. Point 1. 3, 4, 3, 3. Moving rings are a new thing to break.
27. Very long hauls, crossing the whole island, as big set pieces. Point 8. 3, 4, 1, 1. We have a few already. More would lean on the time cost.
28. Carrying someone's old grandfather clock, chiming as you ride. Point 17. 3, 5, 3, 2. Funny, but one more parcel can wait for v2 pick 10.

### The first five minutes

29. A title screen showing the island lit for the festival, then fading to the quiet present. Point 21. 4, 4, 3, 3. Strong, but it means loading the end state at the start, which could cause save bugs. Revisit after v1.
30. The first letter already in the basket, with no post box to find. Point 21. 3, 3, 1, 1. The post box is the loop, so teach it.
31. Genzo rides on the back for thirty seconds. Point 21. 3, 2, 2, 2. It would spend the finale's best image too early.
32. Road markings that teach the keys, with no text. Point 22. 3, 5, 2, 1. Only if testers miss the hints.
33. Make sure the first letter gets read, with a small prompt. Point 21. 4, 5, 1, 1. Partly in pick 4. Do the rest if the watch test shows a need.
34. The camera swoops from high over the bay down to Biscuit. Point 13. 3, 4, 1, 1. Pretty, but it delays the first press.
35. Choose Pip's name. Point 18. 2, 3, 2, 2. Letters and the twist are written for Pip.
36. Route the first ride past a blocked bridge, so you see the problem. Point 20. 3, 5, 2, 2. Check first. The layout may already do it.
37. Measure the time to the first shop opening, and cut it to under two minutes. Point 21. 4, 5, 1, 1. It isn't an idea yet. Part of the watch test.

### Story

38. Keep a letter instead of delivering it. Point 7. 3, 3, 3, 4. Branches, and a way to get stuck.
39. Several endings. Point 18. 2, 2, 5, 5. Kojima's view is that a story is a fate (S11). Ours is agreed.
40. Genzo's knees get a little better after the hot spring letter. Point 17. 3, 5, 1, 1. Nice, and cheap. Add it if there's time.
41. Pip writes to their mother at the end. Point 18. 4, 5, 2, 1. It adds a thread to an agreed story, so that's your call. I'd like it.
42. Staging hard lines with a pause and a turned back. Point 19. Itoi did this with a character who turns away on a cliff edge (S18). 3, 5, 1, 1. Try it if the second twist goes past too fast.
43. Letters that mention how you ride, like "the new post took my fence". Point 18. 3, 5, 2, 1. Pick 3 comes first. Then yes.
44. A thank-you letter to the road crew in the sack. Point 17. 3, 5, 1, 1. Cheap and funny. Really just a line, so add it.
45. Practice sheets with crossings-out you can read on a second look. Point 17. 3, 5, 1, 1. Lost pages exist. Polish later.
46. The Committee sends one last order after the ending. Point 19. 2, 5, 1, 1. Fine, but it might weaken the last line.

### The world

47. Night things: fireflies at the mill, いさり火 (isaribi, the lights of squid boats) off the harbour, a noodle stall that's only there after dark. Point 16. 4, 5, 2, 1. So close. It's first in if a slot opens.
48. 止まれ (tomare, stop) painted on roads, real road writing. Point 15. 3, 5, 1, 1. Cheap. Check that it reads, then add it.
49. The town chime at five o'clock, as real Japanese towns have. Point 16. 3, 5, 1, 1. Add it with the sound step.
50. A sweet potato truck with a loudspeaker on the traffic routes. Point 15. 3, 5, 2, 2. Traffic is settled, so don't disturb it now.
51. Children in yellow hats crossing in the morning. Point 15. 3, 5, 2, 2. People crossing roads is a late risk.
52. Buses that stop for someone waiting. Point 16. 2, 5, 2, 2. Little reward.
53. A cat sits in your bag when you park. Point 17. 3, 5, 2, 1. Funny, but you rarely park.
54. Washing out on sunny days, taken in when it rains. Point 16. 3, 5, 2, 1. Good for v2 with people's hours.
55. Reconciled friends walking to each other at dusk. Point 16. 4, 5, 3, 3. Part of v2 pick 3.
56. Someone moves the scarecrow each day, and it's Kenta. Point 17. 2, 5, 1, 1. A running gag for later.
57. Crossing into a new season has a clear sign and a sound change. Point 13. 3, 5, 2, 1. It would help. Do it if testers can't tell where they are.
58. Benches at Fuji views, where the game goes quiet if you stop. Point 13. 3, 5, 1, 1. Sticker spots already give a reason to stop.
59. A small high road up to each view. Point 13. Ayabe says children love high places (S23). 3, 5, 3, 2. Map work. Later.
60. Post boxes placed by real density. Point 15. 2, 5, 1, 2. Good sense, not fun you'd notice. Use it when planning a new island.
61. Fireworks over the bay from a place you have to climb to. Point 13. Ayabe's game does this (S23). 4, 5, 3, 2. Too close to his game until it has a twist of its own.
62. Shutters that go up at dawn, once a shop has opened. Point 16. 3, 5, 2, 2. Part of v2 pick 3.

### Collectibles

63. Vending machines, each with its own joke drink, for a coin. Point 10. 3, 5, 2, 1. A good coin use, but pick 9 is enough for now.
64. Manhole covers. Japanese towns really do have their own art on them. Ride over one for a clink. Point 15. 3, 5, 2, 1. We have three collectibles, and a fourth would be noise.
65. Stroke the cats on walls, by riding past slowly. Point 17. 3, 5, 2, 1. Same reason.
66. Kenta's lost cap, seen around the island in odd places. Point 17. 2, 5, 1, 1. Could be a secret in v2 pick 8.
67. Show no totals at all, even at the end. Point 24. 3, 4, 1, 1. Pick the milder change in part 3 first.
68. A second sticker slot on the back of the helmet. Point 17. 2, 4, 2, 2. It competes with the old faded sticker, which matters to the story.

### Sound

69. A different honk for each moped colour. Point 3. 2, 4, 1, 1. It says nothing.
70. A temple bell at dusk that carries across the island. Point 16. 3, 5, 1, 1. Part of the music step. Add it.
71. Pip hums along at full speed. Point 4. 3, 4, 2, 1. Charming or maddening. Test later.
72. Rain on the helmet when you stop. Point 3. 3, 5, 1, 1. Add it with the rain sound already planned.
73. The crowd claps in time on the ride home. Point 9. Sakurai does this with clapping in one of his games (S16). 3, 5, 1, 1. Add it with pick 10.
74. The music thins out when you stop, and comes back when you ride. Point 4. 4, 5, 2, 2. Good, and part of the planned music, so not new.
75. Engine note changes with each upgrade. Point 3. 3, 5, 1, 1. Cheap. It's really a sound step item.
76. A different sound for each kind of bridge. Point 3. 3, 5, 1, 1. In pick 8 if there's time.

### The ending

77. Credits that roll while you ride, with everyone's last line. Point 19. 4, 5, 2, 1. Close to a pick. Test the finale as it is first.
78. A letter from Genzo days after the ending, with his own name on it. Point 17. 4, 5, 1, 1. Lovely, and cheap. Add it if time allows.
79. Hinata comments on each bridge you reopened, on the way home. Point 18. 3, 5, 1, 1. A few lines, so really polish for pick 10.
80. Your lanterns with your name along the road. Point 10. 4, 5, 2, 1. It's in pick 9.
81. Fireworks at the very end. Point 16. 3, 4, 3, 2. A last line followed by fireworks might feel like a louder ending than yours.
82. Make the ride home longer. Point 23. 3, 4, 2, 2. It's a question for testers, and about a minute may be right.
83. Everybody you helped stands where you left them. Point 16. 3, 5, 3, 3. Mostly done already.

### Playing again

84. On a second game, blue-black ink shows in your bag from the start. Point 17. 4, 5, 2, 1. Good, but Genzo's g already gives you this for free.
85. A timer for speedrunners, off by default. Point 6. 2, 3, 1, 1. It changes the mood. Maybe later.
86. "The old post", no trails from the start. Point 12. 3, 5, 1, 1. Already possible through the bag. Just give it a name.
87. Each valley gets a different season on a second play. Point 13. 4, 4, 2, 2. A fun surprise, but it needs a full look-over of the art. v2 or later.
88. A permanent night run. Point 16. 2, 4, 1, 1. Thin.
89. Just the first region, as a short replay. Point 23. Endo likes short replays (S13). 2, 4, 2, 2. Our game's a story, and a part of it doesn't mean much.
90. The game suggests you stop after a long ride. Point 23. Animal Crossing wants you to stop (S6). 2, 3, 1, 1. A short story game doesn't need this.
91. A record of every letter you've read. Point 24. 3, 5, 2, 1. Useful for finding the g, so maybe with pick 4 if it's cheap. Not needed.
92. Wet-day photos count as different stickers. Point 17. 2, 5, 1, 1. Stickers just got built. Leave them alone for now.

---

## 5. The sources

Links checked on 7 November 2026. CEDEC is Japan's big conference for game makers, and CEDiL is its archive. **Read in full** means I read the Japanese text of the whole article. Where a source is a report of a talk, I've said so. It's a reporter's words, not the maker's.

### Read in full (15)

- **S1.** ゲームの面白さを生み、より高めるための法則とは？ (What are the laws that create and raise a game's fun?). Sakurai Masahiro's lecture, published by 電ファミニコゲーマー, 2017. All three pages. https://news.denfaminicogamer.jp/kikakuthetower/171130b
- **S2.** 「リラックスできる場所を作りたい」 ("I want to make a place to relax"). Ayabe Kazu, Oricon, 2021. https://www.oricon.co.jp/special/56926/
- **S3.** 夏休み最終日にゲーム「ぼくのなつやすみ」作者・綾部和氏が語る原体験と制作＆最新作秘話 (Boku no Natsuyasumi's maker on his childhood and his work). Ayabe Kazu, 東スポWEB, 2023. Two pages. https://www.tokyo-sports.co.jp/articles/-/274648
- **S4.** 「ぼくのなつやすみ」シリーズを手がけた綾部 和氏が振り返る (Ayabe Kazu looks back on his career). 4Gamer's report of his BitSummit talk, 2025. https://www.4gamer.net/games/685/G068503/20250722039/
- **S5.** 社長が訊く『とびだせ どうぶつの森』 (Iwata Asks: Animal Crossing: New Leaf). Iwata, Kyogoku, Moro, Takahashi, Nintendo, 2012. Six pages. https://www.nintendo.co.jp/3ds/interview/egdj/vol1/index.html
- **S6.** 社長が訊く ゲームセミナー2008〜『どうぶつの森』ができるまで〜 (How Animal Crossing came to be). Iwata, Eguchi, Nogami, Nintendo, 2008. Four pages. https://www.nintendo.co.jp/etc/seminar2008/doubutsu/index.html
- **S7.** 社長が訊く「スーパーマリオ25周年」開発経験者篇 (Iwata Asks: Super Mario 25th anniversary, the development team). Iwata, Miyamoto, Tezuka, Nakago, Kondo, Nintendo, 2010. Seven pages. https://www.nintendo.co.jp/n10/interview/mario25th/vol5/index.html
- **S8.** 社長の代わりに糸井重里さんが訊く「スーパーマリオ25周年」 (Itoi Shigesato asks Miyamoto Shigeru, in place of the president). Nintendo, 2010. Twelve pages. https://www.nintendo.co.jp/n10/interview/mario25th/vol1/index.html
- **S9.** 『ゼルダの伝説 BotW』自然と寄り道してしまうレベルデザインのカギは、“引力”と“地形” (The keys to BotW's level design: pull and terrain). Famitsu's report of Fujibayashi Hidemaro and Yonezu Makoto's CEDEC 2017 talk. https://www.famitsu.com/news/201708/31140870.html
- **S10.** 『クレイジータクシー：ワールドツアー』開発者に訊く (Crazy Taxi: World Tour's developers). 菅野顕二 (Kanno Kenji), from the original team, and 百渓曜, the director, AUTOMATON, 2026. The second part. https://automaton-media.com/articles/newsjp/20260917-468487/
- **S11.** 小島秀夫監督へのインタビュー (Questions to Kojima Hideo after a Death Stranding event). Sony's release on gamebiz, 2019. https://gamebiz.jp/news/252990
- **S12.** 小島秀夫氏に聞く「DEATH STRANDING」の“新しいゲーム性” (Kojima Hideo on Death Stranding's new kind of play). GAME Watch, 2016. https://game.watch.impress.co.jp/docs/interview/1005625.html
- **S13.** 遠藤雅伸氏がゲーム制作者に問う「面白さって何？」 (Endo Masanobu asks makers what fun is). GAME Watch's report of his CEDEC 2013 workshop. https://game.watch.impress.co.jp/docs/news/612315.html
- **S14.** 『MOTHER』の気持ち。はじめに (The feeling of MOTHER: opening part). Itoi Shigesato, ほぼ日, 2003. https://www.1101.com/mother_project/entry/archives/MOTHER/00.html
- **S15.** 任天堂・宮本茂氏の基調講演聴講レポート (Report of Miyamoto Shigeru's keynote). GameBusiness on CEDEC 2018. https://www.gamebusiness.jp/article/2018/08/22/14842.html

### Read in part (17)

- **S16.** 桜井政博のゲーム作るには (Masahiro Sakurai on Creating Games). Sakurai Masahiro, YouTube, 2022 to 2024. I read 18 of 256 episodes through YouTube's automatic Japanese captions, so I give episode titles and no quotes. Captions make mistakes. Titles read: B-07, B-08, B-09, B-13, B-14, B-20, B-23, B-24, B-25, B-27, B-28, C-10, C-11, C-12, C-13, C-28, C-29, C-30. https://www.youtube.com/watch?v=bFS5BHu1n5A and https://www.youtube.com/watch?v=upBaBUDj_Jc and https://www.youtube.com/watch?v=K7Padiiam0o and https://www.youtube.com/watch?v=N1xnNI6KHDg and https://www.youtube.com/watch?v=A1ILmDMKG08
- **S17.** 【GDC2004】「星のカービィ」のディレクターである桜井政博氏、ゲームの面白さについて語る (Sakurai Masahiro on fun at GDC 2004). GAME Watch's report, 2004. Part of it directly, the rest through a machine summary. https://game.watch.impress.co.jp/docs/20040330/saku.htm
- **S18.** 『MOTHER』の気持ち (The feeling of MOTHER), parts 1 to 9. Itoi Shigesato, ほぼ日, 2003. Sentences found by keyword, not start to finish. https://www.1101.com/mother_project/entry/archives/MOTHER/04.html
- **S19.** 堀井雄二氏『ドラクエ』の40年を語るスペシャルインタビュー (Horii Yuji on forty years of Dragon Quest). Famitsu, 2026. The parts on lines and maps. https://www.famitsu.com/article/202608/78518
- **S20.** ゲームは前向きに悩めるものが面白い (Games are fun when you can worry over good choices). Masuda Shoji, 4Gamer, 2011. Two pages, read by keyword. https://www.4gamer.net/games/130/G013082/20111109039/
- **S21.** 桝田省治氏が語る企画の立て方，制作の進め方 (Masuda Shoji on planning and making). 4Gamer's report of a study session, 2014. https://www.4gamer.net/games/140/G014077/20140906007/
- **S22.** 『デス・ストランディング』は他者と距離を置くことで人にやさしくなれるゲーム (Death Stranding, a game where distance makes you kinder). Kojima Hideo, Famitsu, 2019. Lines on roads and delivery. https://www.famitsu.com/news/201910/09184726.html
- **S23.** 「なつもん！ ２０世紀の夏休み」は綾部 和氏と和田康宏氏のコラボにより (Natsu-Mon, with Ayabe Kazu and Wada Yasuhiro). 4Gamer, 2023. https://www.4gamer.net/games/685/G068503/20230627031/
- **S24.** 『ぼくと釣り日記』 interview (Boku to Tsuri Nikki, a slow-life fishing game). Wada Yasuhiro, AUTOMATON, 2026. https://automaton-media.com/articles/interviewsjp/bokutotsurinikki-20260821-461486/
- **S25.** 【GDC2012】『牧場物語』の和田康宏氏が語る2つのコンセプト (Wada Yasuhiro's two concepts behind Story of Seasons). GameBusiness's report, 2012. https://www.gamebusiness.jp/article/2012/03/10/5632.html
- **S26.** 世界観は最後に作る─『人喰いの大鷲トリコ』上田文人氏インタビュー (World comes last: Ueda Fumito on The Last Guardian). GameBusiness, 2017. Page 2 only. https://www.gamebusiness.jp/article/2017/01/12/12862_2.html
- **S27.** 映画「ピクセル」BD&DVD発売記念！ 岩谷徹氏インタビュー (Iwatani Toru interview). GAME Watch, 2016. https://game.watch.impress.co.jp/docs/news/739414.html
- **S28.** 遠藤雅伸氏が基調講演でストレートに語る、“ゲームとは何か？” (Endo Masanobu: what is a game?). Famitsu's report of his Sapporo CEDEC 2014 keynote. https://www.famitsu.com/news/201411/25066370.html
- **S29.** 好きなことを純粋に続けてきただけ・・・鈴木裕氏が語る「ゲームの過去・現在・未来」 (Suzuki Yu on games past, present and future). GameBusiness's report, 2014. https://www.gamebusiness.jp/article/2014/03/30/9426.html
- **S30.** 『岩田さん』 無料公開 第一章〜第三章 (Iwata-san, free chapters 1 to 3). Words of Iwata Satoru, ほぼ日, 2019. Keyword lines from the free part, not the whole book. https://www.1101.com/books/iwatasan/free/free.html
- **S31.** 『クレイジータクシー：ワールドツアー』開発者インタビュー (Crazy Taxi: World Tour, on the Japan map). 菅野顕二 (Kanno Kenji) and 百渓曜, 電ファミニコゲーマー, 2026. The first half. https://news.denfaminicogamer.jp/?p=1638839
- **S32.** 発売直後の『BotW』開発者インタビュー (BotW developers just after release). Nintendo DREAM, 2017. Keyword lines. https://www.ndw.jp/post-1433/

### Only read about it (10)

- **S33.** 自由な行動と受け止めるフィールドが生む“掛け算の遊び” (BotW interview with Fujibayashi Hidemaro). Famitsu, 2017. A machine summary only. https://www.famitsu.com/news/201702/02125965.html
- **S34.** 「コンテキスト」「コンフリクト」「コントラスト」デザイン (Context, conflict and contrast design). Ohno Koji, CEDEC. The summary on CEDiL only. The slides need a login. https://cedil.cesa.or.jp/cedil_sessions/view/1772
- **S35.** 『3Dゲームをおもしろくする技術』 (The technique of making 3D games fun). Ohno Koji's book. Paid, and I saw only the award notice. https://2018.cedec.cesa.or.jp/2015/documents/press/cedec15_release_0717.pdf
- **S36.** 『パックマンのゲーム学入門』 (An introduction to game studies from Pac-Man). Iwatani Toru's book. Paid, publisher's page only. https://www.kadokawa.co.jp/product/301703000082/
- **S37.** 『田尻智 ポケモンを創った男』 (Tajiri Satoshi, the man who created Pokémon). Paid, publisher's page only, plus a children's comic excerpt about him. https://www.kadokawa.co.jp/product/201216026023/ and https://hugkum.sho.jp/190788
- **S38.** 『横井軍平ゲーム館』 (Yokoi Gunpei's game house). Yokoi Gunpei's interviews in book form. A note about it in a list of Nintendo books only. https://news.denfaminicogamer.jp/kikakuthetower/nintendobooks10
- **S39.** 『桜井政博のゲームについて思うこと』 (Sakurai's thoughts on games). His Famitsu columns, in book form. Paid. Mentioned in S1, and that's the link. https://news.denfaminicogamer.jp/kikakuthetower/171130b
- **S40.** 『堀井雄二のドラゴンクエストのつくりかた』 (How Horii Yuji makes Dragon Quest). Horii's book, just out. News only. https://news.denfaminicogamer.jp/news/2610292e
- **S41.** 『ゲームデザインプロフェッショナル』 (Game Design Professional). Shiokawa Yosuke's book. News of a course on it only. https://gamebiz.jp/news/279529
- **S42.** 高速「体験」を生み出すレベルデザイン (Level design for a fast experience, on Sonic Forces). CEDEC 2017. The summary on CEDiL only. https://cedil.cesa.or.jp/cedil_sessions/view/1599

### What I couldn't get to

- **CEDiL slides.** The summaries open, but the slides need a login.
- **All of Sakurai's channel.** I read 18 of 256 episodes, and his Famitsu columns are paid.
- **Books.** All are paid. I only read about them. I also searched for a Masuda book, 『ゲームデザイン脳』, and couldn't confirm it, so it isn't listed.
- **Tezuka, Iwatani, Ueda and Tajiri in depth.** Tezuka appears only in group interviews. Ueda is one page. Tajiri is only other people's words. Iwatani's interview turned out to be mainly about his character and his audience, so I used it only as background.
- **Crazy Taxi's first team in 1999.** I found no Japanese interview from the time. Kanno's 2026 words are about the series, not that first game alone.
- **Takahashi Keita (Katamari).** The interview I found was a Japanese write-up of a foreign one, so I left it out.
- **How I read the "in part" list.** Most of these were long, so I searched them for key sentences. I didn't read them start to finish.
- **The game itself.** I didn't play it. Facts about it come from `BRIEF.md`, the design files and the code at 0.208v, and another session is changing that code now.

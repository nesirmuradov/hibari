# A first ride on the train and the ferry

Asked for on 9 November 2026 (prompt 20): "We should also need a tutorial mission for taking a train and ship, plan how can we integrate it at the beginning of the game." The user said "Yes, build it" (prompt 22), and it's built in 0.247v - First rides, as planned below. What changed from the plan is at the end.

![Where the two first rides go](tutorial-train-ferry.jpg)

## What there is now

- **The train** is seen in the opening: Pip arrives on the first train at Hibari station. After that, nothing tells you that you can ride it. The station map only opens if you happen to stop on a platform.
- **The ferry** rests until job n2, deep in the Old Town chapter, because Captain Nagi "hasn't had a passenger in years". The first time most players meet it is hours in, and nothing explains it either.
- In the first chapter, the kick scooter's longest rides are to the mill and Ren's cabin, which wait for b5. They're long and slow, which is exactly where a train helps.

## The plan, in the spirit of the opening

The opening already teaches one thing at a time, with nothing to lose, inside the first chapter. These two fit the same way. Neither says "tutorial". Each is a real errand that happens to need the new thing.

### 1. The train: Mio's letter (job b1), the first long ride

When b1 opens (a letter from the post box for Mio at the mill), Genzo says the mill's a long way on a kick scooter, and the little red train goes right there.

- **The trail** goes to Hibari station first, not along the road.
- **On the platform,** the station map opens as now, with a one-time note: pick a station and your train comes in. Mizuno is marked. You don't change trains: your own train runs on past Akagura onto the red Kagami Line, which the game already does.
- **Aboard,** a one-time note: left and right look around, and Space skips.
- **Getting off** at Mizuno, the trail picks up again to the mill, 14 units away.
- **After,** Mio says the train goes back the same way. Nothing makes you take it again.

It teaches stopping on a platform, picking a stop, riding, looking around, skipping, and getting off. It takes about a minute, and saves about 140 units of slow riding on the kick scooter.

### 2. The ferry: Captain Nagi's practice run, at Hibari Port

Right after b1, Hibari Port gets its first visitor in years. Captain Nagi has brought the ferry round from Minato to test the engine.

- **A new short job, a4, "Nagi's practice run":** Genzo has a letter for Captain Nagi at Hibari Port, about the engine parts he ordered years ago.
- **Delivering it,** Nagi offers you a lap of the bay as thanks: "First passenger in years. Hold on to your hat."
- **Pressing E on the pier** calls the ferry, with a one-time note on how the ferry works.
- **The lap** goes out round Hibari's bay and back to the same pier, about 30 seconds aboard. You can look around, and Space skips.
- **Back at the pier,** Nagi says he'll run for real once he has real passengers. That's still n2, so the story doesn't change: the ferry rests again until then.

It teaches calling the ferry, boarding, the ride and getting off, all inside the first chapter, without opening anything early. The bay is closed in, so the lap can't take you anywhere you shouldn't be yet.

## Other ways I looked at

- **Arrive by ferry instead of train in the opening.** It's island-like, but it would replace the train opening the user already has. And Nagi's "no passengers in years" would be wrong from the first minute.
- **Start the ferry for real much earlier** (at c2, when Shimizu opens). It's a bigger story change: the festival tickets (i2, n1, n2) are why the ferry starts. It would also give a second fast way round the map in the second chapter, which makes the hills chapter shorter.
- **Just show "how to" cards** the first time you're on a platform or a pier. It's cheapest, but it's easy to miss, and it's a card, not a ride.

## What it costs

- **b1:** a few new lines, the trail going by the station, and two one-time notes. Small.
- **a4 and the lap:** a new short job and Nagi's lines, Nagi standing at Hibari Port until the lap's done, and a round-trip sea road in Hibari's bay. Small to medium, using the ferry code as it is.
- **The robot** would take the train for b1, so it learns to use the train. Today it only rides roads.

## As built (0.247v)

![The first rides: the trail to Hibari station, the station map with Mizuno in gold, Captain Nagi at Hibari Port with the trail onto his pier, and the lap of the bay](first-rides.jpg)

- **The train, b1:** the trail goes to Hibari station's platform while the train is the quicker way, and a note says what to do once, when Mio's letter is in the bag. On the station map, a station near where something in your bag is going has its name in gold, so Mizuno stands out. Once you're near Mizuno, by train or not, the trail goes on to the mill. Mio's thanks now end with "The train goes back the way you came. Lovely ride." The plan said "the little red train", but the train that comes for you at Hibari is the loop line's silver and green one, so the new lines just say "the train".
- **The ferry, a4:** Genzo hands you a letter for Captain Nagi once b1 is done. Nagi stands by Hibari Port's pier from then until his lap of the bay. His letter is in Genzo's own hand, "with funny looping g's", a quiet hint for the handwriting twist later. Once he has it, the trail shows you onto the pier while you're nearby, and Auto stops there. Pressing E on the pier starts the lap, with a note on how the ferry works. The lap is 87 units of deep water round Hibari's bay, about 15 seconds aboard, with no trail showing, and Space skips it. Back on the pier he says "One passenger. It's a start", and when you ride off, he's gone back to Minato. His letter only opens until the city opens (s5), so a save that's already past that never sees it. If you're carrying it then, he waits at Hibari for it, and the lap still works. If you skip the lap, he goes home once the city's open and you've ridden off. So the letter can always be delivered, and he's back at Minato before anything there needs him (i2).
- **The robot** now takes the train for b1, and Nagi's lap, the way the trail shows.

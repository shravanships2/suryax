# The next version of SuryaX: the brief

Bharat, 27 Dec 2026, 14:20, as an attached file, word for word below. Beside it he wrote: "and only use blender to render anything."

---

Improve SuryaX and take it as far as it can possibly go. The main aim is the building process: anyone in our team should be able to build a plan quickly and easily on any Indian roof, in any of our cities, with no compromise on measurements or shadow analysis. Pick it apart, find whatever is weakest, fix it, and repeat.

START
- Read CLAUDE.md and the handover files it points to first.
- This message is my word to build. It replaces my earlier "don't work on the app UI yet" and also covers the small Arka change under Owner account.
- Don't stop to ask me questions. Take the best option and note it in the open points.
- Performance on my phone is good. Keep it that way.

BRANCH: NOTHING GOES LIVE YET
- Do all the work on a new branch, "suryax-next". Don't push to main and don't replace the test-latest release. Give this branch its own release tag.
- Make its build install beside the present app as "SuryaX Test", so I can use both.
- Don't push the customer page to web-static, because that goes live by itself. Give me a separate preview.
- In Arka, only add things, only on the test database, and prove the present app still works. Plans made in the test app must never break or overwrite present plans.
- It goes live only after I test it and write "go live".

HOW TO WORK
- Use four agents only, each with its own job below. You do the rest. Two agents never edit the same file at the same time.
- Stages: 1) agents 1 and 2 together, 2) agent 3, 3) agent 4, 4) your own work, 5) improvement rounds.
- Finish each stage fully before the next: test it, release a test build, update the docs. If this chat gets full, stop at the end of a stage so a new chat can continue from the docs.
- Improvement rounds, 5 maximum. In each round:
  1. Build a full plan yourself at 360 px width, from New plan to the design link. Take a different house in a different city each time.
  2. Get one fresh reviewer who built nothing to pick it apart. Never more than one per round.
  3. Write down the five weakest things, worst first.
  4. Fix them, then compare before and after from the same angle.
  5. Stop early if a round finds nothing worth fixing.

AGENT 1: 3D LOOK (visual only, no size or shade result changes)
- Roof tile lines: they almost disappear at the normal zoomed-out distance, where we mostly look from. Make them a bit clearer there, with no flicker and no hard grid look. They are faded on purpose in "smaller" in surface.js.
- Our house: it looks too soft from a distance. Add a slight plaster texture that can be seen at the normal distance. Keep it light, the solar system stays the main thing.
- Neighbouring houses: make them slightly different from ours, so the eye goes to our house first.
- Windows and doors: the app must not draw them on our house by itself. They show only if someone adds them. Staircase headroom doors and gates that are in the plan stay.
- House appearance: add settings to change how a house looks, for ours and for neighbours. Wall colour with more choices, border colour, roof floor finish, parapet top, and windows and doors (none, automatic, or placed one by one). Also add a few ready looks that change the whole house in one tap, such as North Indian home, South Indian home and modern home. It is for looks only, and it shows in the 3D view, customer page, PDF and video.

AGENT 2: BUILDING PROCESS AND INDIAN ROOFS

A. Building process. This is the most important job.
- Go through today's process step by step, from New plan to a finished roof. Find where a person stops, guesses, scrolls, searches or corrects a mistake. Count taps, typed numbers and time. Then design the best workflow and build it.
- Adding objects: compare at least three ways, for example tap the place and then select the object, select the object and then tap the place, or drag it in from a small bar. Count taps and mistakes for each. Keep the best one only, not several ways for the same job.
- Placing objects: as soon as an object is added, show its distance from the two nearest walls and let it be entered there. Moving, rotating, duplicating and undoing must be quick.
- Show the most used objects first. The rest are in clear categories with search.
- Cover both ways we work: building on the roof, and entering it later from our printed site form.
- Ask only for what matters first. Everything else is optional and one tap away.
- Target: about half of today's taps, and under 5 minutes for a usual house.

B. Roof-only plan. Many times we don't need to map the whole house, for example when no one nearby is taller, only one part of the roof is used, the roof is large and the system is small, or new panels go beside old ones.
- Map only the area we will use, plus everything that can shade it. Enter a neighbour's height compared to our roof, such as "one floor above ours", or use something better.
- The app suggests roof only or full house from two or three simple answers. It can be switched later without losing any work.
- It must give the same shade result as the full plan of the same site. Prove it with a test.
- Draw a simple building below the roof from the number of floors, so the customer still sees a proper house.

C. Indian roofs. Research real houses in every city listed in D first, then make one table. For each situation say: supported, supported with a limit, or not supported; full house or roof only; what must be measured; which object or setting handles it; in which cities it is common. Build what is missing, the most common first. Start from this list and add to it:
- Plots: row house with shared walls on both sides, corner house, small 50 to 100 sq yd plots, 30 x 40 and 40 x 60 ft plots, L-shaped and slanted plots, second floor on half the roof, G+3 and G+4 houses with rented floors, apartment terraces shared by many owners.
- Roof edge: different parapet heights, railing, perforated parapet, no parapet.
- On the roof: staircase headroom with tanks on top, tanks on high steel or concrete stands, lift room, duct opening with a grill cover, solar water heater, AC units, desert cooler, dish, pipes, rainwater pipes, metal or polycarbonate sheet roof over part of the terrace, columns left for a future floor, existing panels.
- Roof types: flat concrete, sloping clay tile beside a flat roof, metal sheet, stone slab.
- Family use: clothes drying, plants, sitting area, prayer area, a clear path to the tank.
- Around: taller neighbour on any side, a neighbour who may add a floor, narrow lane, trees, coconut trees, mobile tower, overhead wires.
- The visit itself: no network, strong sun on the screen, rain, one person with a tape, a wall that can't be reached, a customer who changes his mind midway.
- Sloping tile, sheet and stone roofs: draw them correctly and count their shade, but don't place our panels on them for now. Say so early in one clear line. The app never gives a wrong design silently.
- Mark what you could not confirm from a real source, so I can check it with a local installer.

D. Cities. Nothing should be fixed to Agra. Start with these 18: Agra, Noida, Dehradun, Delhi, Mumbai, Bengaluru, Hyderabad, Chennai, Kolkata, Ahmedabad, Pune, Surat, Jaipur, Lucknow, Kanpur, Nagpur, Indore and Bhopal. The CEO can add more cities in Company settings.
- Each plan has its own city, taken from the lead when possible. The city sets the sun, the units per kW and which objects are shown first. It never changes the words in the app.
- Shade by city: in 11 of these cities the noon sun moves to the north side for some weeks in summer, from about 14 days a year in Bhopal to 116 days in Bengaluru and Chennai. Our main check uses 21 December only, so it can miss shade from a taller building on the north. Make the main result cover the whole year for the plan's city. The shade calculation for Agra must not change.
- Units per kW a year, from the same SolarSquare page as our 1,310: Uttar Pradesh 1,310, Delhi 1,330, Rajasthan 1,560, Gujarat 1,514, Maharashtra 1,440, Karnataka 1,430, Tamil Nadu 1,410, Madhya Pradesh 1,430. These are estimates, so keep the asterisk and the estimate note. The CEO can change them.
- Telangana, West Bengal and Uttarakhand are not on that page. Leave Hyderabad, Kolkata and Dehradun empty and list them for me. Never guess a number.
- The monthly split in the app is Delhi's. Use the nearest city that page gives, because the monsoon months differ.
- The app does not check wind strength, so it must never say a structure is safe for a city's wind.

E. Pending measurements. The executive must know what is not measured, without being overwhelmed.
- Split them in two. "Required": its possible error can change the shade in any season, or whether the table fits. "Standard value used": everything else, folded into one line. The engine decides this for each plan.
- While building, show one small count of the required ones only. A tap takes him through them one by one, with the place marked on the 3D model.
- Before Send, show one line with two choices: Measure now, or Send anyway. No pop-ups, no long lists, no repeated warnings. The customer never sees any of this.

AGENT 3: UI, SETTINGS AND OWNER ACCOUNT

A. UI. Check every screen, sheet and card at 360 px. Fix anything squeezed, cut off, overlapping or misaligned. Every button must be easy to tap. Use the same layout on every card: house, staircase headroom, tables, tank, neighbours and the rest.

B. Settings overhaul. List every setting the app has today and decide for each: keep, move, merge or remove. Then arrange them in three clear places:
- Company settings: only the CEO can change them.
- Plan settings: for this customer's plan only.
- Phone settings: for this phone only.
Put common settings in front and the rest under More. Find what a person on site would want to change but can't today, and add it.

C. Owner account.
- Shravan (CEO) is the owner. Use his present Arka Owner login. Never put a password in the chat, code or docs.
- Only he can change Company settings: company details, logo, PDF and video, design link and next steps, structures, column spacing, panels, inverters, clearances, cities and units per kW, sun and generation, and defaults for new plans.
- For everyone else these are visible but locked, with "Set by the company". They can do everything else.
- Keep the settings in Arka, so every phone gets the same ones. The last copy works without a network.
- The lock must be on the server too, not only hidden in the app. Test it with one owner login and one employee login.
- Follow docs/build-notes.md, section 10.4: rows 1 to 3 of part A, points 1 and 2 of part B. Team accounts and plan limits stay on hold.

AGENT 4: ICONS, MOTION AND LANGUAGE
- Icons: give every object, tool and setting a proper icon from the app's one icon family. Replace any icon that is not clear at its real size.
- One common word for each thing, the same in every city, that anyone in India can understand. No local or Hindi names in the app, customer page, PDF, video or messages. Use these and choose the rest the same way: Staircase headroom (not mumty), Duct opening (not duct with tattar), Grill cover (not tattar), Sunshade (not chajja), Metal sheet roof (not tin shed), Perforated parapet (not jaali), Stone slab roof (not patti).
- Search must still understand the local words. If someone types "mumty", it finds Staircase headroom. Names the app gave in old plans change to the new word. Names typed by a person stay.
- Language: read every word everywhere. Use proper professional solar and construction terms. Follow the word standard in docs/ui-redesign-proposal.md, add this word list to it and extend its test, so wrong words can't come back.
- Motion: add smooth morphing animation where it helps: opening a card, adding an object, changing tabs, raising and lowering the tray. Nothing should make the user wait, and it all stays off when the phone's animations are off.
- Opening animation: build a new one for SuryaX, not ST Green, around the SuryaX name and its sun. Smooth and premium, no longer than today's, and a tap skips it. Show SuryaX in the Home header and on the login screen too. ST Green Energy stays as the company on everything the customer sees.

YOUR OWN WORK

A. Full view. One button, in the same place in every tab, hides everything except the 3D view and a small button to come back. Objects can still be selected and moved in it. While building, controls fold away when not needed. Never make the 3D view smaller than it is today.

B. Design link (customer page):
1. Raised structure: in the side view our staircase headroom blocks the structure. Make it and anything on it see-through there, the way neighbouring houses already are.
2. Equipment: solar panels show quantity, make and wattage only, no dimensions. Structure height is in feet only (6 × 8 ft), no mm. Remove Column bases and show "Anchoring: Chemical anchoring" in its place.
3. Remove everything that says something will be measured or verified on site later: the "To be measured on site" list, the Draft tag and the line in the footer. We make the design after measuring.
4. Next steps: remove step 5. Step 4 says only "Switch-on".
5. The line joining steps 1, 2, 3 and 4 fills as the customer scrolls. Each number lights up when the line reaches it, and it goes back when they scroll up.
6. Position on the roof: make this section a bit longer to scroll, so the view stays there a little longer.
Check that links already sent still open.

C. Docs. Any new Claude chat must be able to continue as if it had built this app itself. Today the notes are more than 50 files and about 1.6 MB, and newer files overrule older ones, so no chat can read it all.
- CLAUDE.md: short, read in one go. What the app is, where it stands now, how to build, test and release, the rules, and which file to read for which job.
- One current file for each area: building, solar and structure, sun and shade, 3D look, customer page, PDF and video, settings and accounts, Arka, Indian roofs and cities, word list. Each says how it works now, the main code files, why it was decided, known traps and how to test it.
- One file each for decisions in my own words, open points, and next steps.
- Move the old history to an archive folder. Don't delete it.
- Prove it: a reviewer who reads only the docs must answer ten questions about the app and make one small change correctly. Fix the docs wherever he gets stuck.
- Put the current copies in the STG project too.

D. Rate the whole app out of 10 before round 1 and after the last round: building speed, accuracy, ease of use, look, language, customer page. Say what is missing and which existing features can still improve.

RULES
- Measurements, sun and shade stay at least as accurate as now. Run all the size, sun, shade and screen tests before each release, for Agra and at least four other cities.
- Read the shader rules in app-look.md before changing any shader.
- Don't touch the Electrical layout. Don't add new structure heights.
- No AI slop anywhere: no invented names, no filler or cute lines, no sparkles, no decoration without a use, no generic template look. No em dashes or en dashes.

SEND ME AFTER EACH STAGE
- The test build, and three to five things to test on my phone.

SEND ME AT THE END
- The customer page preview, the Indian roofs table and the word list.
- The old and new building process side by side, with taps and time.
- Before and after pictures from the same angles.
- One table: each round, its five weakest things, what was fixed.
- The ratings before and after, what is still missing, and what you need from me.

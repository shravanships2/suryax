# SuryaX handover: section 11 (5 of 5), open points and assumptions from 501

Part of the handover in `docs/handover/`. `CLAUDE.md` is read first and holds the map of all the files and how
to keep them. Kept in the STG project as `claude/roof-planner-handover-open-5.md`. It goes on from `open-4.md`
(points 345 to 500), which had reached 44 KB.

## 11. Open points and assumptions (from 501; a new point takes the next number, at the end)

501. **6.18.2, an overhead power line: to be read once more by someone qualified.** The rule and the numbers
    (`PL.LINES`, `lineCheck`) are those of the Central Electricity Authority (Measures relating to Safety and
    Electric Supply) Regulations, 2023 (notified 8 June 2023), regulations 62 and 63, as read on 23 Dec 2026 from a
    copy of the Gazette text on the web (https://www.slideshare.net/slideshow/cea-safety-regulations-2023pdf/264347006),
    not from the Gazette itself: no building under an existing overhead line of any voltage (62 (1), 63 (1));
    "building" includes any structure, permanent or temporary; beside a building a horizontal clearance from the
    nearest point of 1.2 m up to 11 kV, 2.0 m up to 33 kV and 0.3 m for every further 33 kV or part of it; above a
    building that stands already 2.5 m up to 650 V, 3.7 m up to 33 kV and 0.3 m for every further 33 kV or part of
    it. **Closes 482.** His electrical contractor, or the distribution company, to confirm the rule and the numbers
    before a plan near a line is promised to a customer.
502. **6.18.2, how the app applies it (Claude's reading).** (a) A table under the conductors' run does not fit, at
    any voltage and any height; a table beside it nearer than the horizontal clearance does not fit, at any
    height. A refusal, not a warning. (b) The horizontal clearance is counted from the conductors **as they are
    drawn**; the regulation counts them at their greatest swing in the wind. The app adds nothing for the swing
    (how much is not known to it): the card says so, and the line is to be entered where its conductors can come
    to. (c) The vertical clearance is used by nothing (a new structure is never under a line): the height of the
    conductors is for the drawing. (d) Regulation 62 (3) (a line with less clearance is to be replaced with aerial
    bunched cable) and regulation 65 (notice before building near a line) are on no screen: where a line is in
    the way, the distribution company decides, not the app. (e) Only tables are checked: a mumty or a shed drawn
    under a line is not flagged. (f) Existing panels under a line are not flagged either.
503. **6.18.2, the power line as drawn.** One straight run, 12 m or the wall's length and 2 m past each end, 3 m
    from the wall, its conductors spread 1,000 mm, the lowest 6,000 above the ground: Claude's numbers until
    entered. Its poles stand at the two ends of the run as drawn, not where they stand on site. Voltages offered:
    up to 650 V, 11, 33, 66 and 132 kV; 220 kV and above are not offered. The space no structure is built in is
    drawn in the working view only, not in the document.
504. **6.18.2, the rainwater outlet.** 300 mm from its rim (480, Claude's number), as a refusal. The legs of a
    site-cut structure are not checked against it. Its size is not asked (a grating of 150 mm).
505. **6.18.2, usual sizes, all Claude's numbers** (481: from site knowledge, his to confirm): desert cooler
    900 × 900 × 1,000; vent pipe ⌀ 110, 1,500 high; antenna mast ⌀ 50, 3,000 high; pipe run 3,000 × 150 × 150;
    column stub 300 × 300 × 900; walkway 4,000 × 600; Lift room 2,400 × 2,400 × 2,700; Masonry tank
    1,800 × 1,200 × 1,200.
506. **6.18.2, Mounting (483 and 413 with it: his to confirm that this is what "wall which can be added on a wall or
    anywhere" meant).** On the parapet: on the centre line of the nearest wall; two things there are not checked
    against each other; a thing wider than the wall overhangs it as drawn. On a wall face: the outside face only,
    for an AC unit and a desert cooler only, 300 mm below the top of the wall until its height is entered; a dish
    on a wall face is not built. Moving a thing on a wall face along the walls with a finger uses the code of a
    chajja and was not tried by a finger test.
507. **6.18.2, not built of the paper's section 6.** A tank lying on its side (Orientation); Mounting on the inside
    face of a wall; a pipe run with bends as one object (a bend is two runs); a preset tile for a chimney (a vent
    pipe from ⌀ 200 is drawn as a masonry chimney). A walkway is a keep-out area by another name: an elevated
    table over it is refused too, though people walk under one.
508. **6.18.2, the Add sheet.** Mumty and Room are under Rooftop structures now (House before); Other object is
    under Use of the roof. His to change.
509. **6.18.2, a plan with the new kinds on a phone with an older build.** A build before 6.18.2 reads a kind it
    does not know as a Room (tried with 6.18.1: it opens and works out, the power line a room of 12 m on the
    ground, a thing on the parapet back on the roof). Every phone takes 6.18.2 before such plans are shared; the
    same held for every build that brought kinds.
510. **6.18.2, a fault in the 3D view's pill takes three lines** (two before), so that a clearance is read whole.
511. **6.18.2, the pictures of the kinds kept on the phone.** 39 pictures are about 640 KB in the phone's small
    store (26 were under 600 KB, the limit a check held; the limit is 800 KB now). Where the store is full the
    pictures are kept only while the app runs. Saving them as WebP would take about a third of the room: not done.
512. **6.18.2, build 158: the pictures of the objects on a real phone.** On the build machine's emulator (Android 14,
    its own browser Chrome 113 of 2023, the emulator's software 3D) every picture of an object kept three quarters
    of the pictures drawn before it in the same session, since 6.17.1 (the clear emptied one sample of four of the
    multisampled picture); it was seen only on 23 Dec, in the emulator's pictures of 6.18.2. Whether any real phone
    showed it is not known: nothing was measured on a phone, and he has not said so. Build 158 empties the picture by
    a drawing, which does not rest on the clear. The pictures of the sample plans and of the plans on Home are drawn
    the same way; they fill their frame, so little of it showed there. `RP.thumbs.probe()` and `&thumbprobe=1` stay
    in the app as the check of it.
    **Checked on the emulator in build 158**: its own check reads 15,087 points left by a clear and none by the
    quad, and its picture of the Add sheet shows each object alone. What is still open is only whether a real phone
    ever showed it.
513. **Build 159: the greeting of the message.** His examples say "Hi Mr Shravan,". The app does not know whether a
    client is Mr or Mrs, so it writes "Hi Shravan Chaudhary ji," (a title typed with the name is left out, as the
    older message does; a sample plan is greeted "Hi,"). His word if he wants "Mr" (it would then stand for every
    client) or the first name alone.
514. **Build 159: no dash before the team's name.** His examples end with a long dash before "Team Suryahub"; his rule is no dash anywhere,
    so the message ends "Team ST Green Energy" and, under it, the website of App settings, Company (with "www." in
    front of a plain domain). A revised design's message has no website line.
515. **Build 159: whom the message names.** "(role) raj: phone number or office number": **one contact of the
    company for every design**, set in App settings, Company, Design queries (Contact name, Role, Contact phone);
    without a contact phone the first of the company's phone numbers; with nothing set the line reads "Questions
    about the design? Call 9762669501". Not the person who made the plan: a login's phone is not always the number
    a client should call, the app knows no role (Arka's `suryax_me` gives none), and a setting typed by each
    person is what he ruled out (24 Dec, 03:28). His word if each design should name its own executive.
516. **Build 159: what a revised design is.** A design sent (PDF, video or both) after any change of the plan since
    the last one sent, a corrected name too; a duplicate of a plan that was sent counts as the next design of the
    same client. `plan.sent { n, of, at }`, kept on the phone and no change of the plan for Arka. A plan shared
    before this build counts as sent once.
517. **Build 159: two messages where the app said one.** WhatsApp takes several files in one share only without a
    text; with a text it sent the text alone (his report; the same is written of other apps' shares). So the PDF
    goes with the message and the video follows as a second share. **That the video follows by itself was not seen
    on a phone**: it rests on Android's share sheet telling the app which app was chosen (`ShareChosen`) and on the
    app being stopped and resumed; where that does not happen the sheet Share video stands with its button. The
    video's own line is "🎥 3D video of your rooftop solar design".
518. **Not built, proposed: straight to the client's own chat.** With the client's mobile number of the plan the
    share could open that client's WhatsApp chat (no contact to select, twice). It uses an entry of WhatsApp that is
    not documented, and the number must be the client's WhatsApp number: his word first. **His word came on 24 Dec,
    22:08: built in 6.19.0 (534, 535, 542).**
519. **Build 159: the words of the message, his to change**: the headlines ("Your rooftop solar design is ready! ☀️",
    "Here is the 3D video of your rooftop solar design. 🎥", "Your revised solar design is attached. ✅"); the shade
    line as the video's last card says it, with "Details in the document." where there is shade; "Questions about
    the design?" **Nothing of a draft or of a measurement to come** (24 Dec, 03:28: "the design is made after the
    site measurement not before"); a plan with measurements pending takes "Here is your rooftop solar design. ☀️"
    in place of "... is ready!" (Claude's pick: its PDF carries a Draft mark, and "ready" over it would not agree).
    The message without files (Share, Message, with the figures) is as it was: his word whether it takes the same
    short form.
520. **Asked on 24 Dec, 03:28; needs Arka (477). Read 525 first: the accounts and the limit were meant for trials of
    people outside the company, and that part waits.** "don't let the employee set company settings and all, but let the
    ceo do that only and also from ceo account he can make a new account and activate and deactivate it and also
    settings to like how many plans they can make." The app cannot tell the Owner from anyone else (`suryax_me`:
    `staff_id`, `name`, `phone`, `active`, `use`). No lock was built in its place: a name or a number in the code
    is a lock anyone can read, a PIN is a password, and nobody sets their own. Until 6.18.3 anyone can open App
    settings, Company on their own phone; what they change stays on that phone. The plan: `docs/build-notes.md`,
    10.4.
521. **His answer wanted: the plan limit.** What it counts: new plans a month (Claude's pick), a day, or in all. At
    the limit: New plan refused, "Plan limit reached" (pick), or a warning only. Without a network the count
    cannot be checked: the plan is allowed and counted at the next sync (pick; a refusal on a roof costs the
    visit). A change of an existing plan is never limited. **And what the limit is for**: against plans made for
    work outside the company a limit stops little; a list for the Owner, plans by person in the month, linked to a
    lead or not, shows it. Proposed with the limit, not in its place.
522. **His answer wanted: a new account made in SuryaX.** The login is Arka's: a person made from SuryaX is a row
    of Arka's People, made by Arka's own function (`staff-admin`), so there is one list behind two doors (the
    paper of 23 Dec advised against accounts in two places: with one list that objection falls). Is such a person
    an Arka user too, or SuryaX alone (a role with Use SuryaX and nothing else: 478, not looked up)? The password
    is set by the Owner in the form, as in Arka's People.
523. **His word: where Arka's change is planned.** By Arka's rules one thread works on its code at a time, the
    solution first. The Arka thread (it reads `docs/build-notes.md`, 10.4), or this one on his word, with the
    `ark` repository attached.
524. **Build 159: the switch Send message is not remembered.** On each time a sheet opens ("by default it's on"):
    a choice kept from the last share would leave the next client without a message, unnoticed. Its caption,
    "Sent with the design", is the same on the Video sheet.
525. **SuryaX Editions (24 Dec, 10:26; the name is Claude's, at his asking; not to be built or designed until his
    word).** What he wants in future: (1) SuryaX with Arka's database, for ST Green and its leads, as now; (2)
    SuryaX standalone, for other companies on subscription, without Arka, lent for a trial first; (3) SuryaX
    offline, on the phone alone, no database, every feature. A company that takes SuryaX alone may take Arka later
    and must then join easily. His question: one storage for all companies, or one for each. **Answered only as
    "can it be done": yes to each.** What was said with it:
    - The app already does its work on the phone (the 3D model, the layout, the shade, the PDF, the video); the
      Arka link adds the login, the leads and the sync. So (3) is near; (2) needs a server side of its own
      (accounts, companies, licences, the plans kept), which does not exist.
    - One storage with every record tied to its company, or one storage a company: both can be done. A company
      with its own Arka is joined as ST Green is (the app is pointed at an Arka database).
    - A phone that never goes online cannot be held to a trial count or switched off; a licence with an end date
      can be checked offline. So "fully offline" and "trial or subscription" are two editions, or the offline one
      goes online now and then.
    - **Before any APK leaves ST Green**: the music clip (Epidemic Sound, taken for ST Green's own use: its terms
      read, or the clip changed); the repository private; ST Green's logo, the opening and ASK's structure types
      as a company's own data, not built in.
    - Not checked: whether Arka itself can serve another company (the Arka thread).
    **What it changes now**: the accounts made from the Owner's login and the plan limit (520 to 522) were for
    trials of outsiders, who do not belong in ST Green's Arka: that part of 6.18.3 waits for his word. For a trial
    the limit would count plans in all, not a month (his to say). Company settings for the Owner alone stand.
526. **Build 161: the message is a share of its own.** His test of build 160: a PDF arrives without its text, a
    video with it. So the PDF goes alone and the message follows: as a text after the PDF alone, on the video after
    the PDF with the video. **With the PDF alone the contact is picked twice in WhatsApp** (the PDF, then the
    text), as it already was with the video. The way round it is 518 (the client's own chat opened by the plan's
    mobile number): not built, his word. Other apps (an e-mail) get the PDF without a text and the text as a second
    share: accepted for WhatsApp's sake (533).
527. **Build 161: the second share by itself, and what is not known of his test.** "its only sharing pdf when shared
    both" may also mean that the video did not follow on his phone. Build 160 started the second share only when
    the share sheet named the chosen app; 161 starts it on every return after a share (through the share sheet when
    no app is named) and keeps the step across a restart of the app (15 minutes). On a phone whose share sheet
    covers the app, a share cancelled after 3 seconds brings the second share up once unasked. **His word on what
    he saw**: did the video open in WhatsApp by itself, did the sheet Share video stand, or neither.
528. **Build 161: why his phone rendered the video every time is not known.** Here, two shares in a row render once
    (tried on the test phone). What could differ on a phone: a change the film does not show (a note, a measured
    mark, the project details, the lead) changed the key of the whole plan: now the key is what the film shows; the
    phone clearing the app's cache, where the videos are held, with the Backup folder off: not changed, **the files
    are still in the cache**. The screen now says why a video is made again: **his word on what it says** when it
    happens again. "Video file no longer on this phone" means the files must move out of the cache (the phone
    app's `ShareProvider.folder`; not done without a phone to try it on).
529. **Build 161: the kept design document.** The pages of the 40 plans opened last, about 3 MB a plan (Claude's
    numbers). The key is the plan, every setting, the person and the build: any change of App settings renders
    every document again once. A sample plan's pages are not kept. The date on a kept document is the day it was
    rendered. The PDF itself is put together from the kept pages at each share (a second or two).
530. **Build 161: what a deleted plan takes along.** Its video and design PDF in the app and in the SuryaX folder,
    and its kept pages. Left: a file another plan of the same customer goes by too; files under an earlier name of
    the customer or an earlier size (the folder names a file by customer, lead and kWp): App settings deletes
    those. **Not touched: the plan in Arka and the PDF link on its lead.**
531. **Build 161: Videos and design PDFs deletes the folder's copies too** (the Backup folder, retained after an
    uninstall): his words were "from phone". His word if the folder should keep them.
532. **Build 161: the design PDF still names the kit** ("ASK prefabricated kit, elevated, 6 × 8 ft, hot-dip
    galvanised"); the video says "Hot-dip galvanised, elevated, 6 × 8 ft". He asked for the video only. His word
    whether the PDF's structure line should leave the supplier out as well (Claude's advice: yes, the client need
    not know the supplier).
533. **Build 161: a text is no longer sent with any PDF** (the approval sheet, a parts list): the file's name says
    what it is.

## 6.19.0, build 162 (24 Dec, his message of 22:08)

534. **A file straight to a number's chat rests on something WhatsApp does not document.** The text goes by
    WhatsApp's own link (`https://wa.me/<number>?text=...`), which opens any number. A file carries the number in the
    entry `jid` of the share. As far as is known it opens the chat of a number WhatsApp knows (a contact, a chat that is
    there) and shows its contact list for any other. That is why the message goes first: the chat is then there and
    stands first among the recent chats of that list. Not tried: there is no WhatsApp here and none on the emulator. **His word**: does the PDF
    open in the client's chat, for a number in his contacts and for one that is not? If never: the files go back to
    the share sheet and the message keeps the direct chat.
535. **PDF and video are three presses of Send** (message, PDF, video), the PDF alone two. WhatsApp drops a text on a
    document and mixed files with a text, so one share for all of it does not exist. The other order, the PDF and then
    the video with the message on it, is two presses and puts the greeting last: one line in `H.design`. His word.
536. **The next step by itself**: 0.9 seconds after the person is back; back within 2.5 seconds counts as nothing sent and
    the step waits for its button. Both numbers are Claude's. The app cannot see whether Send was pressed: the sheet
    says "Opened in WhatsApp", not "Sent".
537. **The arrester's shadow is left out of the message and of the video's last card while it takes under 5% of the
    year** (0.5 to 2.5% on the nine sample plans). 5% is Claude's reading of "very small". Those two then say "No shade
    from buildings or trees", which stays true. **The design PDF still names it** (its annual shade page is the measured
    record): his word if it should not.
538. **The figures (the Message tile) no longer say Draft.** Taken from 24 Dec, 03:28 ("the design is made after the site
    measurement"). A plan with measurements pending can so be sent as plain figures; the Pre-share check stands over
    the tiles, and the design PDF keeps its Draft mark.
539. **Two fingers left or right rotate the view now**; before they moved it, as one finger does. With the whole house in
    view the tilt ends at level; zoomed in, a longer drag looks up (his wish of 10 Dec). His word after a day with it,
    first of all on the oldest phone of the team.
540. **The bar of the view**: folded at each lowering of the tray; in the half view open until it is folded by hand, and
    then kept so on that phone. "By default it pushes down to side" was read as said of the full view.
541. **The shading mark** stands on every tab of the half view, Sun and Share too. The line opens for 4 seconds by a tap,
    for 3.5 by itself when the result turns, and at once for a table that does not fit.
542. **The number is the plan's mobile**, taken from the lead's first number in Arka. A client whose WhatsApp is on another
    number: Send to, Change mobile number. That changes the plan, not the lead in Arka.
543. **Another number in the plan starts the count of designs anew**: its first message is "ready", not "revised".
544. **The typeface of the greeting is Marcellus** (free, SIL Open Font License; its licence is in App settings, About,
    Open-source licences). Chosen among 24 for its wide capitals, and because it reads at 33 px on a sky. It stands in the
    greeting, the line of a scene over a whole screen and the video's percentage, nowhere else: the app's working text
    stays Inter. His word if he sees another; Hedvig Letters Serif and Newsreader were the next two.
545. **What the line under the greeting says, in this order**: the next site visit, then designs ready to share, then drafts
    with measurements pending. One thing at a time. Taken as what a person on site needs first.
546. **The greeting goes by the phone's clock**: morning from 4 to 12, afternoon to 17, evening to the next 4 am (so the small
    hours say Good evening). The sky and the sun go by the place of App settings, Agra time.
547. **Days with a greeting of their own**: 1 January, 26 January, 15 August, 25 December and Diwali (2027 to 2030 are in the
    app, Lakshmi Puja as the calendars give it alike); on them the roofs carry fireworks, the flag, the flag and kites,
    diyas, lights and a star. **Holi is left out**: for 2027 the calendars name two different days. His word: which days he
    wants, Holi and Eid among them.
548. **The phone's start screen was seen on a plain Android 14 only** (the emulator's film of build 163): there the sun of the
    start screen and the sun of the page are the same picture at the same place (the largest difference 7 of 255, the
    film's own). Makers change that screen (Xiaomi, Realme, Oppo): on such a phone the sun may stand a little off, or the
    start screen may show the app's icon: then there is a small jump at the first picture, nothing worse. His test.
549. **How smooth it is on his phone and on the team's oldest is not measured.** The measure here is a computer slowed six
    times. If it stutters: the soft light over the sky and the three layers of roofs are the largest surfaces, to be left
    out first.
550. **It takes 2.9 seconds to its last movement, Home can be used from about 1.7**, and a tap ends it. For a person who
    opens the app twenty times a day that may be long: an opening only on the first start of the day would be one line.
551. **The ground behind the design document's pages and the video's screen are light now** (they were dark grey and black).
552. **The sync state stands on a line under the plan's name**; "Sync pending" as a tag at the right had cut the name. With
    large letters set on the phone the line takes two rows.
553. **The sun of the greeting under a finger** is for show: it changes nothing in a plan. Nobody is told on the screen that
    it can be moved. If a person moves it by mistake while scrolling, it goes back by itself; a movement up or down is
    always the scroll.
554. **The roofs are drawn, not the city as it is**: the Taj, houses and trees placed for the picture. The house with the
    panels has the raised tables of the company; it is nobody's house.
555. **The small house on an old phone**: about 80 small layers in 3D. On this computer they run on while the page works; on a
    phone with a weak graphics chip they may drop frames. The seven small loaders cost nearly nothing.
556. **First Light was composed without ears**: Claude cannot listen. Checked by numbers: every played note within a few cents
    of the written one, the tune the strongest voice at 24 of its 28 notes, the balance of the bands beside the song of
    before, no clicks, the notes on the beat within 25 thousandths, loud enough on a phone's small speaker. **Whether it is
    beautiful is his to say**, on the sample video first, then on a real one. Each thing is a line of code to change: the
    tune, the instruments, the beat, the tempo. The quiet version is there in case the beat is what disturbs.
557. **The song of before should go** once First Light is accepted: what his Epidemic Sound plan covers is still not known
    (72), its cut stands in the app and in the repository, which is public now, and it must not be in an app lent or sold
    (SuryaX Editions, 525). His word: then it is taken out of the app and of the list.
558. **The video is up to two seconds longer** (22 or 24 s, 26 or 28 with the wiring) and so takes about a tenth longer to
    make.
559. **The days of the next steps on the customer's page** ("Net meter and switch-on, about day 45 to 60"; "Subsidy in your
    account, about day 80 to 90") are those of the page he accepted on 11 Dec, from the backend app's plan. A customer reads them as
    a promise: he confirms or changes them (App settings, Documents, Design link, Next steps).
560. **Approval before the booking.** On 16 Dec he said a design is approved with the booking. The page takes the approval
    whenever the customer gives it, also before (Claude's pick: a yes to his own roof makes the booking call easier). The
    approval says itself that price, payment and subsidy are not part of it. His word: free, or only with the booking.
561. **A draft can be approved**: the page then lists what is measured on site later and says that a revised design follows if a
    measurement changes it. The other way: no Approve button until nothing is pending.
562. **Done: the design link is in Arka's test database** since 25 Dec, 17:59 (the Database workflow of the ark repository, run by hand
    after he had made it public at 17:34; all its tests passed first). The one text for Supabase's SQL Editor
    (`supabase/by-hand.mjs` there) was not needed.
563. **Links are for testing until Arka is live**: they stand on the test database, whose data may be loaded anew. His own number
    on the lead, no customer.
564. **Not tried on a real phone, and not on an iPhone at all** (only Chrome is here; the page keeps to what Safari has had since
    iOS 15): how it moves on an entry-level Android and in how many seconds it opens on a mobile network. The page lowers its own effort when frames take long (`pace` in `stage.js`), and shows a picture of the
    roof until the 3D view stands.
565. **A look by the executive counts as the customer's** when he taps the link in the chat on his own phone, unless he has once
    used Open in the browser there (that phone is then left out for good). Seen as "Opened once, a minute after it was sent".
566. **How often Arka rings**: Design opened at the first opening and again when 12 hours have passed; every approval and every
    change. To whoever made the link and whoever owns the lead. Too often, or too seldom?
567. **The signature by finger is optional**, the name is not. The name is what the customer types; whoever has the link can
    approve. The executive sees the name and the hour at once.
568. **The page is in English only.** Hindi by one tap is Claude's first suggestion for after this build; he has to read the
    words before customers do.
569. **The address is a workers.dev one for now.** His own (`design.stgreenenergy.in`) is set in Cloudflare and typed once in App
    settings. To be done before customers have links: a link keeps the host it was made with.
570. **What the customer is told of the counting**: one line at the foot of the page, "When this page is opened, and which parts are
    viewed, is shown to the ST Green Energy team that prepared it."
571. **The erasure of a lost lead after 12 months** (Arka) clears documents and photos, not roof plans and not design links:
    to decide before live use.
572. **Send reminder** is offered from 20 hours after a link was sent and not opened. Nothing is sent by itself: it is the
    executive's own WhatsApp.
573. **The two finger-moves of the page**: a finger across the picture turns the roof, up and down scrolls the page; tilt, move and
    zoom only in the full view. Chosen so that nobody gets stuck in the picture on a small screen.
574. **Next steps are kept on each phone** (App settings), unlike the address. With the company settings in Arka (6.18.3) they
    move there.
575. **The pictures of the page's 3D view were judged on a computer** at the sizes of five phones, a tablet and a laptop, not in
    the sun on a roof.
576. **The page's address is known to him only.** Cloudflare names it inside his account and nowhere a build can read it (not on the
    commit's check, not on the pull request). Until it is typed once in App settings, Documents, Design link, no link can be
    sent. If he sends it in the chat: the live page is checked first, and the address can be built into the app as the
    default, so that nobody types it; an address typed in App settings then wins over it.
577. **Cloudflare also builds `main`** at every push there, and fails, because the page's project stands on `web-static` only: a red
    cross "Workers Builds: suryax-design" at the commit. It changes nothing on the web. Off in Cloudflare: suryax-design, Settings, Build,
    Branch control, builds for non-production branches.
578. **The branch `web-check`** was Claude's, for one try on 25 Dec to read the page's address from a preview build. It is of no use
    and can be deleted (a session here may not delete a branch).

### 6.21.0, the look of the 3D view (26 Dec 2026)

560 is decided (25 Dec, 19:23): the approval is free before the booking too.

579. **The target phone is assumed**: an Android phone of 12,000 to 15,000 rupees. His briefs say "[target phone]" and "[target device]"
    without a name. Everything was measured on a computer without a graphics chip: how smooth the view turns, how long the first
    light takes and how fast a view at rest is drawn on his phone and on the team's oldest is not known (his test, `next-3.md`).
580. **The wiring on the structure is for the eye**: two cables along the back purlin, a conduit down a back column into a sleeve in
    the floor. It follows a rule, not the site; the Electrical layout is not touched by it.
581. **Windows, front door, step and the rooms behind the glass on our house are drawn by a rule** (`look/details.js`): where they stand
    is not measured. A gate, a balcony, a chajja, an AC unit and a building next door come first. If a customer asks "that is not my
    door": the look can be switched off for one plan only by a gate in the place of the door. A tick "Windows as drawn" is not built.
582. **One place for all plans** (App settings, Location): the sun of Mathura is 0.3 to 0.4 degrees another one than that of Agra, 50 mm on
    a shadow of 3.7 m. The place by GPS at the visit is Claude's proposal, not built.
583. **The house's facing is the largest error left**: a phone's compass is 5 degrees off easily, and that is 320 mm at the end of a
    shadow of 3.7 m, against 0.0005 degrees of the sun itself. The facing by the sun (6.16.0) is the way to a better one.
584. **The sun is worked out for the days of 2026** where a plan says a month and a day; "today" has the real year. Between two years it moves by
    0.1 degrees at the most.
585. **The joint and the breath of dark where walls meet the ground**, and the upright joint on the wall next door, are a shade for the
    eye (`contact` in `look/details.js`): 15 mm and 900 mm wide on a floor, 180 mm on a wall. The sun's own shadows know nothing of them.
586. **What the judges said at the end** stands in `docs/look/rounds.md`. A judge of each round built nothing and saw the pictures once.
    His mark for done (every score 8 or more) is a mark of taste: the measured part (sizes, sun, shadows, the website's own colours) is
    in the same file and in `app-look.md`.
587. **Existing panels of a neighbour are real modules now**, dark lines and a dull frame (6.15.0 to 6.20.0: one grey sheet). Ours stay the
    ones with bright lines. If they compete with ours in his eyes: `SF.LINE`, `SF.LIP.dull` in `look/surface.js`.
588. **The steel of a table mirrors its own field of modules and its own floor only** (`SF.table`): not the parapet, not the table beside it, not a tree. The sky
    and the floor stand for those. Its numbers were fitted at noon of 21 December on the reference house; other hours follow from the light, not from a second fit.
589. **A phone that goes without the light of the sky says so nowhere** (`app-look.md`, On a phone). It can happen to a phone whose driver fails in the count, and by accident to one that Android closed in the half second of its first count. The view is whole, its
    shade flatter, until a build with another number in `NOTE`. If his phone or one of the team's looks flatter than the pictures of the page: that is the first thing to look at (App settings has no line for it: "Don't work on the app UI yet").
590. **The light of tall sunlit walls** (`BK.sunny` 1.15) was fitted at 10 am on the sample site and looked at in the colony at 10 and on the sample site at 2 pm. Its colour of a wall is a middle one: a dark or a coloured wall next door gives as much.
591. **Two graphics drivers failed on shaders of build 170; which phones have such drivers is not known.** One was the emulator's old software drawing, no phone has it. The other was ANGLE, the translator of shaders that Chrome uses; the fault was in the emulator's copy of it, the
    Chrome 113 of its Android had it not. The forms that set them off are gone, so it should concern nobody. A real phone is still his test (579).
592. **Preview and a phone whose graphics driver has the emulator's fault** (`traps-2.md`: two canvases with antialiasing and of different sizes). No phone is known to have it, and build 167 had the same two canvases. If a phone goes down when Preview opens or closes: the page's canvas in the app without antialiasing
    (`antialias: false` where the page runs in a frame, `scene.js`) is the way out; its view at rest is smooth without it.

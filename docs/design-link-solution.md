# The design link: one link to the customer, his roof in 3D, his approval

Written and built on 25 Dec 2026 as SuryaX 6.20.0, on Bharat's word of 12:37: "okay now build the next verison on page
thing now and on the approval of design from these things and what should be sent and whats best to send to customer and
their camera moving and the view the ui of the page and whole process take it as far it goes in look wise and
featurwise." How it is built: `docs/handover/app-link.md`. Arka's side: `supabase/SCHEMA.md` of the ark repository, "The
design link" (request R96). The page on the web: the branch `web-static`, `web/README.md`.

## 1. What is best to send

**One WhatsApp message with one link. Nothing else by default.**

| | Design link | Design PDF | 3D video |
|---|---|---|---|
| What the customer has to do | Tap once | Download about 1.6 MB, scroll 12 pages | Download about 10 MB, watch 24 s |
| Presses of Send for the executive | 1 | 2 (message, then the file) | 2 |
| Shows the roof | He turns it with his finger | Fixed pictures | One fixed film |
| After a change of the plan | The old link names the new design | An old file goes round in the family | The same |
| We know whether it was seen | Yes: when, how long, which parts | No | No |
| He can answer on it | Approves, or shows the spot he wants changed | No | No |
| The family sees the same | Yes, the link is passed on | A copy of a copy | A copy |

The PDF, the video and the picture stay on the Share tab, for whoever asks: the PDF for a bank, a society or a printout,
the video for a status or for somebody without patience. When the design has a link, their message names it too.

**Where a link is weaker, honestly.** Some older customers do not tap links. Three things answer that: the message shows a
card with the picture and the name ST Green Energy; at the visit the executive opens the same page on his own phone
(Preview) or lets the customer scan the code on the screen; and the first page of the design PDF carries the same code.

## 2. The process, from the plan to the approval

| Step | Who | What happens |
|---|---|---|
| 1 | Executive | Share, **Send** on the row Design link. SuryaX syncs the plan, makes the link, opens the customer's chat with the message. He presses Send there |
| 2 | Customer | Opens it: his roof in 3D with his name. **Arka tells the executive's phone: Design opened.** On the plan: opened twice, 6 minutes, most of it on Position on the roof |
| 3a | Customer | **Approves**: his name, a signature by finger if he likes. He keeps a picture as a record |
| 3b | Customer | **Requests a change**: what, in his words, and the spot shown on the roof |
| 4a | Executive | Sees it on Home under Customer responses, and in the lead's log in Arka |
| 4b | Executive | Opens the request: the spot is marked on the model with the customer's words. He changes the plan, sends **Design 2** with a line on what changed. The first link stays and names the new design |
| 5 | At the visit | Preview opens the page on the executive's phone; the customer signs there. Recorded as "at the visit", by whom; **Send to the customer** puts the signed record into his chat |
| 6 | On paper, on WhatsApp | The executive records it: how, by whom. A record made by mistake is withdrawn; an approval the customer gave on the page is not |

Not opened after 20 hours: the sheet offers **Send reminder**, one short message with the same link.

## 3. What the approval is, and what it is not

- It covers the system size, the position of the panels, the height and the structure, as drawn. **Not the price, the payment
  or the subsidy**: the page says so above the button. Those are in the quotation.
- Only the newest design can be approved. The first approval stands, and what was approved never changes: its design is
  kept as it was, with the name, the signature, the hour of the server.
- A plan changed after its approval says so on Home and on the Share tab: "Changed after approval". The new design needs an
  approval of its own.
- A design with measurements pending is marked Draft; the page lists what is pending. It can be approved: the approval then
  names what is verified on site.
- It is the customer's agreement to a drawing, given with his name on a link only he and we have. It is not a signed
  contract. The agreement stays on paper until it has a place in Arka.

**Before or with the booking?** On 16 Dec Bharat said: with the booking. The page takes the approval whenever the customer is
ready, also before. Claude's pick: a customer who has approved has said yes to his own roof; the booking call the same
day is easier. If he wants it only with the booking, the button can wait for a word from Arka (open point 560).

## 4. The page

One page, made for a phone held in one hand, the same on a tablet and a computer (the view stands at the left there).
No login, no app, no cookie box. The 3D view stays in the upper half; the text below it is scrolled, **and the camera
goes with it**: each part of the page has a place in the air from which its fact is best seen, and the way between two
of them is flown as the finger scrolls, back and forth.

| Part | The camera | On the roof |
|---|---|---|
| Overview | From the front corner, the whole house | His name, size, panels, units a year*; Play tour, 3D view |
| Position on the roof | From above | The distances to the parapet, in mm and feet |
| Raised structure | From the side, at eye level | The two heights beside a person |
| Sun and shade | From the south, wide | The sun's path; the sun moved by a finger; 21 Dec, 21 Mar, 21 Jun, today; panels in shade at each moment |
| Sunlight on the roof | Back over the roof | The colours of a year's sun |
| Generation | A slow way round | Units by month; a tap on a month |
| Equipment | Under the panels, near a column | Panel, purlin, rafter, column named |
| Next steps, Approve this design | | Five steps; the approval |

- **Play tour** flies through all of it in about 45 seconds, the page scrolling along; a touch ends it.
- **Full view**: the model alone: one finger turns it, two fingers move, a pinch comes nearer; Overview, From above, From the
  front, Under the panels; the sun and the day at its foot.
- **After the approval** the day passes once over the roof; Download gives the record as a picture.
- A phone that cannot draw 3D gets the picture of the roof, all numbers and the approval.
- About 370 KB the first time on a phone (three.js cut to what the page uses), 35 to 60 KB for each design after that.

## 5. What is kept, and what the customer is told

- In Arka: the design without phone number, address, notes or lead code; the link's openings, seconds and parts; his
  changes; his approval. Nothing about his phone, no place, no number of his device.
- The page says at its foot that the team sees when it is opened and which parts are viewed.
- The code in the link is 10 letters and digits, about 800 million million of them: it cannot be guessed. It is out of the
  search engines. Whoever has the link can open it and approve, as with any link: the executive sees the name typed.
- A look by the team (Open in the browser) is not counted.
- **Until Arka is live, links are for testing with our own numbers only.** They stand on the test database.

## 6. The address

`https://<host>/d/<code>`. The host is the Worker `suryax-design` on Cloudflare, later the company's own
(`design.stgreenenergy.in`). It is typed once, by Shravan, in App settings, Documents, Design link; Arka hands it to every
phone of the team. `/setup` on the same host says whether the page is ready. When the host changes, old links keep
working as long as the old host stands: change it before customers have links, not after.

## 7. Not built, for his word

| What | Why |
|---|---|
| **The page in Hindi**, by one tap | In most of our homes the one who decides reads Hindi first. The words have to be read by him before they go out |
| The price on the page, EMI, savings | One number for the units first: 1,310 or 1,533 (open point 356) |
| The booking amount paid from the page | After the approval works for real customers |
| The agreement signed there | Arka's side |
| Photos of our finished houses with the same structure | He has to choose them, with the owners' yes |
| The design on the lead's page in Arka | "A note only for now" |

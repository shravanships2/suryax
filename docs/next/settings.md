# Every setting of the app, and where it goes in 7.0.0

Agent 3, 27 Dec 2026, written before the build. The brief: "List every setting the app has today and decide for each: keep, move, merge or remove. Then arrange them in three clear places."
Found by reading `PL.SETTINGS`, every `A.saveSettings()`, every key a phone stores, and every number the engine takes that no screen shows.

| Place | Whose | Opened from | Kept in |
|---|---|---|---|
| **Company settings** | The CEO alone (right `suryax.manage`); everyone else reads them, "Set by the company" | Home, Menu | Arka, one body with a version; the last copy on each phone |
| **Plan settings** | Whoever works on the plan | The plan's menu | The plan |
| **Phone settings** | The person with the phone | Home, Menu | This phone, never sent |

App settings, its six heads and its thirteen parts are gone. In each place the common ones stand in front, the rest under **More**.

**How a changed company setting reaches a plan.** *New plans*: only a plan made after the change has it. *Pinned*: the plan keeps the value it was made with (new in 7.0: `plan.rules`; to 6.21 these were read
fresh, so a changed clearance changed every old plan). A plan from before 7.0 keeps the values its phone had on the day of the update. *Fresh*: read each time, also for an old plan: it says who the company is and
what is offered today, not how the roof was worked out.

## 1. Company settings

In front: Company, Design link, Design PDF and video, Structure types, Panel models, Cities, Defaults for new plans. Under More: Column spacing, Inverters, Clearances, Sun and generation, Electrical layout.

| Setting (key) | Today | How often | Decision, and why | Reaches a plan |
|---|---|---|---|---|
| Logo, name, phones, website (`company.*`) | Company | Once | Keep | Fresh |
| Contact for design queries (`company.ask*`) | Company | Rarely | Keep, same part | Fresh |
| Additional notes (`company.points`) | Design PDF and video | Rarely | Keep | Fresh |
| Notes and approval page (`approval`) | Design PDF and video | Once | Keep as the company's; a plan may have its own (2) | Fresh |
| Annual shade analysis, Monthly generation (`pdfYear`, `pdfGen`) | Same, each a list of two | Once | Keep; a switch in place of a list: one tap, not two | Fresh |
| Measurement tolerance (`tolerance`) | Same | Once | Keep; a plan may have its own (2) | Fresh |
| Video music, Sun path in the video (`videoTrack`, `videoPath`) | Same | Rarely | Keep; the second as a switch | Fresh |
| Design page address (`designPage`, Arka's `design_host`) | Design link | Once | Keep, and its own way to Arka; not written by SuryaX Test | Fresh |
| Next steps (`linkSteps`) | Design link | Rarely | Keep | Fresh; a link sent before keeps its own (but for the two lines taken out on 27 Dec) |
| Structure types with their parts, tables, coatings, availability (`types`) | Structure types | A few times a year | Keep | New plans (a plan has a copy of its type) |
| Site-cut sizes, column extension: availability (`siteCut`, `colExt`) | Structure types | Rarely | Keep | Fresh: what is offered |
| Column spacing (inside `types`), its confirmation (`spacingOk`) | Column spacing | Once a supplier | Keep, under More | New plans |
| Panel models (`panels`) | Panel models | A few times a year | Keep | New plans |
| Default panel (`panel`) | Two places: Panel models, "Set as default", and Defaults | Rarely | **Merge** into Defaults; the list marks it | New plans |
| Default structure (`typeId`, `structure.kind/front/back`) | Two places: a type's page and Defaults | Rarely | **Merge** into Defaults; the list marks it | New plans |
| Default inverters (`inverter`) | Three places: Inverters, Defaults, Electrical layout | Rarely | **Merge** into Inverters | Fresh: a part with no make of its own |
| Civil block, column extension of new plans (`structure.civil/extra`) | Defaults | Rarely | Keep | New plans |
| Floor height, parapet height and thickness (`floorH`, `parapetH`, `parapetT`) | Defaults | Rarely | Keep | New plans; thickness pinned |
| Electrical layout on new plans (`elecNew`) | Defaults | Once | Keep; a switch | New plans |
| House position locked (`lockHouse`) | Defaults | Rarely | **Move** to the phone: it is about the finger, not about a plan | |
| Clearances: parapet, around objects, above objects and walls, side of the steel, block to a tank or pipe; empty slots (`wallGap`, `itemGap`, `clearance`, `steelClear`, `tankGap`, `emptyAt`) | Clearances | Rarely | Keep under More; a plan may have its own (2) | **Pinned** |
| Units per kW a year of Agra (`unitsPerKwp`) | Sun and generation, and shown again in Cities | Yearly | **Merge** into Cities: Agra is a city as the others | **Pinned** |
| Cities: units, state, place, a new city (`cities`) | Cities | Yearly | Keep. The CEO alone (to now whoever had Arka's right for Settings) | **Pinned**: units |
| Shade check hours (`checkFrom`, `checkTo`) | Sun and generation | Once | Keep under More | **Pinned** |
| Cable to order: extra, each end (`cableRule`) | Electrical layout | Once | Keep under More | Fresh, as today (the Electrical layout is not touched) |
| Pending setup | First on App settings | | Keep, for the CEO only: nobody else can act on it | |

## 2. Plan settings

A new sheet for what had no place or was hidden, not a second place for what the tabs hold. **Panel, structure, system size, orientation, city, floor height stay where the work is** (Solar, Build).

| Setting | Today | Decision, and why |
|---|---|---|
| Parapet clearance of this plan (`solar.wallGap`) | A cell of the Solar tab | Keep there and list it here: one number, one pad, two doors |
| Clearance around objects, empty slots | Company only | **Add.** The customer wants two feet free round the tank to clean it: today that changes every plan of the company |
| Clearance above objects, side of the steel, block to a tank | Company only | **Add**, under More: a tight roof, agreed on site |
| Measurement tolerance | Company only | **Add.** A roof measured by laser is not ±300 mm, one counted from the ground is worse; it is printed |
| Notes and approval page | Company only | **Add.** This customer signs on paper today: the page apart, for him only |
| Electrical layout on or off | A row of the plan's menu | **Move** here: it is a setting of the plan |
| Shade check hours, units per kW a year | Nowhere | **Show**, under More, "Set by the company"; where the company's have changed since, one tap takes them |

Where a value is not the company's of today the row below says it, **"Company: 300 mm"**, and one tap goes back to it.

## 3. Phone settings

In front: the account, City for new plans, Feet beside mm, Keep the screen on, High contrast. Under More: House position, Eye height, 3D quality, Guide mode, Backup folder, Videos and design PDFs, Device check, Licences.

| Setting (key) | Today | Decision, and why |
|---|---|---|
| Name and Log out; without Arka the name typed (`executive`) | Device | Keep, first |
| Feet with mm (`feet`) | Device | Keep; a switch |
| Unit of the number pad (`unit`) | The pad remembers it | Keep so: no row, the pad's own switch is the setting |
| Eye height (`eyeH`) | Device and the height tool | Keep both doors: the tool asks it where it is used |
| 3D quality, Guide mode (`quality`, `guideMode`) | Device | Keep under More |
| Backup folder, Videos and design PDFs, Device check, licences | Device; the foot of App settings | Keep under More |
| House position (`lockHouse`) | Defaults for new plans | **Move** here |
| City for new plans (`city`) | Fixed: Agra | **Add.** A person in Lucknow chose the city again on each plan without a lead, and Home showed the sunrise of Agra |
| WhatsApp or WhatsApp Business (`suryax.chatapp`) | Share, Send to; the phone remembers the last | Keep there: it is chosen where it is used |
| Keep the screen on (`awake`) | Nowhere | **Add.** With the tape in both hands the phone locks between two numbers. On; ten minutes without a touch and the phone sleeps as usual |
| High contrast (`contrast`) | Nowhere | **Add.** Grey letters cannot be read on a roof at noon: the greys go dark, the lines stronger. Off |

## 4. Set in code, on no screen

| What | Decision, and why |
|---|---|
| The company's own place (`location`, Agra) | Stays in code: every plan from before 7.0 takes its sun from it |
| Orientation of new plans (`facing`: along the walls) | Stays: the Solar tab changes it per plan |
| Clear height over a room 300 (`roomClear`) | Stays: an engineering limit, nobody has asked |
| Names of executives (`executives`) | **Remove**: read by nothing |
| Way past a civil block 600 (`walkway`) | Stays: nothing reads it, but the mark of every design that was sent counts it; without it each link would say "Plan changed" |
| Rows and portrait of a new structure, steel (`structure.rows/portrait/steel/set`) | Stay: they follow the structure type |
| Inverter list and sizes, DC to AC ratio 1.25, column extension limits, tank sizes, usual sizes of objects, first objects by city, error of each way of measuring | Stay: data with a source, not a choice |
| Month tables, share of direct sun | Stay: a city takes the nearest table; the CEO sees which |
| Words of the message, terms on the customer's page | Stay: his texts, changed on his word |

## 5. What a visit showed (section 2 and 3 come from it)

Measuring alone with a tape: the screen locks, the sun washes out grey text. The customer changes his mind: size, panel, structure and height are on the Solar tab; space round the tank and the signature on paper were not
to be had. Another city: units and sun come with the city, the default did not. Rain: the plan is saved with each change and opens where it was left; nothing to set. A second person goes on with the plan: **Measured by** was
free text; their name is now one tap in Customer.

Not added: shade check hours per plan (a person could make a shaded roof look free of shade), text size (a third size of everything would have to fit 360 px), pages of the PDF per plan beyond the approval page (nobody asked).

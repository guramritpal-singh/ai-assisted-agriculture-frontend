# Expert guide

Experts read what the PAU booklets say, ask questions of them, update each crop's stages and tasks, answer farmers' photos, and check farmers' tips. These pages show how, step by step.

## Getting started {#expert-start}

### Sign in as an expert {#expert-sign-in}

1. Open Crop Guide and enter the **Username** and **Password** you were given.
2. Press **Sign in**. The app opens the **Knowledge base**. If you were on your way to another page, it opens that page.
3. If the two do not match, you see "Wrong username or password."

> Farmer accounts cannot use the expert pages. A farmer who opens one sees "This page is not available for your account."

### The menus {#expert-menu}

The menu at the top has nine items:

- **Knowledge base**: browse and search what the PAU booklets say.
- **Ask AI**: ask a question and get an answer written from the booklets.
- **Pending queries**: the Expert desk. It opens on the farmers' photos waiting for an answer.
- **Irrigation rule**: the wheat irrigation and rain rule, and what it says for each wheat crop.
- **Weather notices**: the AI Expert's do now and wait notices, for you to approve or reject.
- **PAU bulletin**: upload PAU's weekly weather bulletin, check the advice and publish it.
- **Problems**: tasks farmers say are wrong. Fix the crop cycle by hand, then mark the reports **Fixed**, or **Dismiss** them.
- **Tips**: tips farmers shared, for you to check.
- **Advice check**: the confidence of the app's advice, and hiding advice from farmers.

The button beside the menu changes the language: it reads **ਪੰਜਾਬੀ** when you are in English, and **English** when you are in Punjabi. Some pages stay in English.

Press your name at the top right to open your profile menu:

- **Farmers**: the farmers and the stages of their crops.
- **Update crop cycle**: change a crop's stages and tasks, then publish.
- **Products**: not ready yet.
- **Help**: these guides.
- **Sign out**.

### The ? buttons and this guide {#expert-help}

- Press a **?** beside a heading or a box to read what it means. Press **More in Help** to open that part of this guide.
- On the **Help** page, **For experts** is this guide and **For farmers** shows what farmers are told. Use **Contents** to jump to a part, or type in **Search the help, e.g. sowing date**.

## Knowledge base {#expert-knowledge-base}

### Browse what the booklets say {#admin-knowledge}

Use **Knowledge base** to check what the PAU booklets say before you answer a farmer or change a crop cycle. It only reads; nothing you do here changes the booklets. Admins add the booklets.

1. Press **Knowledge base** at the top.
2. Each booklet is a tree of its headings, e.g. crop, then part, then topic. Next to the booklet's name you see how many sections and passages it has. Press a heading to open it, and a section to read its text as it was stored.
3. To narrow the tree, choose a crop or type a few letters in **Find a heading**.
4. To read on, press the **←** or **→** button under a section. Each names the section before or after it.

Beside each heading and in the section's top line you see the pages it covers, e.g. *p. 12–14*. These are the page numbers printed in the booklet. If the pages show none, you see the PDF page instead, e.g. *PDF p. 3–4*.

> If the page says "No sections yet", no booklet has been read yet; ask an admin. If it says the document library is not set up on this server, ask whoever looks after the server.

### Search the knowledge base {#admin-kb-search}

1. At the top of **Knowledge base**, type a question, e.g. *Which herbicide controls gulli danda in wheat?*
2. Choose a crop, or leave it on **Any crop**, and press **Search**.
3. You get the passages that answer the question, best first, with the booklet and page each came from. Press a heading to read that section in a window over the page. Close it with **✕** or the **Esc** key.

The farmers' chat and **Ask AI** find their passages with the same kind of search. Only booklets that an admin left **In search** are searched. Under each result a small line says how it was found:

- **meaning** means the passage is about the same thing as your question. The number is its place in that list, and the figure in brackets is how close it is (nearer 1 is closer).
- **words** means it contains your words. The number is its place in that list.

A result found in only one of the two is still shown. If nothing is found you see "Nothing found for" and your question.

> On **Update crop cycle**, some task pages open their section here. See **Check the source page**.

## Ask AI {#expert-ask-ai}

### Ask a question {#expert-ask}

**Ask AI** opens **Ask PAU research assistant**. It answers technical questions from the PAU Package of Practices booklets in the knowledge base.

1. Press **Ask AI** at the top.
2. Type your question, or press one of the example questions to ask it straight away.
3. To look in one crop's parts of the booklets only, choose the crop in the box below the question. Otherwise leave **Any crop**.
4. Press **Enter** or the arrow button (**Send**). **Shift + Enter** starts a new line.
5. You see "Looking in the PAU booklets…", then "Writing the answer…", and the answer appears as it is written. The square button (**Stop**) stops it.
6. To follow up, type the next question in the same chat. The chat so far is used to understand it.

The answer is written in the language the app is in. In Punjabi, names of products and varieties, units and numbers stay in English letters and digits.

> Crop choices appear only when the knowledge base has crops marked.

### Check where an answer comes from {#expert-ask-sources}

1. The small numbers in an answer are citations: each points to a passage of a booklet.
2. Press **Sources** under the answer. It shows how many there are, e.g. **Sources (3)**.
3. Each source gives its numbers, the booklet, the page and the headings it is under.
4. The sources are not links. To read the passage, open **Knowledge base**, find the heading with **Find a heading**, and read the section.

> Answers are written by AI from the booklets only. Check the cited passage before advising a farmer. If the booklets do not cover your question, the answer should say so. Do not take that to mean there is no recommendation anywhere.

### Your chats {#expert-ask-chats}

- Your chats are listed beside the conversation under **Today**, **Yesterday**, **Previous 7 days** and **Older**. Each is named after its first question. On a phone, press **Chats** to see the list.
- Press a chat to open it again.
- Press **+ New chat** to start on a new subject.
- Press **×** beside a chat to delete it, then confirm.

## Update crop cycle {#expert-manage-crops}

### What a crop cycle is {#expert-crop-cycle}

A crop cycle is a crop's timeline from PAU: what happens, and when, from sowing to harvest. It is what you change on **Update crop cycle**.

- Days are counted from sowing. Day 0 is the sowing day (for paddy, the transplanting day). A day below 0, e.g. -7, is before sowing.
- **Stages** are the parts of the crop's life, each running from one day to another, e.g. Tillering, days 41 to 60.
- **Tasks** are the jobs, each due on a day, with a window of days around it.
- Each crop has one **live** version of the cycle.
- When a farmer adds a crop with a sowing date, the app turns the live version into that farmer's own dated task list: due date = sowing date + day.
- The farmer keeps that version, even after you publish a new one.

> A farmer who adds a crop already under way sees tasks whose window has passed as skipped. The sowing day's task (day 0) is marked done if the sowing date is today or earlier.

### The crop tiles {#admin-editions}

A version (also called an edition) is one set of a crop's stages, tasks and varieties. Farmers use the **live** version. On **Update crop cycle** there is a tile for each crop that has a live version.

1. Press your name at the top right, then **Update crop cycle**.
2. Each tile shows the crop, the date its version went live (**Live since**) and how many farmers' crop records follow that version.
3. **Update in progress** means a working copy of this crop is not yet published.
4. Each tile has a **History** button and an **Update** or **Continue update** button.

### Update a crop's stages and tasks {#expert-update-crop-cycle}

1. Press **Update** on the crop's tile. A working copy (draft) of the live version is made and opened. It is named with today's date, e.g. *Updated 21 Dec 2026*. Farmers do not see it.
2. If the crop already has a draft, the button reads **Continue update**. It opens that draft, so you carry on where you or a colleague left off.
3. Change the stages, tasks and varieties. Each change is kept in the draft when you press its save button.
4. Press **Publish** when it is right, or **Discard** to throw the draft away.
5. Press **← All crops** to go back to the tiles. The draft stays until it is published or discarded.

### Check the stages {#admin-stages}

**Stages** show when each stage runs, counted in days after sowing, e.g. *0 to 25*.

1. To change the days, type in the two day boxes on the row, then press **Save** on that row.
2. To change the name, press **Edit** beside the stage, change the names, and press **Save names**.
3. To add a stage, press **Add stage**, fill in the boxes, then press **Add stage**.
4. To remove one, press **Edit**, then **Delete stage**, and confirm. Its tasks are deleted with it.

### Check the tasks {#admin-tasks}

**Tasks** show each task's due day (counted from sowing) and its window. The farmer's app shows the task from that many days before the due day to that many days after it. A task due on day 21 with a window of 7 shows dates for day 14 to day 28.

1. To change the days, type in the **Day**, **Window** or **Page** box on the row, then press **Save** on that row.
2. To change anything else, press **Edit** beside the task, then press **Save task**.
3. To add a task, press **Add task**, fill in the boxes, then press **Add task**.
4. To remove one, press **Edit**, then **Delete task**, and confirm.

> Save the days on the row before you press **Edit**.
> Some tasks list different days by sowing date under their name. Saving a new **Day** or **Window** replaces that list: one day then applies to every sowing date. Changing only the **Page** or the text keeps it.

### Check the source page {#admin-source-page}

A task's **Page** is the booklet page its days came from, e.g. *p. 14*. A dash means no page is given.

- In a draft that Claude wrote from a booklet, press **Open section** under the page to read that part in the **Knowledge base**. In a published version of such a draft, press the page number itself.
- In a copy you made with **Update**, the page shows without a link. Find the part in the **Knowledge base** yourself.

If you change a task's days, change its page too if it is wrong.

### Sowing window of the crop {#expert-crop-sowing-window}

**Sowing window**, above the stages, is when the crop is usually sown according to PAU. A farmer who sows later is told that the crop is late. In a draft, choose a month and a day for both ends (or for neither) and press **Save**. A variety with its own sowing window uses that instead.

### Varieties {#admin-varieties}

**Varieties** lists the version's varieties with **Days to maturity** and **Sowing window**. In a draft you can change them.

1. Change the name, the days or the dates on a row and press **Save** on that row.
2. To add one, fill in the last row (**New variety**) and press **Add variety**.
3. To remove one, press **Delete** on its row and confirm.

> A live or retired version's varieties cannot be changed.

### The fields you can change: stages {#expert-crop-cycle-fields}

Only a draft can be changed. A live or retired version is read only. Changes reach farmers only after **Publish**, and then only crops started afterwards: moving a task's day does not move it for farmers already growing the crop.

- **From day** and **To day**: the first and last day of the stage, in whole days from sowing. Both are needed. The end cannot be before the start. They decide which stage the farmer's crop is shown in.
- **Code** (only in **Add stage**): a short fixed name the farmer does not see. Needed. 2 to 40 capital letters, digits and underscores, starting with a letter, e.g. LATE_TILLERING. It cannot be changed later, and cannot repeat in the version.
- **Name (English)**: the stage's name farmers see. Needed.
- **Name (Punjabi)**: the name in Punjabi. Optional; without it, Punjabi readers see the English.

Messages you may see:

- "The code is capital letters, digits and underscores, starting with a letter, e.g. LATE_TILLERING."
- "Give the first and last day."
- "The stage ends before it starts"
- "This edition already has a stage" and the code.
- "An edition needs at least one stage": the last stage cannot be deleted.

### The fields you can change: tasks {#expert-fields-tasks}

- **Day** (**Due day after sowing** in **Add task**): when the job is due. Needed. Whole days from sowing; below 0 means before sowing.
- **Window** (**Days before and after it** in **Add task**): 0 or more. The farmer's dates run from this many days before the due day to this many days after. Once the last date passes, an open task shows as overdue.
- **Page** (on the row): the booklet page, up to 20 characters, e.g. 12-14. It also changes the **Source** line the farmer reads. Emptying the box does not remove a saved page.
- **Code** (only in **Add task**): needed, same rule as a stage code, e.g. WHEAT_ZINC_SPRAY. It cannot be changed later.
- **Kind**: irrigation, fertilizer, spray, scout, photo, weed, harvest or other. It sets the coloured mark beside the task. A **harvest** task's day also gives the expected harvest date when the farmer's variety has no days to maturity. The kind **photo** does not by itself ask for a photo.
- **Stage**: the stage the task is listed under.
- **Title (English)**: the task's name farmers see. Needed.
- **Title (Punjabi)**: optional; without it the English is shown.
- **Instructions (English)** and **Instructions (Punjabi)**: what to do. The farmer reads it under **Advice**. Optional, up to 4000 characters each. Write plain text: marks such as ** show as typed. Empty the box to remove the text.
- **Advice for a late-sown crop (English)** and **(Punjabi)**: optional. Shown in place of the instructions when the crop was sown after the usual sowing window; leave empty to show the same advice. Same limit as the instructions. It is checked like the normal advice, together with it, with one confidence number for the task.
- **Weather rule**: optional, in its own block under the task's fields. See **Weather rules on a task** below.
- **Requires a photo**: tick it to give the farmer an **Ask Expert** button on the task.
- **Moves with the crop's stage**: when a farmer's crop is behind or ahead and they move the dates, ticked tasks move too. Untick it for sprays, weed control and work fixed by date. In **Add task** it starts unticked for the kinds weed and spray.

When you change the English, change the Punjabi too.

> The photo guide (how to take the photo) cannot be changed here. A copy keeps the live version's guide; it shows only while **Requires a photo** is ticked. A task you add has none, and its **Source** reads "Added by hand".

Messages you may see:

- "The code is capital letters, digits and underscores, starting with a letter, e.g. WHEAT_ZINC_SPRAY."
- "Give the due day and the window."
- "This edition already has a task" and the code.
- "The task needs an English title"

### Weather rules on a task {#expert-weather-rule}

A weather rule makes a task show a weather notice to the farmer: **do now** (the weather calls for the job) or **wait** (hold it back). A task can have one rule. Press **Edit** on the task and fill the **Weather rule** block. It has its own **Save weather rule** and **Remove weather rule** buttons; **Save task** does not save it. Only a draft can be changed.

- Enter only PAU's figures. Nothing is filled in by default.
- **Effect**: **Do the task now** or **Wait**.
- **Days in a row** (1 to 7) and **Look ahead, days** (1 to 7): that many forecast days in a row, within the days looked ahead, must each meet every figure you set.
- The figures: temperature in °C, humidity and chance of rain in %, rain in mm. Set at least one; leave the rest empty.
- **Watch from day** and **Watch to day**: days after sowing. Give both or neither. Leave empty to watch from just before the task's window until it ends.
- **Message to the farmer (English)** is needed; **(Punjabi)** is optional. Up to 1000 characters each.

The message and the figures are checked like the advice. A farmer sees the notice only while the task is still to do and the forecast for their district meets the rule. One notification is sent to the farmer then, and not again for that task within 7 days.

### AI weather notices {#expert-ai-weather}

When a task has no expert weather rule, the AI Expert can stand in. Twice a day it reads the district's forecast and PAU's text for the task, and may raise a **do now** or **wait** notice. You see them on the **Weather notices** page, in the menu at the top.

- It says nothing unless PAU's text gives a weather reason.
- It never names a product or an amount.
- In person mode, you **Approve** or **Reject** each notice before farmers see it.
- In auto mode, a notice that passes the checks goes out at once, and you can **Take down** one that farmers are seeing.
- An expert's own weather rule always replaces the AI for that task.

### The fields you can change: varieties {#expert-fields-varieties}

- **Variety** (the name box): needed, up to 100 characters, e.g. PBW 826.
- **Days to maturity**: 1 or more. Optional. It gives the farmer's expected harvest date.
- **Sowing window**: a **from** and a **to** date, each a month and a day. Optional: give both or neither. It may run past the new year.

Messages you may see:

- "The variety needs a name"
- "Give both ends of the sowing window, or neither"
- "Sowing dates must be month-day, like 10-25": for a date that does not exist, such as 31 February.
- "Only a draft can be changed: crop records follow this edition's days": the version is no longer a draft, perhaps because someone published it.
- "Claude is still drafting this edition": wait for it to finish.

### Review a draft {#admin-review}

1. Open the draft with **Continue update** on the crop's tile.
2. Compare the columns. **Live** shows the days farmers use now. **This edition** (for stages), **Day** and **Window** (for tasks) show the draft's days. Rows whose days differ are marked.
3. In a draft Claude wrote, read **Claude's summary**. It also says how many rows differ and how many tasks give a booklet page.
4. Read **Claude's note** on a row to see why Claude chose those days, and check the **Page**. A copy you made yourself has no summary and no notes.

### Publish a draft {#admin-publish}

1. Review the draft.
2. Press **Publish** and confirm.
3. The draft becomes the live version. The one that was live becomes **Retired**.

What publishing does for farmers:

- Crops started **after** you publish use the new days, and so does the crop guide.
- Crops already sown **keep the version they started with**. Their tasks do not move.

You cannot publish a draft that is still being drafted or has failed.

### Discard a draft {#admin-discard}

1. Open the draft and press **Discard**, then confirm.
2. The draft is deleted. This cannot be undone.

Only a draft can be discarded. Farmers are not affected. A live or retired version is kept, because crops are following its days.

### See a crop's other versions {#expert-versions}

1. On the crop's tile press **History**. The number beside it counts the versions in the list.
2. The list starts with the live version. Each line shows the name, **Live**, **Draft** or **Retired**, and a date.
3. Press a version to open it. Its stages, tasks and varieties appear. A live or retired version can only be read.
4. Press **← All crops** to go back.

The draft behind **Continue update** is not in this list. An open version has a badge: **Live**, **Retired**, **To review** (a draft), **Claude drafting…** or **Drafting failed**. A draft that was not drafted by Claude also says **Made by hand**.

### Drafts written by Claude {#admin-drafting}

An admin can have Claude draft a new version from a PAU booklet. You review it and publish it.

- While Claude reads the booklet, you see **Claude drafting…**. This takes a few minutes, and an open draft updates by itself.
- When it finishes, the draft shows **To review**.
- If you see **Drafting failed**, the reason is shown. Press **Discard**; an admin can draft again.
- If the server was restarted while Claude was drafting, the draft stops. Tell an admin.

Nothing reaches farmers until a draft is published.

## Pending queries: answering farmers {#expert-answering}

### What the Expert desk is for {#expert-desk}

**Pending queries** in the menu opens the **Expert desk** on its first tab.

- **Waiting** shows the photos and notes farmers sent, oldest first, for you to answer.
- **Replied** shows the answers already sent, newest first.
- Press the **?** under the tabs to read about the tab that is open.

**Weather notices** and **Tips** have their own pages, in the menu at the top.

### Who sends the answers {#expert-reply-mode}

The top of **Waiting** says whether a person sends every answer or the AI Expert sends those that pass every check. Only an admin can change this, under **Configuration**.

### Questions that come back {#expert-returned}

A farmer can say that an answer from the AI Expert did not help. The question then returns to **Waiting**, marked **Farmer said the AI answer did not help**, for a person to answer.

1. Open it. Above the form are the answer the AI Expert sent and the farmer's comment, if they wrote one.
2. The boxes start empty. To start from the previous answer, press **Use previous answer**, then change what is wrong.
3. Check every box, including **Product**, and press **Send answer**.

### Answer a waiting photo {#expert-queue}

1. Press **Pending queries**; it opens on **Waiting**. A count shows how many queries are waiting, oldest first. Each row shows a small photo, the field, district, crop, days after sowing, the date, the task if there is one, and the start of the farmer's note. Press **Answer** (or the row) to open a query with the full photo and note; **Close** shuts it, and anything you typed is lost. One query is open at a time.
2. If there is an AI draft, check it first: see **The AI draft** below. Under **What it is**, write what the problem is. Pick from the suggestions or type your own.
3. Add a **Comment for the farmer** and the **Advice** if you want to.
4. To recommend a product, choose it under **Product**, and write how to use it in **Advice**.
5. Add the **Source (e.g. PAU Package of Practices, page)** if you can.
6. Press **Send answer**. The query leaves the list.

> To check what the PAU booklets say before you answer, use **Knowledge base**.

> Once answered, a query cannot be answered again. If another expert answered it first, you see "Another expert has already answered this one".

### The AI draft {#expert-ai-draft}

An AI prepares a draft answer for each farmer's query. It can be wrong. When you send an answer you are responsible for it: check every box before you press **Send answer**. For answers the AI Expert sends by itself, see **Who sends the answers**. The **score** out of 10 says how well the draft's claims are backed by PAU booklets and trusted sources; 6 or more is the bar. It is not the chance that the answer is right.

- Each **Waiting** row says where the AI is: **AI working** (with the step it is on), **AI draft ready** (with the score), **AI needs more from the farmer** or **AI could not draft**.
- When a draft is ready as you open a query, the boxes are already filled from it. Change anything you want. If it warns why to look closely, check that first.
- If the draft is ready or changes while the query is open, nothing you typed is touched. Press **Use AI draft** to put it in the boxes; this replaces what is in them.
- If the AI's product is not PAU-approved, it is not selected under **Product**. Check what the advice text says about it.
- You can answer by hand at any time, without waiting for the AI. If it could not draft, or needs more from the farmer, it says why; press **Try again** to have it start over.
- When PAU's weekly bulletin has points for the query's crop, an open query shows them folded under **PAU bulletin this week**, each with the date it is valid until.
- **How the AI got here** shows its steps, including the research, weather check, critique, fact check and safety check, and the sources it used. Press a step to read more. It stays with the answer under **Replied**. The AI writes these notes in English.

### Look at the answers sent {#expert-replied}

The **Replied** tab lists the answers already sent, newest first. Each row shows a small photo, the field and date, what you said it is, who answered and when, and **Farmer feedback** if the farmer has given any. **Sent by the AI Expert** marks an answer no person checked before it went; **AI draft used by a person** marks an answer a person sent where there was an AI draft. Press **View** (or the row) to open it with the full note, the answer and its advice, and what the farmer said about each piece of advice. You can read these answers, not change them.

### What the farmer sees next {#expert-farmer-sees}

1. The farmer's record changes from *Waiting for an expert* to your answer: what it is, your comment, the advice, and the product and dose.
2. Later the app asks the farmer **Did you follow this advice?** (**Yes**, **No** or **Not sure**) and whether it helped. A later answer from the farmer replaces the earlier one.
3. If you left **Advice** empty, the farmer sees only what it is and your comment.

## Farmers' tips {#expert-tips}

### Review a tip {#expert-tips-review}

1. Press **Tips** at the top. Tips waiting for review come first, then drafts, live and retired ones.
2. Each card shows the crop, the stage, who it is from, and its status. **When** is the sign the farmer saw; **Then** is the advice.
3. A tip a farmer shares always starts as *Waiting*. Other farmers do not see it as advice until you make it live.

### Make a tip live, send it back or retire it {#expert-tip-actions}

1. Press **Make live** if the tip is right and safe to share. Farmers may then see it.
2. Press **Back to review** to take a live or retired tip off while you think again.
3. Press **Retire** when the tip is wrong or out of date. It stays in the list as *Retired*.

> Buttons that would not change anything are not shown, e.g. a live tip has no **Make live**.

## Alerts {#expert-alerts}

### Publish an alert {#expert-alert-write}

1. Open **Alerts**. Under **New alert**, write a **Title** and, if needed, a **Message**.
2. Choose the **District** and **Crop**, or leave **All districts** and **All crops**.
3. Choose the **Severity**.
4. Check the **From** date. It starts as today. Add an **Until** date if the alert should end.
5. To see the translation first, press **Check translation**. A **Punjabi version** or **English version** appears for you to correct. If you then change the title or message, press **Translate again**.
6. Press **Publish**. The alert joins the list below.

> Farmers get the alert in their own language. If you publish without checking, it is translated automatically. If translation is not available, the alert is sent as you wrote it.

> A farmer sees an alert on **Today** once its **From** date has come, if it is for one of their districts and one of the crops they are growing. The **Until** date must not be before the **From** date. A published alert cannot be changed or removed on this page, so check it before you press **Publish**.

## PAU weekly bulletin {#expert-bulletin-section}

### Upload PAU's weekly bulletin {#expert-bulletin}

Open **PAU bulletin** in the menu, choose PAU's weekly weather bulletin (a PDF of up to 5 MB and 20 pages) and press **Upload**. The AI then reads it into a list of advice points, which can take a minute or two: the page updates by itself, and you may leave it and come back. Nothing reaches farmers until you publish. Farmers then read the points under **Bulletins** in their menu, and see the task notices on their tasks.

- The same file cannot be uploaded twice, and a scanned PDF with no readable text is refused.
- Press a bulletin in the list to open it.
- If reading it **Failed**, the reason is shown: press **Try again**, or **Delete**.

### Review and publish it {#expert-bulletin-review}

While the bulletin is a **Draft**, check every point against **Open the bulletin**, correct it and press **Save** on its row. **Drop** leaves a point out, and **Restore** brings it back. Saving changed English clears its Punjabi. Then press **Check translation** to fill in missing Punjabi, read it, and press **Publish**. A bulletin cannot be published until every point going to farmers has Punjabi.

- **Not found word for word in the PDF — check it**: the text could not be matched with the PDF, so the AI may have changed or made up something. Compare it with the bulletin, then correct it, press **I have checked this**, or **Drop** it. You cannot publish until every such point is dealt with.
- **Stored only**: no farmers grow this crop in the app yet.
- Tick **Make this a task for farmers** to give farmers the point as a task of this week, which they mark done or skipped. Write a short title in English (at most 120 characters) and press **Save**; **Check translation** then fills in the Punjabi title, which you can edit (you may also write it yourself). The bulletin cannot be published while such a point lacks either title. After publishing, the point shows how many farmers answered **Done**, **Skipped** or have **Not answered**.
- On a **Wait** point of a published or archived bulletin, **Held by … farmers** says how many farmers are holding a task because of it.
- The **task notice** is the short line shown on a farmer's task. It is at most 300 characters, in each language. Never put a dose or an amount of a product in it: doses never appear on task notices.
- While it is valid, a bulletin notice takes precedence over weather rules and AI weather notices.
- **Valid until** is the last day of the whole bulletin. It starts as the latest date of its points; change it while the bulletin is a draft and press **Save**. It may be from the issue date to 31 days after it, and no point can be given a later **Until** date. You cannot publish without a date that is today or later.
- After that date farmers stop seeing the bulletin's points and task notices. Publishing a new bulletin replaces the one shown before at once, even if that one had not expired.
- The list has two tabs. **Current** holds uploads and drafts you are working on and the bulletin in force. **Archive** holds the rest, with the reason: expired, replaced by a newer bulletin, or withdrawn.
- A published bulletin cannot be edited. **Withdraw** takes its advice away from farmers. It is final: it cannot be published again, and the same file cannot be uploaded again. A draft or a failed upload can be deleted.

## Varieties & products {#expert-catalog}

> The **Varieties & products** tab is hidden on the Expert desk for now.

### What this tab holds {#expert-catalog-about}

- Varieties are listed for one crop at a time. Choose the crop at the top of the list if there is more than one.
- Products are the medicines and fertilisers you can recommend in an answer. Only PAU-approved ones are offered there.

### Add a variety {#expert-add-variety}

1. Choose the crop, then find **Add a variety**.
2. Write the **Name**. **Duration (days)**, **Sowing from** and **Sowing until** are optional.
3. For the sowing window give both ends (a month and a day each), or neither.
4. Press **Add a variety**.

### Add a product {#expert-add-product}

1. Find **Add a product** and write the **Name**.
2. Fill in **Active ingredient**, **Category**, **Label dose** and **Restrictions** if you know them.
3. Tick **PAU-approved** only if the PAU booklets approve it.
4. Press **Add a product**. It shows as *Approved* or *Not approved*.

> A product that is not PAU-approved cannot be recommended in an answer.

## Farmers {#expert-farmers-section}

### Look at a farmer's crops {#expert-farmers}

1. Press your name at the top right, then **Farmers**. You see every farmer with their village, phone number and the stage each crop is in.
2. To find one, type in the search box. It looks at the name, the father's name, the village and the username. If nobody matches, you see "No farmer matches your search."
3. Press a farmer to open them. Under **Active crops** each crop shows the plot, when it was sown or planted, and when harvest is expected.
4. Under each crop, the stages are listed in order with their tasks and dates. The stage the crop is in now is marked with a dot.
5. Press **← All farmers** to return to the list.

> This view is only for looking. Experts cannot mark a task **Done** or **Skip** or add a photo; the farmer does that. A farmer with no crop shows "No active crop" in the list, and "This farmer has no active crop." when opened.

## Irrigation rule {#expert-irrigation-section}

### The irrigation rule page {#expert-irrigation-rule}

A fixed rule joins PAU's wheat irrigation table with the sowing date, soil, previous crop, recorded irrigations and rain. Farmers see its result when its confidence is 6 or more.

1. Press **Irrigation rule** at the top. It is also linked from **Update crop cycle**.
2. **Settings** holds the numbers PAU does not give. Each has a line saying what it does. **Not decided yet** shows what happens until you decide.
3. Change what you need and press **Save**. The results are worked out again, and the page shows who changed the settings and when.
4. Each card under **Results for wheat crops** shows the rule's window beside the window in the crop timeline, and the reasons. Press a result above the cards to see only those crops.

The results:

- **Late**: the rule's window has passed.
- **Due**: inside the window, with nothing to wait for.
- **Wait for rain**: inside the window, but enough rain is forecast soon.
- **Windy**: inside the window, but today is too windy.
- **Not yet**: the window has not started.
- **Finished**: no more irrigation, because the next one would fall after the last date for it.
- **Not known**: the rule cannot say; the card gives the reason, such as no soil type or rain figures missing.

Each card also shows the confidence out of 10 and what lowered it. It starts at 8, and loses points when the irrigation date is only the day a task was ticked, rain is not confirmed, there is no forecast, or the result rests on a number nobody has decided. A crop that is **Not known** has no number.

## Advice check {#expert-advice-section}

### The Advice check page {#expert-advice-check}

Advice reaches farmers without an expert approving it first. Each piece has a confidence from 0 to 10 for how well PAU's booklets support it, and farmers see 6 or more. On this page you can see why, and hide what is wrong.

1. Press **Advice check** at the top.
2. The line at the top says whether scoring is on and how many are waiting. While some are waiting, the page refreshes by itself.
3. Narrow the list by state or by crop. The lowest confidence comes first.
4. Each card shows the English and Punjabi text. Press **What was checked** to see every claim, whether PAU supports it, the words relied on, and the booklet and page.
5. Press **Check again** after you upload or correct a booklet.
6. To hold something back, press **Hide from farmers**, write why, and confirm. It stays hidden, even if the text changes, until you press **Stop hiding**.

The states:

- **Shown**: farmers see it.
- **Not sure**: under 6. Farmers are told to ask an expert.
- **Checking**: not checked yet, or the check could not run.
- **Hidden**: an expert hid it.

> The number is not the chance that the advice is right, and the check can miss a mistake. Read what farmers are being shown, and hide what is wrong.

## Products {#expert-products-section}

### The Products page {#expert-products}

**Products** is meant for the seeds, fertilisers and sprays you offer to farmers. It is not ready yet: the page says "Coming soon", and the **Add product** button is switched off. Nothing you do there is saved.

> Do not confuse it with the **Products** list on the Expert desk, in **Varieties & products** (that tab is hidden for now). That list holds the medicines and fertilisers you can recommend in an answer.

## Signing out {#expert-account}

### Sign out {#expert-sign-out}

Press your name at the top right, then **Sign out**. Always sign out on a shared computer.

## If something goes wrong {#expert-trouble}

### "Not allowed", or Update does not work {#expert-trouble-access}

- A message such as "Your account (expert) cannot do this" means the server refused the action.
- If this happens on **Update crop cycle**, for example after the app has been updated, tell whoever looks after the server. The server may need a restart.
- "This part is for admins only" means you opened an admin page. Press **Go to Update crop cycle**.

### The booklets cannot be reached {#expert-trouble-library}

- "The document library is not set up on this server.": the **Knowledge base** cannot work. Tell whoever looks after the server.
- "The knowledge base cannot be reached." or a message that the embeddings service cannot be reached: try again later, then tell whoever looks after the server.
- "No sections yet": no booklet has been read yet. Ask an admin to add one.

### Search or Ask AI does not help {#expert-trouble-ask}

- "Nothing found for" your question, or an answer saying the booklets do not cover it: try the booklet's words or the scientific name, check the crop chosen, and browse the headings.
- An answer looks wrong: read the cited passage. If the booklet text itself looks wrong or muddled, tell an admin. Do not pass the answer to a farmer until you have checked it.
- "The assistant is busy right now. Please try again in a minute.": wait a minute.
- "You have asked the most questions allowed today. Please ask again tomorrow.": there is a daily limit for each expert.
- "The advice service is not available right now. Please try again later." or "Could not write an answer. Please try again.": try later. If it goes on, tell whoever looks after the server.

### The connection drops {#expert-trouble-connection}

- "Cannot reach the server. Check your connection and try again.": check your internet, then press **Try again** where it is shown.
- "The connection was lost. Open the chat again to see the answer.": open the chat from your list. The answer is saved on the server.
- "Stopped. Open the chat again later to see the full answer.": you pressed **Stop**.

## What the words mean {#expert-words}

### Words on the screens {#expert-words-screens}

- **Ask AI** {#expert-word-ask}: the page where you ask questions and get answers written from the booklets.
- **Citation** {#expert-word-citation}: the small number in an answer that points to a passage under **Sources**.
- **Update crop cycle** {#expert-word-update}: the page for changing a crop's stages and tasks.
- **Version** {#expert-word-version}: one set of a crop's stages, tasks and varieties. The screens also call it an edition.
- **Working copy, or draft** {#expert-word-draft}: a version being changed. Farmers do not see it until it is published.
- **Pending queries** {#expert-word-pending}: the menu item that opens the Expert desk.

### Answering a photo {#expert-words-answer}

- **What it is** {#expert-diagnosis}: your finding in a few words, e.g. *Yellow rust* or *Zinc deficiency*. Required. Choose a suggestion or type your own. *Photo unclear* is one of the suggestions, for photos you cannot judge.
- **Comment for the farmer** {#expert-comment}: a short note the farmer reads with the answer. Optional.
- **Advice** {#expert-advice}: what the farmer should do, and how to use the product. Optional, but required when you choose a product.
- **Product** {#expert-product}: the medicine or fertiliser you recommend. Only PAU-approved products are listed. **No product** sends advice only.
- **Source (e.g. PAU Package of Practices, page)** {#expert-source}: where the advice comes from, so it can be checked. Optional.

### Tips {#expert-words-tips}

- **Status** {#expert-tip-status}: *Waiting* (needs your check), *Draft*, *Live* (may reach farmers) or *Retired* (taken off).
- **When** {#expert-tip-when}: the sign or situation the tip is about, in the farmer's words.
- **Then** {#expert-tip-then}: what the tip says to do.

### Alerts {#expert-words-alerts}

- **Title** {#expert-alert-title}: one short line the farmer sees first. Required.
- **Message** {#expert-alert-message}: more detail. Optional.
- **District** {#expert-district}: the district the alert is for. **All districts** reaches every farmer.
- **Crop** {#expert-crop}: the crop the alert is for. **All crops** reaches every crop.
- **Severity** {#expert-severity}: **Info** for news, **Warning** for a risk to watch, **Urgent** for what needs action now. It starts as **Warning**.
- **From** {#expert-valid-from}: the first day the alert is shown. Required.
- **Until** {#expert-valid-to}: the last day it is shown. Empty means it has no end date.

### Varieties and products {#expert-words-catalog}

- **Name** {#expert-variety-name}: the variety's name as PAU writes it, e.g. *PBW 826*. Required.
- **Duration (days)** {#expert-duration}: days from sowing to harvest.
- **Sowing from** {#expert-sowing-from}: the first day of the sowing window, as month and day.
- **Sowing until** {#expert-sowing-until}: the last day of the sowing window, as month and day.
- **Name** {#expert-product-name}: the product's name as on the pack. Required.
- **Active ingredient** {#expert-ingredient}: the chemical that does the work, as on the label.
- **Category** {#expert-category}: the kind of product, e.g. herbicide or fungicide.
- **Label dose** {#expert-dose}: the amount the label gives.
- **Restrictions** {#expert-restrictions}: when it must not be used, e.g. crop stage or waiting days.
- **PAU-approved** {#expert-pau}: ticked if the PAU booklets approve it. Only these can be recommended.

### Knowledge base {#expert-words-kb}

- **Section** {#admin-section}: a piece of the booklet under one heading, such as one topic of one crop. A long section is cut into parts, shown as part 2, part 3 and so on. **not stored yet** beside a section means it is not saved yet.
- **Passage** {#admin-passage}: a short piece of a section, saved so that it can be searched. A section is made of one or more passages.
- **Meaning and words** {#admin-meaning-words}: the two ways a search finds a passage. By meaning finds passages about the same thing, even in different words. By words finds passages that contain your words. The best results are found by both.

### Versions {#expert-words-editions}

- **Version, or edition** {#admin-edition}: a crop's days: when each stage runs and when each task is due, with its varieties.
- **Live** {#admin-live}: the version farmers use now. A crop has one live version.
- **To review** {#admin-draft-status}: a draft that can be changed, then published or discarded. It reaches nobody until it is published.
- **Retired** {#admin-retired}: a version that was live before and was replaced. It is kept because crops sown under it still use its days.
- **Claude drafting** {#admin-drafting-word}: Claude is still reading the booklet and writing the draft. Wait for it to finish.
- **Drafting failed** {#admin-drafting-failed}: Claude could not finish the draft. The reason is shown. Discard it.
- **Crop records** {#admin-crop-records}: the crops farmers have started. Each follows the version it was started under.
- **Live since** {#admin-live-since}: the date the version became live.
- **Days after sowing** {#admin-days-after-sowing}: every day in a version is counted from the day the farmer sowed. Day 0 is the sowing day.
- **Stage** {#admin-stage}: a part of the crop's life, such as germination or tillering, with the days it runs from and to.
- **Task** {#admin-task}: a job for the farmer, such as an irrigation or a spray, due on one day after sowing.
- **Window** {#admin-window}: the days of leeway around a task's due day. With day 21 and a window of 7, the farmer's dates run from day 14 to day 28.
- **Source page** {#admin-page}: the booklet page that the days of a stage or task come from. A dash means there is no page.
- **Claude's note** {#admin-note}: Claude's reason for the days it chose, or a remark if it could not find them in the booklet. A note saying it was kept from the live edition means the booklet had no days for it, and the live days were kept.
- **Claude's summary** {#admin-summary}: a short overview of a draft Claude wrote, with the count of rows that differ from the live version.
- **Live column** {#admin-live-column}: the days farmers use now, shown beside the draft's days so you can see what changed.
- **Days to maturity** {#admin-maturity}: how many days a variety takes from sowing to harvest.
- **Sowing window** {#admin-sowing-window}: the dates between which a variety should be sown, shown as day and month.

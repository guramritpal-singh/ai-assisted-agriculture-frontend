# Expert guide

Experts answer farmers' photos, check farmers' tips, publish alerts, look at farmers' crops, check the days of each crop's calendar, and read what the PAU booklets say. These pages show how, step by step.

## Getting started {#expert-start}

### Sign in as an expert {#expert-sign-in}

1. Open Khet Saathi and enter the **username** and **password** you were given.
2. Press **Sign in**. The app opens the **Expert desk**. You can come back to it any time with **Expert** at the top.
3. Farmer accounts cannot use these pages; they see a note that it is not for them.

### The menu {#expert-menu}

The menu at the top has three items:

- **Knowledge base**: browse and search what the PAU booklets say. Read only.
- **Update crop cycle**: the days of each crop's calendar, drafted from PAU booklets. You check and correct them, then publish.
- **Pending queries**: the Expert desk, opening on the farmers' queries waiting for an answer. It also has photos, tips, alerts, varieties and products.

Press your name at the top right to open the user menu. It has:

- **Farmers**: the farmers, and the stages of their crops. Read only.
- **Products**: not ready yet.
- **Help**: these guides.
- **Sign out**. Press it when you finish, especially on a shared computer.

> The admin pages are only for admins. If you open one, you see "This part is for admins only" and a link to **Update crop cycle**.

### What the Expert desk is for {#expert-desk}

- **Waiting** shows the photos and notes farmers sent, oldest first, for you to answer.
- **Tips** shows tips farmers shared, for you to check before other farmers see them.
- **Alerts** lets you publish a warning for a district and crop.
- **Varieties & products** is the list of varieties and products you can choose from.
- Press the **?** under the tabs to read about the tab that is open.

## Farmers {#expert-farmers-section}

### Look at a farmer's crops {#expert-farmers}

1. Press **Farmers** at the top. You see every farmer with their village, phone number and the stage each crop is in.
2. To find one, type in the search box. It looks at the name, the father's name, the village and the username. If nobody matches, you see "No farmer matches your search."
3. Press a farmer to open them. Under **Active crops** each crop shows the plot, when it was sown or planted, and when harvest is expected.
4. Under each crop, the stages are listed in order with their tasks and dates. The stage the crop is in now is marked with a dot.
5. Press **← All farmers** to return to the list.

> This view is only for looking. Experts cannot mark a task **Done** or **Skip** or add a photo; the farmer does that. A farmer with no crop shows "No active crop" in the list, and "This farmer has no active crop." when opened.

## Update crop cycle {#expert-manage-crops}

### The editions list {#admin-editions}

Each season, PAU publishes new days for each crop: when each stage starts and ends, and when each task is due. An edition is one season's set of days for one crop. Farmers see the **live** edition.

1. Press **Update crop cycle** at the top. You see a tile for each crop, with the date its live edition went live and how many farmers' crop records it has. A crop with a draft shows **Update in progress**.
2. To look at another version, press **History** on the crop's tile, then press the version. Its stages, tasks and varieties appear. Press **← All crops** to go back to the tiles.

An admin drafts a new edition from a PAU booklet. You review the draft, correct its days and publish it. You can also start an update yourself, without a booklet.

### Update a crop's stages and tasks {#expert-update-crop-cycle}

1. Open **Update crop cycle**.
2. Press **Update** on the crop's tile. A working copy (draft) of the live edition opens, named with today's date, e.g. *Updated 21 Dec 2026*. If the crop already has a draft, the tile shows **Continue update** instead; press it to carry on.
3. In the draft, press **Edit** on a stage or task to change its days, names or advice. You can also add or remove stages and tasks.
4. Press **Publish** and confirm. Farmers already growing the crop keep the version they started with; new crops follow the published one.

### While Claude is drafting {#admin-drafting}

Claude reads the crop's sections of the booklet and proposes every stage's and task's days, with the page each comes from. This takes a few minutes. The edition shows **Claude drafting…** and the page updates by itself, so you can wait here or come back later.

- When it finishes, the edition shows **To review**.
- If it shows **Drafting failed**, the reason is shown. Discard that draft; an admin can draft again.
- If the server was restarted while Claude was drafting, the draft stops. Discard it.

Nothing reaches farmers until a draft is published.

### Review a draft {#admin-review}

1. Open **Update crop cycle** and press **Continue update** on the crop's tile.
2. Read **Claude's summary**. It also says how many rows differ from the live edition and how many tasks give a booklet page.
3. Compare the tables. **Live** shows the days farmers use now. **This edition** shows the new days. Rows that differ are marked.
4. Read **Claude's note** on a row to see why Claude chose those days.
5. Look at the **Page** of a task to see which booklet page its days came from. Press it to read that part of the booklet in the **Knowledge base**.

### Check the stages {#admin-stages}

**Stages** show when each stage runs, counted in days after sowing, e.g. *0 to 25*. To correct a stage, change the **From day** or the **To day** and press **Save** on that row. The stage must not end before it starts.

### Check the tasks {#admin-tasks}

**Tasks** show each task's due day (counted from sowing) and its window. The window is how many days after the due day the task can still be done. A task due on day 21 with a window of 7 can be done from day 21 to day 28.

1. To correct a task, change its **Day**, its **Window**, or its **Page**.
2. Press **Save** on that row.
3. Only a draft can be corrected. A live or retired edition cannot be changed.

### Check the source page {#admin-source-page}

A task's **Page** is the booklet page Claude took its days from, e.g. *p. 14*. When the page is known, you can press it to read that part of the booklet in the **Knowledge base**. On a draft, a small **Open section** link under the page does the same. The Knowledge base opens on that section, and you can read on with **←** and **→**. If Claude gave no page, you will see a dash, and there is nothing to open. Tasks without a page are the ones to check most carefully.

If you change a task's days, change its page too if it is wrong.

### Varieties {#admin-varieties}

**Varieties** lists the varieties of the edition with their days to maturity and sowing window. Claude lists the varieties it finds in the booklet. They cannot be corrected on this page, so read them against the booklet.

### Publish a draft {#admin-publish}

1. Review the draft and correct any days.
2. Press **Publish** and confirm.
3. The draft becomes the live edition. The edition that was live until now becomes **Retired**.

What publishing does for farmers:

- Crops started **after** you publish use the new days, and so does the crop guide.
- Crops already sown **keep the days of the edition they started with**. Their tasks do not move.

You cannot publish a draft that is still being drafted or has failed.

### Discard a draft {#admin-discard}

1. Open the draft and press **Discard**, then confirm.
2. The draft is deleted. This cannot be undone.

Only a draft can be discarded. Farmers are not affected, because nothing in a draft reaches them. A live or retired edition is kept, because crops are following its days.

## Knowledge base {#expert-knowledge-base}

### Browse what the booklets say {#admin-knowledge}

Use **Knowledge base** to check what the PAU booklets say before you answer a farmer or correct an edition. It only reads; nothing you do here changes the booklets. Admins add the booklets.

1. Press **Knowledge base** at the top.
2. Each booklet is a tree of its headings, e.g. crop, then part, then topic. Next to the booklet's name you see how many sections and passages it has. Press a heading to open it, and a section to read its text as it was stored.
3. To narrow the tree, choose a crop or type a few letters in **Find a heading**.
4. To read on, press the **←** or **→** button under a section. Each names the section before or after it.

Beside each heading and in the section's top line you see the pages it covers, e.g. *p. 12–14*. These are the page numbers printed in the booklet. If the pages show none, you see the PDF page instead, e.g. *PDF p. 3–4*.

> If the page says "No sections yet", no booklet has been read yet; ask an admin. If it says the document library is not set up on this server, ask whoever looks after the server.

### Search the knowledge base {#admin-kb-search}

1. At the top of **Knowledge base**, type a question, e.g. *Which herbicide controls gulli danda in wheat?*
2. Choose a crop, or leave it on **Any crop**, and press **Search**.
3. You get the passages that answer the question, best first, with the booklet and page each came from. Press a heading to open that section.

This is the search the farmers' chat uses, so you can see what the booklets give a farmer for the same question. Only booklets that an admin left **In search** are searched. Under each result a small line says how it was found:

- **meaning** means the passage is about the same thing as your question. The number is its place in that list, and the figure in brackets is how close it is (nearer 1 is closer).
- **words** means it contains your words. The number is its place in that list.

A result found in only one of the two is still shown. If nothing is found you see "Nothing found for" and your question.

> On **Update crop cycle**, the page of a task opens its section here. See **Check the source page**.

## Answering farmers {#expert-answering}

### Answer a waiting photo {#expert-queue}

1. Open **Waiting**. Each card shows the photo, the field, district, crop, days after sowing, the date and the farmer's note.
2. Under **What it is**, write what the problem is. Pick from the suggestions or type your own.
3. Add a **Comment for the farmer** and the **Advice** if you want to.
4. To recommend a product, choose it under **Product**, and write how to use it in **Advice**.
5. Add the **Source (e.g. PAU Package of Practices, page)** if you can.
6. Press **Send answer**. The card leaves the queue.

> To check what the PAU booklets say before you answer, use **Knowledge base**.

> Once answered, a card cannot be answered again. If another expert answered it first, the app says so.

### What the farmer sees next {#expert-farmer-sees}

1. The farmer's record changes from *Waiting for an expert* to your answer: what it is, your comment, the advice, and the product and dose.
2. Later the app asks the farmer **Did you follow this advice?** (**Yes**, **No** or **Not sure**) and whether it helped. A later answer from the farmer replaces the earlier one.
3. If you left **Advice** empty, the farmer sees only what it is and your comment.

## Farmers' tips {#expert-tips}

### Review a tip {#expert-tips-review}

1. Open **Tips**. Tips waiting for review come first, then drafts, live and retired ones.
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
5. Press **Publish**. The alert joins the list below.

> A farmer sees an alert on **Today** once its **From** date has come, if it is for one of their districts and one of the crops they are growing. The **Until** date must not be before the **From** date.

## Varieties & products {#expert-catalog}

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

## Products {#expert-products-section}

### The Products page {#expert-products}

**Products** is meant for the seeds, fertilisers and sprays you offer to farmers. It is not ready yet: the page says "Coming soon", and the **Add product** button is switched off. Nothing you do there is saved.

> Do not confuse it with the **Products** list on the Expert desk, in **Varieties & products**. That list holds the medicines and fertilisers you can recommend in an answer, and it works now.

## What the words mean {#expert-words}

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
- **Until** {#expert-valid-to}: the last day it is shown. Empty means it stays until you change it.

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

### Editions {#expert-words-editions}

- **Edition** {#admin-edition}: one season's days for one crop, from PAU's booklet: when each stage runs and when each task is due.
- **Live** {#admin-live}: the edition farmers use now. A crop has one live edition.
- **To review** {#admin-draft-status}: a draft that Claude finished. It reaches nobody until it is published. You can correct its days and then publish or discard it.
- **Retired** {#admin-retired}: an edition that was live before and was replaced. It is kept because crops sown under it still use its days.
- **Claude drafting** {#admin-drafting-word}: Claude is still reading the booklet and writing the draft. Wait for it to finish.
- **Drafting failed** {#admin-drafting-failed}: Claude could not finish the draft. The reason is shown. Discard it.
- **Crop records** {#admin-crop-records}: the crops farmers have started. Each follows the edition it was started under, and the edition list shows how many follow each one.
- **Live since** {#admin-live-since}: the date the edition became live.
- **Days after sowing** {#admin-days-after-sowing}: every day in an edition is counted from the day the farmer sowed. Day 0 is the sowing day.
- **Stage** {#admin-stage}: a part of the crop's life, such as germination or tillering, with the days it runs from and to.
- **Task** {#admin-task}: a job for the farmer, such as an irrigation or a spray, due on one day after sowing.
- **Window** {#admin-window}: how many days after its due day a task can still be done. A task is due on day 21 with a window of 7: it can be done from day 21 to day 28.
- **Source page** {#admin-page}: the booklet page that the days of a stage or task come from. Press it to read that section in the **Knowledge base**. A dash means there is no page.
- **Claude's note** {#admin-note}: Claude's reason for the days it chose, or a remark if it could not find them in the booklet. A note saying it was kept from the live edition means the booklet had no days for it, and the live edition's days were kept.
- **Claude's summary** {#admin-summary}: a short overview of the draft written by Claude, with the count of rows that differ from the live edition.
- **Live column** {#admin-live-column}: the days farmers use now, shown beside the draft's days so you can see what changed.
- **Days to maturity** {#admin-maturity}: how many days a variety takes from sowing to harvest.
- **Sowing window** {#admin-sowing-window}: the dates between which a variety should be sown, shown as day and month.

# Admin guide

This guide is for the agriculture office. It shows how to add PAU booklets, check what they say, and prepare each season's days for the crop calendar that farmers see. The admin pages are in English only.

## Getting started {#admin-getting-started}

### Who can open the admin section {#admin-access}

1. Sign in with the username and password you were given.
2. The admin section opens for people whose account is an **expert** or an **admin**. Farmers cannot open it.
3. The **Users** page is for admins only. Experts do not see it in the left pane.

> If a page says "This part is for experts and admins", your account is a farmer account. Ask an administrator to change it.

### The left pane {#admin-left-pane}

The left pane lists the admin pages. The page you are on is highlighted.

- **Overview**: what needs your attention.
- **Uploads**: add PAU booklet PDFs and follow their reading.
- **Knowledge base**: browse and search what the booklets say.
- **PAU editions**: draft, review and publish each season's days.
- **Users**: who can sign in (admins only).

At the bottom you see whether the **Document library** is on, your name, and **Sign out**. Press **Sign out** when you finish, especially on a shared computer.

> If the pages for booklets say the document library is not set up on this server, ask whoever looks after the server. Booklets cannot be added until it is on.

## Booklets {#admin-booklets}

### Upload a booklet {#admin-upload}

1. Open **Uploads**.
2. In **Upload a PDF**, type a **Title** if you wish, e.g. *PAU Package of Practices, Rabi 2025-26*. If you leave it empty, the file's own name is used. A PDF that was already uploaded is refused, and the message names the earlier upload.
3. Press **Choose file** and pick the PDF. It can be up to 60 MB.
4. Press **Upload**. The booklet appears under **Uploads** and starts being read.

> Put the season in the title, e.g. "Rabi 2025-26". When you later draft an edition from this booklet, the season is filled in for you from the title.

### Follow the reading {#admin-reading}

After an upload, the app reads the booklet. It first splits the PDF into sections under its headings, then stores the sections a few at a time as passages that can be searched.

1. Open **Uploads**. Each booklet has a card with a bar showing how many pages are stored.
2. While a booklet is waiting or being read, the card updates by itself every two seconds. Press **Refresh** to check at any time.
3. When the status says **done**, the booklet is ready. Press **See its sections** to open it in the knowledge base.

### Pause, resume or retry a booklet {#admin-pause-resume}

1. To stop a booklet that is being read, press **Pause**.
2. To carry on, press **Resume from page** (the button names the page). Reading continues from the first page not yet stored, so nothing is read twice.
3. The same **Resume** button appears when a booklet has **failed**. The card shows what went wrong. If it fails again and again, tell the person who looks after the server.

### Take a booklet out of search {#admin-in-search}

An old booklet can give out of date advice. You do not have to delete it.

1. Open **Uploads** and find the old booklet.
2. Untick **In search**. The card shows **not in search**.
3. Tick it again at any time to bring it back.

A booklet that is not in search is still kept, and you can still read its sections in the knowledge base. It is only left out when the chat looks for answers.

### Browse what a booklet says {#admin-knowledge}

1. Open **Knowledge base**.
2. Each booklet is a tree of its headings, e.g. crop, then part, then topic. Press a heading to open it, and a section to read its text as it was stored.
3. To narrow the tree, choose a crop or type a few letters in **Find a heading**.
4. To read on, press the **←** or **→** button under a section. Each names the section before or after it.

Use this page to check that a booklet was split sensibly. If a section's text looks wrong or is missing, the reading of that booklet may need to be checked.

### Search the knowledge base {#admin-kb-search}

1. At the top of **Knowledge base**, type a question, e.g. *Which herbicide controls gulli danda in wheat?*
2. Choose a crop, or leave it on **Any crop**, and press **Search**.
3. You get the passages that answer the question, best first, with the booklet and page each came from. Press a heading to open that section.

This search works like the one the chat uses, so you can see whether the booklets answer a question well before farmers ask it. Only booklets that are **In search** are searched. Under each result a small line says how it was found:

- **meaning** means the passage is about the same thing as your question. The number is its place in that list, and the figure in brackets is how close it is (nearer 1 is closer).
- **words** means it contains your words. The number is its place in that list.

A result found in only one of the two is still shown.

## PAU editions {#admin-editions}

Each season, PAU publishes new days for each crop: when each stage starts and ends, and when each task is due. An edition is one season's set of days for one crop. Farmers see the **live** edition.

### Draft a new edition with Claude {#admin-draft}

1. Open **PAU editions**.
2. In **Draft a new edition**, choose the **Crop**.
3. Choose the **Booklet**. Only booklets that have finished reading are listed.
4. Check the **Season**, e.g. *Rabi 2025-26*. It is filled in when the booklet's title has a season. Each crop can have only one edition per season name.
5. Check the **Title**. This is shown to farmers as the source of each task.
6. Press **Draft with Claude**.

> The crop needs a live edition already. The draft starts as a copy of it, and Claude then puts in the days it finds in the booklet. Names and advice, including the Punjabi, are copied from the live edition unchanged.

### While Claude is drafting {#admin-drafting}

Claude reads the crop's sections of the booklet and proposes every stage's and task's days, with the page each comes from. This takes a few minutes. The edition shows **Claude drafting…** and the page updates by itself, so you can wait here or come back later.

- When it finishes, the edition shows **To review**.
- If it shows **Drafting failed**, the reason is shown. Discard that draft and draft again.
- If the server was restarted while Claude was drafting, the draft stops. Discard it and draft again.

Nothing reaches farmers until you publish.

### Review a draft {#admin-review}

1. Open **PAU editions** and press the draft in the list.
2. Read **Claude's summary**. It also says how many rows differ from the live edition and how many tasks give a booklet page.
3. Compare the tables. **Live** shows the days farmers use now. **This edition** shows the new days. Rows that differ are marked.
4. Read **Claude's note** on a row to see why Claude chose those days.
5. Open the page link to read the booklet text the days came from.

### Check the stages {#admin-stages}

**Stages** show when each stage runs, counted in days after sowing, e.g. *0 to 25*. To correct a stage, change the **From day** or the **To day** and press **Save** on that row. The stage must not end before it starts.

### Check the tasks {#admin-tasks}

**Tasks** show each task's due day (counted from sowing) and its window. The window is how many days after the due day the task can still be done. A task due on day 21 with a window of 7 can be done from day 21 to day 28.

1. To correct a task, change its **Day**, its **Window**, or its **Page**.
2. Press **Save** on that row.
3. Only a draft can be corrected. A live or retired edition cannot be changed.

### Check the source page {#admin-source-page}

A task's **Page** is the booklet page Claude took its days from. Press it to open that section in the knowledge base and read the original text. If Claude gave no page, you will see a dash. Tasks without a page are the ones to check most carefully.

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

## Overview {#admin-overview}

### What the Overview shows {#admin-overview-cards}

Open **Overview** for three cards. Press a card to go to its page.

- **Uploads**: how many booklets there are, how many are being read now, and how many stopped.
- **Knowledge base**: how many sections the booklets were split into and how many booklets are searched.
- **PAU editions**: the season that is live for each crop, how many drafts wait for review, and how many are being drafted.

### Needs attention {#admin-attention}

**Needs attention** lists what is waiting on you. Press an item to go to it. If it says "Nothing waiting on you", all is well. The list can show:

- A booklet that stopped being read. Open it and press **Resume**.
- A drafted edition waiting for your review.
- A draft that failed. Discard it and draft again.
- A live edition that was not drafted from a PAU booklet. Draft a new one from a booklet so the days can be checked against the source.

## What the words mean {#admin-words}

### Booklets and their reading {#admin-words-booklets}

- **Title** {#admin-title}: the name you give the booklet. For an edition, the title is shown as the source of each task, so name it as farmers would know it, e.g. *PAU Package of Practices, Rabi 2025-26*.
- **PDF file** {#admin-pdf}: the booklet to add. It must be a PDF, up to 60 MB.
- **Status** {#admin-job-status}: where a booklet is in its reading. **queued** means it is waiting. **running** means it is being read now. **paused** means someone stopped it, and it can be resumed. **failed** means it stopped because of a problem, and it can be resumed. **done** means all of it is read and it is ready to use.
- **Pages stored** {#admin-pages-stored}: how many of the booklet's pages are read and saved so far. Resume starts from the next page.
- **Section** {#admin-section}: a piece of the booklet under one heading, such as one topic of one crop. A long section is cut into parts, shown as part 2, part 3 and so on. **not stored yet** beside a section means it is not saved yet.
- **Passage** {#admin-passage}: a short piece of a section, saved so that it can be searched. A section is made of one or more passages.
- **In search** {#admin-in-search-word}: whether the chat looks in this booklet when it looks for answers. Untick it for an old edition. The booklet stays in the knowledge base.
- **Document library** {#admin-library}: where the booklets are kept on the server. When it is off, booklet pages show a notice and cannot be used.
- **Meaning and words** {#admin-meaning-words}: the two ways a search finds a passage. By meaning finds passages about the same thing, even in different words. By words finds passages that contain your words. The best results are found by both.

### Editions {#admin-words-editions}

- **Crop** {#admin-crop}: the crop the edition is for. Each crop has its own editions.
- **Booklet** {#admin-booklet}: the finished upload Claude reads to draft the edition. Only booklets with status done are listed.
- **Season** {#admin-season}: the cropping season the edition is for, e.g. *Rabi 2025-26* or *Kharif 2026*. A crop cannot have two editions with the same season.
- **Edition** {#admin-edition}: one season's days for one crop, from PAU's booklet: when each stage runs and when each task is due.
- **Live** {#admin-live}: the edition farmers use now. A crop has one live edition.
- **To review** {#admin-draft-status}: a draft that Claude finished. It reaches nobody until you publish it. You can correct its days and then publish or discard it.
- **Retired** {#admin-retired}: an edition that was live before and was replaced. It is kept because crops sown under it still use its days.
- **Claude drafting** {#admin-drafting-word}: Claude is still reading the booklet and writing the draft. Wait for it to finish.
- **Drafting failed** {#admin-drafting-failed}: Claude could not finish the draft. The reason is shown. Discard it and draft again.
- **Crop records** {#admin-crop-records}: the crops farmers have started. Each follows the edition it was started under, and the edition list shows how many follow each one.
- **Live since** {#admin-live-since}: the date the edition became live.
- **Days after sowing** {#admin-days-after-sowing}: every day in an edition is counted from the day the farmer sowed. Day 0 is the sowing day.
- **Stage** {#admin-stage}: a part of the crop's life, such as germination or tillering, with the days it runs from and to.
- **Task** {#admin-task}: a job for the farmer, such as an irrigation or a spray, due on one day after sowing.
- **Window** {#admin-window}: how many days after its due day a task can still be done. A task is due on day 21 with a window of 7: it can be done from day 21 to day 28.
- **Source page** {#admin-page}: the booklet page that the days of a stage or task come from. Press it to read that section.
- **Claude's note** {#admin-note}: Claude's reason for the days it chose, or a remark if it could not find them in the booklet. A note saying it was kept from the live edition means the booklet had no days for it, and the live edition's days were kept.
- **Claude's summary** {#admin-summary}: a short overview of the draft written by Claude, with the count of rows that differ from the live edition.
- **Live column** {#admin-live-column}: the days farmers use now, shown beside the draft's days so you can see what changed.
- **Days to maturity** {#admin-maturity}: how many days a variety takes from sowing to harvest.
- **Sowing window** {#admin-sowing-window}: the dates between which a variety should be sown, shown as day and month.

# Admin guide

This guide is for the agriculture office. It shows how to add PAU booklets, check what they say, and prepare each season's days for the crop calendar that farmers see. The admin pages are in English only. Checking and publishing those days is done on **Manage crops**, which is explained in the Expert guide.

## Getting started {#admin-getting-started}

### Who can open the admin section {#admin-access}

1. Sign in with the username and password you were given.
2. The admin section opens for people whose account is an **admin**. Press **Admin** in the menu at the top, or **Users** or **Admin** in the user menu under your name.
3. Experts cannot open it. An expert who tries sees "This part is for admins only" and a link to **Manage crops**. Farmers cannot open it either.

> If you see "This part is for admins only" and should be an admin, ask another administrator to change your account on the **Users** page.

As an admin you also have the menu items an expert has: **Farmers**, **Expert**, **Manage crops** and **Products**. You can read the Expert guide in the **Expert** tab of Help.

### The left pane {#admin-left-pane}

The left pane lists the admin pages in groups. The page you are on is highlighted.

- **Overview**: what needs your attention.
- **Uploads** (under **Booklets**): add PAU booklet PDFs and follow their reading.
- **Knowledge base** (under **Booklets**): browse and search what the booklets say.
- **PAU editions** (under **Crop calendar**): draft a new edition. Checking and publishing is on **Manage crops**.
- **Users** (under **People**): who can sign in.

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

## PAU editions {#admin-pau-editions}

Each season, PAU publishes new days for each crop: when each stage starts and ends, and when each task is due. An edition is one season's set of days for one crop. Farmers see the **live** edition. Drafting an edition from a booklet is done here, and only admins can do it.

### Draft a new edition with Claude {#admin-draft}

1. Open **PAU editions**.
2. In **Draft a new edition**, choose the **Crop**.
3. Choose the **Booklet**. Only booklets that have finished reading are listed.
4. Check the **Season**, e.g. *Rabi 2025-26*. It is filled in when the booklet's title has a season. Each crop can have only one edition per season name.
5. Check the **Title**. This is shown to farmers as the source of each task.
6. Press **Draft with Claude**.

> The crop needs a live edition already. The draft starts as a copy of it, and Claude then puts in the days it finds in the booklet. Names and advice, including the Punjabi, are copied from the live edition unchanged.

### Review, correct, publish or discard {#admin-after-draft}

The page below the form lists the editions, and you can open one there. Reviewing a draft, correcting a stage's or task's days, publishing and discarding work the same way here as on **Manage crops**, which you also have in the top menu. They are explained in the **Manage crops** section of the Expert guide: open **Help** and choose the **Expert** tab. The only difference is that admins can press a task's page to open that section of the booklet in the knowledge base.

## Overview {#admin-overview}

### What the Overview shows {#admin-overview-cards}

Open **Overview** for three cards. Press a card to go to its page.

- **Uploads**: how many booklets there are, how many are being read now, and how many stopped.
- **Knowledge base**: how many sections the booklets were split into and how many booklets are searched.
- **PAU editions**: the season that is live for each crop, how many drafts wait for review, and how many are being drafted.

### Needs attention {#admin-attention}

**Needs attention** lists what is waiting on you. Press an item to go to it. If it says "Nothing waiting on you", all is well. The list can show:

- A booklet that stopped being read. Open it and press **Resume**.
- A drafted edition waiting for your review. Review it on **Manage crops**.
- A draft that failed. Discard it on **Manage crops** and draft again.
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

### Drafting an edition {#admin-words-editions}

- **Crop** {#admin-crop}: the crop the edition is for. Each crop has its own editions.
- **Booklet** {#admin-booklet}: the finished upload Claude reads to draft the edition. Only booklets with status done are listed.
- **Season** {#admin-season}: the cropping season the edition is for, e.g. *Rabi 2025-26* or *Kharif 2026*. A crop cannot have two editions with the same season.

The other words on the editions pages (live, to review, retired, stage, task, window and the rest) are in the Expert guide, under **Editions**.

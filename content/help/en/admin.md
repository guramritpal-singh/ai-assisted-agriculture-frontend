# Admin guide

This guide is for the agriculture office. It shows how to add PAU booklets, check what they say, and prepare each season's days for the crop calendar that farmers see. The admin pages are in English only. Checking and publishing those days is done on **Update crop cycle**, which is explained in the Expert guide.

## Getting started {#admin-getting-started}

### Who can open the admin section {#admin-access}

1. Sign in with the username and password you were given.
2. The admin section opens for people whose account is an **admin**. Press **Admin** in the menu at the top, or **Users** or **Admin** in the user menu under your name.
3. Experts cannot open it. An expert who tries sees "This part is for admins only" and a link to **Update crop cycle**. Farmers cannot open it either.

> If you see "This part is for admins only" and should be an admin, ask another administrator to change your account on the **Users** page.

As an admin you also have the menu items an expert has: **Farmers**, **Expert**, **Update crop cycle**, **Knowledge base** and **Products**. You can read the Expert guide in the **Expert** tab of Help.

### The left pane {#admin-left-pane}

The left pane lists the admin pages in groups. The page you are on is highlighted.

- **Overview**: what needs your attention.
- **Uploads** (under **Booklets**): add PAU booklet PDFs and follow their reading.
- **Knowledge base** (under **Booklets**): browse and search what the booklets say. Experts open the same page from the top menu.
- **PAU editions** (under **Crop calendar**): draft a new edition. Checking and publishing is on **Update crop cycle**.
- **Users** (under **People**): who can sign in. A person who switched their account off shows **Switched off**, and one who asked for their data to be deleted shows **Deletion on** with the day. Press **Switch on again** to let them sign in; this also cancels the deletion. **Delete** erases a person's data at once and cannot be undone.
- **Sessions** (under **People**): who is using the app, and who is signed in now.
- **Configuration** (under **Settings**): settings for the whole app. **Configuration** is also in the menu at the top.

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

### Browse and search the knowledge base {#admin-knowledge-pointer}

The **Knowledge base** page is where you read what a booklet says and search it. Uploading is only for admins, but this page is the same one experts have in the top menu. How to browse the headings and how to search are explained in the **Knowledge base** section of the Expert guide: open **Help** and choose the **Expert** tab.

Use it after an upload to check that a booklet was split sensibly. If a section's text looks wrong or is missing, the reading of that booklet may need to be checked.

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

The page below the form lists the editions, and you can open one there. Reviewing a draft, correcting a stage's or task's days, publishing and discarding work the same way here as on **Update crop cycle**, which you also have in the top menu. They are explained in the **Update crop cycle** section of the Expert guide: open **Help** and choose the **Expert** tab. Pressing a task's page opens that section of the booklet in the **Knowledge base**, for admins and experts alike.

## Overview {#admin-overview}

### What the Overview shows {#admin-overview-cards}

Open **Overview** for three cards. Press a card to go to its page.

- **Uploads**: how many booklets there are, how many are being read now, and how many stopped.
- **Knowledge base**: how many sections the booklets were split into and how many booklets are searched.
- **PAU editions**: the season that is live for each crop, how many drafts wait for review, and how many are being drafted.

### Needs attention {#admin-attention}

**Needs attention** lists what is waiting on you. Press an item to go to it. If it says "Nothing waiting on you", all is well. The list can show:

- A booklet that stopped being read. Open it and press **Resume**.
- A drafted edition waiting for your review. Review it on **Update crop cycle**.
- A draft that failed. Discard it on **Update crop cycle** and draft again.
- A live edition that was not drafted from a PAU booklet. Draft a new one from a booklet so the days can be checked against the source.

## Sessions {#admin-sessions}

### See who is using the app {#admin-sessions-people}

Open **Sessions**. **Active** means the person opened the app or website that day and it reached the server. Use without a connection is counted only on the later day when the phone next connects.

1. The line at the top counts the accounts active today, in the last 7 days, and never.
2. **People** lists every account, the most recently active first. Search by name or username, or choose a **Role**.
3. Press a person to see their last 30 days: a square for each day, filled when they used the app, and the times below.

### Sign someone out {#admin-sessions-sign-out}

1. Under **Signed in now**, find the person and the device.
2. Press **Sign out** and confirm. They have to sign in again on that device. You cannot sign out your own session here.

## Configuration {#admin-configuration}

### Who sends the answers {#admin-reply-mode}

Open **Configuration** and look under **AI Expert replies**. It says how farmers are answered: **Replies: a person sends every answer**, or **Replies: the AI Expert sends answers that pass every check**. It also says who changed this and when. Only admins can change it. Experts see the current choice at the top of **Waiting** on the Expert desk.

1. To switch to automatic replies, press **Let the AI Expert send answers** and confirm. From then on the AI Expert can send an answer to a farmer without a person reading it first.
2. To switch back, press **Have a person send every answer**.
3. Tick **Always hold answers that recommend a product** if such answers should wait for a person. It matters only when the AI Expert sends answers.

> An answer the AI Expert does not send is held: it stays in **Waiting** on the Expert desk for a person. Its draft says **Not sent automatically** and why.

### AI features {#admin-settings-ai}

The settings below the replies are kept by the app. Tick or clear a box and it is saved at once. For a number, type it and press **Save**. Under a setting you can see who last changed it and when.

- **AI Expert drafts an answer for each new question from a farmer**: when off, no new drafts are made and nothing is sent by itself. Questions asked while it is off get no draft later.
- **AI weather notices on farmers' coming tasks**: when on, the AI Expert checks the forecast and may put a **do now** or **wait** notice on a task. When off, the notices disappear from farmers' tasks at once. Weather rules written by experts are not affected.

### Advice {#admin-settings-advice}

- **Score advice and chat answers against the booklets**: when on, advice and chat answers are checked against the booklets and farmers see only what scores high enough. When off, they are shown without that check.
- **Lowest score farmers see**: from 0 to 10. A higher number holds back more. It applies at once, also to advice scored before.

### Notifications {#admin-settings-notifications}

- **Morning task reminders and weather notifications**: sent at 6 in the morning when on.
- **Heavy rain warnings (6 am and 5 pm)**: when the forecast shows at least 35 mm of rain today or tomorrow in a district, each farmer growing a crop there is told, with the tasks they have in hand. Once per farmer and rainy day.
- **Push notifications to phones and browsers**: when off, nothing is sent to phones. Notifications still show in the app.
- **New notifications show at once in the open app**: when off, a new notification shows when the page is opened again. A page already open may keep receiving for up to half an hour.

### Chat {#admin-settings-chat}

- **Questions a day for each farmer** and **for each expert**: from 1 to 1000. The count starts again at midnight.

## What the words mean {#admin-words}

### Booklets and their reading {#admin-words-booklets}

- **Title** {#admin-title}: the name you give the booklet. For an edition, the title is shown as the source of each task, so name it as farmers would know it, e.g. *PAU Package of Practices, Rabi 2025-26*.
- **PDF file** {#admin-pdf}: the booklet to add. It must be a PDF, up to 60 MB.
- **Status** {#admin-job-status}: where a booklet is in its reading. **queued** means it is waiting. **running** means it is being read now. **paused** means someone stopped it, and it can be resumed. **failed** means it stopped because of a problem, and it can be resumed. **done** means all of it is read and it is ready to use.
- **Pages stored** {#admin-pages-stored}: how many of the booklet's pages are read and saved so far. Resume starts from the next page.
- **In search** {#admin-in-search-word}: whether the chat looks in this booklet when it looks for answers. Untick it for an old edition. The booklet stays in the knowledge base. A booklet that is not in search can still be read there.
- **Document library** {#admin-library}: where the booklets are kept on the server. When it is off, booklet pages show a notice and cannot be used.

### Drafting an edition {#admin-words-editions}

- **Crop** {#admin-crop}: the crop the edition is for. Each crop has its own editions.
- **Booklet** {#admin-booklet}: the finished upload Claude reads to draft the edition. Only booklets with status done are listed.
- **Season** {#admin-season}: the cropping season the edition is for, e.g. *Rabi 2025-26* or *Kharif 2026*. A crop cannot have two editions with the same season.

The words of the knowledge base (section, passage, meaning and words) are in the Expert guide, under **Knowledge base**.

The other words on the editions pages (live, to review, retired, stage, task, window and the rest) are in the Expert guide, under **Editions**.

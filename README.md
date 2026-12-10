DESIGN PROJECT II (CSE 320): INTERACTIVE COURSE NOTES, VERSION 1
============================================================

Open index.html in any modern browser. No server or build step is needed.
The Vue playground downloads Vue 3 from unpkg.com when it is first run; everything else works offline.

Folder layout
-------------
index.html            topic list and the worked project
topics/*.html         8 slide decks and the worked project (arrow keys, F full screen, M slide list, pen button to draw)
practice.html         every practice problem with answers
reference.html        searchable cheat sheet
projects.html         lab-report checklists (saved in the browser) and templates
resources.html        curated links, tools and books per topic
course.html           course outline with the lab plan
css/style.css         all styling (colour tokens at the top; light and dark themes; tool styles near the end)
js/hl.js              syntax colours for Python, JavaScript, Vue, HTML, CSS, SQL, YAML, Dockerfile, shell, JSON, HTTP
js/figs-dp.js         figures (FIGS[id])          js/demos-dp.js, js/demos-dp3.js   interactive tools (DEMOS[id])
js/core.js, diagram.js, quiz.js, page.js, slides.js, annotate.js, art.js   helpers, SVG kit, quiz, mounting, slide engine, drawing layer, title art

Topics
------
   1. System Architecture: High Level and Low Level (Labs 1–2, 35 slides)
   2. Git and GitHub: Branching, Pull Requests and Code Review (Lab 3, 29 slides)
   3. A Design System with Tailwind CSS (Lab 4, 26 slides)
   4. Vue.js Fundamentals (Lab 5, 32 slides)
   5. Vue.js Advanced: Router, Pinia and Composables (Lab 6, 30 slides)
   6. Database Implementation: Django ORM and Supabase (Lab 7, 29 slides)
   7. REST API Design and Postman (Lab 8, 28 slides)
   8. Staging Deployment: Vercel/Netlify and Render (Lab 9, 24 slides)

Rebuilding
----------
cd ../_build && python3 build.py ../v1      (t1.py … t8.py hold the topics, t0.py the worked project, sitedata.py the other pages, config.py the address)

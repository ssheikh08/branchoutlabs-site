/* Home page demos. Plain JS, no dependencies. */
(function () {
  "use strict";
  var P = (document.querySelector('meta[name="product"]') || {}).content || "Akka";
  function $(root, sel) { return root.querySelector(sel); }
  function el(tag, attrs, text) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === "class") n.className = attrs[k]; else n.setAttribute(k, attrs[k]);
    });
    if (text != null) n.textContent = text;
    return n;
  }

  /* 02 · Lesson stepper */
  (function () {
    var root = document.getElementById("lesson-steps");
    if (!root) return;
    var buttons = Array.prototype.slice.call(root.querySelectorAll("[data-step]"));
    var panels = Array.prototype.slice.call(root.querySelectorAll("[data-step-panel]"));
    var cur = 0;
    function show(idx) {
      cur = Math.max(0, Math.min(panels.length - 1, idx));
      buttons.forEach(function (b, i) { b.setAttribute("aria-pressed", i === cur ? "true" : "false"); });
      panels.forEach(function (p, i) { p.hidden = i !== cur; });
    }
    buttons.forEach(function (b, i) {
      b.addEventListener("click", function () { show(i); });
    });
    if (location.hash === "#game") show(1);
    else if (location.hash === "#writing") show(2);
    else show(0);
  })();

  /* 04 · Test view (matches WeeklyTestScreen) */
  (function () {
    var root = document.getElementById("test"), tabs = document.getElementById("test-tabs");
    if (!root || !tabs) return;
    var items = [
      {
        q: "1. ಕೃಷ್ಣದೇವರಾಯನ ಆಸ್ಥಾನಕ್ಕೆ ಬಂದವರು ಯಾರು?",
        ok: true,
        wrote: "ವಿದ್ಯಾಸಾಗರನು ಕೃಷ್ಣದೇವರಾಯನ ಆಸ್ಥಾನಕ್ಕೆ ಬಂದನು."
      },
      {
        q: "2. ಮಳೆ ಸುರಿದಿದ್ದರಿಂದ ಏನೇನು ತುಂಬಿ ಹರಿಯಿತು?",
        ok: true,
        wrote: "ಮಳೆ ಸುರಿದಿದ್ದರಿಂದ ಕೆರೆ, ತೊರೆ, ಹಳ್ಳ ಮತ್ತು ಹೊಳೆ ತುಂಬಿ ಹರಿಯಿತು."
      },
      {
        q: "3. ಕೊಂಡಾಣದುರ್ಗವು ಯಾರ ವಶದಲ್ಲಿತ್ತು?",
        ok: false,
        answerBefore: "ಕೊಂಡಾಣದುರ್ಗವು ",
        answerMark: "ಮೊಘಲರ",
        answerAfter: " ವಶದಲ್ಲಿತ್ತು."
      }
    ];
    var after = false;
    var box = $(root, '[data-t="rows"]'), pill = $(root, '[data-t="pill"]'), dots = $(root, '[data-t="dots"]');
    var banner = $(root, '[data-t="banner"]'), score = $(root, '[data-t="score"]');
    var handin = $(root, '[data-t="handin"]'), face = $(root, '[data-t="face"]');
    var bs = tabs.querySelectorAll("button");
    bs.forEach(function (b) { b.addEventListener("click", function () { after = b.getAttribute("data-t") === "after"; render(); }); });
    if (handin) handin.addEventListener("click", function () { after = true; render(); });
    function render() {
      bs.forEach(function (b) { b.setAttribute("aria-pressed", (b.getAttribute("data-t") === "after") === after ? "true" : "false"); });
      pill.textContent = after ? "Handed in" : "Weekly test";
      dots.hidden = after;
      score.hidden = !after;
      if (handin) handin.hidden = after;
      if (face) face.src = face.src.replace(/akka-[a-z]+\.webp/, after ? "akka-smile.webp" : "akka-circle.webp");
      banner.textContent = after
        ? "2 of 3 right! Let’s look at the one you missed together."
        : "All 3 answers are ready. Tap Hand in to see the results.";
      box.textContent = "";
      items.forEach(function (it) {
        var card = el("div", { "class": "wt-item" });
        var top = el("div", { "class": "wt-qrow" });
        top.appendChild(el("span", { "class": "wt-q", lang: "kn" }, it.q));
        if (!after) {
          top.appendChild(el("span", { "class": "wt-state ok" }, "Answered"));
          card.appendChild(top);
          card.appendChild(el("span", { "class": "wt-chip" }, "No marking until you hand in"));
        } else {
          card.appendChild(top);
          card.appendChild(el("span", { "class": "wt-outcome " + (it.ok ? "ok" : "no") }, it.ok ? "Right ✓" : "Not yet"));
          if (it.ok) {
            var line = el("div", { "class": "wt-fact" });
            line.appendChild(el("span", { "class": "wt-lbl ok" }, "You wrote…"));
            line.appendChild(el("span", { "class": "wt-ans", lang: "kn" }, it.wrote));
            card.appendChild(line);
          } else {
            card.appendChild(el("span", { "class": "wt-lbl" }, "The answer"));
            var ans = el("div", { "class": "wt-ans", lang: "kn" });
            ans.appendChild(document.createTextNode(it.answerBefore));
            ans.appendChild(el("mark", null, it.answerMark));
            ans.appendChild(document.createTextNode(it.answerAfter));
            card.appendChild(ans);
          }
        }
        box.appendChild(card);
      });
    }
    render();
  })();

  /* 05 · Parent Portal view (matches portal child.js + practice_week.js: words, never fractions) */
  (function () {
    var root = document.getElementById("parent");
    if (!root) return;
    var tabs = $(root, '[data-p="tabs"]'), body = $(root, '[data-p="body"]');
    var views = ["This week", "Progress", "Notebook"];
    var cur = 0;
    var days = [
      { d: "Mon", m: "16", s: "min", on: true },
      { d: "Tue", m: "–", s: "No practice", on: false },
      { d: "Wed", m: "12", s: "min", on: true },
      { d: "Thu", m: "10", s: "min", on: true },
      { d: "Fri", m: "14", s: "Today", on: true, today: true },
      { d: "Sat", m: "·", s: "Not yet", later: true },
      { d: "Sun", m: "·", s: "Not yet", later: true }
    ];
    var bs = views.map(function (label, i) {
      var b = el("button", { "class": "pill", type: "button", "aria-pressed": "false" }, label);
      b.addEventListener("click", function () { cur = i; render(); });
      tabs.appendChild(b);
      return b;
    });
    function chip(text, tone) { return el("span", { "class": "p-chip " + tone }, text); }
    function exRow(name, label, tone) {
      var r = el("div", { "class": "p-ex" });
      r.appendChild(el("span", { "class": "p-ex-name" }, name));
      r.appendChild(chip(label, tone));
      return r;
    }
    function render() {
      bs.forEach(function (b, i) { b.setAttribute("aria-pressed", i === cur ? "true" : "false"); });
      body.textContent = "";
      if (cur === 0) {
        var head = el("div", { "class": "p-head" });
        head.appendChild(el("span", { "class": "p-kicker" }, "THIS WEEK"));
        head.appendChild(chip("4 days practised", "ok"));
        body.appendChild(head);
        var mins = el("p", { "class": "p-mins" });
        mins.appendChild(el("strong", null, "14 min today"));
        mins.appendChild(el("span", null, " · 52 min this week"));
        body.appendChild(mins);
        var strip = el("div", { "class": "p-days", role: "list" });
        days.forEach(function (d) {
          var c = el("div", { "class": "p-day" + (d.on ? " on" : "") + (d.today ? " today" : "") + (d.later ? " later" : ""), role: "listitem" });
          c.appendChild(el("span", null, d.d));
          c.appendChild(el("b", null, d.m));
          c.appendChild(el("small", null, d.s));
          strip.appendChild(c);
        });
        body.appendChild(strip);
        body.appendChild(el("p", { "class": "p-small" }, "Active practice only; idle time is excluded."));
        var list = el("div", { "class": "p-list" });
        list.appendChild(exRow("Letters: ಪ ಫ ಬ ಭ ಮ", "Done · remembered most", "ok"));
        list.appendChild(exRow("Chapter 4 · Word meanings", "Done · some to revisit", "gold"));
        list.appendChild(exRow("Notebook photo", "Looks good", "ok"));
        body.appendChild(list);
      } else if (cur === 1) {
        var stats = el("div", { "class": "p-stats" });
        [["14", "letters introduced"], ["11", "remembered"], ["2", "need practice"]].forEach(function (st) {
          var box = el("div", { "class": "p-stat" });
          box.appendChild(el("strong", null, st[0]));
          box.appendChild(el("span", null, st[1]));
          stats.appendChild(box);
        });
        body.appendChild(stats);
        var tricky = el("div", { "class": "p-tricky" });
        tricky.appendChild(el("span", { "class": "p-kicker" }, "NEED PRACTICE"));
        var pills = el("div", { "class": "p-letters" });
        ["ಬ", "ಳ"].forEach(function (ch) { pills.appendChild(el("span", { "class": "p-l w", lang: "kn" }, ch)); });
        tricky.appendChild(pills);
        body.appendChild(tricky);
        var chap = el("div", { "class": "p-list" });
        chap.appendChild(exRow("Chapter 4 · Word meanings", "Done · remembered most", "ok"));
        chap.appendChild(exRow("Chapter 4 · Opposites", "Done · some to revisit", "gold"));
        chap.appendChild(exRow("Latest test", "2 correct without hints · 1 needs practice", "plain"));
        body.appendChild(chap);
      } else {
        var note = el("div", { "class": "p-tnote" });
        var nt = el("div", { "class": "p-head" });
        nt.appendChild(el("strong", null, "A note from Ms. Rao"));
        nt.appendChild(chip("Looks good", "ok"));
        note.appendChild(nt);
        note.appendChild(el("p", null, "“Neat letter spacing on ಪ and ಮ this week.”"));
        body.appendChild(note);
        var nb = el("div", { "class": "notebook" });
        nb.appendChild(el("span", { "class": "lbl" }, "NOTEBOOK PAGE"));
        ["ಪ  ಪ  ಪ  ಪ  ಪ", "ಬ  ಬ  ಬ  ಬ  ಬ", "ಮ  ಮ  ಮ  ಮ  ಮ", "ಪದ   ಮಠ"].forEach(function (l) {
          nb.appendChild(el("div", { "class": "ln", lang: "kn" }, l));
        });
        body.appendChild(nb);
      }
    }
    render();
  })();

  /* 06 · Teacher Portal view (matches teacher_class.js + teacher_child.js) */
  (function () {
    var root = document.getElementById("tutor");
    if (!root) return;
    var kids = [
      {
        name: "Aarav", grade: "Grade 4", chapter: "Chapter 4",
        week: [1, 0, 1, 1, 1, 0, 0], mins: "52 min this week",
        flag: ["Ready for a test", "teal"],
        note: "Practised 4 days this week and remembered most of Chapter 4. Ready for a short test.",
        counts: { known: 14, remembered: 5, tricky: 1 },
        letters: [["ಅ", "k"], ["ಆ", "k"], ["ಪ", "k"], ["ಮ", "s"], ["ಯ", "w"]],
        exercises: [
          ["Word meanings", "Done · remembered most · 8 of 9 remembered", "ok"],
          ["Opposites", "Done · remembered most · 7 of 8 remembered", "ok"]
        ],
        work: ["You", "gold", "Chapter 4 · Set 2 · Recall only · Started"],
        test: "Letters test · 4 of 4 known"
      },
      {
        name: "Diya", grade: "Grade 4", chapter: "Chapter 4",
        week: [1, 1, 0, 1, 0, 0, 0], mins: "31 min this week",
        flag: ["Tricky letters: ಬ ಳ", "gold"],
        note: "Mixed up ಬ and ಳ twice in recall. Akka is bringing those letters back in her next practice.",
        counts: { known: 7, remembered: 6, tricky: 3 },
        letters: [["ಅ", "k"], ["ಮ", "s"], ["ಬ", "w"], ["ಳ", "w"], ["ಘ", "w"]],
        exercises: [
          ["Word meanings", "Done · some to revisit · 5 of 9 remembered", "gold"],
          ["Opposites", "Started · Set 1", "teal"]
        ],
        work: ["You", "gold", "Basics · Vowels 1 · Not started"],
        test: "Letters test · 3 of 5 known · 2 need practice"
      },
      {
        name: "Kabir", grade: "Grade 4", chapter: "Chapter 1",
        week: [1, 0, 1, 0, 1, 0, 0], mins: "38 min this week",
        flag: ["Notebook photo waiting", "gold"],
        note: "Uploaded a notebook page for Chapter 1 after finishing screen practice. Waiting for your look.",
        counts: { known: 18, remembered: 4, tricky: 1 },
        letters: [["ಕ", "k"], ["ಗ", "k"], ["ದ", "s"], ["ಧ", "w"]],
        exercises: [
          ["Chapter 1 · Word meanings", "Done · remembered most · 9 of 10 remembered", "ok"],
          ["Chapter 1 · Answer questions", "Done · some to revisit · 3 of 4 remembered", "gold"]
        ],
        work: ["Akka", "teal", "Chapter 1 · Set 2 · Learn, then recall · Started"],
        test: "Chapter test · 2 of 3 right · 1 being checked"
      },
      {
        name: "Meera", grade: "Grade 3", chapter: "Kannada Basics",
        week: [0, 0, 0, 0, 0, 0, 0], mins: "0 min this week",
        flag: ["Not practised this week", "warn"],
        note: "Has not opened Akka yet this week. Vowels lesson 2 is ready for her.",
        counts: { known: 4, remembered: 2, tricky: 0 },
        letters: [["ಅ", "k"], ["ಆ", "k"], ["ಇ", "s"], ["ಈ", "s"], ["ಉ", "n"]],
        exercises: [
          ["Basics · Vowels 1", "Done · remembered most", "ok"],
          ["Basics · Vowels 2", "Not started", "plain"]
        ],
        work: ["You", "gold", "Basics · Vowels 2 · Not started"],
        test: "No tests set yet"
      }
    ];
    var cur = 0;
    var list = $(root, '[data-k="kids"]'), detail = $(root, '[data-k="detail"]');
    function chip(text, tone) { return el("span", { "class": "p-chip " + tone }, text); }
    var bs = kids.map(function (k, i) {
      var li = el("li");
      var b = el("button", { "class": "kid", type: "button", "aria-pressed": "false" });
      var nm = el("span", { "class": "nm" });
      nm.appendChild(el("b", null, k.name));
      nm.appendChild(el("span", null, k.grade + " · " + k.chapter));
      var meta = el("span", { "class": "kid-meta" });
      var dots = el("span", { "class": "w-dots", "aria-hidden": "true" });
      k.week.forEach(function (on) { dots.appendChild(el("i", { "class": on ? "on" : "" })); });
      meta.appendChild(dots);
      meta.appendChild(chip(k.flag[0], k.flag[1]));
      b.appendChild(nm);
      b.appendChild(meta);
      b.addEventListener("click", function () { cur = i; render(); });
      li.appendChild(b); list.appendChild(li);
      return b;
    });
    function render() {
      bs.forEach(function (b, i) { b.setAttribute("aria-pressed", i === cur ? "true" : "false"); });
      var k = kids[cur];
      detail.textContent = "";
      var top = el("div", { "class": "top" });
      var left = el("div", { "class": "t-who" });
      left.appendChild(el("b", null, k.name));
      left.appendChild(chip(k.grade, "teal"));
      top.appendChild(left);
      top.appendChild(el("span", null, k.chapter + " · " + k.mins));
      detail.appendChild(top);

      var note = el("div", { "class": "t-akka" });
      note.appendChild(el("img", { src: "static/img/akka-circle.webp", width: "40", height: "40", alt: P }));
      var nb = el("div");
      nb.appendChild(el("span", { "class": "p-kicker" }, "AKKA’S VIEW"));
      nb.appendChild(el("p", null, k.note));
      note.appendChild(nb);
      detail.appendChild(note);

      var stats = el("div", { "class": "stats" });
      [
        ["k", k.counts.known, "Known"],
        ["g", k.counts.remembered, "Remembered"],
        ["n", k.counts.tricky, "Tricky"]
      ].forEach(function (s) {
        var st = el("div", { "class": "stat " + s[0] });
        st.appendChild(el("b", null, String(s[1])));
        st.appendChild(el("span", null, s[2]));
        stats.appendChild(st);
      });
      detail.appendChild(stats);

      var lrow = el("div", { "class": "p-letters" });
      k.letters.forEach(function (pair) {
        lrow.appendChild(el("span", { "class": "p-l " + pair[1], lang: "kn" }, pair[0]));
      });
      detail.appendChild(lrow);

      var exs = el("div", { "class": "p-list" });
      k.exercises.forEach(function (e) {
        var r = el("div", { "class": "p-ex" });
        r.appendChild(el("span", { "class": "p-ex-name" }, e[0]));
        r.appendChild(chip(e[1], e[2]));
        exs.appendChild(r);
      });
      var wr = el("div", { "class": "p-ex" });
      wr.appendChild(el("span", { "class": "p-ex-name" }, "Work set now"));
      var wval = el("span", { "class": "t-work" });
      wval.appendChild(chip(k.work[0], k.work[1]));
      wval.appendChild(el("span", null, k.work[2]));
      wr.appendChild(wval);
      exs.appendChild(wr);
      var tr = el("div", { "class": "p-ex" });
      tr.appendChild(el("span", { "class": "p-ex-name" }, "Tests"));
      tr.appendChild(el("span", { "class": "t-test" }, k.test));
      exs.appendChild(tr);
      detail.appendChild(exs);
    }
    render();
  })();
})();

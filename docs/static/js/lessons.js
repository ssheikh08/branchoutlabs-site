/* Kannada Basics, first vowel lesson. All practice stays in this page. */
(function () {
  "use strict";
  const vowels = [
    {id:"a", letter:"ಅ", word:"ಅಮ್ಮ", meaning:"mother", length:"short", cue:"A short open sound. Listen to the beginning of ಅಮ್ಮ."},
    {id:"aa", letter:"ಆ", word:"ಆನೆ", meaning:"elephant", length:"long", cue:"Hold this sound longer than ಅ. Listen to the beginning of ಆನೆ."},
    {id:"i", letter:"ಇ", word:"ಇಲಿ", meaning:"mouse", length:"short", cue:"A short sound. Listen to the beginning of ಇಲಿ."},
    {id:"ii", letter:"ಈ", word:"ಈರುಳ್ಳಿ", meaning:"onion", length:"long", cue:"Hold this sound longer than ಇ. Listen to the beginning of ಈರುಳ್ಳಿ."}
  ];
  const media = document.getElementById("lesson").dataset.media === "sound";
  const base = "static/lesson-media/";
  const meet = document.getElementById("meet-lesson");
  const writing = document.getElementById("write-lesson");
  const m = selector => meet.querySelector(selector);
  const w = selector => writing.querySelector(selector);
  const speaker = '<svg aria-hidden="true" viewBox="0 0 36 36"><path fill="currentColor" d="M3 14h6l8-8v24l-8-8H3Z"/><path class="sound-waves" d="M22 12q5 6 0 12m5-16q8 10 0 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path class="cross" d="m22 13 10 10m0-10L22 23" fill="none" stroke="currentColor" stroke-width="2.5"/></svg>';
  document.querySelectorAll(".lesson-play, #meet-lesson [data-voice]").forEach(el => {
    el.hidden = !media;
    el.innerHTML = speaker;
  });
  const sound = m("[data-sound]");
  const example = m("[data-example]");
  const go = w("[data-next]");
  const compare = w("[data-compare]");
  const retry = w("[data-retry]");
  const hear = w("[data-hear-letter]");
  const show = w("[data-show]");
  const model = w("[data-model]");
  const caption = (dialog, text) => { dialog.querySelector("[data-caption]").textContent = text; };
  let voice = media;
  let selected = 0, introducing = false, greeted = false;
  let recall = false, index = 0, shown = false, comparing = false;
  const met = new Set();
  const audio = new Audio();
  let cancelClip;
  let generation = 0;
  function stop() {
    generation++;
    if (cancelClip) cancelClip();
    audio.pause();
    for (const dialog of [meet, writing]) {
      dialog.classList.remove("speaking");
      dialog.querySelectorAll(".playing").forEach(el => el.classList.remove("playing"));
    }
  }
  // Reuse the player activated by the user's tap. Superseded callbacks cannot
  // earn a tick or play the next line over a new exercise.
  function playFile(name) {
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => finish(false), 12000);
      function finish(ok) {
        if (cancelClip !== cancel) return;
        clearTimeout(timeout);
        cancelClip = null;
        audio.onerror = audio.onended = null;
        if (ok) resolve(); else reject(new Error("Audio unavailable"));
      }
      function cancel() { finish(true); }
      cancelClip = cancel;
      audio.onended = () => finish(true);
      audio.onerror = () => finish(false);
      audio.src = base + name + ".mp3";
      audio.play().catch(() => finish(false));
    });
  }
  async function narrate(dialog, clips, done, explicit = false) {
    stop();
    const turn = generation;
    if (media && (voice || explicit)) {
      try {
        for (const [file, control, line] of clips) {
          if (line) caption(dialog, line);
          if (control) control.classList.add("playing");
          dialog.classList.add("speaking");
          await playFile(file);
          if (turn !== generation) return;
          dialog.classList.remove("speaking");
          if (control) control.classList.remove("playing");
        }
        if (clips.some(([name]) => name === "say-with-me" || name === "can-you-say-it")) {
          await new Promise(resolve => setTimeout(resolve, 1500));
          if (turn !== generation) return;
        }
      } catch {
        if (turn !== generation) return;
        stop();
        if (dialog === meet) {
          introducing = false;
          renderMeet();
          caption(meet, "Sound stopped. Tap the letter below to try again, or turn voice off.");
        } else {
          caption(writing, "Sound stopped. Tap Hear again to retry.");
          if (recall && !shown) show.hidden = false;
        }
        return;
      }
    }
    if (done) done();
  }
  function picture(card, item) {
    const label = card.querySelector(".fallback-word");
    label.textContent = item.word;
    if (!media) return;
    let img = card.querySelector("img");
    if (!img) {
      img = document.createElement("img");
      card.prepend(img);
      img.onerror = () => { img.hidden = true; label.hidden = false; };
    }
    label.hidden = true;
    img.hidden = false;
    img.alt = item.meaning;
    img.src = base + item.id + ".png";
  }
  picture(document.querySelector(".lesson-sample .picture-card"), vowels[1]);
  if (media) {
    document.querySelector("[data-meet-copy]").textContent =
      "Akka shows the letter, says its sound and gives a word that starts with it. Nothing is asked yet — try all four vowels with Akka’s voice.";
  } else {
    document.querySelector("[data-recall-copy]").textContent =
      "Look at the letter, hide it and write it from memory. Your strokes stay on this page.";
    sound.disabled = example.disabled = hear.hidden = true;
  }
  function updateVoice() {
    for (const btn of document.querySelectorAll(".basics-dialog [data-voice]")) {
      btn.hidden = !media;
      btn.setAttribute("aria-pressed", String(voice));
      btn.title = voice ? "Turn voice off" : "Turn voice on";
    }
    w("[data-voice]").textContent = voice ? "Voice on" : "Voice off";
  }
  updateVoice();
  const tiles = vowels.map((item, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.innerHTML = '<b lang="kn">' + item.letter + '</b><small>' + item.length +
      '</small><span class="met" aria-hidden="true">✓</span>';
    btn.addEventListener("click", () => {
      if (!introducing) introduce(i);
    });
    m(".meet-tiles").appendChild(btn);
    return btn;
  });
  function renderMeet() {
    const item = vowels[selected];
    const next = vowels.findIndex((v, i) => !met.has(i));
    m(".meet-glyph").textContent = item.letter;
    const tag = m(".length-tag");
    tag.classList.toggle("long", item.length === "long");
    tag.textContent = item.length;
    picture(example, item);
    const mark = document.createElement("mark");
    mark.textContent = item.word[0];
    m(".meet-word").replaceChildren(mark, item.word.slice(1));
    m(".meaning").textContent = item.meaning;
    sound.setAttribute("aria-label", (media ? "Hear sound " : "Letter ") + item.letter);
    example.setAttribute("aria-label", (media ? "Hear word " : "Word ") + item.word);
    m(".coins").setAttribute("aria-label", met.size + " of 4 letters");
    m(".coins").querySelectorAll("i").forEach((coin, i) => coin.classList.toggle("earned", i < met.size));
    tiles.forEach((btn, i) => {
      btn.setAttribute("aria-pressed", String(i === selected));
      btn.setAttribute("aria-label", itemLabel(i));
      btn.querySelector(".met").hidden = !met.has(i);
      btn.classList.toggle("suggested", !introducing && i === next);
      btn.setAttribute("aria-disabled", String(introducing));
    });
  }
  function itemLabel(i) {
    return vowels[i].letter + ", " + vowels[i].length + (met.has(i) ? ", completed" : "");
  }
  function finishMeet() {
    const firstVisit = !met.has(selected);
    met.add(selected);
    introducing = false;
    renderMeet();
    if (firstVisit && met.size === 4) {
      caption(meet, "You met them all! Ready to play?");
      narrate(meet, [["finish-all"]]);
    } else {
      caption(meet, voice ? vowels[selected].cue : "Choose another letter to see it in a word.");
    }
  }
  function introduce(i, greet = false) {
    selected = i;
    const item = vowels[i];
    introducing = !met.has(i);
    renderMeet();
    caption(meet, item.cue);
    const clips = [];
    if (greet) clips.push(["greeting", null, "Hi! Let's meet our next letters."]);
    clips.push([item.id, sound, item.cue]);
    if (introducing || greet) {
      if (i === 0) clips.push(["word-connector", null, "Here it is in a word."]);
      clips.push([item.id + "-word", example, item.cue]);
      if (i === 1) clips.push(["can-you-say-it", null, "Can you say it too?"]);
    }
    narrate(meet, clips, finishMeet);
  }
  function repeatPart(word) {
    const item = vowels[selected];
    const part = [item.id + (word ? "-word" : ""), word ? example : sound, item.cue];
    // A replay during the introduction must not skip the example word.
    const clips = [part];
    if (introducing && !word) clips.push([item.id + "-word", example]);
    narrate(meet, clips, introducing ? finishMeet : null, true);
  }
  sound.addEventListener("click", () => repeatPart(false));
  example.addEventListener("click", () => repeatPart(true));
  document.querySelectorAll("[data-open-meet]").forEach(btn => {
    btn.addEventListener("click", () => {
      if (met.size === 4) { met.clear(); selected = 0; greeted = false; }
      meet.showModal();
      introduce(selected, !greeted);
      greeted = true;
    });
  });

  // Ink coordinates use the paper's original size. Fit the page uniformly
  // after rotation; never stretch a letter or transmit strokes.
  const canvas = w("[data-pad]");
  const result = w("[data-result]");
  const pen = w("[data-pen]"), eraser = w("[data-erase]"), undo = w("[data-undo]");
  const space = w(".pad-space"), review = w(".compare-space");
  let pageWidth, pageHeight, active, strokes = [], history = [], erasing = false;
  function fit() {
    const box = canvas.getBoundingClientRect();
    const scale = Math.min(box.width / pageWidth, box.height / pageHeight);
    return {box, scale, x:(box.width - pageWidth * scale)/2, y:(box.height - pageHeight * scale)/2};
  }
  function paint(target) {
    const rect = target.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const ratio = Math.min(3, window.devicePixelRatio || 1);
    const width = Math.round(rect.width * ratio), height = Math.round(rect.height * ratio);
    if (target.width !== width || target.height !== height) {
      target.width = width;
      target.height = height;
    }
    const ctx = target.getContext("2d");
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, rect.width, rect.height);
    if (!strokes.length) return;
    let {scale, x, y} = fit();
    if (target === result) {
      let l = Infinity, t = Infinity, r = -Infinity, b = -Infinity;
      for (const stroke of strokes) for (const p of stroke) {
        l = Math.min(l,p.x); r = Math.max(r,p.x); t = Math.min(t,p.y); b = Math.max(b,p.y);
      }
      scale = Math.min(rect.width / (r-l+20), rect.height / (b-t+20), 3);
      x = (rect.width - (l+r)*scale)/2;
      y = (rect.height - (t+b)*scale)/2;
    }
    ctx.translate(x,y);
    ctx.scale(scale,scale);
    ctx.strokeStyle = "#213e3b";
    ctx.lineCap = ctx.lineJoin = "round";
    ctx.lineWidth = 4;
    for (const line of strokes) {
      ctx.beginPath();
      ctx.moveTo(line[0].x, line[0].y);
      for (let i = 1; i < line.length - 1; i++) {
        const a = line[i], b = line[i+1];
        ctx.quadraticCurveTo(a.x, a.y, (a.x+b.x)/2, (a.y+b.y)/2);
      }
      const last = line[line.length-1];
      ctx.lineTo(last.x+.01, last.y);
      ctx.stroke();
    }
  }
  function refresh() {
    undo.disabled = !history.length || !!active;
    compare.disabled = !strokes.length || !!active;
    paint(canvas);
  }
  function tool(erase) {
    erasing = erase;
    pen.setAttribute("aria-pressed", String(!erase));
    eraser.setAttribute("aria-pressed", String(erase));
    canvas.classList.toggle("erase", erase);
  }
  function clearInk() {
    active = null;
    strokes = [];
    history = [];
    pageWidth = pageHeight = 1;
    tool(false);
    refresh();
    paint(result);
  }
  function near(p, a, b, radius) {
    const dx = b.x-a.x, dy = b.y-a.y;
    const f = Math.max(0, Math.min(1, ((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy || 1)));
    return (p.x-a.x-f*dx)**2 + (p.y-a.y-f*dy)**2 <= radius*radius;
  }
  function sample(e) {
    const {scale,box,x,y} = fit();
    if (!scale) return;
    const point = {x:(e.clientX-box.left-x)/scale, y:(e.clientY-box.top-y)/scale};
    const prev = active.last || point;
    if (active.erase) {
      // Sweep between samples so even a fast pass removes the touched stroke.
      const distance = Math.hypot(prev.x-point.x,prev.y-point.y)*scale;
      const steps = Math.max(1, Math.ceil(distance/6));
      for (let i = 1; i <= steps; i++) {
        const p = {x:prev.x+(point.x-prev.x)*i/steps, y:prev.y+(point.y-prev.y)*i/steps};
        strokes = strokes.filter(line => !line.some((b,j) => near(p, line[j-1] || b, b, 12/scale)));
      }
    } else {
      active.stroke.push(point);
    }
    active.last = point;
  }
  function finishInk(cancel = false) {
    if (!active) return;
    if (cancel) strokes = active.before;
    else if (active.before.length !== strokes.length) {
      history.push(active.before);
      if (history.length > 60) history.shift();
    }
    active = null;
    refresh();
  }
  canvas.addEventListener("pointerdown", e => {
    if (active || comparing || (e.button !== 0 && e.button !== 5)) return;
    e.preventDefault();
    stop();
    canvas.setPointerCapture(e.pointerId);
    if (!strokes.length) {
      pageWidth = canvas.getBoundingClientRect().width;
      pageHeight = canvas.getBoundingClientRect().height;
    }
    active = {id:e.pointerId, erase:erasing || e.button===5, before:strokes.slice(), stroke:[]};
    if (!active.erase) strokes.push(active.stroke);
    sample(e);
    refresh();
    caption(writing, "Take your time. You can erase a stroke or undo it.");
  });
  canvas.addEventListener("pointermove", e => {
    if (active?.id !== e.pointerId) return;
    const samples = e.getCoalescedEvents?.();
    if (samples?.length) samples.forEach(sample);
    else sample(e);
    paint(canvas);
  });
  canvas.addEventListener("pointerup", e => {
    if (active?.id !== e.pointerId) return;
    sample(e);
    finishInk();
  });
  for (const event of ["pointercancel", "lostpointercapture"]) {
    canvas.addEventListener(event, e => { if (active?.id === e.pointerId) finishInk(true); });
  }
  pen.onclick = () => tool(false);
  eraser.onclick = () => tool(true);
  undo.onclick = () => {
    if (active || !history.length) return;
    strokes = history.pop();
    refresh();
  };
  const observer = new ResizeObserver(() => {
    if (writing.open) paint(comparing ? result : canvas);
  });
  observer.observe(canvas);
  observer.observe(result);

  const modeName = w("[data-mode-name]");
  const direction = w(".write-direction strong");
  const instructionBtn = w("[data-instruction]");
  const promptText = w("[data-prompt]");
  const progress = w(".write-progress");
  const modelResult = review.querySelector("b");

  function writeClips(first) {
    const item = vowels[index];
    if (recall) {
      if (first) {
        return [
          ["recall-instruction", null, "Let’s try writing without looking."],
          [item.id, hear],
          ["hear-again-help", hear, "Tap Hear again to listen again."],
          ["show-me-help", show, "Tap Show me if you want to see it."]
        ];
      }
      return [["write-next", null, "Now write the letter you hear."], [item.id, hear]];
    }
    if (first) return [["write-instruction", null, "Write " + item.letter + "."], [item.id, hear]];
    return [["write-next", null, "Now write " + item.letter + "."], [item.id, hear]];
  }

  function renderWrite() {
    const item = vowels[index];
    const visible = !recall || shown || comparing;
    modeName.textContent = recall ? "From memory" : "Write";
    direction.textContent = recall && !media ? "ನೆನಪಿನಿಂದ ಬರೆಯಿರಿ." : recall ? "ಕೇಳಿ, ಅಕ್ಷರವನ್ನು ಬರೆಯಿರಿ." : "ನೋಡಿ, ಅಕ್ಷರವನ್ನು ಬರೆಯಿರಿ.";
    progress.setAttribute("aria-label", "Letter " + (index + 1) + " of " + vowels.length);
    progress.querySelectorAll("i").forEach((dot, i) => {
      dot.classList.toggle("done", i < index || (i === index && comparing));
      dot.classList.toggle("current", i === index && !comparing);
    });
    if (visible) {
      model.textContent = item.letter;
      model.setAttribute("lang", "kn");
      model.classList.remove("mystery");
    } else {
      model.textContent = "?";
      model.removeAttribute("lang");
      model.classList.add("mystery");
    }
    const study = recall && !media && shown && !comparing;
    w("[data-verb]").textContent = comparing ? "Model" : study ? "Remember" : "Write";
    promptText.textContent = comparing || study ? "" : visible ? "this letter" :
      media ? "the letter you hear" : "from memory";
    hear.hidden = !media;
    show.hidden = !recall || (media && shown) || comparing;
    show.textContent = study ? "Hide letter" : "Show me";
    space.hidden = comparing;
    review.hidden = !comparing;
    compare.hidden = comparing;
    retry.hidden = !comparing;
    go.hidden = !comparing;
    if (comparing) {
      modelResult.textContent = item.letter;
      go.textContent = index < vowels.length - 1
        ? "Next letter"
        : (!recall ? "Try from memory" : "Start over");
    }
  }

  function startWriteTarget(first) {
    stop();
    shown = !recall || !media;
    comparing = false;
    clearInk();
    renderWrite();
    const item = vowels[index];
    caption(
      writing,
      recall && !media ? "Remember the letter, then tap Hide letter." : recall
        ? (first ? "Let’s try writing without looking. Listen and write the letter you hear." : "Listen and write the letter you hear.")
        : "Write " + item.letter + " on the paper, then tap Compare."
    );
    narrate(writing, writeClips(first));
  }

  function openWrite(asRecall) {
    recall = !!asRecall;
    index = 0;
    if (!writing.open) writing.showModal();
    startWriteTarget(true);
  }

  function closeDemo(dialog) {
    stop();
    if (dialog === meet && introducing) {
      introducing = false;
      renderMeet();
    }
    if (dialog === writing) finishInk(true);
    if (dialog.open) dialog.close();
  }

  document.querySelectorAll("[data-copy]").forEach(btn => {
    btn.addEventListener("click", () => openWrite(false));
  });
  document.querySelectorAll("[data-recall]").forEach(btn => {
    btn.addEventListener("click", () => openWrite(true));
  });
  instructionBtn.addEventListener("click", () => {
    narrate(writing, writeClips(false), null, true);
  });
  hear.addEventListener("click", () => {
    const item = vowels[index];
    const label = !recall || shown || comparing ? item.letter : "the letter";
    caption(writing, "Listen to " + label + ".");
    narrate(writing, [[item.id, hear]], null, true);
  });
  show.addEventListener("click", () => {
    const item = vowels[index];
    if (!media) {
      shown = !shown;
      renderWrite();
      caption(writing, shown ? "Look again, then tap Hide letter." : "Write the letter you remember.");
      return;
    }
    shown = true;
    renderWrite();
    caption(writing, "This is " + item.letter + ". Let’s write it together.");
    narrate(writing, [
      ["show-model-this-is", null, "This is " + item.letter + "."],
      [item.id, hear],
      ["show-model-write-together", null, "Let’s write it together."]
    ]);
  });
  compare.addEventListener("click", () => {
    if (!strokes.length || active) return;
    stop();
    comparing = true;
    renderWrite();
    caption(writing, "Compare your writing with Akka’s letter. The app checks your handwriting.");
    requestAnimationFrame(() => paint(result));
    go.focus({preventScroll: true});
  });
  retry.addEventListener("click", () => {
    stop();
    comparing = false;
    clearInk();
    renderWrite();
    const item = vowels[index];
    caption(writing, recall && !shown
      ? (media ? "Listen and write the letter again." : "Try again from memory.")
      : "Try writing " + item.letter + " again.");
  });
  go.addEventListener("click", () => {
    if (index < vowels.length - 1) {
      index++;
      startWriteTarget(false);
    } else if (!recall) {
      openWrite(true);
    } else {
      openWrite(recall);
    }
  });
  document.querySelectorAll(".basics-dialog [data-voice]").forEach(btn => {
    btn.addEventListener("click", () => {
      voice = !voice;
      updateVoice();
      if (!voice) {
        stop();
        if (meet.open && introducing) finishMeet();
      }
    });
  });
  for (const dialog of [meet, writing]) {
    dialog.querySelector("[data-close]").addEventListener("click", () => closeDemo(dialog));
    dialog.addEventListener("cancel", e => {
      e.preventDefault();
      closeDemo(dialog);
    });
  }
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden || (!meet.open && !writing.open)) return;
    stop();
    // The cancelled narration cannot complete. Release the tiles without credit.
    if (meet.open && introducing) {
      introducing = false;
      renderMeet();
      caption(meet, "Tap " + vowels[selected].letter + " below to start that letter again.");
    }
  });
})();

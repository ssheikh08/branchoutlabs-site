/* A single Kannada Basics listening game. Progress lives only in this tab. */
(function () {
  "use strict";
  const root = document.getElementById("game");
  const get = selector => root.querySelector(selector);
  const dialog = get("dialog");
  const board = get(".playfield");
  const layout = get(".game-layout");
  const caption = get("[data-caption]");
  const face = get(".game-voice img");
  const hear = get("[data-hear]");
  const help = get("[data-help]");
  const model = get(".model");
  const skip = get("[data-skip]");
  const pause = get("[data-pause]");
  const again = get("[data-again]");
  const playText = get("[data-play] span");
  const audio = new Audio();
  const voiced = root.dataset.mode === "sound";
  const letters = ["ಅ", "ಆ", "ಇ", "ಈ"];
  const sounds = ["a", "aa", "i", "ii"];
  const spokenEnd = [.544, .795, .503, .769];
  const lines = {
    tutorial: "Let's pop balloons! I say a sound. You pop it.",
    try: "Now you try!",
    thats: "That's", want: "We want this sound.", together: "Let's look together. This is",
    prompt0: "Pop this sound.", prompt1: "Can you pop this one?",
    prompt2: "Find it and pop it.", prompt3: "Which balloon says this?",
    praise0: "You found it!", praise1: "Yes, that’s the one!", praise2: "Well listened!",
    six: "Six gold coins! You found all six sounds.", another: "Ready for another game?"
  };
  const visualLines = {praise2: "Good match!", six: "Six gold coins! You finished all six rounds."};
  // First six rounds of lesson v1, from the app's resolver for three balloon seeds.
  // Each row gives the sound to call followed by the four slots, using the array above.
  const games = [
    { seed: 3, rows: ["21302","01023","30321","10213","21032","31320"] },
    { seed: 9, rows: ["20231","12103","02013","31302","03102","20321"] },
    { seed: 11, rows: ["33210","03201","22130","10312","32031","23021"] }
  ];
  const cloud = '<svg class="cloud" viewBox="0 0 90 52" aria-hidden="true"><path fill="#fff" d="M20 50c-11 0-18-6-18-14s7-14 17-13c3-12 14-19 27-17 9 1 15 6 18 12 3-2 7-3 11-2 9 2 14 9 13 17-1 9-8 17-18 17z"/></svg>';
  const hills = '<svg class="scenery" aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none"><path fill="#c6e0bc" d="M-5 100V88C-5 64 105 64 105 88V100Z"/><path fill="#b2d1a5" d="M-15 100V91C-15 78 70 78 70 91V100Z"/></svg>';
  const handArt = '<svg class="guide-hand" aria-hidden="true" viewBox="-10 -32 46 59"><path fill="#ffe1b9" stroke="#2b2a26" stroke-width="1.5" d="M0 0V-22Q0 -28 5 -28Q10 -28 10 -22V-7L13 -12Q16 -15 20 -11L29 -2Q34 3 30 14L26 24L8 24L-4 8Q-9 0 -4 -3Z"/></svg>';
  let game = 0, round = 0, misses = 0, target, options, prompt;
  let phase = "new", ready = false, paused = false, revealed = false, silent = !voiced;
  let session, idleHear, idleHelp;
  if (voiced) {
    playText.textContent = "Play with sound";
    get("[data-intro]").textContent = "Listen to Akka and tap the matching Kannada vowel. Can you hear the difference between ಅ and ಆ? Collect six gold coins as you play.";
  }

  function draw(sky, slots, playable) {
    sky.innerHTML = cloud + hills;
    return slots.map((id, index) => {
      const el = document.createElement(playable ? "button" : "span");
      el.className = "balloon";
      el.innerHTML = '<span class="body"><b lang="kn">' + letters[id] + '</b><svg class="string" aria-hidden="true" viewBox="0 0 8 30"><path d="M4 0C6 10 2 20 4 30" fill="none" stroke="#2b2a26" stroke-opacity=".32"/></svg></span>';
      if (playable) {
        el.type = "button";
        el.setAttribute("aria-label", "Balloon " + letters[id]);
        el.setAttribute("aria-disabled", "true");
        el.style.setProperty("--offset", -(games[game].seed / 97 + index * .239 + .25) * 3.2 + "s");
        el.addEventListener("click", () => choose(el, id));
        el.addEventListener("pointerdown", () => el.classList.add("held"));
        ["pointerleave", "pointerup", "pointercancel"].forEach(name =>
          el.addEventListener(name, () => el.classList.remove("held")));
      }
      sky.appendChild(el);
      return el;
    });
  }
  draw(get(".balloon-preview"), [0, 1, 2, 3], false);

  function showFace(name) {
    face.src = face.src.replace(/akka-[a-z]+\.webp/, "akka-" + name + ".webp");
  }
  function coins(n) {
    get(".coins").setAttribute("aria-label", n + " of 6 gold coins");
    get(".coins").querySelectorAll("i").forEach((el, i) => el.classList.toggle("earned", i < n));
  }
  function enable(value) {
    ready = value;
    clearTimeout(idleHear);
    clearTimeout(idleHelp);
    hear.classList.remove("game-hint");
    help.classList.toggle("game-hint", value && misses === 2);
    hear.disabled = help.disabled = !value;
    for (const el of board.querySelectorAll(".balloon")) {
      const active = value && !el.classList.contains("away");
      el.setAttribute("aria-disabled", String(!active));
      el.tabIndex = active ? 0 : -1;
    }
    if (value) {
      idleHear = setTimeout(() => hear.classList.add("game-hint"), 15000);
      idleHelp = setTimeout(() => help.classList.add("game-hint"), 30000);
    }
  }
  function stop() {
    if (session) session.abort();
    audio.pause();
    layout.classList.remove("speaking");
    enable(false);
  }
  // Invalidate interrupted speech and timers together. A tap during the optional
  // hosting line must never let the old round advance the next one.
  function run(task) {
    stop();
    session = new AbortController();
    const signal = session.signal;
    task(signal).catch(error => {
      if (signal.aborted) return;
      console.warn("Balloon demo", error);
      silent = true;
      if (phase === "hit") finishRound();
      else ask("Sound unavailable. Match the letter shown above.");
    });
  }
  function wait(ms, signal) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(resolve, ms);
      signal.addEventListener("abort", () => { clearTimeout(timer); reject(signal.reason); }, {once:true});
    });
  }
  function say(key, signal, unlock) {
    signal.throwIfAborted();
    if (lines[key]) caption.textContent = (silent && visualLines[key]) || lines[key];
    if (silent) return wait(700, signal);
    return new Promise((resolve, reject) => {
      const release = () => {
        audio.onended = audio.onerror = audio.ontimeupdate = null;
        clearTimeout(timeout);
        signal.removeEventListener("abort", cancel);
        layout.classList.remove("speaking");
      };
      const cancel = () => { release(); reject(signal.reason); };
      const failed = () => { release(); reject(new Error("Playback unavailable for " + key)); };
      const timeout = setTimeout(failed, 11000);
      signal.addEventListener("abort", cancel, {once:true});
      audio.src = "static/balloon-voice/" + key + ".mp3";
      audio.onended = () => {
        release();
        if (unlock && !ready) enable(true);
        resolve();
      };
      audio.onerror = failed;
      audio.ontimeupdate = () => {
        if (unlock && !ready && audio.currentTime >= spokenEnd[target]) enable(true);
      };
      layout.classList.add("speaking");
      audio.play().catch(() => { if (!signal.aborted) failed(); });
    });
  }
  function loadRound() {
    const plan = games[game];
    const row = Array.from(plan.rows[round], Number);
    target = row.shift();
    options = row;
    prompt = "prompt" + (plan.seed + round * ((plan.seed & 4) ? 3 : 1)) % 4;
    const buttons = draw(board, options, true);
    let removed = Math.min(2, Math.max(0, misses - 1));
    buttons.forEach((el, i) => {
      if (options[i] !== target && removed > 0) {
        el.classList.add("away");
        el.setAttribute("aria-hidden", "true");
        removed--;
      }
    });
    model.hidden = !(revealed || silent);
    model.textContent = model.hidden ? "" : letters[target];
    help.hidden = !model.hidden;
    hear.hidden = silent;
    skip.hidden = true;
    again.hidden = true;
    pause.hidden = false;
    showFace("circle");
    coins(round);
  }
  function pop(el) {
    el.classList.add("chosen", "hit");
    for (let i = 0; i < 10; i++) {
      const piece = document.createElement("i");
      piece.className = "piece";
      piece.style.setProperty("--angle", i * 36 + "deg");
      el.appendChild(piece);
    }
  }
  function teach() {
    phase = "tour";
    loadRound();
    showFace("explaining");
    skip.hidden = false;
    run(async signal => {
      await say("tutorial", signal);
      await say(sounds[target], signal);
      const demo = board.querySelectorAll(".balloon")[options.indexOf(target)];
      board.insertAdjacentHTML("beforeend", handArt);
      const hand = get(".guide-hand");
      const move = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1800;
      hand.animate([{left:"82%",top:"88%"},{left:demo.offsetLeft + demo.offsetWidth / 2 + "px",
        top:demo.offsetTop + demo.offsetHeight / 2 + "px"}], {duration:move, fill:"forwards",easing:"ease-in-out"});
      await wait(move, signal);
      pop(demo);
      await wait(1600, signal);
      await say("try", signal);
      ask();
    });
  }

  function ask(message) {
    phase = "listen";
    loadRound();
    run(async signal => {
      if (silent) {
        caption.textContent = message || "Pop the balloon that matches " + letters[target] + ".";
        enable(true);
        return;
      }
      caption.textContent = "Listen…";
      await say(sounds[target], signal, true);
      await say(prompt, signal);
    });
  }
  function reveal(signal) {
    revealed = true;
    model.textContent = letters[target];
    model.hidden = false;
    help.hidden = true;
    return say("together", signal).then(() => {
      caption.textContent = lines.together + " " + letters[target] + ".";
      return say(sounds[target], signal, true);
    });
  }
  function retrySound(el, id) {
    phase = "miss";
    misses++;
    el.classList.add("miss", "chosen");
    showFace("gentle");
    caption.textContent = silent ? "Try again. Look for " + letters[target] + "." : lines.want;
    run(async signal => {
      await wait(1200, signal);
      el.classList.remove("miss", "chosen");
      if (misses === 2 || misses === 3) {
        const gone = [...board.querySelectorAll(".balloon")].find((button, i) =>
          options[i] !== target && !button.classList.contains("away"));
        if (gone) {
          if (gone === document.activeElement) pause.focus();
          gone.classList.add("away");
          gone.setAttribute("aria-hidden", "true");
        }
      }
      phase = "listen";
      if (silent) { enable(true); return; }
      if (misses >= 3) await reveal(signal);
      else {
        await say("thats", signal);
        caption.textContent += " " + letters[id] + ".";
        await say(sounds[id], signal);
        await say("want", signal);
        await say(sounds[target], signal, true);
      }
      await say(prompt, signal);
    });
  }
  function choose(el, id) {
    if (!ready || paused || phase !== "listen" || el.classList.contains("away")) return;
    if (id !== target) { retrySound(el, id); return; }
    phase = "hit";
    pop(el);
    coins(round + 1);
    showFace("smile");
    run(async signal => {
      await Promise.all([wait(1200, signal), say("praise" + round % 3, signal)]);
      if (round === 5) {
        await say("six", signal);
        if (!silent) await say("another", signal);
      }
      finishRound();
    });
  }
  function finishRound() {
    round++;
    misses = 0;
    revealed = false;
    if (round < 6) { ask(); return; }
    phase = "done";
    stop();
    caption.textContent = silent ? visualLines.six : lines.six;
    again.hidden = false;
    pause.hidden = true;
    again.focus({preventScroll:true});
  }
  function openGame() {
    if (!dialog.open) dialog.showModal();
    if (phase === "done") {
      game = (game + 1) % games.length;
      round = 0;
      silent = !voiced;
      phase = "new";
    }
    if (phase === "new" && !silent) teach();
    else if (phase === "hit") finishRound();
    else ask();
  }
  function setPaused(value) {
    paused = value;
    layout.inert = value;
    layout.classList.toggle("paused", value);
    get(".game-paused").hidden = !value;
    if (value) {
      stop();
      get("[data-resume]").focus();
    } else {
      openGame();
      if (phase !== "done") pause.focus();
    }
  }
  function close() {
    stop();
    paused = false;
    layout.inert = false;
    layout.classList.remove("paused");
    get(".game-paused").hidden = true;
    if (phase === "hit" && round === 5) phase = "done";
    playText.textContent = phase === "done" ? "Play again" : "Resume game";
    dialog.close();
  }
  root.querySelectorAll("[data-play]").forEach(btn => btn.addEventListener("click", openGame));
  get("[data-close]").addEventListener("click", close);
  get("[data-exit]").addEventListener("click", close);
  dialog.addEventListener("cancel", event => { event.preventDefault(); close(); });
  pause.addEventListener("click", () => setPaused(true));
  get("[data-resume]").addEventListener("click", () => setPaused(false));
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && dialog.open && !paused && phase !== "done") setPaused(true);
  });
  skip.addEventListener("click", () => { ask(); pause.focus(); });
  again.addEventListener("click", openGame);
  hear.addEventListener("click", () => {
    if (!ready) return;
    run(async signal => {
      caption.textContent = "Listen…";
      await say(sounds[target], signal, true);
      caption.textContent = lines[prompt];
    });
  });
  help.addEventListener("click", () => {
    if (!ready) return;
    run(async signal => { await reveal(signal); await say(prompt, signal); });
  });
})();

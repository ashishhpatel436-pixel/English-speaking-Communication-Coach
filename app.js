(() => {
  const data = window.SPEAKWELL_DATA;
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  const state = {
    theme: localStorage.getItem("sw_theme") || "light",
    practiced: Number(localStorage.getItem("sw_practiced") || 0),
    scores: JSON.parse(localStorage.getItem("sw_scores") || "[]"),
    activeCategory: "All",
    phraseIndex: 0,
    scenarioIndex: 0,
    turnIndex: 0,
    timerId: null,
    secondsLeft: 60,
    voices: []
  };

  const $ = (id) => document.getElementById(id);

  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.theme);
    $("theme-icon").textContent = state.theme === "dark" ? "☀️" : "🌙";
  }

  $("theme-toggle").addEventListener("click", () => {
    state.theme = state.theme === "dark" ? "light" : "dark";
    localStorage.setItem("sw_theme", state.theme);
    applyTheme();
  });

  function updateStatsUI() {
    $("stat-practiced").textContent = state.practiced;
    if (state.scores.length) {
      const avg = Math.round(state.scores.reduce((a, b) => a + b, 0) / state.scores.length);
      $("stat-score").textContent = `${avg}%`;
    } else {
      $("stat-score").textContent = "—";
    }
    const pct = Math.min(100, Math.round((state.practiced / 15) * 100));
    $("session-progress-bar").style.width = `${pct}%`;
    $("session-count-label").textContent = `${state.practiced} phrases`;
  }

  function recordPractice(score = null) {
    state.practiced += 1;
    localStorage.setItem("sw_practiced", String(state.practiced));
    if (score !== null) {
      state.scores.push(score);
      if (state.scores.length > 50) state.scores.shift();
      localStorage.setItem("sw_scores", JSON.stringify(state.scores));
    }
    updateStatsUI();
  }

  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".nav-btn").forEach((b) => b.classList.remove("active"));
      document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
      btn.classList.add("active");
      $(`tab-${btn.dataset.tab}`).classList.add("active");
    });
  });

  function loadVoices() {
    const all = window.speechSynthesis ? speechSynthesis.getVoices() : [];
    const english = all.filter((v) => v.lang && v.lang.toLowerCase().startsWith("en"));
    state.voices = english.length ? english : all;
    const select = $("voice-select");
    select.innerHTML = "";
    if (!state.voices.length) {
      const opt = document.createElement("option");
      opt.textContent = "Default Browser Voice";
      select.appendChild(opt);
      return;
    }
    state.voices.forEach((v, idx) => {
      const opt = document.createElement("option");
      opt.value = idx;
      opt.textContent = `${v.name} (${v.lang})`;
      select.appendChild(opt);
    });
  }

  if ("speechSynthesis" in window) {
    loadVoices();
    speechSynthesis.onvoiceschanged = loadVoices;
  }

  function speakText(text, customRate = null) {
    if (!("speechSynthesis" in window)) {
      alert("Text-to-speech is not supported in this browser.");
      return;
    }
    speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    const voiceIdx = Number($("voice-select").value);
    if (state.voices[voiceIdx]) {
      utter.voice = state.voices[voiceIdx];
    }
    utter.rate = customRate || Number($("speed-select").value) || 0.95;
    utter.pitch = 1.0;
    speechSynthesis.speak(utter);
  }

  $("mic-support-note").textContent = window.location.protocol === "file:"
    ? "⚠️ Opened as file:// — double-click Start_SpeakWell.bat (http://localhost:8000) for mic voice input."
    : SpeechRecognition
      ? "🎙️ Voice recognition ready (requires internet in Chrome / Edge)."
      : "ℹ️ Voice recognition unavailable in this browser; Listen & typed practice still work.";

  function showMicError(errorCode) {
    if (window.location.protocol === "file:") {
      alert("Microphone voice recognition requires http://localhost:8000.\n\nPlease close this tab and double-click Start_SpeakWell.bat (or type your sentence in the box).");
      return;
    }
    if (errorCode === "network") {
      alert("Speech service network error: Voice recognition needs an active internet connection in Google Chrome or Microsoft Edge (browsers like Brave block it).\n\nTip: You can still type your sentence in the box and click 'Check & Fix My English'!");
      return;
    }
    if (errorCode === "not-allowed" || errorCode === "service-not-allowed") {
      alert("Microphone permission was blocked. Click the lock/tune icon next to the address bar and allow Microphone access.");
      return;
    }
    alert(`Microphone error: ${errorCode}. You can still type your sentence directly.`);
  }

  const GRAMMAR_RULES = [
    {
      pattern: /\bmyself\s+([A-Z]?[a-z]+)\b/gi,
      replace: (_, name) => `I'm ${name.charAt(0).toUpperCase() + name.slice(1)}`,
      reason: "Use \"I'm [Name]\" instead of \"Myself [Name]\" when introducing yourself."
    },
    {
      pattern: /\b(he|she|it)\s+don't\b/gi,
      replace: (_, subj) => `${subj} doesn't`,
      reason: "Use \"doesn't\" (does not) with he, she, or it."
    },
    {
      pattern: /\bdidn't\s+(went|came|saw|ate|did|bought|took|made|spoke|wrote)\b/gi,
      replace: (_, verb) => {
        const baseMap = {
          went: "go", came: "come", saw: "see", ate: "eat", did: "do",
          bought: "buy", took: "take", made: "make", spoke: "speak", wrote: "write"
        };
        return `didn't ${baseMap[verb.toLowerCase()] || verb}`;
      },
      reason: "After \"didn't\", always use the base verb (e.g., \"didn't go\", not \"didn't went\")."
    },
    {
      pattern: /\b(buyed|goed|comed|eated|maked|taked|speaked|writed)\b/gi,
      replace: (m) => {
        const pastMap = {
          buyed: "bought", goed: "went", comed: "came", eated: "ate",
          maked: "made", taked: "took", speaked: "spoke", writed: "wrote"
        };
        return pastMap[m.toLowerCase()] || m;
      },
      reason: "Use the correct irregular past-tense verb (e.g., bought, went, came, ate)."
    },
    {
      pattern: /\b(yesterday|last night|last week)\s+i\s+(go|come|see|buy|eat|do)\b/gi,
      replace: (_, when, verb) => {
        const past = { go: "went", come: "came", see: "saw", buy: "bought", eat: "ate", do: "did" };
        return `${when} I ${past[verb.toLowerCase()] || verb}`;
      },
      reason: "With past time words like \"yesterday\", use the past tense (e.g., \"yesterday I went\")."
    },
    {
      pattern: /\bi\s+am\s+(agree|disagree|understand|know|belong)\b/gi,
      replace: (_, verb) => `I ${verb.toLowerCase()}`,
      reason: "Verbs like \"agree\", \"know\", and \"understand\" don't use \"am\" (say \"I agree\", not \"I am agree\")."
    },
    {
      pattern: /\bi\s+am\s+having\s+(a\s+doubt|two|three|four|one|many|some|\d+|experience|fever|headache|brother|sister|car|bike)/gi,
      replace: (_, rest) => `I have ${rest}`,
      reason: "Use \"I have\" (not \"I am having\") for possession, family, health, or experience."
    },
    {
      pattern: /\ba\s+doubt\b/gi,
      replace: "a question",
      reason: "In daily and workplace English, \"I have a question\" sounds much more natural than \"I have a doubt\"."
    },
    {
      pattern: /\brevert\s+back(\s+to\s+me)?\b/gi,
      replace: (_, toMe) => `get back${toMe || " to me"}`,
      reason: "\"Revert back\" is redundant; say \"get back to me\" or \"reply\"."
    },
    {
      pattern: /\breturn\s+back\b/gi,
      replace: "return",
      reason: "\"Return\" already means to give/go back, so \"back\" is unnecessary."
    },
    {
      pattern: /\brepeat\s+again\b/gi,
      replace: "repeat",
      reason: "\"Repeat\" already means say again, so \"again\" is redundant."
    },
    {
      pattern: /\bdiscuss\s+about\b/gi,
      replace: "discuss",
      reason: "\"Discuss\" is not followed by \"about\" (say \"discuss the plan\", not \"discuss about\")."
    },
    {
      pattern: /\border\s+for\b/gi,
      replace: "order",
      reason: "\"Order\" does not need \"for\" when used as a verb (say \"order coffee\")."
    },
    {
      pattern: /\bdo\s+the\s+needful\b/gi,
      replace: "take care of this",
      reason: "\"Take care of this\" or \"handle this\" sounds clear and modern."
    },
    {
      pattern: /\bcope\s+up\s+with\b/gi,
      replace: "cope with",
      reason: "The correct idiom is \"cope with\" (without \"up\")."
    },
    {
      pattern: /\bcousin\s+(brother|sister)\b/gi,
      replace: "cousin",
      reason: "Simply say \"cousin\" (without \"brother\" or \"sister\")."
    },
    {
      pattern: /\bmore\s+(better|taller|faster|easier|cheaper|stronger|smarter)\b/gi,
      replace: (_, adj) => adj.toLowerCase(),
      reason: "Don't use \"more\" before \"-er\" comparatives (say \"better\", not \"more better\")."
    },
    {
      pattern: /\b(listen|explain|reply)\s+me\b/gi,
      replace: (_, verb) => `${verb} to me`,
      reason: "Use \"to\" after listen, explain, and reply (e.g., \"listen to me\", \"explain to me\")."
    },
    {
      pattern: /\bgood\s+in\b/gi,
      replace: "good at",
      reason: "Use \"good at\" for skills and subjects (e.g., \"good at English\")."
    },
    {
      pattern: /\bmarried\s+with\b/gi,
      replace: "married to",
      reason: "Say \"married to someone\", not \"married with\"."
    },
    {
      pattern: /\b(peoples|childrens|informations|advices|furnitures)\b/gi,
      replace: (m) => ({
        peoples: "people",
        childrens: "children",
        informations: "information",
        advices: "advice",
        furnitures: "furniture"
      }[m.toLowerCase()] || m),
      reason: "Words like people, children, information, and advice do not take an \"-s\"."
    },
    {
      pattern: /\bwhy\s+you\s+are\b/gi,
      replace: "why are you",
      reason: "In direct questions, put the verb before the subject: \"Why are you...?\""
    },
    {
      pattern: /\bwhat\s+you\s+(want|need|mean|think)\b/gi,
      replace: (_, verb) => `what do you ${verb.toLowerCase()}`,
      reason: "Questions need \"do\": \"What do you want?\""
    }
  ];

  function fixEnglishSentence(raw) {
    let text = raw.trim().replace(/\s+/g, " ");
    const reasons = [];

    GRAMMAR_RULES.forEach((rule) => {
      if (rule.pattern.test(text)) {
        text = text.replace(rule.pattern, rule.replace);
        if (!reasons.includes(rule.reason)) {
          reasons.push(rule.reason);
        }
      }
      rule.pattern.lastIndex = 0;
    });

    const beforeCap = text;
    text = text.replace(/\bi\b/g, "I");
    text = text.charAt(0).toUpperCase() + text.slice(1);
    if (!/[.!?]$/.test(text)) {
      const isQuestion = /^(who|what|where|when|why|how|is|are|do|does|did|can|could|would|will)\b/i.test(text);
      text += isQuestion ? "?" : ".";
    }
    if (reasons.length === 0 && text !== beforeCap) {
      reasons.push("Capitalized \"I\" / sentence start and added ending punctuation.");
    }

    return {
      original: raw.trim(),
      corrected: text,
      reasons,
      hasFixes: reasons.length > 0
    };
  }

  function initFixer() {
    const examplesBar = $("fixer-examples-bar");
    data.fixerExamples.forEach((ex) => {
      const btn = document.createElement("button");
      btn.className = "pill-btn";
      btn.textContent = ex;
      btn.addEventListener("click", () => {
        $("fixer-input").value = ex;
        runFixer();
      });
      examplesBar.appendChild(btn);
    });

    const startersList = $("daily-starters-list");
    data.dailyStarters.forEach((item) => {
      const div = document.createElement("div");
      div.className = "starter-item";
      div.innerHTML = `
        <div>
          <span class="starter-situation">${item.situation}</span>
          <span class="starter-phrase">${item.phrase}</span>
        </div>
        <button class="btn btn-secondary" title="Listen">🔊</button>
      `;
      div.querySelector("button").addEventListener("click", () => speakText(item.phrase));
      startersList.appendChild(div);
    });

    function runFixer() {
      const raw = $("fixer-input").value.trim();
      if (!raw) return;
      const res = fixEnglishSentence(raw);

      $("fixer-original").textContent = res.original;
      $("fixer-corrected").textContent = res.corrected;
      $("fixer-status-tag").textContent = res.hasFixes
        ? "Corrected & Natural English"
        : "Looks Good! Natural English";

      const reasonsEl = $("fixer-reasons");
      reasonsEl.innerHTML = "";
      if (res.hasFixes) {
        res.reasons.forEach((r) => {
          const li = document.createElement("li");
          li.textContent = r;
          reasonsEl.appendChild(li);
        });
      } else {
        const li = document.createElement("li");
        li.textContent = "No common grammar mistakes found. Click Listen to check the natural rhythm and tone!";
        reasonsEl.appendChild(li);
      }

      $("fixer-result").classList.remove("hidden");
      recordPractice();
    }

    $("fixer-check-btn").addEventListener("click", runFixer);
    $("fixer-clear-btn").addEventListener("click", () => {
      $("fixer-input").value = "";
      $("fixer-result").classList.add("hidden");
    });
    $("fixer-listen-btn").addEventListener("click", () => {
      const txt = $("fixer-corrected").textContent;
      if (txt) speakText(txt);
    });

    $("fixer-mic-btn").addEventListener("click", () => {
      if (!SpeechRecognition) {
        alert("Speech recognition is not supported in this browser. Try Chrome or Edge on localhost/HTTPS.");
        return;
      }
      const btn = $("fixer-mic-btn");
      const recognition = new SpeechRecognition();
      recognition.lang = "en-US";
      btn.classList.add("listening");
      btn.textContent = "🎙️ Listening...";

      recognition.onresult = (e) => {
        $("fixer-input").value = e.results[0][0].transcript;
        runFixer();
      };
      recognition.onerror = (e) => {
        showMicError(e.error);
      };
      recognition.onend = () => {
        btn.classList.remove("listening");
        btn.textContent = "🎙️ Speak Sentence";
      };
      recognition.start();
    });
  }

  function getFilteredPhrases() {
    if (state.activeCategory === "All") return data.phrases;
    return data.phrases.filter((p) => p.category === state.activeCategory);
  }

  function renderCategories() {
    const categories = ["All", ...new Set(data.phrases.map((p) => p.category))];
    const container = $("practice-categories");
    container.innerHTML = "";
    categories.forEach((cat) => {
      const btn = document.createElement("button");
      btn.className = `pill-btn ${cat === state.activeCategory ? "active" : ""}`;
      btn.textContent = cat;
      btn.addEventListener("click", () => {
        state.activeCategory = cat;
        state.phraseIndex = 0;
        renderCategories();
        renderPhrase();
      });
      container.appendChild(btn);
    });
  }

  function renderPhrase() {
    const list = getFilteredPhrases();
    const current = list[state.phraseIndex % list.length];
    $("phrase-category-chip").textContent = current.category;
    $("phrase-counter").textContent = `${state.phraseIndex + 1} / ${list.length}`;
    $("target-sentence").textContent = current.text;
    $("phonetic-tip").textContent = `💡 Coach Tip: ${current.tip}`;
    $("speech-result").classList.add("hidden");
  }

  $("listen-btn").addEventListener("click", () => {
    const current = getFilteredPhrases()[state.phraseIndex];
    speakText(current.text);
  });

  $("listen-slow-btn").addEventListener("click", () => {
    const current = getFilteredPhrases()[state.phraseIndex];
    speakText(current.text, 0.7);
  });

  $("prev-phrase-btn").addEventListener("click", () => {
    const list = getFilteredPhrases();
    state.phraseIndex = (state.phraseIndex - 1 + list.length) % list.length;
    renderPhrase();
  });

  $("next-phrase-btn").addEventListener("click", () => {
    const list = getFilteredPhrases();
    state.phraseIndex = (state.phraseIndex + 1) % list.length;
    renderPhrase();
  });

  function normalizeWords(str) {
    return str
      .toLowerCase()
      .replace(/[^\w\s']/g, "")
      .split(/\s+/)
      .filter(Boolean);
  }

  function evaluateSpeech(target, spoken) {
    const targetWords = normalizeWords(target);
    const spokenSet = new Set(normalizeWords(spoken));
    let hits = 0;

    const diffEl = $("word-diff");
    diffEl.innerHTML = "";

    targetWords.forEach((word) => {
      const span = document.createElement("span");
      const matched = spokenSet.has(word);
      if (matched) hits += 1;
      span.className = `word-token ${matched ? "hit" : "miss"}`;
      span.textContent = word;
      diffEl.appendChild(span);
    });

    const accuracy = targetWords.length ? Math.round((hits / targetWords.length) * 100) : 0;
    $("transcript-text").textContent = `"${spoken}"`;
    $("accuracy-badge").textContent = `${accuracy}% match`;
    $("speech-result").classList.remove("hidden");
    recordPractice(accuracy);
  }

  $("speak-btn").addEventListener("click", () => {
    if (!SpeechRecognition) {
      alert("Speech recognition is not supported in this browser. Try Chrome or Edge on localhost/HTTPS.");
      return;
    }
    const btn = $("speak-btn");
    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    btn.classList.add("listening");
    btn.textContent = "🎙️ Listening...";

    recognition.onresult = (event) => {
      const spoken = event.results[0][0].transcript;
      const current = getFilteredPhrases()[state.phraseIndex];
      evaluateSpeech(current.text, spoken);
    };

    recognition.onerror = (event) => {
      showMicError(event.error);
    };

    recognition.onend = () => {
      btn.classList.remove("listening");
      btn.textContent = "🎙️ Speak & Check";
    };

    recognition.start();
  });

  function initScenarios() {
    const select = $("scenario-select");
    select.innerHTML = "";
    data.scenarios.forEach((sc, idx) => {
      const opt = document.createElement("option");
      opt.value = idx;
      opt.textContent = sc.title;
      select.appendChild(opt);
    });
    select.addEventListener("change", () => {
      state.scenarioIndex = Number(select.value);
      startScenario();
    });
    $("reset-scenario-btn").addEventListener("click", startScenario);
    startScenario();
  }

  function addChatBubble(role, text) {
    const feed = $("chat-feed");
    const bubble = document.createElement("div");
    bubble.className = `bubble ${role}`;

    const meta = document.createElement("div");
    meta.className = "bubble-meta";
    meta.innerHTML = `<span>${role === "partner" ? "Conversation Partner" : "You"}</span>`;

    const speakMini = document.createElement("button");
    speakMini.className = "speak-mini-btn";
    speakMini.title = "Listen";
    speakMini.textContent = "🔊";
    speakMini.addEventListener("click", () => speakText(text));
    meta.appendChild(speakMini);

    const body = document.createElement("div");
    body.textContent = text;

    bubble.appendChild(meta);
    bubble.appendChild(body);
    feed.appendChild(bubble);
    feed.scrollTop = feed.scrollHeight;
  }

  function startScenario() {
    state.turnIndex = 0;
    const sc = data.scenarios[state.scenarioIndex];
    $("scenario-title").textContent = sc.title;
    $("scenario-goal").textContent = `Goal: ${sc.goal}`;
    $("chat-feed").innerHTML = "";
    $("coach-feedback-box").textContent =
      "Listen to the prompt, then pick a suggested reply or speak/type your own.";
    renderScenarioTurn();
  }

  function renderScenarioTurn() {
    const sc = data.scenarios[state.scenarioIndex];
    const repliesEl = $("suggested-replies");
    repliesEl.innerHTML = "";

    if (state.turnIndex >= sc.turns.length) {
      $("coach-feedback-box").innerHTML =
        "<strong>🎉 Scenario Complete!</strong> Try another scenario or click <em>Restart</em> to practice a different phrasing.";
      return;
    }

    const turn = sc.turns[state.turnIndex];
    addChatBubble("partner", turn.partner);

    turn.suggestions.forEach((sug) => {
      const btn = document.createElement("button");
      btn.className = "reply-option";
      btn.innerHTML = `<span class="reply-level">${sug.level}</span>${sug.text}`;
      btn.addEventListener("click", () => {
        submitRoleplayReply(sug.text, sug.coach);
      });
      repliesEl.appendChild(btn);
    });
  }

  function analyzeCustomReply(text) {
    const words = text.trim().split(/\s+/).filter(Boolean);
    const fillers = (text.match(/\b(um|uh|like|basically|actually)\b/gi) || []).length;
    const polite = /\b(thank|please|appreciate|could|would|happy to|sure)\b/i.test(text);

    const notes = [];
    if (words.length < 6) {
      notes.push("Try expanding slightly—adding one reason or example makes your answer feel complete.");
    } else {
      notes.push("Good length! Complete sentences help you sound natural and confident.");
    }
    if (fillers > 0) {
      notes.push(`Watch out for filler words (${fillers} detected). A brief silent pause sounds stronger.`);
    }
    if (polite) {
      notes.push("Nice polite framing—your tone sounds collaborative and professional.");
    }
    return notes.join(" ");
  }

  function submitRoleplayReply(text, presetCoach = null) {
    if (!text.trim()) return;
    addChatBubble("user", text.trim());
    $("custom-reply-input").value = "";

    const feedbackBox = $("coach-feedback-box");
    if (presetCoach) {
      feedbackBox.textContent = presetCoach;
    } else {
      const fix = fixEnglishSentence(text);
      const toneNote = analyzeCustomReply(text);
      if (fix.hasFixes) {
        feedbackBox.innerHTML = `
          <div><strong>Suggested Fix:</strong> "${fix.corrected}"</div>
          <div style="margin-top:6px;">${fix.reasons.join(" ")}</div>
          <div style="margin-top:6px;">${toneNote}</div>
        `;
      } else {
        feedbackBox.textContent = toneNote;
      }
    }

    recordPractice();
    state.turnIndex += 1;
    setTimeout(renderScenarioTurn, 350);
  }

  $("send-reply-btn").addEventListener("click", () => {
    submitRoleplayReply($("custom-reply-input").value);
  });

  $("custom-reply-input").addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      submitRoleplayReply($("custom-reply-input").value);
    }
  });

  $("roleplay-mic-btn").addEventListener("click", () => {
    if (!SpeechRecognition) {
      alert("Speech recognition is not supported in this browser.");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    $("roleplay-mic-btn").textContent = "⏳";
    recognition.onresult = (e) => {
      $("custom-reply-input").value = e.results[0][0].transcript;
    };
    recognition.onend = () => {
      $("roleplay-mic-btn").textContent = "🎙️";
    };
    recognition.start();
  });

  function renderUpgrades(filter = "") {
    const grid = $("upgrades-grid");
    grid.innerHTML = "";
    const q = filter.trim().toLowerCase();

    const items = data.upgrades.filter(
      (item) =>
        !q ||
        item.avoid.toLowerCase().includes(q) ||
        item.better.toLowerCase().includes(q) ||
        item.why.toLowerCase().includes(q)
    );

    items.forEach((item) => {
      const card = document.createElement("div");
      card.className = "card upgrade-card";

      card.innerHTML = `
        <div class="upgrade-row upgrade-avoid">
          <span class="upgrade-tag">Avoid</span>
          <div>${item.avoid}</div>
        </div>
        <div class="upgrade-row upgrade-better">
          <div>
            <span class="upgrade-tag">Say Instead</span>
            <div><strong>${item.better}</strong></div>
          </div>
          <button class="btn btn-secondary" title="Listen">🔊</button>
        </div>
        <p class="muted">${item.why}</p>
      `;

      card.querySelector("button").addEventListener("click", () => speakText(item.better));
      grid.appendChild(card);
    });
  }

  $("upgrade-search").addEventListener("input", (e) => {
    renderUpgrades(e.target.value);
  });

  function pickPrompt() {
    const list = data.impromptuPrompts;
    const idx = Math.floor(Math.random() * list.length);
    $("impromptu-prompt").textContent = list[idx];
  }

  $("new-prompt-btn").addEventListener("click", pickPrompt);

  function updateTimerUI() {
    $("timer-seconds").textContent = state.secondsLeft;
  }

  $("start-timer-btn").addEventListener("click", () => {
    if (state.timerId) {
      clearInterval(state.timerId);
      state.timerId = null;
      $("start-timer-btn").textContent = "▶ Resume";
      return;
    }
    if (state.secondsLeft <= 0) state.secondsLeft = 60;
    $("start-timer-btn").textContent = "⏸ Pause";
    state.timerId = setInterval(() => {
      state.secondsLeft -= 1;
      updateTimerUI();
      if (state.secondsLeft <= 0) {
        clearInterval(state.timerId);
        state.timerId = null;
        $("start-timer-btn").textContent = "▶ Start 60s Drill";
        speakText("Time is up! Great job practicing.");
        recordPractice();
      }
    }, 1000);
  });

  $("reset-timer-btn").addEventListener("click", () => {
    clearInterval(state.timerId);
    state.timerId = null;
    state.secondsLeft = 60;
    $("start-timer-btn").textContent = "▶ Start 60s Drill";
    updateTimerUI();
  });

  function renderVocab() {
    const list = $("vocab-list");
    list.innerHTML = "";
    data.vocabPhrases.forEach((v) => {
      const item = document.createElement("div");
      item.className = "vocab-item";
      item.innerHTML = `
        <div class="vocab-top">
          <span class="vocab-phrase">${v.phrase}</span>
          <button class="btn btn-ghost" title="Listen to example">🔊</button>
        </div>
        <div class="vocab-meaning">${v.meaning}</div>
        <div class="vocab-example">"${v.example}"</div>
      `;
      item.querySelector("button").addEventListener("click", () => speakText(v.example));
      list.appendChild(item);
    });
  }

  applyTheme();
  updateStatsUI();
  initFixer();
  renderCategories();
  renderPhrase();
  initScenarios();
  renderUpgrades();
  pickPrompt();
  renderVocab();
})();

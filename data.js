window.SPEAKWELL_DATA = {
  fixerExamples: [
    "Myself Amit, I am having two brothers",
    "Yesterday I go to market and buyed fruits",
    "He don't know why you are late",
    "Please revert back to me ASAP",
    "I am agree with you, let's discuss about it"
  ],

  dailyStarters: [
    { situation: "Morning Greeting", phrase: "Hey, how is your day going so far?" },
    { situation: "At a Café", phrase: "Could I please get a medium iced coffee?" },
    { situation: "Phone Call", phrase: "Sorry, your voice is breaking up a bit—could you repeat that?" },
    { situation: "Asking for Help", phrase: "Excuse me, could you point me toward the nearest metro station?" },
    { situation: "Making Plans", phrase: "Are you free this Saturday afternoon to grab lunch?" },
    { situation: "Polite Refusal", phrase: "Thanks for inviting me, but I already have plans tonight." },
    { situation: "Clarifying", phrase: "Just to make sure I understood correctly, we meet at 5 PM?" }
  ],

  phrases: [
    {
      category: "Daily Conversation",
      text: "Could you please repeat that a little more slowly?",
      tip: "Stress 'please', 'repeat', and 'slowly'. Keep your tone warm and rising slightly at the end."
    },
    {
      category: "Daily Conversation",
      text: "It was really great catching up with you today.",
      tip: "Link 'great catching' smoothly and emphasize 'really' and 'today'."
    },
    {
      category: "Daily Conversation",
      text: "I appreciate you taking the time to help me out.",
      tip: "Pronounce 'appreciate' as uh-PREE-shee-ayt. Pause lightly after 'time'."
    },
    {
      category: "Workplace & Meetings",
      text: "Let me walk you through the main points of our proposal.",
      tip: "Keep a steady, confident pace. Emphasize 'walk', 'main points', and 'proposal'."
    },
    {
      category: "Workplace & Meetings",
      text: "Just to make sure we are on the same page, here is the next step.",
      tip: "Pause slightly at the comma so your listener can follow the transition."
    },
    {
      category: "Workplace & Meetings",
      text: "I will follow up with a brief summary by the end of the day.",
      tip: "Link 'follow up' cleanly and stress 'brief summary' and 'end of the day'."
    },
    {
      category: "Job Interviews",
      text: "In my previous role, I led a small team to deliver projects on schedule.",
      tip: "Speak clearly on 'led', 'small team', and 'on schedule'. Avoid rushing."
    },
    {
      category: "Job Interviews",
      text: "One of my key strengths is breaking complex problems into clear steps.",
      tip: "Emphasize 'key strengths', 'complex problems', and 'clear steps'."
    },
    {
      category: "Job Interviews",
      text: "That is a great question. Let me share a specific example.",
      tip: "Pause for half a second after 'question' to sound composed and thoughtful."
    },
    {
      category: "Polite Requests",
      text: "Would you mind sharing your feedback before Friday afternoon?",
      tip: "'Would you mind' sounds softer and more professional than 'Give me'."
    },
    {
      category: "Polite Requests",
      text: "Whenever you have a moment, could we quickly review this draft?",
      tip: "Keep your voice friendly and relaxed on 'whenever you have a moment'."
    },
    {
      category: "Public Speaking",
      text: "Today, I want to focus on three practical ideas you can use right away.",
      tip: "Pause right after 'Today,' and stress 'three practical ideas'."
    },
    {
      category: "Public Speaking",
      text: "Before we wrap up, let us recap the single most important takeaway.",
      tip: "Slow down slightly on 'single most important takeaway' for impact."
    }
  ],

  scenarios: [
    {
      id: "cafe_daily",
      title: "Daily Talk: Ordering at a Café",
      goal: "Order naturally and politely in everyday situations.",
      turns: [
        {
          partner: "Hi! Welcome in. What can I get started for you today?",
          suggestions: [
            {
              level: "Natural & Polite",
              text: "Hi! Could I please get a regular cappuccino with oat milk?",
              coach: "Using 'Could I please get...' sounds warm, natural, and polite in daily English."
            },
            {
              level: "Casual",
              text: "Hey, I would like a cold coffee and a croissant, please.",
              coach: "Simple, clear, and polite with 'I would like... please'."
            }
          ]
        },
        {
          partner: "Sure thing! Is that for here or to go?",
          suggestions: [
            {
              level: "Clear",
              text: "To go, please. Also, could I have a glass of water?",
              coach: "Short and natural—great everyday phrasing."
            }
          ]
        }
      ]
    },
    {
      id: "weekend_plans",
      title: "Daily Talk: Making Weekend Plans",
      goal: "Suggest plans, respond naturally, and keep the conversation friendly.",
      turns: [
        {
          partner: "Hey! Do you have any plans for this weekend?",
          suggestions: [
            {
              level: "Friendly",
              text: "Not really! I was thinking of checking out that new cafe. Would you like to join me?",
              coach: "Great flow: answer first, share an idea, and invite the other person."
            },
            {
              level: "Busy but Warm",
              text: "Saturday is a bit busy for me, but I am free on Sunday afternoon. Want to catch up then?",
              coach: "Polite way to decline one day while offering a clear alternative."
            }
          ]
        }
      ]
    },
    {
      id: "interview",
      title: "Job Interview: Strengths & Experience",
      goal: "Give a structured, confident answer without rambling.",
      turns: [
        {
          partner: "Thanks for joining today. To start, could you tell me a little about yourself and your background?",
          suggestions: [
            {
              level: "Clear & Direct",
              text: "Thank you for having me. I have three years of experience in project coordination, where I focus on keeping teams aligned and delivering work on time.",
              coach: "Great! You started with gratitude, stated your experience clearly, and highlighted a concrete result."
            },
            {
              level: "Detailed (PREP)",
              text: "Sure! Currently, I work as a software analyst. I enjoy solving user problems, and recently I redesigned our onboarding flow, which cut support tickets by twenty percent.",
              coach: "Strong use of a measurable result ('cut support tickets by twenty percent'). Very persuasive!"
            }
          ]
        },
        {
          partner: "That sounds great. What do you consider your biggest strength when working in a team?",
          suggestions: [
            {
              level: "Professional",
              text: "My biggest strength is clear communication. Whenever priorities shift, I summarize the changes in writing so everyone knows their exact next step.",
              coach: "Excellent! Naming a strength and immediately backing it up with a real habit makes it believable."
            },
            {
              level: "Collaborative",
              text: "I am good at active listening. In team discussions, I make sure quieter teammates are heard before we finalize a decision.",
              coach: "Warm and leadership-oriented. Shows emotional intelligence."
            }
          ]
        }
      ]
    },
    {
      id: "meeting_delay",
      title: "Client Meeting: Explaining a Delay",
      goal: "Take ownership calmly and propose a clear solution.",
      turns: [
        {
          partner: "Hi, I noticed the updated report has not arrived yet. Is everything on track for today?",
          suggestions: [
            {
              level: "Accountable",
              text: "Thank you for checking in. We ran into an unexpected data issue this morning, so the report will be ready tomorrow at 10 AM instead of today.",
              coach: "Clear, honest, and gives a specific new deadline without making excuses."
            },
            {
              level: "Proactive",
              text: "I appreciate your patience. To make sure the numbers are completely accurate, we need one extra day. I can send you the executive summary today and the full file tomorrow.",
              coach: "Offering a partial deliverable today builds trust while protecting quality."
            }
          ]
        },
        {
          partner: "Okay, tomorrow at 10 AM works. Will this affect next week's launch?",
          suggestions: [
            {
              level: "Reassuring",
              text: "No, next week's launch is still on schedule. We have already adjusted our internal timeline to absorb this one-day shift.",
              coach: "Direct 'No' first, followed by the reason. That immediately reassures the client."
            }
          ]
        }
      ]
    },
    {
      id: "disagree",
      title: "Team Discussion: Disagreeing Politely",
      goal: "Express a different viewpoint while keeping respect and rapport.",
      turns: [
        {
          partner: "I think we should launch the new feature to all users tomorrow without a beta test.",
          suggestions: [
            {
              level: "Diplomatic",
              text: "I see why moving fast is appealing. However, a small beta test first could catch major bugs and save us support time later. What do you think?",
              coach: "Validating their point first ('I see why...') lowers defensiveness before you share your concern."
            },
            {
              level: "Data-Focused",
              text: "That is an interesting approach. My concern is that we have not tested it on mobile yet. Could we run a 48-hour pilot with ten percent of users?",
              coach: "Great! Instead of just saying 'no', you proposed a practical middle ground."
            }
          ]
        }
      ]
    },
    {
      id: "small_talk",
      title: "Networking: Starting Small Talk",
      goal: "Open a friendly conversation and keep it flowing naturally.",
      turns: [
        {
          partner: "Hi there! Are you enjoying the conference so far?",
          suggestions: [
            {
              level: "Friendly",
              text: "Yes, I am! The morning keynote on communication was really practical. Which session has been your favorite so far?",
              coach: "Answering briefly and ending with an open question keeps the conversation effortless."
            },
            {
              level: "Curious",
              text: "Definitely. It is my first time attending this event. By the way, I am Alex—what kind of work do you do?",
              coach: "Simple, natural, and welcoming."
            }
          ]
        }
      ]
    }
  ],

  upgrades: [
    {
      avoid: "Myself Rahul, I am from Delhi.",
      better: "Hi, I'm Rahul, and I'm from Delhi.",
      why: "'Myself' is reflexive and not used to introduce yourself in standard English."
    },
    {
      avoid: "Please revert back to me ASAP.",
      better: "Please get back to me when you can.",
      why: "'Revert' already means 'return', so 'revert back' is redundant and sounds overly formal."
    },
    {
      avoid: "Do the needful at the earliest.",
      better: "Could you please take care of this by tomorrow?",
      why: "Clear, polite, and specifies an actual timeframe instead of vague phrasing."
    },
    {
      avoid: "I have a doubt regarding this.",
      better: "I have a quick question about this.",
      why: "In workplace English, 'question' sounds natural; 'doubt' can sound like distrust."
    },
    {
      avoid: "You are not audible.",
      better: "Sorry, I can't hear you clearly—could you speak up a bit?",
      why: "Polite, conversational, and gives the speaker a clear action."
    },
    {
      avoid: "I am having two years of experience.",
      better: "I have two years of experience.",
      why: "Use simple present 'I have' for states and experience, not 'I am having'."
    },
    {
      avoid: "Discuss about the project.",
      better: "Discuss the project.",
      why: "'Discuss' does not take 'about' after it (unlike 'talk about')."
    },
    {
      avoid: "Sorry for the late reply.",
      better: "Thank you for your patience.",
      why: "Shifts the focus from apologizing to appreciating the other person."
    },
    {
      avoid: "I didn't get you.",
      better: "Sorry, could you clarify what you meant by that?",
      why: "Sounds much more professional in meetings and interviews."
    }
  ],

  impromptuPrompts: [
    "Explain your current job or studies to a 10-year-old in simple words.",
    "Describe a mistake you made and what you learned from it.",
    "Convince a friend to read your favorite book or watch your favorite movie.",
    "What is one skill everyone should learn, and why?",
    "Describe a challenge you solved recently using the PREP method.",
    "If you could improve one thing about your daily routine, what would it be?",
    "Introduce yourself as if you just met a hiring manager in an elevator."
  ],

  vocabPhrases: [
    {
      phrase: "To put it simply...",
      meaning: "Used to summarize a complex idea in plain language.",
      example: "To put it simply, this update cuts our loading time in half."
    },
    {
      phrase: "From my perspective...",
      meaning: "A polite way to share your opinion without sounding absolute.",
      example: "From my perspective, launching on Tuesday gives us safer buffer time."
    },
    {
      phrase: "Just to clarify...",
      meaning: "Used to check understanding or prevent confusion.",
      example: "Just to clarify, are we aiming for the Friday deadline?"
    },
    {
      phrase: "That's a fair point.",
      meaning: "Shows you listened and respect the other person's argument.",
      example: "That's a fair point—let's check the budget before deciding."
    },
    {
      phrase: "Let's circle back to...",
      meaning: "Return to a topic later in a conversation or meeting.",
      example: "Let's circle back to pricing once we finalize the features."
    },
    {
      phrase: "I'd love to hear your thoughts on...",
      meaning: "Invites others to contribute in a collaborative way.",
      example: "I'd love to hear your thoughts on the new design."
    }
  ]
};

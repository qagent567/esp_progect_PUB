const siteTopics = [
  [
    "Overview",
    "index-en.html",
    "Your greenhouse,your rules"
  ],
  [
    "Sensors",
    "index-en.html#topic-1",
    "Overview"
  ],
  [
    "ESP32 controller",
    "index-en.html#topic-2",
    "Overview"
  ],
  [
    "Equipment",
    "index-en.html#topic-3",
    "Overview"
  ],
  [
    "From one bed to a greenhouse",
    "index-en.html#topic-4",
    "Overview"
  ],
  [
    "One platform, two directions",
    "index-en.html#topic-5",
    "Overview"
  ],
  [
    "It's hot inside. Should the fan start?",
    "index-en.html#topic-6",
    "Overview"
  ],
  [
    "Different conditions for each zone",
    "index-en.html#topic-7",
    "Overview"
  ],
  [
    "From your screen to the garden",
    "index-en.html#topic-8",
    "Overview"
  ],
  [
    "On the test bench",
    "index-en.html#topic-9",
    "Overview"
  ],
  [
    "Before you start",
    "index-en.html#topic-10",
    "Overview"
  ],
  [
    "System",
    "system-en.html",
    "How the board decides"
  ],
  [
    "ESP32 board in 3D · GPIO and USB",
    "system-en.html#board",
    "System"
  ],
  [
    "Ventilation conditions",
    "system-en.html#lab-title",
    "System"
  ],
  [
    "Why can 27 °C mean two things?",
    "system-en.html#topic-2",
    "System"
  ],
  [
    "What stays on the board",
    "system-en.html#topic-3",
    "System"
  ],
  [
    "Why expand memory?",
    "system-en.html#topic-4",
    "System"
  ],
  [
    "What connects to what",
    "system-en.html#topic-5",
    "System"
  ],
  [
    "Test stand",
    "prototype-en.html",
    "Two greenhouses. Two zones."
  ],
  [
    "Inside the module",
    "prototype-en.html#topic-1",
    "Test stand"
  ],
  [
    "Start with one indicator",
    "prototype-en.html#topic-2",
    "Test stand"
  ],
  [
    "Access to electronics",
    "prototype-en.html#topic-3",
    "Test stand"
  ],
  [
    "Apps",
    "interfaces-en.html",
    "Your setup on screen"
  ],
  [
    "Greenhouse simulation · phone and desktop controls",
    "interfaces-en.html#demo",
    "Apps"
  ],
  [
    "From overview to zone map",
    "interfaces-en.html#topic-1",
    "Apps"
  ],
  [
    "Settings at hand",
    "interfaces-en.html#topic-2",
    "Apps"
  ],
  [
    "How to connect",
    "interfaces-en.html#topic-3",
    "Apps"
  ],
  [
    "Read values by the plants",
    "interfaces-en.html#topic-4",
    "Apps"
  ],
  [
    "Guides",
    "guide-en.html",
    "What would you like to set up?"
  ],
  [
    "Bookmarks, reading progress and glossary",
    "guide-en.html#notebook",
    "Guides"
  ],
  [
    "First five steps",
    "guide-en.html#topic-1",
    "Guides"
  ],
  [
    "Key terms",
    "guide-en.html#topic-2",
    "Guides"
  ],
  [
    "How AgriSwarm works",
    "guide-en.html#topic-3",
    "Guides"
  ],
  [
    "Choosing firmware",
    "guide-en.html#topic-4",
    "Guides"
  ],
  [
    "First ESP32 experiment",
    "guide-en.html#topic-5",
    "Guides"
  ],
  [
    "Power and shutdown",
    "guide-en.html#topic-6",
    "Guides"
  ],
  [
    "Sensors and devices",
    "guide-en.html#topic-7",
    "Guides"
  ],
  [
    "20 × 4 LCD",
    "guide-en.html#topic-8",
    "Guides"
  ],
  [
    "Rules and algorithms",
    "guide-en.html#topic-9",
    "Guides"
  ],
  [
    "Intervals and signals",
    "guide-en.html#topic-10",
    "Guides"
  ],
  [
    "Greenhouse scenarios",
    "guide-en.html#topic-11",
    "Guides"
  ],
  [
    "Android in pictures",
    "guide-en.html#topic-12",
    "Guides"
  ],
  [
    "First rule on your phone",
    "guide-en.html#topic-13",
    "Guides"
  ],
  [
    "Maps on PC and Android",
    "guide-en.html#topic-14",
    "Guides"
  ],
  [
    "Phone cannot find the board",
    "guide-en.html#topic-15",
    "Guides"
  ],
  [
    "Logs and BlackBox",
    "guide-en.html#topic-16",
    "Guides"
  ],
  [
    "ESP32 experiments",
    "guide-en.html#topic-17",
    "Guides"
  ],
  [
    "When the internet is down",
    "guide-en.html#topic-18",
    "Guides"
  ],
  [
    "Firmware",
    "downloads-en.html",
    "Firmware AgriSwarm"
  ],
  [
    "Classic firmware archive · versions and SHA-256",
    "downloads-en.html#archive",
    "Firmware"
  ],
  [
    "Classic · USB",
    "downloads-en.html#match",
    "Firmware"
  ],
  [
    "Versions and archive",
    "downloads-en.html#topic-2",
    "Firmware"
  ],
  [
    "Before installing",
    "downloads-en.html#topic-3",
    "Firmware"
  ],
  [
    "Why the network profile uses manual SD mounting",
    "downloads-en.html#topic-4",
    "Firmware"
  ],
  [
    "What has been checked",
    "downloads-en.html#topic-5",
    "Firmware"
  ],
  [
    "Greenhouse",
    "greenhouse-en.html",
    "A day in the greenhouse"
  ],
  [
    "Greenhouse simulation · phone and desktop controls",
    "greenhouse-en.html#demo",
    "Greenhouse"
  ],
  [
    "Six challenges for your garden",
    "greenhouse-en.html#topic-1",
    "Greenhouse"
  ],
  [
    "Reading the experiment",
    "greenhouse-en.html#topic-2",
    "Greenhouse"
  ],
  [
    "Network",
    "network-en.html",
    "One garden, many nodes"
  ],
  [
    "Three network experiments",
    "network-en.html#topic-1",
    "Network"
  ],
  [
    "Planner",
    "builder-en.html",
    "Plan your setup"
  ],
  [
    "Kit planner and PDF checklist",
    "builder-en.html#kit",
    "Planner"
  ],
  [
    "What do you need?",
    "builder-en.html#topic-1",
    "Planner"
  ],
  [
    "Before you build",
    "builder-en.html#topic-2",
    "Planner"
  ],
  [
    "Labs",
    "labs-en.html",
    "AgriSwarm Labs"
  ],
  [
    "SD and memory",
    "labs-en.html#topic-1",
    "Labs"
  ],
  [
    "Three builds",
    "labs-en.html#topic-2",
    "Labs"
  ],
  [
    "Results and limitations",
    "labs-en.html#topic-3",
    "Labs"
  ],
  [
    "AEON",
    "aeon-en.html",
    "AgriSwarm AEON"
  ],
  [
    "Where things stand",
    "aeon-en.html#topic-1",
    "AEON"
  ],
  [
    "Timeline",
    "history-en.html",
    "Growing AgriSwarm"
  ],
  [
    "What happens when the phone leaves the greenhouse?",
    "history-en.html#topic-1",
    "Timeline"
  ],
  [
    "The early guides",
    "history-en.html#topic-2",
    "Timeline"
  ],
  [
    "Archived image",
    "history-en.html#topic-3",
    "Timeline"
  ],
  [
    "From desktop to phone",
    "history-en.html#topic-4",
    "Timeline"
  ],
  [
    "ESP32 on the bench",
    "history-en.html#topic-5",
    "Timeline"
  ],
  [
    "Classic and multiple inputs",
    "history-en.html#topic-6",
    "Timeline"
  ],
  [
    "v4.1.0-rc.1 · Foundation",
    "history-en.html#topic-7",
    "Timeline"
  ],
  [
    "Dedicated AEON profile",
    "history-en.html#topic-8",
    "Timeline"
  ],
  [
    "Tour",
    "tour-en.html",
    "From sensor to action"
  ],
  [
    "Tour and exhibit mode",
    "tour-en.html#player",
    "Tour"
  ],
  [
    "Try it yourself",
    "tour-en.html#topic-1",
    "Tour"
  ],
  [
    "Garden",
    "estate-en.html",
    "What can you automate?"
  ],
  [
    "How do zones connect?",
    "estate-en.html#topic-1",
    "Garden"
  ]
];
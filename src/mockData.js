export const stadiumData = {
  stadiumName: "New York New Jersey Stadium (MetLife Stadium)",
  capacity: 82500,
  city: "East Rutherford, New Jersey",
  timezone: "EST (UTC-5)",
  gates: [
    {
      id: "A",
      name: "Gate A (North)",
      location: "North Side",
      bestFor: "Rail transit passengers, general admission",
      connectivity: "Directly adjacent to the Meadowlands Sports Complex Rail Station.",
      accessibility: "Standard turnstiles, 1 wide-access lane for wheelchairs."
    },
    {
      id: "B",
      name: "Gate B (East)",
      location: "East Side",
      bestFor: "Parking Lots A, B, C & general admission",
      connectivity: "Walkways to main parking lot routes and rideshare support shuttles.",
      accessibility: "Standard turnstiles, 1 wide-access lane."
    },
    {
      id: "C",
      name: "Gate C (South)",
      location: "South Side",
      bestFor: "Bus transit passengers, rideshare zone (Lot 7), general admission",
      connectivity: "Direct access to bus terminal and rideshare pickup route (10-minute walk or access shuttle).",
      accessibility: "Standard turnstiles, 1 wide-access lane."
    },
    {
      id: "D",
      name: "Gate D (West - Accessibility & VIP)",
      location: "West Side",
      bestFor: "ADA ticket holders, VIP suites, media, sponsors",
      connectivity: "VIP drop-off lane, close parking in ADA lots.",
      accessibility: "Priority step-free entry lanes, dedicated elevators directly inside, sensory bag pickup station."
    }
  ],
  sections: {
    lowerTier: "Sections 101 - 149",
    middleTier: "Sections 201 - 250",
    upperTier: "Sections 301 - 349",
    accessibilitySeating: "Sections 109, 124, 140, 207A, 224A, 316, 335 (wheelchair spaces + companion seats)",
    familySections: "Sections 117, 118, 226 (no-alcohol family zones)",
    vipSuites: "Sections 301-400 (Suite Level 3 and 4)"
  },
  accessibilityServices: {
    wheelchairStorage: "Available at Guest Services Booths at Sections 124 and 318.",
    elevators: "Located at Gate D (West), Gate A (North), and sections 104, 124, 142.",
    sensorySupport: "Sensory Room is located near Section 215 (quiet space, soft seating, dimmable lights). Sensory bags containing noise-canceling headphones, fidget tools, and visual schedule cards can be checked out free of charge at all Guest Services Booths (ID deposit required).",
    audioDescription: "Assistive listening and audio-descriptive commentary devices for visually impaired fans are available at Guest Services Booths.",
    signLanguage: "ASL interpreters are stationed at Guest Services Booths at Gate A and Gate D. Closed captioning is displayed on all main stadium stadium screens."
  },
  transportation: {
    rail: {
      name: "Meadowlands Rail Line",
      shuttleTo: "Secaucus Junction (connects to NY Penn Station & Newark)",
      frequency: "Departing every 10 minutes starting 2 hours before kickoff and up to 2 hours post-match.",
      location: "Exiting Gate A."
    },
    bus: {
      name: "351 Express Bus",
      shuttleTo: "Port Authority Bus Terminal (New York City)",
      fare: "Free with valid FIFA Match Ticket.",
      location: "Bus terminal located near Gate C."
    },
    rideshare: {
      pickupLocation: "Lot 7 (Rideshare Hub)",
      walkingDistance: "approx. 10-12 minutes from Gate C. Directional signs are posted.",
      adaShuttle: "A complimentary ADA-accessible shuttle runs continuously between Gate C and Lot 7 for mobility-impaired guests."
    },
    parking: {
      lots: ["Lot A", "Lot B", "Lot C", "Lot D", "Lot E", "Lot F", "Lot G (ADA only)", "Lot H"],
      requirement: "All parking requires a pre-purchased FIFA Parking Pass. Cash/card parking sales are NOT available at the gate.",
      gateTimes: "Parking lots open 5 hours before kickoff."
    }
  },
  stadiumRules: {
    bagPolicy: "Clear bag policy strictly enforced. Bags must be clear plastic, vinyl or PVC and not exceed 12\" x 6\" x 12\". Small clutch bags (non-clear) are allowed up to 4.5\" x 6.5\". All other bags are prohibited.",
    cashless: "MetLife Stadium is 100% cashless. All concessions, merchandise stands, and ticket offices accept major credit/debit cards, Apple Pay, Google Pay, and Samsung Pay. Cash-to-card kiosks (reverse ATMs) are located at Sections 118, 142, 224, and 318.",
    prohibitedItems: [
      "Umbrellas (ponchos are recommended in case of rain)",
      "Bottles, cans, glass containers, and thermoses",
      "Banners/signs larger than 3' x 5' or containing offensive language",
      "Professional cameras with lenses longer than 6 inches",
      "Noisemakers (horns, whistles, vuvuzelas)",
      "Strollers (must be checked at Guest Services at Gate D)"
    ],
    reentry: "Strictly prohibited. Once you exit the gates, you cannot re-enter the stadium."
  },
  schedule: [
    {
      matchId: "M1",
      date: "2026-06-15",
      kickoff: "18:00",
      teams: "USA vs. Qualifier",
      stage: "Group Stage",
      status: "Scheduled"
    },
    {
      matchId: "M2",
      date: "2026-06-18",
      kickoff: "20:00",
      teams: "Spain vs. Morocco",
      stage: "Group Stage",
      status: "Scheduled"
    },
    {
      matchId: "M3",
      date: "2026-06-22",
      kickoff: "19:00",
      teams: "Argentina vs. Canada",
      stage: "Group Stage",
      status: "Scheduled"
    },
    {
      matchId: "M4",
      date: "2026-07-08",
      kickoff: "20:00",
      teams: "Winner QF1 vs. Winner QF2",
      stage: "Semi-Final 1",
      status: "Scheduled"
    }
  ]
};

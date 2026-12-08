import {configureCampaign} from './campaign.js';
import {configureSupplies} from './field-encounters.js';
import {configureCampusLife} from './campus-life.js';
import {configureInteriors} from './interiors.js';
import {GROUNDS_MAPS,GROUNDS_SPAWNS,GROUNDS_GATES} from './grounds.js';
// WOS-R002 extends WOS-R001; quest IDs and encounter coordinates retained.
export const BUILD="WOS-R007";
export const HOUSES={
  "Castor": {
    "title": "Swift",
    "active": "Starstep",
    "description": "Make a short evasive dash with half a second of invulnerability."
  },
  "Sirius": {
    "title": "Guard",
    "active": "Radiant Guard",
    "description": "Take 65% less incoming damage for five seconds."
  },
  "Altair": {
    "title": "Edge",
    "active": "Starfall",
    "description": "Deal 50% more blade damage for five seconds."
  },
  "Hydrus": {
    "title": "Focus",
    "active": "Survey",
    "description": "Refill Stamina immediately and deal 50% more blade damage for five seconds."
  }
};
export const MAPS={
  "atrium": {
    "name": "Atrium · upper floor",
    "world": "REAL REDFIELD",
    "width": 1280,
    "height": 800,
    "obstacles": [
      {
        "x": 180,
        "y": 200,
        "w": 220,
        "h": 120
      },
      {
        "x": 900,
        "y": 200,
        "w": 200,
        "h": 120
      },
      {
        "x": 510,
        "y": 120,
        "w": 260,
        "h": 100
      }
    ],
    "props": [
      {
        "x": 170,
        "y": 550
      },
      {
        "x": 1090,
        "y": 560
      },
      {
        "x": 340,
        "y": 620
      },
      {
        "x": 940,
        "y": 620
      }
    ],
    "objects": [
      {
        "id": "refuge",
        "kind": "refuge",
        "x": 640,
        "y": 310,
        "label": "Recover at the star basin"
      },
      {
        "id": "lake-door",
        "kind": "door",
        "x": 1150,
        "y": 410,
        "label": "Step onto the balcony above College Green",
        "dest": "balcony"
      },
      {
        "id": "chapel-door",
        "kind": "door",
        "x": 1150,
        "y": 650,
        "label": "Enter the attached Chapel",
        "dest": "chapel"
      }
    ]
  },
  "lake": {
    "name": "The Hollow Lake",
    "world": "REAL REDFIELD",
    "width": 1440,
    "height": 920,
    "obstacles": [
      {
        "x": 260,
        "y": 270,
        "w": 180,
        "h": 100
      },
      {
        "x": 300,
        "y": 660,
        "w": 160,
        "h": 100
      },
      {
        "x": 1050,
        "y": 220,
        "w": 150,
        "h": 100
      },
      {
        "x": 1080,
        "y": 680,
        "w": 130,
        "h": 100
      }
    ],
    "props": [
      {
        "x": 170,
        "y": 250
      },
      {
        "x": 220,
        "y": 700
      },
      {
        "x": 1220,
        "y": 570
      },
      {
        "x": 990,
        "y": 170
      }
    ],
    "objects": [
      {
        "id": "court-door",
        "kind": "door",
        "x": 110,
        "y": 460,
        "label": "Return to the campus lake path",
        "dest": "campus",
        "spawn": {
          "x": 5337.39,
          "y": 3891.82
        }
      },
      {
        "id": "rift-a",
        "kind": "shard",
        "x": 440,
        "y": 430,
        "label": "Gather Rift Shard"
      },
      {
        "id": "rift-b",
        "kind": "shard",
        "x": 710,
        "y": 240,
        "label": "Gather Rift Shard"
      },
      {
        "id": "rift-c",
        "kind": "shard",
        "x": 910,
        "y": 670,
        "label": "Gather Rift Shard"
      },
      {
        "id": "warden",
        "kind": "warden",
        "x": 780,
        "y": 460,
        "label": "Awaken the Stone Warden"
      },
      {
        "id": "threshold",
        "kind": "portal",
        "x": 1300,
        "y": 460,
        "label": "Cross the threshold"
      }
    ]
  },
  "mirror": {
    "name": "A Lake Beyond the Glass",
    "world": "MIRROR REDFIELD",
    "width": 1280,
    "height": 800,
    "obstacles": [
      {
        "x": 210,
        "y": 170,
        "w": 250,
        "h": 100
      },
      {
        "x": 860,
        "y": 570,
        "w": 190,
        "h": 100
      }
    ],
    "props": [
      {
        "x": 330,
        "y": 580
      },
      {
        "x": 650,
        "y": 200
      },
      {
        "x": 1050,
        "y": 300
      },
      {
        "x": 1090,
        "y": 550
      }
    ],
    "objects": [
      {
        "id": "return",
        "kind": "portal",
        "x": 120,
        "y": 400,
        "label": "Follow the shore to the boat ramp",
        "dest": "mirror-campus",
        "spawn": {
          "x": 5164.8,
          "y": 2379.42
        }
      },
      {
        "id": "peter",
        "kind": "rabbit",
        "x": 620,
        "y": 420,
        "label": "Speak to Peter Rabbit"
      },
      {
        "id": "berries",
        "kind": "berries",
        "x": 900,
        "y": 330,
        "label": "Gather mulberries"
      },
      {
        "id": "mirror-grounds-door",
        "kind": "door",
        "x": 1120,
        "y": 410,
        "label": "Explore the Mirror college grounds",
        "dest": "mirror-campus",
        "spawn": {
          "x": 5337.39,
          "y": 3891.82
        }
      }
    ]
  },
  "campus": {
    "name": "Redfield College Grounds",
    "world": "REAL REDFIELD",
    "campus": true,
    "width": 11439,
    "height": 9374,
    "obstacles": [],
    "props": [],
    "objects": [
      {
        "id": "balcony-stairs",
        "kind": "door",
        "x": 3411.98,
        "y": 5019.24,
        "label": "Climb to the Atrium balcony",
        "dest": "balcony"
      },
      {
        "id": "library-door",
        "kind": "door",
        "x": 3081.94,
        "y": 4928.06,
        "label": "Enter the Library",
        "dest": "library"
      },
      {
        "id": "staffroom-door",
        "kind": "door",
        "x": 2923.63,
        "y": 4532.34,
        "label": "Enter the staffroom",
        "dest": "staffroom"
      },
      {
        "id": "boat_ramp",
        "kind": "crossing",
        "x": 5164.8,
        "y": 2379.42,
        "label": "Cross the lake threshold to Mirror Redfield"
      },
      {
        "id": "lake-door",
        "kind": "door",
        "x": 5337.39,
        "y": 3891.82,
        "label": "Explore the dry lake basin",
        "dest": "lake"
      },
      {
        "id": "cola-door",
        "kind": "reservation",
        "x": 3900.22,
        "y": 3210.91,
        "label": "Look towards the COLA"
      }
    ]
  },
  "mirror-campus": {
    "name": "Mirror College Grounds",
    "world": "MIRROR REDFIELD",
    "campus": true,
    "width": 11439,
    "height": 9374,
    "obstacles": [],
    "props": [],
    "objects": [
      {
        "id": "balcony-stairs",
        "kind": "door",
        "x": 3411.98,
        "y": 5019.24,
        "label": "Climb to the Atrium balcony",
        "dest": "mirror-balcony"
      },
      {
        "id": "library-door",
        "kind": "door",
        "x": 3081.94,
        "y": 4928.06,
        "label": "Enter the Library",
        "dest": "mirror-library"
      },
      {
        "id": "staffroom-door",
        "kind": "door",
        "x": 2923.63,
        "y": 4532.34,
        "label": "Enter the staffroom",
        "dest": "mirror-staffroom"
      },
      {
        "id": "boat_ramp",
        "kind": "crossing",
        "x": 5164.8,
        "y": 2379.42,
        "label": "Cross the lake threshold to Real Redfield"
      },
      {
        "id": "lake-door",
        "kind": "door",
        "x": 5337.39,
        "y": 3891.82,
        "label": "Explore the dry lake basin",
        "dest": "mirror",
        "spawn": {
          "x": 1100,
          "y": 400
        }
      },
      {
        "id": "cola-door",
        "kind": "reservation",
        "x": 3900.22,
        "y": 3210.91,
        "label": "Look towards the Observatory"
      }
    ]
  },
  "chapel": {
    "name": "Chapel · upper floor",
    "world": "REAL REDFIELD",
    "width": 1100,
    "height": 1080,
    "obstacles": [
      {
        "x": 170,
        "y": 150,
        "w": 760,
        "h": 140
      },
      {
        "x": 170,
        "y": 430,
        "w": 210,
        "h": 65
      },
      {
        "x": 170,
        "y": 580,
        "w": 210,
        "h": 65
      },
      {
        "x": 170,
        "y": 730,
        "w": 210,
        "h": 65
      },
      {
        "x": 720,
        "y": 430,
        "w": 210,
        "h": 65
      },
      {
        "x": 720,
        "y": 580,
        "w": 210,
        "h": 65
      },
      {
        "x": 720,
        "y": 730,
        "w": 210,
        "h": 65
      }
    ],
    "props": [],
    "objects": [
      {
        "id": "atrium",
        "kind": "door",
        "x": 90,
        "y": 750,
        "label": "Return to the Atrium",
        "dest": "atrium",
        "spawn": {
          "x": 1050,
          "y": 650
        }
      }
    ]
  },
  "mirror-chapel": {
    "name": "Chapel · upper floor",
    "world": "MIRROR REDFIELD",
    "width": 1100,
    "height": 1080,
    "obstacles": [
      {
        "x": 170,
        "y": 150,
        "w": 760,
        "h": 140
      },
      {
        "x": 170,
        "y": 430,
        "w": 210,
        "h": 65
      },
      {
        "x": 170,
        "y": 580,
        "w": 210,
        "h": 65
      },
      {
        "x": 170,
        "y": 730,
        "w": 210,
        "h": 65
      },
      {
        "x": 720,
        "y": 430,
        "w": 210,
        "h": 65
      },
      {
        "x": 720,
        "y": 580,
        "w": 210,
        "h": 65
      },
      {
        "x": 720,
        "y": 730,
        "w": 210,
        "h": 65
      }
    ],
    "props": [],
    "objects": [
      {
        "id": "atrium",
        "kind": "door",
        "x": 90,
        "y": 750,
        "label": "Return to the Atrium",
        "dest": "mirror-atrium",
        "spawn": {
          "x": 1050,
          "y": 650
        }
      }
    ]
  },
  "library": {
    "name": "Library · lower floor",
    "world": "REAL REDFIELD",
    "width": 1500,
    "height": 1080,
    "obstacles": [
      {
        "x": 170,
        "y": 200,
        "w": 280,
        "h": 100
      },
      {
        "x": 170,
        "y": 420,
        "w": 280,
        "h": 100
      },
      {
        "x": 170,
        "y": 640,
        "w": 280,
        "h": 100
      },
      {
        "x": 1050,
        "y": 200,
        "w": 280,
        "h": 100
      },
      {
        "x": 1050,
        "y": 420,
        "w": 280,
        "h": 100
      },
      {
        "x": 1050,
        "y": 640,
        "w": 280,
        "h": 100
      }
    ],
    "props": [],
    "objects": [
      {
        "id": "library-exit",
        "kind": "door",
        "x": 750,
        "y": 990,
        "label": "Return to the path beside College Green",
        "dest": "campus",
        "spawn": {
          "x": 3081.94,
          "y": 4928.06
        }
      },
      {
        "id": "plc",
        "kind": "door",
        "x": 1410,
        "y": 750,
        "label": "Enter the attached PLC",
        "dest": "plc"
      },
      {
        "id": "del",
        "kind": "npc",
        "x": 750,
        "y": 620,
        "label": "Speak to Mr Del"
      }
    ]
  },
  "mirror-library": {
    "name": "Archives · lower floor",
    "world": "MIRROR REDFIELD",
    "width": 1500,
    "height": 1080,
    "obstacles": [
      {
        "x": 170,
        "y": 200,
        "w": 280,
        "h": 100
      },
      {
        "x": 170,
        "y": 420,
        "w": 280,
        "h": 100
      },
      {
        "x": 170,
        "y": 640,
        "w": 280,
        "h": 100
      },
      {
        "x": 1050,
        "y": 200,
        "w": 280,
        "h": 100
      },
      {
        "x": 1050,
        "y": 420,
        "w": 280,
        "h": 100
      },
      {
        "x": 1050,
        "y": 640,
        "w": 280,
        "h": 100
      }
    ],
    "props": [],
    "objects": [
      {
        "id": "library-exit",
        "kind": "door",
        "x": 750,
        "y": 990,
        "label": "Return to the path beside College Green",
        "dest": "mirror-campus",
        "spawn": {
          "x": 3081.94,
          "y": 4928.06
        }
      },
      {
        "id": "plc",
        "kind": "door",
        "x": 1410,
        "y": 750,
        "label": "Enter the attached PLC",
        "dest": "mirror-plc"
      }
    ]
  },
  "plc": {
    "name": "PLC · lower floor",
    "world": "REAL REDFIELD",
    "width": 1100,
    "height": 1080,
    "obstacles": [
      {
        "x": 250,
        "y": 280,
        "w": 200,
        "h": 90
      },
      {
        "x": 250,
        "y": 500,
        "w": 200,
        "h": 90
      },
      {
        "x": 250,
        "y": 720,
        "w": 200,
        "h": 90
      },
      {
        "x": 650,
        "y": 280,
        "w": 200,
        "h": 90
      },
      {
        "x": 650,
        "y": 500,
        "w": 200,
        "h": 90
      },
      {
        "x": 650,
        "y": 720,
        "w": 200,
        "h": 90
      }
    ],
    "props": [],
    "objects": [
      {
        "id": "library",
        "kind": "door",
        "x": 90,
        "y": 750,
        "label": "Return to the Library",
        "dest": "library"
      }
    ]
  },
  "mirror-plc": {
    "name": "Study wing · lower floor",
    "world": "MIRROR REDFIELD",
    "width": 1100,
    "height": 1080,
    "obstacles": [
      {
        "x": 250,
        "y": 280,
        "w": 200,
        "h": 90
      },
      {
        "x": 250,
        "y": 500,
        "w": 200,
        "h": 90
      },
      {
        "x": 250,
        "y": 720,
        "w": 200,
        "h": 90
      },
      {
        "x": 650,
        "y": 280,
        "w": 200,
        "h": 90
      },
      {
        "x": 650,
        "y": 500,
        "w": 200,
        "h": 90
      },
      {
        "x": 650,
        "y": 720,
        "w": 200,
        "h": 90
      }
    ],
    "props": [],
    "objects": [
      {
        "id": "library",
        "kind": "door",
        "x": 90,
        "y": 750,
        "label": "Return to the Library",
        "dest": "mirror-library"
      }
    ]
  },
  "staffroom": {
    "name": "Staffroom · lower floor",
    "world": "REAL REDFIELD",
    "width": 1300,
    "height": 900,
    "obstacles": [
      {
        "x": 200,
        "y": 240,
        "w": 350,
        "h": 190
      },
      {
        "x": 800,
        "y": 240,
        "w": 300,
        "h": 190
      }
    ],
    "props": [],
    "objects": [
      {
        "id": "staffroom-exit",
        "kind": "door",
        "x": 650,
        "y": 810,
        "label": "Return to the campus",
        "dest": "campus",
        "spawn": {
          "x": 2923.63,
          "y": 4532.34
        }
      },
      {
        "id": "admin-stairs",
        "kind": "door",
        "x": 1160,
        "y": 700,
        "label": "Climb the stairs to Admin",
        "dest": "admin"
      }
    ]
  },
  "mirror-staffroom": {
    "name": "Countinghouse · lower floor",
    "world": "MIRROR REDFIELD",
    "width": 1300,
    "height": 900,
    "obstacles": [
      {
        "x": 200,
        "y": 240,
        "w": 350,
        "h": 190
      },
      {
        "x": 800,
        "y": 240,
        "w": 300,
        "h": 190
      }
    ],
    "props": [],
    "objects": [
      {
        "id": "staffroom-exit",
        "kind": "door",
        "x": 650,
        "y": 810,
        "label": "Return to the campus",
        "dest": "mirror-campus",
        "spawn": {
          "x": 2923.63,
          "y": 4532.34
        }
      },
      {
        "id": "admin-stairs",
        "kind": "door",
        "x": 1160,
        "y": 700,
        "label": "Climb the stairs to Admin",
        "dest": "mirror-admin"
      }
    ]
  },
  "admin": {
    "name": "Admin · upper floor",
    "world": "REAL REDFIELD",
    "width": 1300,
    "height": 900,
    "obstacles": [
      {
        "x": 200,
        "y": 200,
        "w": 800,
        "h": 210
      }
    ],
    "props": [],
    "objects": [
      {
        "id": "staffroom-stairs",
        "kind": "door",
        "x": 1160,
        "y": 700,
        "label": "Descend to the staffroom",
        "dest": "staffroom"
      }
    ]
  },
  "mirror-admin": {
    "name": "Administration · upper floor",
    "world": "MIRROR REDFIELD",
    "width": 1300,
    "height": 900,
    "obstacles": [
      {
        "x": 200,
        "y": 200,
        "w": 800,
        "h": 210
      }
    ],
    "props": [],
    "objects": [
      {
        "id": "staffroom-stairs",
        "kind": "door",
        "x": 1160,
        "y": 700,
        "label": "Descend to the staffroom",
        "dest": "mirror-staffroom"
      }
    ]
  },
  "balcony": {
    "name": "Balcony overlooking College Green",
    "world": "REAL REDFIELD",
    "width": 1500,
    "height": 800,
    "obstacles": [
      {
        "x": 20,
        "y": 20,
        "w": 1460,
        "h": 180
      },
      {
        "x": 50,
        "y": 530,
        "w": 950,
        "h": 40
      }
    ],
    "props": [],
    "objects": [
      {
        "id": "atrium-door",
        "kind": "door",
        "x": 750,
        "y": 245,
        "label": "Enter the Atrium",
        "dest": "atrium",
        "spawn": {
          "x": 1050,
          "y": 410
        }
      },
      {
        "id": "green-stairs",
        "kind": "door",
        "x": 1310,
        "y": 570,
        "label": "Descend to Green-edge path and Library door",
        "dest": "campus",
        "spawn": {
          "x": 3411.98,
          "y": 5019.24
        }
      }
    ]
  },
  "mirror-balcony": {
    "name": "Assembly overlook",
    "world": "MIRROR REDFIELD",
    "width": 1500,
    "height": 800,
    "obstacles": [
      {
        "x": 20,
        "y": 20,
        "w": 1460,
        "h": 180
      },
      {
        "x": 50,
        "y": 530,
        "w": 950,
        "h": 40
      }
    ],
    "props": [],
    "objects": [
      {
        "id": "atrium-door",
        "kind": "door",
        "x": 750,
        "y": 245,
        "label": "Enter the Atrium",
        "dest": "mirror-atrium"
      },
      {
        "id": "green-stairs",
        "kind": "door",
        "x": 1310,
        "y": 570,
        "label": "Descend to Green-edge path and Library door",
        "dest": "mirror-campus",
        "spawn": {
          "x": 3411.98,
          "y": 5019.24
        }
      }
    ]
  },
  "mirror-atrium": {
    "name": "Assembly hall · upper floor",
    "world": "MIRROR REDFIELD",
    "width": 1280,
    "height": 800,
    "obstacles": [
      {
        "x": 180,
        "y": 200,
        "w": 220,
        "h": 120
      },
      {
        "x": 900,
        "y": 200,
        "w": 200,
        "h": 120
      },
      {
        "x": 510,
        "y": 120,
        "w": 260,
        "h": 100
      }
    ],
    "props": [
      {
        "x": 170,
        "y": 550
      },
      {
        "x": 1090,
        "y": 560
      },
      {
        "x": 340,
        "y": 620
      },
      {
        "x": 940,
        "y": 620
      }
    ],
    "objects": [
      {
        "id": "lake-door",
        "kind": "door",
        "x": 1150,
        "y": 410,
        "label": "Step onto the balcony above College Green",
        "dest": "mirror-balcony"
      },
      {
        "id": "chapel-door",
        "kind": "door",
        "x": 1150,
        "y": 650,
        "label": "Enter the attached Chapel",
        "dest": "mirror-chapel"
      }
    ]
  }
};
export const SPAWNS={
  "atrium": {
    "x": 640,
    "y": 430
  },
  "lake": {
    "x": 170,
    "y": 460
  },
  "mirror": {
    "x": 220,
    "y": 400
  },
  "campus": {
    "x": 3325.61,
    "y": 5138.12
  },
  "mirror-campus": {
    "x": 3325.61,
    "y": 5138.12
  },
  "chapel": {
    "x": 160,
    "y": 750
  },
  "mirror-chapel": {
    "x": 160,
    "y": 750
  },
  "library": {
    "x": 750,
    "y": 875
  },
  "mirror-library": {
    "x": 750,
    "y": 875
  },
  "plc": {
    "x": 160,
    "y": 750
  },
  "mirror-plc": {
    "x": 160,
    "y": 750
  },
  "staffroom": {
    "x": 650,
    "y": 740
  },
  "mirror-staffroom": {
    "x": 650,
    "y": 740
  },
  "admin": {
    "x": 1100,
    "y": 700
  },
  "mirror-admin": {
    "x": 1100,
    "y": 700
  },
  "balcony": {
    "x": 750,
    "y": 320
  },
  "mirror-balcony": {
    "x": 750,
    "y": 320
  },
  "mirror-atrium": {
    "x": 1050,
    "y": 410
  }
};

// Restored opening interactions within the existing authored lake, without moving campus geometry.
MAPS.lake.objects.push({id:'woolnough',kind:'npc',x:220,y:510,label:'Speak to Mr Woolnough'}, {id:'starlight-blade',kind:'blade',x:560,y:460,label:'Claim the Starlight Blade'});

// R007 continues the existing Mirror Library as the Archives entrance lobby.
MAPS['mirror-library'].objects.push(
 {id:'dee',kind:'tweedle',x:600,y:760,label:'Speak to Dee and Dum'},
 {id:'archives-door',kind:'door',x:750,y:150,label:'Enter the Archives catalogue hall',dest:'archives-hall'},
);
MAPS['archives-hall']={name:'The Mirror Archives · catalogue hall',world:'MIRROR REDFIELD',width:1500,height:1100,obstacles:[{x:180,y:170,w:240,h:100},{x:1080,y:170,w:240,h:100},{x:180,y:800,w:240,h:100},{x:1080,y:800,w:240,h:100}],props:[],objects:[
 {id:'archives-exit',kind:'door',x:750,y:1000,label:'Return to Dee and Dum',dest:'mirror-library',spawn:{x:750,y:250}},
 {id:'archive-basin',kind:'refuge',x:520,y:960,label:'Recover at the reading lamp'},
 {id:'catalogue',kind:'catalogue',x:270,y:580,label:'Read the unfinished catalogue'},
 {id:'archivist',kind:'archivist',x:750,y:460,label:'Approach the Archivist'},
 {id:'lower-archives',kind:'reservation',x:1390,y:550,label:'Inspect the sealed lower stairs'},
 {id:'loose-pages',kind:'pages',x:1230,y:660,label:'Recover loose Star Fragments'},
]};
SPAWNS['archives-hall']={x:750,y:920};

// Additive R012 geography/staging. Existing campus polygons and mission data remain.
Object.assign(MAPS,GROUNDS_MAPS);Object.assign(SPAWNS,GROUNDS_SPAWNS);for(const id of ['campus','mirror-campus'])MAPS[id].objects.push(...GROUNDS_GATES[id]);

configureInteriors(MAPS,SPAWNS);
configureCampusLife(MAPS);

configureCampaign(MAPS,SPAWNS);
configureSupplies(MAPS);

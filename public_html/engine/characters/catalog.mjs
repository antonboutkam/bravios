// Generated for offline use by scripts/prepare-characters.mjs. Edit characters.json and each character.json.
export const CHARACTER_CATALOG = [
  {
    "model3d": {
      "file": "gameplay/characters/boaz/3d/model.glb"
    },
    "id": "boaz",
    "name": "Boaz",
    "portrait": "gameplay/characters/boaz/images/portrait.png",
    "settings": {
      "2d": {
        "parachute": true,
        "runAnimation": "frames",
        "balance": {
          "health": 6,
          "power": 4
        }
      }
    },
    "views": {
      "side": {
        "poses": {
          "idle": "gameplay/characters/boaz/images/platform/idle.png",
          "side": "gameplay/characters/boaz/images/platform/side.png",
          "run": "gameplay/characters/boaz/images/platform/run.png",
          "jump": "gameplay/characters/boaz/images/platform/jump.png",
          "victory": "gameplay/characters/boaz/images/platform/victory.png",
          "land": "gameplay/characters/boaz/images/platform/land.png",
          "ride": "gameplay/characters/boaz/images/platform/ride.png",
          "walk": "gameplay/characters/boaz/images/platform/walk.png",
          "walk-1": "gameplay/characters/boaz/images/platform/walk-1.png",
          "walk-2": "gameplay/characters/boaz/images/platform/walk-2.png",
          "walk-3": "gameplay/characters/boaz/images/platform/walk-3.png",
          "walk-4": "gameplay/characters/boaz/images/platform/walk-4.png",
          "run-1": "gameplay/characters/boaz/images/platform/run-1.png",
          "run-2": "gameplay/characters/boaz/images/platform/run-2.png",
          "run-3": "gameplay/characters/boaz/images/platform/run-3.png",
          "run-4": "gameplay/characters/boaz/images/platform/run-4.png"
        },
        "frame": "side"
      },
      "front": {
        "poses": {
          "idle": "gameplay/characters/boaz/images/platform/idle.png",
          "side": "gameplay/characters/boaz/images/platform/side.png",
          "run": "gameplay/characters/boaz/images/platform/run.png",
          "jump": "gameplay/characters/boaz/images/platform/jump.png",
          "victory": "gameplay/characters/boaz/images/platform/victory.png",
          "land": "gameplay/characters/boaz/images/platform/land.png",
          "ride": "gameplay/characters/boaz/images/platform/ride.png",
          "walk": "gameplay/characters/boaz/images/platform/walk.png",
          "walk-1": "gameplay/characters/boaz/images/platform/walk-1.png",
          "walk-2": "gameplay/characters/boaz/images/platform/walk-2.png",
          "walk-3": "gameplay/characters/boaz/images/platform/walk-3.png",
          "walk-4": "gameplay/characters/boaz/images/platform/walk-4.png",
          "run-1": "gameplay/characters/boaz/images/platform/run-1.png",
          "run-2": "gameplay/characters/boaz/images/platform/run-2.png",
          "run-3": "gameplay/characters/boaz/images/platform/run-3.png",
          "run-4": "gameplay/characters/boaz/images/platform/run-4.png"
        },
        "frame": "idle"
      }
    }
  },
  {
    "model3d": {
      "file": "gameplay/characters/ravi/3d/model.glb"
    },
    "id": "ravi",
    "name": "Ravi",
    "portrait": "gameplay/characters/ravi/images/portrait.png",
    "settings": {
      "2d": {
        "parachute": true,
        "runAnimation": "frames",
        "balance": {
          "health": 4,
          "power": 6
        }
      }
    },
    "views": {
      "side": {
        "poses": {
          "idle": "gameplay/characters/ravi/images/platform/idle.png",
          "side": "gameplay/characters/ravi/images/platform/side.png",
          "run": "gameplay/characters/ravi/images/platform/run.png",
          "jump": "gameplay/characters/ravi/images/platform/jump.png",
          "victory": "gameplay/characters/ravi/images/platform/victory.png",
          "land": "gameplay/characters/ravi/images/platform/land.png",
          "ride": "gameplay/characters/ravi/images/platform/ride.png",
          "walk": "gameplay/characters/ravi/images/platform/walk.png",
          "walk-1": "gameplay/characters/ravi/images/platform/walk-1.png",
          "walk-2": "gameplay/characters/ravi/images/platform/walk-2.png",
          "walk-3": "gameplay/characters/ravi/images/platform/walk-3.png",
          "walk-4": "gameplay/characters/ravi/images/platform/walk-4.png",
          "run-1": "gameplay/characters/ravi/images/platform/run-1.png",
          "run-2": "gameplay/characters/ravi/images/platform/run-2.png",
          "run-3": "gameplay/characters/ravi/images/platform/run-3.png",
          "run-4": "gameplay/characters/ravi/images/platform/run-4.png"
        },
        "frame": "side"
      },
      "front": {
        "poses": {
          "idle": "gameplay/characters/ravi/images/platform/idle.png",
          "side": "gameplay/characters/ravi/images/platform/side.png",
          "run": "gameplay/characters/ravi/images/platform/run.png",
          "jump": "gameplay/characters/ravi/images/platform/jump.png",
          "victory": "gameplay/characters/ravi/images/platform/victory.png",
          "land": "gameplay/characters/ravi/images/platform/land.png",
          "ride": "gameplay/characters/ravi/images/platform/ride.png",
          "walk": "gameplay/characters/ravi/images/platform/walk.png",
          "walk-1": "gameplay/characters/ravi/images/platform/walk-1.png",
          "walk-2": "gameplay/characters/ravi/images/platform/walk-2.png",
          "walk-3": "gameplay/characters/ravi/images/platform/walk-3.png",
          "walk-4": "gameplay/characters/ravi/images/platform/walk-4.png",
          "run-1": "gameplay/characters/ravi/images/platform/run-1.png",
          "run-2": "gameplay/characters/ravi/images/platform/run-2.png",
          "run-3": "gameplay/characters/ravi/images/platform/run-3.png",
          "run-4": "gameplay/characters/ravi/images/platform/run-4.png"
        },
        "frame": "idle"
      }
    }
  },
  {
    "callbacks": {
      "onSpawn": "begroetSpeler",
      "onJump": "telSprongen",
      "onCollectCoin": "beloonMuntje",
      "onDamage": "reageerOpSchade",
      "onSpecial": "activeerSchild",
      "onWin": "vierOverwinning"
    },
    "id": "anton",
    "name": "anton",
    "portrait": "gameplay/characters/anton/images/portrait.png",
    "settings": {
      "2d": {
        "parachute": false,
        "runAnimation": "roll",
        "renderScale": 1.5625,
        "balance": {
          "health": 5,
          "power": 5
        }
      }
    },
    "views": {
      "side": {
        "poses": {
          "idle": "gameplay/characters/anton/images/platform/idle.png",
          "side": "gameplay/characters/anton/images/platform/side.png",
          "run": "gameplay/characters/anton/images/platform/jump.png",
          "jump": "gameplay/characters/anton/images/platform/jump.png",
          "victory": "gameplay/characters/anton/images/platform/victory.png",
          "land": "gameplay/characters/anton/images/platform/land.png",
          "ride": "gameplay/characters/anton/images/platform/ride.png",
          "walk": "gameplay/characters/anton/images/platform/walk.png",
          "idle-1": "gameplay/characters/anton/images/platform/idle-1.png",
          "idle-2": "gameplay/characters/anton/images/platform/idle-2.png",
          "idle-3": "gameplay/characters/anton/images/platform/idle-3.png",
          "idle-4": "gameplay/characters/anton/images/platform/idle-4.png",
          "idle-5": "gameplay/characters/anton/images/platform/idle-5.png",
          "idle-6": "gameplay/characters/anton/images/platform/idle-6.png",
          "idle-7": "gameplay/characters/anton/images/platform/idle-7.png",
          "idle-8": "gameplay/characters/anton/images/platform/idle-8.png",
          "idle-9": "gameplay/characters/anton/images/platform/idle-9.png",
          "walk-1": "gameplay/characters/anton/images/platform/walk-1.png",
          "walk-2": "gameplay/characters/anton/images/platform/walk-2.png",
          "walk-3": "gameplay/characters/anton/images/platform/walk-3.png",
          "walk-4": "gameplay/characters/anton/images/platform/walk-4.png"
        },
        "frame": "side"
      },
      "front": {
        "poses": {
          "idle": "gameplay/characters/anton/images/platform/idle.png",
          "side": "gameplay/characters/anton/images/platform/side.png",
          "run": "gameplay/characters/anton/images/platform/jump.png",
          "jump": "gameplay/characters/anton/images/platform/jump.png",
          "victory": "gameplay/characters/anton/images/platform/victory.png",
          "land": "gameplay/characters/anton/images/platform/land.png",
          "ride": "gameplay/characters/anton/images/platform/ride.png",
          "walk": "gameplay/characters/anton/images/platform/walk.png",
          "idle-1": "gameplay/characters/anton/images/platform/idle-1.png",
          "idle-2": "gameplay/characters/anton/images/platform/idle-2.png",
          "idle-3": "gameplay/characters/anton/images/platform/idle-3.png",
          "idle-4": "gameplay/characters/anton/images/platform/idle-4.png",
          "idle-5": "gameplay/characters/anton/images/platform/idle-5.png",
          "idle-6": "gameplay/characters/anton/images/platform/idle-6.png",
          "idle-7": "gameplay/characters/anton/images/platform/idle-7.png",
          "idle-8": "gameplay/characters/anton/images/platform/idle-8.png",
          "idle-9": "gameplay/characters/anton/images/platform/idle-9.png",
          "walk-1": "gameplay/characters/anton/images/platform/walk-1.png",
          "walk-2": "gameplay/characters/anton/images/platform/walk-2.png",
          "walk-3": "gameplay/characters/anton/images/platform/walk-3.png",
          "walk-4": "gameplay/characters/anton/images/platform/walk-4.png"
        },
        "frame": "idle"
      }
    }
  },
  {
    "id": "pixel",
    "name": "Pixel",
    "portrait": "gameplay/characters/pixel/images/portrait.png",
    "settings": {
      "2d": {
        "parachute": true,
        "runAnimation": "frames",
        "balance": {
          "health": 5,
          "power": 5
        }
      }
    },
    "views": {
      "side": {
        "poses": {
          "idle": "gameplay/characters/pixel/images/platform/idle.png",
          "side": "gameplay/characters/pixel/images/platform/side.png",
          "run": "gameplay/characters/pixel/images/platform/run.png",
          "jump": "gameplay/characters/pixel/images/platform/jump.png",
          "victory": "gameplay/characters/pixel/images/platform/victory.png",
          "land": "gameplay/characters/pixel/images/platform/land.png",
          "ride": "gameplay/characters/pixel/images/platform/ride.png",
          "walk": "gameplay/characters/pixel/images/platform/walk.png",
          "walk-1": "gameplay/characters/pixel/images/platform/walk-1.png",
          "walk-2": "gameplay/characters/pixel/images/platform/walk-2.png",
          "walk-3": "gameplay/characters/pixel/images/platform/walk-3.png",
          "walk-4": "gameplay/characters/pixel/images/platform/walk-4.png",
          "run-1": "gameplay/characters/pixel/images/platform/run-1.png",
          "run-2": "gameplay/characters/pixel/images/platform/run-2.png",
          "run-3": "gameplay/characters/pixel/images/platform/run-3.png",
          "run-4": "gameplay/characters/pixel/images/platform/run-4.png"
        },
        "frame": "side"
      },
      "front": {
        "poses": {
          "idle": "gameplay/characters/pixel/images/platform/idle.png",
          "side": "gameplay/characters/pixel/images/platform/side.png",
          "run": "gameplay/characters/pixel/images/platform/run.png",
          "jump": "gameplay/characters/pixel/images/platform/jump.png",
          "victory": "gameplay/characters/pixel/images/platform/victory.png",
          "land": "gameplay/characters/pixel/images/platform/land.png",
          "ride": "gameplay/characters/pixel/images/platform/ride.png",
          "walk": "gameplay/characters/pixel/images/platform/walk.png",
          "walk-1": "gameplay/characters/pixel/images/platform/walk-1.png",
          "walk-2": "gameplay/characters/pixel/images/platform/walk-2.png",
          "walk-3": "gameplay/characters/pixel/images/platform/walk-3.png",
          "walk-4": "gameplay/characters/pixel/images/platform/walk-4.png",
          "run-1": "gameplay/characters/pixel/images/platform/run-1.png",
          "run-2": "gameplay/characters/pixel/images/platform/run-2.png",
          "run-3": "gameplay/characters/pixel/images/platform/run-3.png",
          "run-4": "gameplay/characters/pixel/images/platform/run-4.png"
        },
        "frame": "idle"
      }
    }
  },
  {
    "model3d": {
      "file": "gameplay/characters/blubbermonster/3d/model.glb"
    },
    "id": "blubbermonster",
    "name": "Blubbermonster",
    "portrait": "gameplay/characters/blubbermonster/images/portrait.png",
    "settings": {
      "2d": {
        "parachute": true,
        "runAnimation": "frames",
        "balance": {
          "health": 6,
          "power": 4
        }
      }
    },
    "views": {
      "side": {
        "poses": {
          "idle": "gameplay/characters/blubbermonster/images/platform/idle.png",
          "side": "gameplay/characters/blubbermonster/images/platform/side.png",
          "run": "gameplay/characters/blubbermonster/images/platform/run.png",
          "jump": "gameplay/characters/blubbermonster/images/platform/jump.png",
          "victory": "gameplay/characters/blubbermonster/images/platform/victory.png",
          "land": "gameplay/characters/blubbermonster/images/platform/land.png",
          "ride": "gameplay/characters/blubbermonster/images/platform/ride.png",
          "walk": "gameplay/characters/blubbermonster/images/platform/walk.png",
          "walk-1": "gameplay/characters/blubbermonster/images/platform/walk-1.png",
          "walk-2": "gameplay/characters/blubbermonster/images/platform/walk-2.png",
          "walk-3": "gameplay/characters/blubbermonster/images/platform/walk-3.png",
          "walk-4": "gameplay/characters/blubbermonster/images/platform/walk-4.png",
          "run-1": "gameplay/characters/blubbermonster/images/platform/run-1.png",
          "run-2": "gameplay/characters/blubbermonster/images/platform/run-2.png",
          "run-3": "gameplay/characters/blubbermonster/images/platform/run-3.png",
          "run-4": "gameplay/characters/blubbermonster/images/platform/run-4.png"
        },
        "frame": "side"
      },
      "front": {
        "poses": {
          "idle": "gameplay/characters/blubbermonster/images/platform/idle.png",
          "side": "gameplay/characters/blubbermonster/images/platform/side.png",
          "run": "gameplay/characters/blubbermonster/images/platform/run.png",
          "jump": "gameplay/characters/blubbermonster/images/platform/jump.png",
          "victory": "gameplay/characters/blubbermonster/images/platform/victory.png",
          "land": "gameplay/characters/blubbermonster/images/platform/land.png",
          "ride": "gameplay/characters/blubbermonster/images/platform/ride.png",
          "walk": "gameplay/characters/blubbermonster/images/platform/walk.png",
          "walk-1": "gameplay/characters/blubbermonster/images/platform/walk-1.png",
          "walk-2": "gameplay/characters/blubbermonster/images/platform/walk-2.png",
          "walk-3": "gameplay/characters/blubbermonster/images/platform/walk-3.png",
          "walk-4": "gameplay/characters/blubbermonster/images/platform/walk-4.png",
          "run-1": "gameplay/characters/blubbermonster/images/platform/run-1.png",
          "run-2": "gameplay/characters/blubbermonster/images/platform/run-2.png",
          "run-3": "gameplay/characters/blubbermonster/images/platform/run-3.png",
          "run-4": "gameplay/characters/blubbermonster/images/platform/run-4.png"
        },
        "frame": "idle"
      }
    }
  },
  {
    "id": "pinball",
    "name": "Pinball",
    "portrait": "gameplay/characters/pinball/images/ball.png",
    "settings": {
      "2d": {
        "parachute": false,
        "runAnimation": "frames",
        "balance": {
          "health": 5,
          "power": 5
        }
      }
    },
    "views": {
      "side": {
        "poses": {
          "idle": "gameplay/characters/pinball/images/ball.png",
          "side": "gameplay/characters/pinball/images/ball.png",
          "run": "gameplay/characters/pinball/images/ball.png",
          "jump": "gameplay/characters/pinball/images/ball.png",
          "victory": "gameplay/characters/pinball/images/ball.png",
          "land": "gameplay/characters/pinball/images/ball.png",
          "ride": "gameplay/characters/pinball/images/ball.png",
          "walk": "gameplay/characters/pinball/images/ball.png"
        },
        "frame": "side"
      },
      "front": {
        "poses": {
          "idle": "gameplay/characters/pinball/images/ball.png",
          "side": "gameplay/characters/pinball/images/ball.png",
          "run": "gameplay/characters/pinball/images/ball.png",
          "jump": "gameplay/characters/pinball/images/ball.png",
          "victory": "gameplay/characters/pinball/images/ball.png",
          "land": "gameplay/characters/pinball/images/ball.png",
          "ride": "gameplay/characters/pinball/images/ball.png",
          "walk": "gameplay/characters/pinball/images/ball.png"
        },
        "frame": "idle"
      }
    }
  },
  {
    "id": "nova",
    "name": "Nova",
    "portrait": "gameplay/characters/nova/images/portrait.png",
    "settings": {
      "2d": {
        "parachute": true,
        "runAnimation": "frames",
        "renderScale": 1.2,
        "balance": {
          "health": 6,
          "power": 4
        }
      }
    },
    "views": {
      "side": {
        "poses": {
          "idle": "gameplay/characters/nova/images/platform/idle.png",
          "side": "gameplay/characters/nova/images/platform/side.png",
          "run": "gameplay/characters/nova/images/platform/run.png",
          "jump": "gameplay/characters/nova/images/platform/jump.png",
          "victory": "gameplay/characters/nova/images/platform/victory.png",
          "land": "gameplay/characters/nova/images/platform/land.png",
          "ride": "gameplay/characters/nova/images/platform/ride.png",
          "walk": "gameplay/characters/nova/images/platform/walk.png",
          "walk-1": "gameplay/characters/nova/images/platform/walk-1.png",
          "walk-2": "gameplay/characters/nova/images/platform/walk-2.png",
          "walk-3": "gameplay/characters/nova/images/platform/walk-3.png",
          "walk-4": "gameplay/characters/nova/images/platform/walk-4.png",
          "run-1": "gameplay/characters/nova/images/platform/run-1.png",
          "run-2": "gameplay/characters/nova/images/platform/run-2.png",
          "run-3": "gameplay/characters/nova/images/platform/run-3.png",
          "run-4": "gameplay/characters/nova/images/platform/run-4.png"
        },
        "frame": "side"
      },
      "front": {
        "poses": {
          "idle": "gameplay/characters/nova/images/platform/idle.png",
          "side": "gameplay/characters/nova/images/platform/side.png",
          "run": "gameplay/characters/nova/images/platform/run.png",
          "jump": "gameplay/characters/nova/images/platform/jump.png",
          "victory": "gameplay/characters/nova/images/platform/victory.png",
          "land": "gameplay/characters/nova/images/platform/land.png",
          "ride": "gameplay/characters/nova/images/platform/ride.png",
          "walk": "gameplay/characters/nova/images/platform/walk.png",
          "walk-1": "gameplay/characters/nova/images/platform/walk-1.png",
          "walk-2": "gameplay/characters/nova/images/platform/walk-2.png",
          "walk-3": "gameplay/characters/nova/images/platform/walk-3.png",
          "walk-4": "gameplay/characters/nova/images/platform/walk-4.png",
          "run-1": "gameplay/characters/nova/images/platform/run-1.png",
          "run-2": "gameplay/characters/nova/images/platform/run-2.png",
          "run-3": "gameplay/characters/nova/images/platform/run-3.png",
          "run-4": "gameplay/characters/nova/images/platform/run-4.png"
        },
        "frame": "idle"
      }
    }
  }
];

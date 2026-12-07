const directory = 'assets/scenery/ui/start';

export const START_PORTRAITS = {
  boaz: `${directory}/boaz.webp`,
  ravi: `${directory}/ravi.webp`
};

export const START_ART_ASSETS = [
  `${directory}/avontuur.webp`,
  `${directory}/het-gekke-spel.webp`,
  `${directory}/wereldbouwer.svg`,
  ...Object.values(START_PORTRAITS),
  'assets/backgrounds/worlds/ravis-world/ravi-logo.webp'
];

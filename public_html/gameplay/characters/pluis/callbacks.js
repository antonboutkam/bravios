// Reddingswolk: Pluis kan zijn wolk alleen maken terwijl hij valt.
export function gebruikKracht(context) {
  if (!context.player.falling) {
    context.showMessage('Pluis: Ik val niet, dus geen wolk!', 2);
    return;
  }

  if (context.usePower('cloud')) {
    context.showMessage('Pluis: Mijn wolk vangt me!', 2);
  } else {
    context.showMessage('Pluis: Hier past mijn wolk niet!', 2);
  }
}

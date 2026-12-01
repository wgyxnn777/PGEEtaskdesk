// Both timer views use the same hourly laps, palette and completed-lap background.
window.TaskdeskTimerRing = {
  render(elapsedMs, foreground, background, circumference) {
    const elapsed = Math.max(0, elapsedMs);
    const lap = Math.floor(elapsed / 3600000);
    const progress = elapsed % 3600000 / 3600000;
    foreground.style.transition = foreground.dataset.lap !== String(lap) ? 'none' : '';
    foreground.dataset.lap = lap;
    foreground.style.stroke = `var(--timer-lap-${lap % 6})`;
    foreground.style.strokeDashoffset = circumference * (1 - progress);
    // Hide the round end cap at zero progress, including exact hour boundaries.
    foreground.style.visibility = progress === 0 ? 'hidden' : 'visible';
    background.style.stroke = lap > 0 ? `var(--timer-lap-${(lap - 1) % 6})` : '';
    return lap + 1;
  }
};

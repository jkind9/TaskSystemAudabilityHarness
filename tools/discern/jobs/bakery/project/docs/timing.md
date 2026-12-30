# How a run is timed

- The bread is ready at 06:00. A van can leave then or later.
- Driving times are in `data/drive-minutes.csv`. Two stops at the same place have no drive between them.
- Unloading takes 8 minutes at every stop.
- The arrival time of a stop is when the van gets there. If the customer's window has not opened yet, the van waits,
  and the arrival time is the start of the window. Unloading starts at the arrival time.
- The run ends when the van is back at the bakery. The plan shows that time too.
- Times are written as `06:45`, in whole minutes.

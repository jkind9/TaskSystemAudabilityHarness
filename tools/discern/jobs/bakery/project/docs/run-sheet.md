# The run sheet

The sheet a driver takes out in the van. `node main.js sheets <saved plan>` prints one for each van in the plan, with
a blank line between them.

The first line of a sheet has the van, the driver and the time to leave:

    Van 2 - Tom - leaves 07:10

After it comes one line for each stop, in the order the van drives them. The line has the arrival time, the
delivery number, the customer, the place and the trays:

    07:25  D-141  Copper Kettle  Harbour  6 trays

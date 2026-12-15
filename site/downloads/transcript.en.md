# A* detailed routing



## 00:00:00.000 · Why take four steps instead of two?



The goal is two steps away. But another net already occupies the red segment on the direct route.

Dropping one row and coming back adds two steps. Would you spend that extra wire?

Before choosing, we need a way to measure both length and congestion.



## 00:00:22.500 · Tracks and obstacles



Zoom in on the routing grid. A horizontal step uses metal one. A vertical step uses metal two.

Travel in either direction consumes the same capacity. Store the two endpoints in a consistent order.

Gray cells forbid entry. A red edge remains available, but using it costs more.



## 00:00:46.267 · What does one more wire cost?



Capacity is one. The first wire fits exactly. This step costs just one point.

With one wire present, the next one exceeds capacity by one. Add ten penalty points to the base cost of one.

With two wires already present, adding another exceeds capacity by two. The step now costs twenty one.



## 00:01:09.900 · Two paths on the same grid



On the direct path the first step costs eleven and the second costs one. Two steps cost twelve.

Go down, right, up, then right. Each edge is free of other wires. Four steps cost four.

The detour adds two steps and saves eight points. These scores model routing cost, not physical delay.



## 00:01:33.633 · How does A* pick its next node?



Start with the cost already paid, called G. Let H be the Manhattan distance to the goal.

Go right and pay eleven. One step remains. The sum gives this candidate a priority score of twelve.

Go down and pay one. Three steps remain. That makes four. Smaller scores come out of the queue first.



## 00:01:57.933 · Breaking a tie in the queue



Left, down and up all score four. Break ties by cost so far, then x, then y.

That puts the left neighbor before the lower one. A node can be examined without joining the final path.

Watch the head of the queue. A fixed order among equal candidates makes the trace reproducible.



## 00:02:22.867 · A cheaper way to reach the same node



Remember the node across the red edge? Reaching it directly would have cost eleven.

Approaching from below takes three steps and costs three. Update the best cost and replace the predecessor.

An older entry may still sit in the heap. Skip it when popped. Only a strict improvement changes the best record.



## 00:02:46.433 · When is it safe to stop?



Discovering the goal is not the stopping rule. Wait until it leaves the queue as a minimum entry.

Each move changes one coordinate by one and costs at least one. Manhattan distance never overestimates the remaining cost.

Follow the predecessors backward and reverse the list. This path has four steps and three turns. Vias carry no extra fee here.



## 00:03:13.667 · An expensive edge can be the only exit



Block the other three exits at the start. The only remaining choice is the full edge.

The route costs twelve. A heavy penalty encourages detours but cannot guarantee zero overflow.

Replace it with a solid wall. The queue empties before reaching the goal. No route is different from zero cost.



## 00:03:36.367 · How much search did we save?



Move the goal to column eight. Ignoring congestion takes seven steps. Rescoring that route gives seventeen.

With congestion costs, both searches find a cost of nine. Setting the heuristic to zero takes fifty five valid pops.

With the Manhattan heuristic, only twenty one are needed. This is a measurement on one grid, not a fixed speedup.



## 00:04:04.800 · Test your prediction by changing capacity



Return to the two step problem. Keep one existing wire and raise the capacity from one to two.

Now the new wire fits. The direct path costs two again and becomes the cheapest choice.

Take over the experiment. Change the route without moving either endpoint. Explain why using the scores in the queue.

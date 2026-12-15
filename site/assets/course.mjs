export const global=false,key='dr05',title=['详细布线','Detailed Routing'],num='05',issue=73,file='tiny_dr.json',mod='learn_routing/module02-03-astar-route';
export const headline=['最短的路，<br><span>代价最低吗？</span>','Is shorter<br><span>always cheaper?</span>'];
export const lead=['直走 7 步要付 17 分，绕行 9 步只要 9 分。清空红色轨道上的占用，看看 A* 会怎样改道。','Seven direct steps cost 17. A nine-step detour costs 9. Clear the red track to see how A* changes course.'];
export const heads=[['A* 怎样选下一步？','How does A* choose the next step?'],['编辑轨道，逐步查看搜索','Edit tracks and replay the search'],['四步为什么比两步便宜？','Why do four steps cost less than two?'],['换个条件，路径还会变吗？','Predict the route'],['用 Python 独立求解','Solve it independently in Python']];
export const facts=[
 [['给轨道计价','Price each track'],['横走 M1，竖走 M2。若使用量 u 达到容量 C，新线每超出一条就加 10 分。灰色障碍点禁止进入。','Use M1 horizontally and M2 vertically. Each unit over capacity C after adding a wire costs ten extra. Gray sites are forbidden.'],'w = 1 + 10 max(0, u + 1 − C)'],
 [['估计剩余路程','Estimate what remains'],['g 是已经付出的代价。每步至少花 1 分，所以曼哈顿距离 h 是剩余代价的下界。','g is cost paid. Every move costs at least one, so Manhattan distance h is a lower bound on remaining cost.'],'h = |x − xₜ| + |y − yₜ|'],
 [['取最小项并更新','Pop and improve'],['从队列取出 f 最小的点。只在找到更小的 g 时更新邻居与前驱。目标有效出队后回溯路径。','Pop the smallest f. Update a neighbor and its parent only if g improves. Trace back when the goal is popped with its best cost.'],'f = g + h']];
export const presets=[['short','两步与四步','2 vs 4 steps'],['base','教材 A → B','A → B'],['clean','清空占用','Empty tracks'],['forced','唯一出口','One exit'],['wall','封死通路','Wall'],['double','容量翻倍','Double capacity'],['far','远端目标','Far goal']];
export const questions=[
 [['容量和已有占用都是 1。再走这条边要几分？','Both capacity and usage are 1. What does crossing this edge cost?'],['1','11','21'],1,['新用量为 2，比容量多 1。基础 1 分加罚 10 分。','New usage is 2, one over capacity. Add 10 to the base cost of 1.'],'short'],
 [['第一步向下走到 (1,0)，目标 (3,1)。此时 f 是多少？','Move down to (1,0) toward (3,1). What is f?'],['3','12','4'],2,['已付 1，曼哈顿距离为 3，合计 4。','Pay 1, then add Manhattan distance 3. The score is 4.'],'short'],
 [['另外三个出口都封闭时，满载的右边能走吗？','With three exits blocked, can we cross the full right edge?'],[['能，总代价 12','Yes, total cost 12'],['不能，完全无路','No route'],['能，总代价 2','Yes, total cost 2']],0,['满载是软约束，硬障碍才禁止通过。','A full track has a penalty. Only a blocked site forbids passage.'],'forced'],
 [['何时可以保证找到最小代价？','When can we certify the minimum cost?'],[['首次看到目标','First discovery'],['目标以有效最小项出队','A valid minimum pop of the goal'],['第一轮结束','After one iteration']],1,['每步至少花 1，曼哈顿启发项一致。目标有效出队时不可能还有更低代价。','Each step costs at least 1, so Manhattan distance is consistent. A valid goal pop settles its cost.'],'short'],
 [['已有一条线，占用不变，容量改成 2。现在最优代价多少？','Keep one existing wire and raise capacity to 2. What is optimal now?'],['4','12','2'],2,['新用量刚好等于容量，没有罚分。直线两步。','The new wire fits without excess. Take two direct steps.'],'double']];
export const stops=[['cost-1',0],['force-0',2]];
export const reading=[
 [['搜索模型','Search model'],['12 × 8 个整数网格点，左下角为 (0,0)。默认短例来自教材单元测试。A → B 使用原始端点并预占一条 M1 边。横向用 M1，纵向用 M2，同一段正反向共用容量。','Use 12 × 8 integer sites with the origin at lower left. The short case follows the upstream unit test. A → B adds one occupied M1 edge to the original endpoints. Horizontal M1 and vertical M2 tracks each share capacity in both directions.']],
 [['为什么可以停','Why stopping works'],['相邻点的曼哈顿距离相差 1，移动代价至少为 1，故 h(p) ≤ w(p,q) + h(q)。队列依次按 f、g、x、y 升序。跳过过期记录。首次有效取出目标时最优，队列耗尽则不可达。','Manhattan distance changes by one per move. Since a step costs at least one, h(p) ≤ w(p,q) + h(q). Order by f, g, x, y and ignore stale entries. A valid goal pop is optimal. An exhausted queue means no path.']],
 [['代价与过孔','Cost and vias'],['计费公式用于整数容量与用量。转向次数是该二维方向模型下的换层次数，不含端点接入，未另收过孔费。若要加入转向代价，应把到达方向也纳入搜索状态。','The formula assumes integer usage and capacity. Turns estimate layer switches without endpoint access. No via penalty is charged. To price turns, include the incoming direction in the state.']]];

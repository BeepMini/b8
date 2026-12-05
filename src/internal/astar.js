/**
 * @file Find four-directional tile paths with A* and a Manhattan-distance heuristic.
 */
( function( b8 ) {

	b8.AStar = {};


	/**
	 * Generates a unique key for a grid cell.
	 *
	 * This function creates a string key for a grid cell based on its column and row coordinates.
	 * The key is used to uniquely identify cells in the grid, which is essential for tracking
	 * visited nodes and managing the open and closed lists in the A* algorithm.
	 *
	 * @param {number} col - The column of the cell.
	 * @param {number} row - The row of the cell.
	 * @returns {string} - A unique string key for the cell.
	 */
	function nodeKey( col, row ) {

		return `${col},${row}`;

	}


	/**
	 * Prepares the final path from the goal node by tracing back to the start node.
	 *
	 * This function reconstructs the path from the goal node to the start node by following
	 * the parent references of each node. The resulting path is reversed to provide the
	 * correct order from start to goal, and the starting node is removed since the entity
	 * is already at that position.
	 *
	 * @param {Object} current - The goal node from which to trace back the path.
	 * @returns {Array} - An array of path steps from start to goal.
	 */
	function preparePath( current ) {

		let path = [];

		// Trace back the path using parent nodes.
		let node = current;
		while ( node ) {
			path.push( { col: node.col, row: node.row } );
			node = node.parent;
		}

		// Reverse the path to get it from start to goal
		path = path.reverse();

		// Remove the starting node since the entity is already in this position.
		path.shift();

		return path;

	}


	/**
	 * Calculates the Manhattan distance heuristic between two points.
	 *
	 * The Manhattan distance is the sum of the absolute differences of the column and row coordinates.
	 * It represents the shortest path between two points if movement is restricted to horizontal
	 * and vertical directions (like a grid-based game).
	 *
	 * A heuristic is a function used in pathfinding algorithms to estimate the cost of reaching
	 * the goal from a given point. It helps prioritize which paths to explore first, improving
	 * efficiency by guiding the algorithm toward the goal.
	 *
	 * In this implementation, the Manhattan distance is used as the heuristic because it is
	 * computationally inexpensive and works well for grid-based movement where diagonal movement
	 * is not allowed.
	 *
	 * @param {Object} start - The target position with properties `col` and `row`.
	 * @param {Object} goal - The goal position with properties `col` and `row`.
	 * @returns {number} - The Manhattan distance to the goal.
	 */
	function heuristic( start, goal ) {

		return b8.Math.distManhattan( start, goal );

	}


	/**
	 * A* Pathfinding Algorithm for grid-based games.
	 *
	 * The A* algorithm is a popular pathfinding and graph traversal algorithm. It is widely used
	 * in games and other applications to find the shortest path between two points. The algorithm
	 * combines the benefits of Dijkstra's algorithm and a heuristic approach to efficiently find
	 * the optimal path.
	 *
	 * Key Concepts:
	 * - Open List: A priority queue of nodes to be explored, sorted by their total cost (f).
	 * - Closed List: A set of nodes that have already been explored.
	 * - Heuristic (h): An estimate of the cost to reach the goal from a given node.
	 * - Cost (g): The actual cost to reach a node from the start.
	 * - Total Cost (f): The sum of g and h (f = g + h).
	 *
	 * This implementation assumes a grid-based game where movement is restricted to horizontal
	 * and vertical directions. The algorithm explores neighboring cells and calculates their
	 * costs to determine the optimal path.
	 *
	 * @param {Object} start - The starting position with properties `col` and `row`.
	 * @param {Object} goal - The goal position with properties `col` and `row`.
	 * @param {Function} isWalkable - A function that takes `col` and `row` coordinates and returns `true` if the cell is walkable.
	 * @param {number} gridWidth - The width of the grid.
	 * @param {number} gridHeight - The height of the grid.
	 * Endpoints outside the grid return null, even when start equals goal.
	 * In-grid endpoints remain usable when their tiles are occupied.
	 *
	 * @returns {Array<Object>|null} - The shortest path as an array of positions `{col, row}`, or `null` if no path is found.
	 */
	b8.AStar.pathfind = function( start, goal, isWalkable, gridWidth, gridHeight ) {

		b8.Utilities.checkObject( 'start', start );
		b8.Utilities.checkObject( 'goal', goal );
		b8.Utilities.checkInt( 'start.col', start.col );
		b8.Utilities.checkInt( 'start.row', start.row );
		b8.Utilities.checkInt( 'goal.col', goal.col );
		b8.Utilities.checkInt( 'goal.row', goal.row );
		b8.Utilities.checkFunction( 'isWalkable', isWalkable );
		b8.Utilities.checkInt( 'gridWidth', gridWidth );
		b8.Utilities.checkInt( 'gridHeight', gridHeight );

		// Check bounds before the arrival shortcut, so invalid endpoints never
		// produce a route or invoke the caller's walkability callback.
		if (
			start.col < 0 || start.col >= gridWidth ||
			start.row < 0 || start.row >= gridHeight ||
			goal.col < 0 || goal.col >= gridWidth ||
			goal.row < 0 || goal.row >= gridHeight
		) return null;

		// Already at the goal.
		if ( start.col === goal.col && start.row === goal.row ) return [];

		// Priority queue for nodes to explore
		const openList = [];

		// Set of explored nodes
		const closedList = new Set();

		// Map of all nodes by their unique keys
		const nodes = {};

		// Initialize the start node
		const startNode = {
			col: start.col,
			row: start.row,
			g: 0, // Cost from start to this node
			h: heuristic( start, goal ), // Heuristic cost to goal
			f: heuristic( start, goal ), // Total cost (g + h)
			parent: null, // Parent node for path reconstruction
		};
		openList.push( startNode );
		nodes[ nodeKey( start.col, start.row ) ] = startNode;

		while ( openList.length > 0 ) {

			// Sort openList by `f` value and get the node with the lowest `f`
			openList.sort( ( a, b ) => a.f - b.f );
			const current = openList.shift(); // Remove the node with the lowest cost
			const currentKey = nodeKey( current.col, current.row );
			closedList.add( currentKey ); // Mark the current node as explored

			// If the goal has been reached return the path.
			if ( current.col === goal.col && current.row === goal.row ) {
				return preparePath( current );
			}

			// Explore neighbors (up, down, left, right)
			const neighbors = [
				{ col: current.col - 1, row: current.row }, // Left
				{ col: current.col + 1, row: current.row }, // Right
				{ col: current.col, row: current.row - 1 }, // Up
				{ col: current.col, row: current.row + 1 }, // Down
			];

			// Explore each neighbor
			for ( let neighbor of neighbors ) {

				// Skip out-of-bound cells
				if (
					neighbor.col < 0 ||
					neighbor.col >= gridWidth ||
					neighbor.row < 0 ||
					neighbor.row >= gridHeight
				) continue;

				// Skip non-walkable cells, excluding start and goal.
				// The start and goal positions must always be considered
				// walkable to ensure a path can be found when these tiles
				// contain obstacles that are considered unwalkable.
				if (
					!( neighbor.col === start.col && neighbor.row === start.row ) &&
					!( neighbor.col === goal.col && neighbor.row === goal.row ) &&
					!isWalkable( neighbor.col, neighbor.row )
				) continue;

				const neighborKey = nodeKey( neighbor.col, neighbor.row );
				if ( closedList.has( neighborKey ) ) continue; // Skip already explored nodes

				const tentativeG = current.g + 1; // Cost to move to the neighbor
				let neighborNode = nodes[ neighborKey ];

				if ( !neighborNode ) {

					const h = heuristic( neighbor, goal );

					// Create a new node if it doesn't exist
					neighborNode = {
						col: neighbor.col,
						row: neighbor.row,
						g: tentativeG, // Set the cost from start to this node
						h: h, // Estimate cost to goal
						f: tentativeG + h, // Total cost
						parent: current, // Set the parent node for path reconstruction
					};

					nodes[ neighborKey ] = neighborNode; // Store the node in the nodes map
					openList.push( neighborNode ); // Add the node to the open list

				} else if ( tentativeG < neighborNode.g ) {

					// Update the node if a better path is found
					neighborNode.g = tentativeG; // Update the cost from start
					neighborNode.f = tentativeG + neighborNode.h; // Update the total cost
					neighborNode.parent = current; // Update the parent node

				}
			}
		}

		return null; // No path found

	};

} )( b8 );

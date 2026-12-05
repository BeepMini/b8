/**
 * @file Track item counts and progression flags inside persistent game state.
 */
( function( b8 ) {

	b8.Inventory = {};


	document.addEventListener(
		'b8.initComplete',
		() => {

			b8.Inventory.init();

		},
		{ once: true }
	);


	/**
	 * Initialize missing inventory fields without discarding restored game progress.
	 * Called after persistent state is initialized; reset remains an explicit clear.
	 *
	 * @returns {void}
	 */
	b8.Inventory.init = function() {
		if ( !b8.data ) b8.State.init( {} );
		b8.data.inventory ??= {};
		b8.data.inventory.counts ??= {};
		b8.data.inventory.flags ??= {};
	};


	/**
	 * Reset the inventory to empty.
	 *
	 * This clears all item counts and flags.
	 *
	 * @returns {void}
	 */
	b8.Inventory.reset = function() {

		b8.data.inventory = {
			counts: {},
			flags: {}
		};

	};


	/**
	 * Get the count of a specific item in the inventory.
	 *
	 * @param {string} id The item ID to check.
	 * @returns {number} The count of the item (default: 0 if not found).
	 */
	b8.Inventory.getCount = function( id ) {

		return b8.data.inventory.counts[ id ] ?? 0;

	};


	/**
	 * Add a certain amount of an item to the inventory.
	 *
	 * If a max is provided, the item count will not exceed that max.
	 *
	 * @param {string} id The item ID to add.
	 * @param {number} [amount=1] The amount to add (default: 1).
	 * @param {number} [max=Infinity] The maximum amount allowed (default: Infinity).
	 * @returns {void}
	 */
	b8.Inventory.add = function( id, amount = 1, max = Infinity ) {

		const current = b8.Inventory.getCount( id );
		b8.data.inventory.counts[ id ] = Math.min( current + amount, max );

	};


	/**
	 * Remove a certain amount of an item from the inventory.
	 *
	 * If the item count goes below zero, it is set to zero.
	 *
	 * @param {string} id The item ID to remove.
	 * @param {number} [amount=1] The amount to remove (default: 1).
	 * @returns {void}
	 */
	b8.Inventory.remove = function( id, amount = 1 ) {

		const current = b8.Inventory.getCount( id );
		b8.data.inventory.counts[ id ] = Math.max( current - amount, 0 );

	};


	/**
	 * Check if the inventory has at least a certain amount of an item.
	 *
	 * @param {string} id The item ID to check.
	 * @param {number} [amount=1] The minimum amount required (default: 1).
	 * @returns {boolean} True if the inventory has at least the specified amount, false otherwise.
	 */
	b8.Inventory.has = function( id, amount = 1 ) {

		return b8.Inventory.getCount( id ) >= amount;

	};


	/**
	 * Set a flag in the inventory.
	 *
	 * For things like "door opened", "cutscene played"
	 *
	 * @param {string} flag The flag name to set.
	 * @param {boolean} [value=true] The value to set the flag to (default: true).
	 * @returns {void}
	 */
	b8.Inventory.setFlag = function( flag, value = true ) {

		b8.data.inventory.flags[ flag ] = value;

	};


	/**
	 * Get a flag from the inventory.
	 *
	 * Returns true/false if the flag is set.
	 *
	 * @param {string} flag The flag name to get.
	 * @returns {boolean} The value of the flag (default: false).
	 */
	b8.Inventory.getFlag = function( flag ) {

		b8.Utilities.checkString( 'flag', flag );

		return !!b8.data.inventory.flags[ flag ];

	};


	/**
	 * Filters inventory items based on a prefix or a regular expression.
	 *
	 * This function returns an array of objects, each containing the `id` and `count`
	 * of items that match the given prefix or regular expression.
	 *
	 * Examples:
	 * - To get all keys by prefix:
	 *   const keys = b8.Inventory.filter("key-");
	 *
	 * - To use a regex for finer control:
	 *   const special = b8.Inventory.filter(/^potion-|^scroll-/);
	 *
	 * @param {string|RegExp} match Item ID prefix or regex to match.
	 * Each regex search starts at index zero; the caller's lastIndex is preserved.
	 * @returns {Array<{id:string,count:number}>} Matching items with counts.
	 */
	b8.Inventory.filter = function( match ) {

		// Array to store matching items
		const out = [];
		// Reference to the inventory counts
		const counts = b8.data.inventory.counts;
		// Check if `match` is a regular expression
		const isRegex = match instanceof RegExp;
		// Use a private regex so global/sticky matches do not change the caller's
		// lastIndex or carry their previous match position into the next item.
		const regex = isRegex ? new RegExp( match.source, match.flags ) : null;
		// Ensure the `match` parameter is a valid string or RegExp
		if ( !isRegex ) b8.Utilities.checkString( 'match', match );


		// Iterate over all item IDs in the inventory
		for ( const id in counts ) {

			if ( !Object.hasOwn( counts, id ) ) continue;
			const count = counts[ id ];

			// Skip items with a count of 0 or less
			if ( count <= 0 ) continue;
			if ( regex ) regex.lastIndex = 0;

			// Check if the item ID matches the given prefix or regex
			if (
				( isRegex && regex.test( id ) ) || // Test each ID independently.
				( !isRegex && id.includes( match ) ) // If `match` is a string, check if the ID includes it
			) {
				out.push( { id, count } );
			}
		}

		return out;

	};



} )( b8 );

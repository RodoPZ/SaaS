export const permissionHierarchy = [
	{
		resource: 'users',
		name: 'Users',
		actions: ['read', 'write'],
		description: 'View or edit other users in your organization',
	},
	{
		resource: 'locations',
		name: 'Locations',
		actions: ['read', 'write'],
		description: 'View or edit locations in your organization',
	},
	{
		resource: 'products',
		name: 'Products',
		actions: ['read', 'write'],
		description: 'View or edit products',
		children: [
			{
				resource: 'categories',
				name: 'Categories',
				actions: ['read', 'write'],
				description: 'View or edit product categories',
			},
		],
	},
]

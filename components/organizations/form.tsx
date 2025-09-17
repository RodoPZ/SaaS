import { createOrganizationAction } from '@/app/organizations/actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export function OrganizationsForm() {
	return (
		<form action={createOrganizationAction} className="space-y-8">
			<div className="space-y-2">
				<Label htmlFor="legal_name">Legal Name *</Label>
				<Input id="legal_name" name="legal_name" placeholder="My Organization Inc." required />
				<p className="text-sm text-muted-foreground">This is your organization&apos;s legal name.</p>
			</div>

			<div className="space-y-2">
				<Label htmlFor="trade_name">Trade Name</Label>
				<Input id="trade_name" name="trade_name" placeholder="MyOrg" />
				<p className="text-sm text-muted-foreground">Optional: The name you do business as.</p>
			</div>

			<div className="space-y-2">
				<Label htmlFor="description">Description</Label>
				<Input id="description" name="description" placeholder="Brief description of your organization" />
				<p className="text-sm text-muted-foreground">Optional: A brief description of your organization.</p>
			</div>

			<Button type="submit">Create Organization</Button>
		</form>
	)
}

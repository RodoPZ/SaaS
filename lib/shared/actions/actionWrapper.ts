import { z } from 'zod'
import { response, type ActionResponse } from './response'

// Overload for actions without input validation
export async function runAction<TOutput>(handler: () => Promise<TOutput>): Promise<ActionResponse<TOutput>>

// Overload for actions with input validation
export async function runAction<TOutput, TSchema extends z.ZodTypeAny>(
	schema: TSchema,
	rawInput: unknown,
	handler: (input: z.infer<TSchema>) => Promise<TOutput>
): Promise<ActionResponse<TOutput>>

// Implementation
export async function runAction<TOutput>(
	arg1: (() => Promise<TOutput>) | z.ZodTypeAny,
	arg2?: unknown,
	arg3?: (input: unknown) => Promise<TOutput>
): Promise<ActionResponse<TOutput>> {
	// Check if this is the no-schema version (only one argument, which is a function)
	if (typeof arg1 === 'function' && arg2 === undefined && arg3 === undefined) {
		const handler = arg1 as () => Promise<TOutput>
		try {
			const data = await handler()
			return response<TOutput>(data)
		} catch (error) {
			const asError = error instanceof Error ? error : new Error('Unknown error')
			return response(asError)
		}
	}

	// This is the schema version (three arguments: schema, rawInput, handler)
	const schema = arg1 as z.ZodTypeAny
	const rawInput = arg2 as unknown
	const handler = arg3 as (input: unknown) => Promise<TOutput>

	const parsed = schema.safeParse(rawInput)
	if (!parsed.success) {
		return response(parsed.error)
	}

	try {
		const data = await handler(parsed.data)
		return response<TOutput>(data)
	} catch (error) {
		const asError = error instanceof Error ? error : new Error('Unknown error')
		return response(asError)
	}
}

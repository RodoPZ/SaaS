import { z } from 'zod'
import { response, type ActionResponse } from './response'

export async function runAction<TOutput, TSchema extends z.ZodTypeAny>(
	schema: TSchema,
	rawInput: unknown,
	handler: (input: z.infer<TSchema>) => Promise<TOutput>
): Promise<ActionResponse<TOutput>> {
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

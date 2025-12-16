import { z } from 'zod'
import { response, type ActionResponse } from './response'

export async function runAction<TOutput>(handler: () => Promise<TOutput>): Promise<ActionResponse<TOutput>>

export async function runAction<TOutput, TSchema extends z.ZodTypeAny>(
	schema: TSchema,
	rawInput: unknown,
	handler: (input: z.infer<TSchema>) => Promise<TOutput>
): Promise<ActionResponse<TOutput>>

export async function runAction<TOutput, TSchema extends z.ZodTypeAny>(
	schema: TSchema | undefined,
	rawInput?: unknown,
	handler: ((input: z.infer<TSchema>) => Promise<TOutput>) | (() => Promise<TOutput>) = () =>
		Promise.resolve({} as TOutput)
): Promise<ActionResponse<TOutput>> {
	if (schema) {
		const parsed = schema.safeParse(rawInput)
		if (!parsed.success) {
			return response(parsed.error)
		}

		try {
			const data = await (handler as (input: z.infer<TSchema>) => Promise<TOutput>)(parsed.data)
			return response<TOutput>(data)
		} catch (error) {
			const asError = error instanceof Error ? error : new Error('Unknown error')
			return response(asError)
		}
	} else {
		try {
			const data = await (handler as () => Promise<TOutput>)()
			return response<TOutput>(data)
		} catch (error) {
			const asError = error instanceof Error ? error : new Error('Unknown error')
			return response(asError)
		}
	}
}

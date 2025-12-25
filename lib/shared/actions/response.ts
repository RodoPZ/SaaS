// lib/actions/response.ts
import { ForbiddenError as CaslForbiddenError } from '@casl/ability'
import { ZodError } from 'zod'

import { BadRequestError, ForbiddenError, NotFoundError, ParameterMissingError, ValidationError } from '../errors'

import { ERROR_CODES, type ErrorCode } from '../errors'

export type ActionStatus = 200 | 400 | 403 | 404 | 500

type SuccessResponse<T, TMeta = unknown> = {
	status: 200
	data: T
	error: null
	success: true
	meta?: TMeta
}

type ErrorResponse = {
	status: Exclude<ActionStatus, 200>
	data: null
	error: {
		message: string
		code: ErrorCode | 'FORBIDDEN'
		name: string
	}
	success: false
	meta?: undefined
}

export type ActionResponse<T = unknown, TMeta = unknown> = SuccessResponse<T, TMeta> | ErrorResponse

export function response(
	error: NotFoundError | ValidationError | ParameterMissingError | BadRequestError | ForbiddenError | ZodError | Error
): ErrorResponse

export function response<T, TMeta = unknown>(data: T): SuccessResponse<T, TMeta>

export function response<T>(data: T | null = null, error: unknown = null) {
	// Handle single argument calls that should be errors
	if (arguments.length === 1 && data instanceof Error) {
		error = data
		data = null
	}

	if (error) {
		// ✅ Zod validation errors (input parsing, etc.)
		if (error instanceof ZodError) {
			const firstIssue = error.issues[0]
			const path = firstIssue?.path?.length ? firstIssue.path.join('.') : null
			const message = path ? `${path}: ${firstIssue.message}` : (firstIssue?.message ?? 'Invalid input')

			return {
				status: 400,
				data: null,
				error: {
					message,
					code: ERROR_CODES.VALIDATION_FAILED,
					name: 'ZodError',
				},
				success: false,
			}
		}

		// ✅ CASL forbidden
		if (error instanceof CaslForbiddenError) {
			return {
				status: 403,
				data: null,
				error: {
					message: 'Forbidden',
					code: ERROR_CODES.FORBIDDEN,
					name: 'ForbiddenError',
				},
				success: false,
			}
		}

		// ✅ Known domain errors
		if (
			error instanceof NotFoundError ||
			error instanceof ValidationError ||
			error instanceof ParameterMissingError ||
			error instanceof BadRequestError ||
			error instanceof ForbiddenError
		) {
			return {
				status: error.status,
				data: null,
				error: { message: error.message, code: error.code, name: error.name },
				success: false,
			}
		}

		// ✅ Fallback for generic Error or unknown errors
		return {
			status: 500,
			data: null,
			error: {
				message: 'Internal server error',
				code: 'INTERNAL_SERVER_ERROR',
				name: 'InternalServerError',
			},
			success: false,
		}
	}

	return { status: 200, data: data as T, error: null, success: true }
}

// lib/actions/response.ts

import {
	ForbiddenError,
	ForbiddenErrorCode,
	NotFoundError,
	NotFoundErrorCode,
	ParameterMissingError,
	ParameterMissingErrorCode,
	ValidationError,
	ValidationErrorCode,
} from '../errors'

export type ActionStatus = 200 | 400 | 404 | 403 | 500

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
		code:
			| NotFoundErrorCode
			| ForbiddenErrorCode
			| ValidationErrorCode
			| ParameterMissingErrorCode
			| 'INTERNAL_SERVER_ERROR'
	}
	success: false
	meta?: undefined
}

export type ActionResponse<T = unknown, TMeta = unknown> = SuccessResponse<T, TMeta> | ErrorResponse

// Overload 1: known app errors (place before generic to prefer this when ambiguous)
export function response(
	error: NotFoundError | ForbiddenError | ValidationError | ParameterMissingError | Error
): ErrorResponse

// Overload 2: success
export function response<T, TMeta = unknown>(data: T): SuccessResponse<T, TMeta>

// Single implementation
export function response<T, TMeta = unknown>(
	arg: T | NotFoundError | ForbiddenError | ValidationError | ParameterMissingError | Error,
	meta?: TMeta
): ActionResponse<T, TMeta> {
	if (arg instanceof Error) {
		// NotFound / Forbidden -> use their own status + code
		if (
			arg instanceof NotFoundError ||
			arg instanceof ForbiddenError ||
			arg instanceof ValidationError ||
			arg instanceof ParameterMissingError
		) {
			return {
				status: arg.status,
				data: null,
				error: { message: arg.message, code: arg.code },
				success: false,
			}
		}

		// Fallback: unexpected error
		return {
			status: 500,
			data: null,
			error: { message: 'Internal server error', code: 'INTERNAL_SERVER_ERROR' },
			success: false,
		}
	}

	// success branch
	return {
		status: 200,
		data: arg,
		error: null,
		success: true,
		...(meta !== undefined ? { meta } : {}),
	}
}

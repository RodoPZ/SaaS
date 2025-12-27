// lib/errors.ts

export const ERROR_CODES = {
	NOT_FOUND: 'NOT_FOUND',
	FORBIDDEN: 'FORBIDDEN',
	VALIDATION_FAILED: 'VALIDATION_FAILED',
	PARAMETER_MISSING: 'PARAMETER_MISSING',
	BAD_REQUEST: 'BAD_REQUEST',
	DUPLICATED_RESOURCE: 'DUPLICATED_RESOURCE',
	DUPLICATED_PERMISSIONS: 'DUPLICATED_PERMISSIONS',
	INTERNAL_SERVER_ERROR: 'INTERNAL_SERVER_ERROR',
	CATEGORY_NOT_FOUND: 'CATEGORY_NOT_FOUND',
	CATEGORY_PARENT_NOT_FOUND: 'CATEGORY_PARENT_NOT_FOUND',
	CATEGORY_DEPTH_EXCEEDED: 'CATEGORY_DEPTH_EXCEEDED',
	CATEGORY_NAME_EXISTS: 'CATEGORY_NAME_EXISTS',
	CATEGORY_SLUG_EXISTS: 'CATEGORY_SLUG_EXISTS',
	CATEGORY_NAME_REQUIRED: 'CATEGORY_NAME_REQUIRED',
	CATEGORY_SLUG_INVALID: 'CATEGORY_SLUG_INVALID',
	CATEGORY_UNIQUE_VIOLATION: 'CATEGORY_UNIQUE_VIOLATION',
	CATEGORY_CIRCULAR_REFERENCE: 'CATEGORY_CIRCULAR_REFERENCE',
	CATEGORY_SELF_REFERENCE: 'CATEGORY_SELF_REFERENCE',
} as const

export type ErrorCode = (typeof ERROR_CODES)[keyof typeof ERROR_CODES]

export class NotFoundError extends Error {
	readonly status = 404 as const
	readonly code: typeof ERROR_CODES.NOT_FOUND

	constructor(message = 'Resource not found') {
		super(message)
		this.code = ERROR_CODES.NOT_FOUND
		this.name = 'NotFoundError'
	}
}

export class ForbiddenError extends Error {
	readonly status = 403 as const
	readonly code: typeof ERROR_CODES.FORBIDDEN

	constructor(message = 'You do not have permission to perform this action') {
		super(message)
		this.code = ERROR_CODES.FORBIDDEN
		this.name = 'ForbiddenError'
	}
}

export class ValidationError extends Error {
	readonly status = 400 as const
	readonly code: typeof ERROR_CODES.VALIDATION_FAILED

	constructor(parameterName: string) {
		super(`Validation error: ${parameterName}`)
		this.code = ERROR_CODES.VALIDATION_FAILED
		this.name = 'ValidationError'
	}
}

export class ParameterMissingError extends Error {
	readonly status = 400 as const
	readonly code: typeof ERROR_CODES.PARAMETER_MISSING

	constructor(parameterName: string) {
		super(`${parameterName} is required`)
		this.code = ERROR_CODES.PARAMETER_MISSING
		this.name = 'ParameterMissingError'
	}
}

export type BadRequestErrorCode =
	| typeof ERROR_CODES.BAD_REQUEST
	| typeof ERROR_CODES.DUPLICATED_RESOURCE
	| typeof ERROR_CODES.DUPLICATED_PERMISSIONS
	| typeof ERROR_CODES.CATEGORY_NOT_FOUND
	| typeof ERROR_CODES.CATEGORY_PARENT_NOT_FOUND
	| typeof ERROR_CODES.CATEGORY_DEPTH_EXCEEDED
	| typeof ERROR_CODES.CATEGORY_NAME_EXISTS
	| typeof ERROR_CODES.CATEGORY_SLUG_EXISTS
	| typeof ERROR_CODES.CATEGORY_NAME_REQUIRED
	| typeof ERROR_CODES.CATEGORY_SLUG_INVALID
	| typeof ERROR_CODES.CATEGORY_UNIQUE_VIOLATION
	| typeof ERROR_CODES.CATEGORY_CIRCULAR_REFERENCE
	| typeof ERROR_CODES.CATEGORY_SELF_REFERENCE

export class BadRequestError extends Error {
	readonly status = 400 as const
	readonly code: BadRequestErrorCode

	constructor(message: string, code: BadRequestErrorCode = ERROR_CODES.BAD_REQUEST) {
		super(message)
		this.code = code
		this.name = 'BadRequestError'
	}
}

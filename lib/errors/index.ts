// lib/errors.ts

export type NotFoundErrorCode = 'NOT_FOUND'

export class NotFoundError extends Error {
	readonly status = 404 as const
	readonly code: NotFoundErrorCode

	constructor(message = 'Resource not found', code: NotFoundErrorCode = 'NOT_FOUND') {
		super(message)
		this.name = 'NotFoundError'
		this.code = code
	}
}

export type ForbiddenErrorCode = 'FORBIDDEN'

export class ForbiddenError extends Error {
	readonly status = 403 as const
	readonly code: ForbiddenErrorCode

	constructor(message = 'You do not have permission to perform this action', code: ForbiddenErrorCode = 'FORBIDDEN') {
		super(message)
		this.code = code
		this.name = 'ForbiddenError'
	}
}

export type ValidationErrorCode = 'VALIDATION_FAILED'

export class ValidationError extends Error {
	readonly status = 400 as const
	readonly code: ValidationErrorCode

	constructor(parameterName: string, code: ValidationErrorCode = 'VALIDATION_FAILED') {
		super(`Validation error: ${parameterName}`)
		this.code = code
		this.name = 'ValidationError'
	}
}

export type ParameterMissingErrorCode = 'PARAMETER_MISSING'

export class ParameterMissingError extends Error {
	readonly status = 400 as const
	readonly code: ParameterMissingErrorCode

	constructor(parameterName: string, code: ParameterMissingErrorCode = 'PARAMETER_MISSING') {
		super(`${parameterName} is required`)
		this.code = code
		this.name = 'ParameterMissingError'
	}
}
